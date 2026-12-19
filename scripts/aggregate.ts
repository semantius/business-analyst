// Aggregates one multi-path research file into entities, parts,
// questions and a variance report.
//
// The research paths each write one section of research.json and
// never edit another path's section:
//   request               what the user asked, and the things it names
//   memory_entities       things from model memory, before any search,
//                         each with scope and size, fields and change
//                         estimates
//   memory_vendors        vendors from model memory, before any search
//   vendor_verification   search check: each vendor still exists?
//   vendor_entities       one entry per vendor, from that vendor's own
//                         object list or data model page
//   optional_verification search check of memory's optional claims
//   ways                  modeling choices and each vendor's answer
//
// This script is the aggregation path. It is deterministic code, no
// judgment: same research.json in, same result out. Where the
// sources disagree, the disagreement is reported in "variance"
// instead of being blended away. That is the point of the design:
// when two runs differ, the section that moved is visible.
//
// Usage: bun scripts/aggregate.ts <research.json>
// Output: JSON on stdout, status "done".
// Exit 0 = ran, 2 = the file has errors (all of them are listed).
//
// Classification rules, fixed here so they cannot drift per run:
//   core    request-named, memory scope module and not optional,
//           or a vendor-only thing in at least 60% of vendors
//   part    memory scope feature (optional entity) or neighbor
//           (optional feature), or a vendor-only thing in at
//           least 20% of vendors. Coverage never promotes a
//           feature or neighbor to core.
//   dropped present in no vendor, not in memory, not request-named,
//           or a vendor-only singleton under 20% coverage
//   list    a memory thing the estimate rule sorts as a list, or a
//           vendor-only thing every vendor keeps as a list of values
//   platform a memory thing the estimate rule sorts as a label or
//           platform feature, or a vendor-only platform thing
//
// Estimate rule for memory things, replacing vendor kind judgment:
//   list     size few or tens, no fields of its own, new values
//            rarely or monthly
//   platform size hundreds or thousands, no fields of its own:
//            the tag case, a label, not a domain entity, not a list
//   entity   everything else
// Vendor kinds no longer sort memory things. They confirm or
// contradict the estimate rule, and disagreement is reported in
// variance as kind_confirmed and kind_contradicted. Vendor-only
// things have no estimates and keep kind sorting.
// Scope is memory's discovery claim: module is the same job as
// the module being built, feature is an optional capability inside
// it, neighbor is a neighboring job. Scope module with optional
// true is a conflict and is treated as feature. Packaging evidence
// checks scope: a neighbor is expected sold apart or left out, a
// feature or module thing is expected included. Contradictions are
// reported; they do not move a thing between boxes.
// A part is recommended when coverage is at least 40%.
// Coverage counts verified vendors only. A vendor that verification
// dropped contributes nothing, and is named in the variance report.

import { readFileSync } from "node:fs";

// Each non-empty optional group counts as one of these: optional
// entities first, optional features second.
const MAX_QUESTIONS = 8;
const CORE_COVERAGE = 0.6;
const PART_COVERAGE = 0.2;
const RECOMMENDED_PART_COVERAGE = 0.4;
// Vendors that must agree on a page before a choice is a settled fact.
const MIN_AGREE = 3;
// From most to least flexible. Decides an even split on the main thing.
const WAYS = ["template", "each", "own", "once", "with", "field"];
const KINDS = ["entity", "list", "platform", "detail"];
const SIZES = ["few", "tens", "hundreds", "thousands"];
const CHANGES = ["rarely", "monthly", "daily", "constantly"];
const SCOPES = ["module", "feature", "neighbor"];

type Obj = Record<string, unknown>;

const low = (s: unknown): string => String(s ?? "").trim().toLowerCase();
// Case, separators and a plural s do not make a different name.
const key = (s: unknown): string =>
  low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const fail = (message: string): never => {
  console.error(message);
  process.exit(2);
};

const file = process.argv[2];
if (!file || process.argv.length > 3)
  fail("Usage: bun scripts/aggregate.ts <research.json>");
let data: Obj;
try {
  data = JSON.parse(readFileSync(file, "utf8")) as Obj;
} catch (e) {
  fail(`Cannot read ${file} as JSON: ${(e as Error).message}`);
}

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);

// Sections. ways and optional_verification may be empty or absent;
// every other section must be present, so a path that never ran is
// an error, not a silent gap.
for (const section of [
  "request",
  "memory_entities",
  "memory_vendors",
  "vendor_verification",
  "vendor_entities",
]) {
  if (!(section in data)) err(`Missing section "${section}".`);
}
const arr = (section: string): Obj[] => {
  const v = data[section];
  if (v === undefined) return [];
  if (!Array.isArray(v)) {
    err(`"${section}" must be an array.`);
    return [];
  }
  return v.filter((item, i) => {
    if (!isObj(item)) {
      err(`"${section}" entry ${i + 1} must be an object.`);
      return false;
    }
    return true;
  });
};
const str = (o: Obj, field: string, at: string, required = true): string => {
  const v = o[field];
  if (typeof v === "string" && v.trim()) return v.trim();
  if (required) err(`${at}: "${field}" must be a non-empty string.`);
  return "";
};
const bool = (o: Obj, field: string, at: string): boolean => {
  if (typeof o[field] === "boolean") return o[field] as boolean;
  err(`${at}: "${field}" must be true or false.`);
  return false;
};

// Request.
const request = isObj(data.request) ? data.request : {};
if ("request" in data && !isObj(data.request))
  err(`"request" must be an object.`);
const requestText = str(request, "text", "request");
const namedRaw = request.named;
const named: string[] = [];
if (!Array.isArray(namedRaw)) {
  err(`request: "named" must be an array of thing names.`);
} else {
  for (const n of namedRaw) {
    if (typeof n === "string" && n.trim()) named.push(n.trim());
    else err(`request: every "named" entry must be a non-empty string.`);
  }
}
const mainName =
  typeof data.main === "string" && data.main.trim()
    ? (data.main as string).trim()
    : undefined;

// Memory paths.
type Estimates = { size: string; fields: string[]; change: string };
const memoryEntities = arr("memory_entities").map((o, i) => {
  const at = `memory_entities entry ${i + 1}`;
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  // Scope is required. A file written before feature and neighbor
  // discovery existed is an error naming what is missing, never
  // silently treated as module scope.
  let scope = "";
  if (!("scope" in o)) err(`${namedAt}: missing "scope".`);
  else if (typeof o.scope === "string" && SCOPES.includes(low(o.scope)))
    scope = low(o.scope);
  else err(`${namedAt}: "scope" must be one of ${SCOPES.join(", ")}.`);
  // Estimates are required. A file written before they existed is
  // an error naming what is missing, never silently sorted by
  // vendor kinds again.
  let size = "";
  if (!("size" in o)) err(`${namedAt}: missing estimate "size".`);
  else if (typeof o.size === "string" && SIZES.includes(low(o.size)))
    size = low(o.size);
  else err(`${namedAt}: "size" must be one of ${SIZES.join(", ")}.`);
  let change = "";
  if (!("change" in o)) err(`${namedAt}: missing estimate "change".`);
  else if (typeof o.change === "string" && CHANGES.includes(low(o.change)))
    change = low(o.change);
  else err(`${namedAt}: "change" must be one of ${CHANGES.join(", ")}.`);
  const fields: string[] = [];
  if (!("fields" in o)) err(`${namedAt}: missing estimate "fields".`);
  else if (!Array.isArray(o.fields))
    err(`${namedAt}: "fields" must be an array of field names.`);
  else {
    for (const f of o.fields) {
      if (typeof f === "string" && f.trim()) {
        if (fields.some((x) => key(x) === key(f)))
          err(`${namedAt}: "fields" lists "${f.trim()}" twice.`);
        else fields.push(f.trim());
      } else err(`${namedAt}: every "fields" entry must be a non-empty string.`);
    }
  }
  return {
    name,
    optional: bool(o, "optional", at),
    scope,
    estimates: { size, fields, change } as Estimates,
  };
});
const memoryVendors = arr("memory_vendors").map((o, i) =>
  str(o, "name", `memory_vendors entry ${i + 1}`),
);
const dupCheck = (names: string[], section: string) => {
  const seen = new Set<string>();
  for (const n of names) {
    if (seen.has(key(n))) err(`"${section}" lists "${n}" twice.`);
    seen.add(key(n));
  }
};
dupCheck(memoryEntities.map((e) => e.name), "memory_entities");
dupCheck(memoryVendors, "memory_vendors");
if (memoryVendors.length === 0) err(`"memory_vendors" is empty.`);

// Vendor verification path. It must cover every memory vendor once.
// A vendor search found that memory never named has no path here;
// adding it to memory_vendors after the fact would rewrite the
// memory section, so it is an error, not a silent addition.
const verification = arr("vendor_verification").map((o, i) => {
  const at = `vendor_verification entry ${i + 1}`;
  return {
    name: str(o, "name", at),
    exists: bool(o, "exists", at),
    currentName: str(o, "current_name", at, false) || undefined,
    url: str(o, "url", at),
    note: str(o, "note", at, false) || undefined,
  };
});
dupCheck(verification.map((v) => v.name), "vendor_verification");
for (const name of memoryVendors) {
  if (!verification.some((v) => key(v.name) === key(name)))
    err(`vendor_verification has no entry for memory vendor "${name}".`);
}
for (const v of verification) {
  if (!memoryVendors.some((n) => key(n) === key(v.name)))
    err(
      `vendor_verification names "${v.name}", which memory_vendors does not. ` +
        `Search adds vendors only by a new memory path, never by editing this section.`,
    );
}
// Display name per memory vendor name, and the verified vendor list.
const displayOf = new Map<string, string>();
const droppedVendors: { name: string; note?: string }[] = [];
for (const v of verification) {
  if (v.exists) displayOf.set(key(v.name), v.currentName ?? v.name);
  else droppedVendors.push({ name: v.name, ...(v.note ? { note: v.note } : {}) });
}
const vendors = memoryVendors
  .filter((n) => displayOf.has(key(n)))
  .map((n) => displayOf.get(key(n))!);
if (vendors.length === 0)
  err("No vendor survived verification; there is nothing to aggregate.");
// Resolve a vendor reference written as memory name or current name.
const resolveVendor = (name: string): string | undefined => {
  if (displayOf.has(key(name))) return displayOf.get(key(name));
  return vendors.find((v) => key(v) === key(name));
};
const isDroppedVendor = (name: string): boolean =>
  droppedVendors.some((v) => key(v.name) === key(name));

// Per-vendor entities path.
type VendorObject = { object: string; thing: string | null; kind: string };
const vendorEntities: { vendor: string; url: string; objects: VendorObject[] }[] =
  [];
for (const [i, o] of arr("vendor_entities").entries()) {
  const at = `vendor_entities entry ${i + 1}`;
  const rawVendor = str(o, "vendor", at);
  const url = str(o, "url", at);
  const vendor = resolveVendor(rawVendor);
  if (!vendor) {
    if (isDroppedVendor(rawVendor)) {
      warnings.push(
        `vendor_entities for "${rawVendor}" ignored: verification dropped that vendor.`,
      );
      continue;
    }
    err(`${at}: vendor "${rawVendor}" is not a verified vendor.`);
    continue;
  }
  if (vendorEntities.some((e) => e.vendor === vendor)) {
    err(`vendor_entities has two entries for "${vendor}"; one path per vendor.`);
    continue;
  }
  const objects: VendorObject[] = [];
  if (!Array.isArray(o.objects)) {
    err(`${at}: "objects" must be an array.`);
  } else {
    for (const [j, raw] of (o.objects as unknown[]).entries()) {
      const oat = `${at} object ${j + 1}`;
      if (!isObj(raw)) {
        err(`${oat} must be an object.`);
        continue;
      }
      const object = str(raw, "object", oat);
      const kind = low(raw.kind);
      if (!KINDS.includes(kind))
        err(`${oat}: "kind" must be one of ${KINDS.join(", ")}.`);
      let thing: string | null = null;
      if (raw.thing !== null && raw.thing !== undefined) {
        if (typeof raw.thing === "string" && raw.thing.trim())
          thing = raw.thing.trim();
        else err(`${oat}: "thing" must be a thing name or null.`);
      }
      objects.push({ object, thing, kind });
    }
  }
  vendorEntities.push({ vendor, url, objects });
}
for (const v of vendors) {
  if (!vendorEntities.some((e) => e.vendor === v))
    warnings.push(
      `No vendor_entities entry for "${v}": it counts as absent for every thing.`,
    );
}

// Optional verification path.
const optionalVerification: {
  thing: string;
  vendor: string;
  soldApart: boolean;
  url: string;
}[] = [];
for (const [i, o] of arr("optional_verification").entries()) {
  const at = `optional_verification entry ${i + 1}`;
  const thing = str(o, "thing", at);
  const rawVendor = str(o, "vendor", at);
  const soldApart = bool(o, "sold_apart_or_left_out", at);
  const url = str(o, "url", at);
  const vendor = resolveVendor(rawVendor);
  if (!vendor) {
    if (isDroppedVendor(rawVendor)) {
      warnings.push(
        `optional_verification for "${thing}" by "${rawVendor}" ignored: vendor dropped.`,
      );
      continue;
    }
    err(`${at}: vendor "${rawVendor}" is not a verified vendor.`);
    continue;
  }
  optionalVerification.push({ thing, vendor, soldApart, url });
}

// Ways path: modeling choices with each vendor's page-confirmed answer.
type Way = { is: string; label: string; with?: string };
const waysSection: {
  thing: string;
  ways: Way[];
  answers: { vendor: string; way: string; url: string }[];
}[] = [];
for (const [i, o] of arr("ways").entries()) {
  const at = `ways entry ${i + 1}`;
  const thing = str(o, "thing", at);
  const ways: Way[] = [];
  if (!Array.isArray(o.ways) || (o.ways as unknown[]).length < 2) {
    err(`${at}: "ways" must list at least two ways.`);
  } else {
    for (const [j, raw] of (o.ways as unknown[]).entries()) {
      const wat = `${at} way ${j + 1}`;
      if (!isObj(raw)) {
        err(`${wat} must be an object.`);
        continue;
      }
      const is = low(raw.is);
      if (!WAYS.includes(is))
        err(`${wat}: "is" must be one of ${WAYS.join(", ")}.`);
      const label = str(raw, "label", wat);
      const withName = str(raw, "with", wat, false) || undefined;
      if (is === "with" && !withName)
        err(`${wat}: way "with" must name the other thing in "with".`);
      ways.push({ is, label, ...(withName ? { with: withName } : {}) });
    }
    const seen = new Set(ways.map((w) => w.is));
    if (seen.size !== ways.length)
      err(`${at}: two ways have the same "is".`);
  }
  const answers: { vendor: string; way: string; url: string }[] = [];
  if (o.answers !== undefined && !isObj(o.answers)) {
    err(`${at}: "answers" must be an object keyed by vendor.`);
  } else {
    for (const [rawVendor, raw] of Object.entries(
      (o.answers as Obj | undefined) ?? {},
    )) {
      const aat = `${at} answer for "${rawVendor}"`;
      if (!isObj(raw)) {
        err(`${aat} must be an object.`);
        continue;
      }
      const way = low(raw.way);
      if (way !== "none" && !ways.some((w) => w.is === way))
        err(`${aat}: "way" must be one of the ways, or "none".`);
      const url = str(raw, "url", aat);
      const vendor = resolveVendor(rawVendor);
      if (!vendor) {
        if (isDroppedVendor(rawVendor)) {
          warnings.push(
            `ways answer for "${thing}" by "${rawVendor}" ignored: vendor dropped.`,
          );
          continue;
        }
        err(`${aat}: vendor "${rawVendor}" is not a verified vendor.`);
        continue;
      }
      answers.push({ vendor, way, url });
    }
  }
  waysSection.push({ thing, ways, answers });
}
dupCheck(waysSection.map((w) => w.thing), "ways");

if (errors.length > 0)
  fail(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);

// Aggregation. Union of things from memory, vendor paths and the
// request. Display name priority: request, then memory, then the
// name a vendor path mapped to, then the object name itself.
type Thing = {
  name: string;
  namePriority: number;
  inMemory: boolean;
  optionalFromMemory: boolean | null;
  scope: string | null;
  effectiveScope: string | null;
  scopeConflict: string | null;
  requestNamed: boolean;
  requestOrder: number;
  present: Set<string>;
  kinds: Set<string>;
  vendorKinds: Map<string, Set<string>>;
  estimates: Estimates | null;
  objectNames: Map<string, string[]>;
};
const things = new Map<string, Thing>();
const thingFor = (name: string, priority: number): Thing => {
  const k = key(name);
  let t = things.get(k);
  if (!t) {
    t = {
      name,
      namePriority: priority,
      inMemory: false,
      optionalFromMemory: null,
      scope: null,
      effectiveScope: null,
      scopeConflict: null,
      requestNamed: false,
      requestOrder: Number.MAX_SAFE_INTEGER,
      present: new Set(),
      kinds: new Set(),
      vendorKinds: new Map(),
      estimates: null,
      objectNames: new Map(),
    };
    things.set(k, t);
  } else if (priority < t.namePriority) {
    t.name = name;
    t.namePriority = priority;
  }
  return t;
};
named.forEach((name, i) => {
  const t = thingFor(name, 0);
  t.requestNamed = true;
  t.requestOrder = Math.min(t.requestOrder, i);
});
for (const e of memoryEntities) {
  const t = thingFor(e.name, 1);
  t.inMemory = true;
  t.optionalFromMemory = e.optional;
  t.scope = e.scope;
  // Scope module with optional true cannot be both core scope and
  // optional. It is treated as a feature, and the conflict is
  // named in variance. Feature or neighbor with optional false is
  // also named, but the stated scope still decides the box.
  t.effectiveScope =
    e.scope === "module" && e.optional ? "feature" : e.scope;
  t.scopeConflict =
    e.scope === "module" && e.optional
      ? "scope module but optional true; treated as feature"
      : (e.scope === "feature" || e.scope === "neighbor") && !e.optional
        ? `scope ${e.scope} but optional false; treated as ${e.scope}`
        : null;
  t.estimates = e.estimates;
}
for (const entry of vendorEntities) {
  for (const o of entry.objects) {
    if (o.kind === "platform" || o.kind === "detail") {
      // Platform and detail objects are not things. A mapped thing
      // name on one is kept in the union so it can be reported,
      // but it never counts as presence. Its kind still counts as
      // vendor evidence about that thing, for the kind check.
      if (o.thing) {
        const t = thingFor(o.thing, 2);
        const vk = t.vendorKinds.get(entry.vendor) ?? new Set<string>();
        vk.add(o.kind);
        t.vendorKinds.set(entry.vendor, vk);
      }
      continue;
    }
    const t = thingFor(o.thing ?? o.object, o.thing ? 2 : 3);
    t.present.add(entry.vendor);
    t.kinds.add(o.kind);
    const vk = t.vendorKinds.get(entry.vendor) ?? new Set<string>();
    vk.add(o.kind);
    t.vendorKinds.set(entry.vendor, vk);
    const names = t.objectNames.get(entry.vendor) ?? [];
    if (!names.includes(o.object)) names.push(o.object);
    t.objectNames.set(entry.vendor, names);
  }
}
if (mainName && !things.has(key(mainName)))
  fail(`"main" names "${mainName}", which no path listed.`);

const coverage = (t: Thing): number =>
  vendors.length === 0 ? 0 : t.present.size / vendors.length;
const kindOf = (t: Thing): string =>
  t.kinds.has("entity") ? "entity" : t.kinds.has("list") ? "list" : "entity";
// The estimate rule. Memory things only; vendor-only and
// request-only things have no estimates and keep kind sorting.
const sortedAsOf = (t: Thing): "entity" | "list" | "platform" => {
  const e = t.estimates;
  if (!e) return kindOf(t) === "list" ? "list" : "entity";
  if (e.fields.length > 0) return "entity";
  if (e.size === "hundreds" || e.size === "thousands") return "platform";
  if (e.change === "rarely" || e.change === "monthly") return "list";
  return "entity";
};
type Classified = Thing & {
  kind: string;
  sortedAs: "entity" | "list" | "platform";
  coverage: number;
  classification: "core" | "part" | "list" | "platform" | "dropped";
  recommendedPart: boolean;
  optionalChecked: number;
  optionalVerified: number;
};
const classified: Classified[] = [...things.values()].map((t) => {
  const cov = coverage(t);
  const kind = kindOf(t);
  const sortedAs = sortedAsOf(t);
  let classification: Classified["classification"];
  if (sortedAs === "list") classification = "list";
  else if (sortedAs === "platform") classification = "platform";
  else if (t.effectiveScope === "neighbor") classification = "part";
  else if (t.requestNamed) classification = "core";
  else if (t.effectiveScope === "module") classification = "core";
  else if (t.effectiveScope === "feature") classification = "part";
  else if (cov >= CORE_COVERAGE) classification = "core";
  else if (cov >= PART_COVERAGE) classification = "part";
  else classification = "dropped";
  const checks = optionalVerification.filter(
    (v) => key(v.thing) === key(t.name),
  );
  return {
    ...t,
    kind,
    sortedAs,
    coverage: cov,
    classification,
    recommendedPart:
      classification === "part" &&
      (cov >= RECOMMENDED_PART_COVERAGE || t.requestNamed),
    optionalChecked: checks.length,
    optionalVerified: checks.filter((v) => v.soldApart).length,
  };
});
const byName = (a: Classified, b: Classified) => a.name.localeCompare(b.name);
const round = (n: number) => Math.round(n * 1000) / 1000;

const core = classified.filter((t) => t.classification === "core");
const parts = classified
  .filter((t) => t.classification === "part")
  .sort(
    (a, b) =>
      Number(b.recommendedPart) - Number(a.recommendedPart) ||
      b.coverage - a.coverage ||
      byName(a, b),
  );
// Parts split by scope. Vendor-only parts have no scope claim;
// they stay with optional entities, marked scope null, rather
// than being promoted to neighboring features without evidence.
const optionalEntities = parts.filter((t) => t.effectiveScope !== "neighbor");
const optionalFeatures = parts.filter((t) => t.effectiveScope === "neighbor");
const partsQuestionCount =
  (optionalEntities.length > 0 ? 1 : 0) +
  (optionalFeatures.length > 0 ? 1 : 0);
const lists = classified.filter((t) => t.classification === "list").sort(byName);
const platform = classified
  .filter((t) => t.classification === "platform")
  .sort(byName);
const dropped = classified
  .filter((t) => t.classification === "dropped")
  .sort(byName);
// Vendor-only singletons: some vendor has it, memory and the request
// never named it, coverage under the part threshold.
const droppedSingletons = dropped.filter(
  (t) => t.present.size > 0 && !t.inMemory && !t.requestNamed,
);

const entitiesWhenRecommended = [
  ...core,
  ...parts.filter((t) => t.recommendedPart),
]
  .sort(
    (a, b) =>
      a.requestOrder - b.requestOrder ||
      b.coverage - a.coverage ||
      byName(a, b),
  )
  .map((t) => t.name);

// Questions from the ways section. Majority of page-confirmed vendor
// answers wins. Even split: most flexible way for the main thing,
// fewest entities for the rest. Entity counts per way are computed:
// field and with need none, own, once and each need the thing,
// template needs a template and the thing.
const wayEntities = (thing: string, w: Way): string[] => {
  switch (w.is) {
    case "field":
    case "with":
      return [];
    case "template":
      return [`${thing} template`, thing];
    default:
      return [thing];
  }
};
const thingByKey = new Map(classified.map((t) => [key(t.name), t]));
const droppedQuestions: string[] = [];
type Question = {
  thing: Classified;
  ways: Way[];
  votes: Map<string, string[]>;
  noneVendors: string[];
  best: Way;
  tie: boolean;
  settled: boolean;
};
const questionsAll: Question[] = [];
for (const entry of waysSection) {
  const thing = thingByKey.get(key(entry.thing));
  if (!thing) {
    droppedQuestions.push(entry.thing);
    warnings.push(
      `ways for "${entry.thing}" ignored: no path listed that thing.`,
    );
    continue;
  }
  if (
    thing.classification === "dropped" ||
    thing.classification === "list" ||
    thing.classification === "platform"
  ) {
    droppedQuestions.push(thing.name);
    continue;
  }
  const votes = new Map<string, string[]>(entry.ways.map((w) => [w.is, []]));
  const noneVendors: string[] = [];
  for (const a of entry.answers) {
    if (a.way === "none") noneVendors.push(a.vendor);
    else votes.get(a.way)?.push(a.vendor);
  }
  const top = Math.max(0, ...entry.ways.map((w) => votes.get(w.is)!.length));
  const leaders = entry.ways.filter((w) => votes.get(w.is)!.length === top);
  const isMain = mainName !== undefined && key(thing.name) === key(mainName);
  const best =
    top === 0
      ? entry.ways[0]
      : [...leaders].sort((a, b) =>
          isMain
            ? WAYS.indexOf(a.is) - WAYS.indexOf(b.is)
            : wayEntities(thing.name, a).length -
                wayEntities(thing.name, b).length ||
              entry.ways.indexOf(a) - entry.ways.indexOf(b),
        )[0];
  // Settled: every vendor answered on a page, all the same way,
  // at least MIN_AGREE of them, and no vendor lacks the thing.
  const settled =
    entry.answers.length >= vendors.length &&
    noneVendors.length === 0 &&
    leaders.length === 1 &&
    top >= MIN_AGREE &&
    top === entry.answers.length;
  questionsAll.push({
    thing,
    ways: entry.ways,
    votes,
    noneVendors,
    best,
    tie: top > 0 && leaders.length > 1,
    settled,
  });
}
const ranked = questionsAll
  .filter((q) => !q.settled)
  .sort((a, b) => {
    const aMain = mainName && key(a.thing.name) === key(mainName) ? 0 : 1;
    const bMain = mainName && key(b.thing.name) === key(mainName) ? 0 : 1;
    return (
      aMain - bMain ||
      b.thing.coverage - a.thing.coverage ||
      a.thing.name.localeCompare(b.thing.name)
    );
  });
const room = Math.max(0, MAX_QUESTIONS - partsQuestionCount);
const asked = ranked.slice(0, room);
const pastLimit = ranked.slice(room);

const questionOut = (q: Question) => ({
  about: q.thing.name,
  recommended: q.best.label,
  evenly_split: q.tie,
  answers: [q.best, ...q.ways.filter((w) => w !== q.best)].map((w) => ({
    answer: w.label,
    is: w.is,
    ...(w.with ? { with: w.with } : {}),
    entities: wayEntities(q.thing.name, w),
    vendors: q.votes.get(w.is)!,
  })),
  ...(q.noneVendors.length ? { vendors_without_it: q.noneVendors } : {}),
});

// Variance: disagreement per source, named, never blended away.
const optionalClaims = classified
  .filter((t) => t.optionalFromMemory === true)
  .sort(byName)
  .map((t) => {
    const contradicted = t.optionalChecked - t.optionalVerified;
    const status =
      t.optionalChecked === 0
        ? "unverified"
        : t.optionalVerified > contradicted
          ? "confirmed"
          : contradicted > t.optionalVerified
            ? "contradicted"
            : "mixed";
    return {
      thing: t.name,
      status,
      checked: t.optionalChecked,
      sold_apart_or_left_out: t.optionalVerified,
      included: contradicted,
    };
  });
const optionalSurprises = classified
  .filter((t) => t.optionalFromMemory !== true && t.optionalVerified > 0)
  .sort(byName)
  .map((t) => ({
    thing: t.name,
    in_memory: t.inMemory,
    checked: t.optionalChecked,
    sold_apart_or_left_out: t.optionalVerified,
  }));

// Scope check: packaging evidence against memory scope. A
// neighbor is expected sold apart or left out. A feature or module
// thing is expected included. Majority decides confirmed or
// contradicted; an even split is mixed and no check is unverified.
// The evidence never moves a thing: scope decides the box, and a
// contradiction is reported for the reader to judge. Note the
// evidence field joins sold apart and left out, so it cannot tell
// an optional feature left out of a simple setup from a neighbor
// sold apart.
const scopeClaims = classified
  .filter((t) => t.inMemory)
  .sort(byName)
  .map((t) => {
    const included = t.optionalChecked - t.optionalVerified;
    const expectedSoldApart = t.effectiveScope === "neighbor";
    const status =
      t.optionalChecked === 0
        ? "unverified"
        : t.optionalVerified === included
          ? "mixed"
          : (t.optionalVerified > included) === expectedSoldApart
            ? "confirmed"
            : "contradicted";
    return {
      thing: t.name,
      scope: t.scope,
      effective_scope: t.effectiveScope,
      status,
      checked: t.optionalChecked,
      sold_apart_or_left_out: t.optionalVerified,
      included,
    };
  });
const scopeConfirmed = scopeClaims.filter((c) => c.status === "confirmed");
const scopeContradicted = scopeClaims.filter(
  (c) => c.status === "contradicted",
);
const scopeConflicts = classified
  .filter((t) => t.scopeConflict)
  .sort(byName)
  .map((t) => ({
    thing: t.name,
    scope: t.scope,
    effective_scope: t.effectiveScope,
    optional_from_memory: t.optionalFromMemory,
    conflict: t.scopeConflict,
  }));

// Kind check: vendor kinds against the estimate rule, memory
// things only. Detail objects are fields or settings, not a kind
// claim, so they neither confirm nor contradict. A thing can be
// in both lists when vendors split.
const kindConfirmed: { thing: string; sorted_as: string; vendors: string[] }[] =
  [];
const kindContradicted: {
  thing: string;
  sorted_as: string;
  vendor_kinds: Record<string, string[]>;
}[] = [];
for (const t of [...classified].filter((x) => x.inMemory).sort(byName)) {
  const agreeing: string[] = [];
  const disagreeing: Record<string, string[]> = {};
  for (const v of vendors) {
    const kinds = [...(t.vendorKinds.get(v) ?? [])].filter(
      (k) => k !== "detail",
    );
    if (kinds.length === 0) continue;
    if (kinds.every((k) => k === t.sortedAs)) agreeing.push(v);
    else disagreeing[v] = kinds.sort();
  }
  if (agreeing.length > 0)
    kindConfirmed.push({ thing: t.name, sorted_as: t.sortedAs, vendors: agreeing });
  if (Object.keys(disagreeing).length > 0)
    kindContradicted.push({
      thing: t.name,
      sorted_as: t.sortedAs,
      vendor_kinds: disagreeing,
    });
}

const partOut = (t: Classified) => ({
  part: t.name,
  scope: t.scope,
  effective_scope: t.effectiveScope,
  recommended: t.recommendedPart,
  coverage: round(t.coverage),
  in_memory: t.inMemory,
  optional_from_memory: t.optionalFromMemory,
  request_named: t.requestNamed,
});

console.log(
  JSON.stringify(
    {
      status: "done",
      request: requestText,
      ...(mainName ? { main: thingByKey.get(key(mainName))!.name } : {}),
      vendors,
      question_count: partsQuestionCount + asked.length,
      entities_when_recommended: entitiesWhenRecommended,
      lists: lists.map((t) => ({
        name: t.name,
        scope: t.scope,
        effective_scope: t.effectiveScope,
        sorted_as: t.sortedAs,
        size: t.estimates?.size ?? null,
        fields: t.estimates?.fields ?? null,
        change: t.estimates?.change ?? null,
        coverage: round(t.coverage),
        vendors_present: vendors.filter((v) => t.present.has(v)),
      })),
      platform: platform.map((t) => ({
        name: t.name,
        scope: t.scope,
        effective_scope: t.effectiveScope,
        sorted_as: t.sortedAs,
        size: t.estimates?.size ?? null,
        fields: t.estimates?.fields ?? null,
        change: t.estimates?.change ?? null,
        coverage: round(t.coverage),
        vendors_present: vendors.filter((v) => t.present.has(v)),
      })),
      optional_entities: optionalEntities.map(partOut),
      optional_features: optionalFeatures.map(partOut),
      questions: asked.map(questionOut),
      settled_facts: questionsAll
        .filter((q) => q.settled)
        .map((q) => ({
          about: q.thing.name,
          fact: q.best.label,
          vendors: q.votes.get(q.best.is)!,
        })),
      past_the_limit: pastLimit.map((q) => ({
        ...questionOut(q),
        answer: q.best.label,
      })),
      dropped_singletons: droppedSingletons.map((t) => ({
        name: t.name,
        coverage: round(t.coverage),
        vendors_present: vendors.filter((v) => t.present.has(v)),
      })),
      things: [...classified].sort(byName).map((t) => ({
        name: t.name,
        kind: t.kind,
        sorted_as: t.sortedAs,
        size: t.estimates?.size ?? null,
        fields: t.estimates?.fields ?? null,
        change: t.estimates?.change ?? null,
        classification: t.classification,
        in_memory: t.inMemory,
        optional_from_memory: t.optionalFromMemory,
        scope: t.scope,
        effective_scope: t.effectiveScope,
        scope_conflict: t.scopeConflict,
        request_named: t.requestNamed,
        vendors_present: vendors.filter((v) => t.present.has(v)),
        vendors_absent: vendors.filter((v) => !t.present.has(v)),
        coverage: round(t.coverage),
        optional_checked: t.optionalChecked,
        optional_verified_count: t.optionalVerified,
        object_names: Object.fromEntries(
          vendors
            .filter((v) => t.objectNames.has(v))
            .map((v) => [v, t.objectNames.get(v)!]),
        ),
      })),
      variance: {
        memory_only: classified
          .filter((t) => t.inMemory && t.present.size === 0)
          .sort(byName)
          .map((t) => t.name),
        vendor_only: classified
          .filter((t) => !t.inMemory && !t.requestNamed && t.present.size > 0)
          .sort(byName)
          .map((t) => ({
            name: t.name,
            classification: t.classification,
            coverage: round(t.coverage),
          })),
        optional_claims: optionalClaims,
        optional_surprises: optionalSurprises,
        scope_claims: scopeClaims,
        scope_confirmed: scopeConfirmed,
        scope_contradicted: scopeContradicted,
        scope_conflicts: scopeConflicts,
        vendors_dropped_by_verification: droppedVendors,
        kind_confirmed: kindConfirmed,
        kind_contradicted: kindContradicted,
        mixed_kinds: classified
          .filter((t) => t.kinds.size > 1)
          .sort(byName)
          .map((t) => t.name),
        dropped_questions: droppedQuestions,
      },
      warnings,
    },
    null,
    2,
  ),
);
