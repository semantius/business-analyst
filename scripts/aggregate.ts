// Aggregates one multi-path research file into a completeness
// report, features with their entities, questions and a variance
// report.
//
// The domain model is two levels, written from memory before
// search: features hold entities and lists. Exactly one feature
// is the core feature, the main job. Optional features are
// optional capabilities inside this domain. Neighboring domains
// are separate domains with a boundary and handoff, not
// optional features. The build creates
// one Semantius module from the chosen features; the word for
// that build target is the only place the domain model uses it.
// A feature without entities does not exist. Each feature
// names its defining entities, without which it does not exist.
// Research checks the model; it does not discover it from zero
// each run.
//
// The research paths each write one section of research.json and
// never edit another path's section:
//   request               what the user asked, and the things and
//                         features it names
//   memory_features       features from memory, before any search
//   neighboring_domains   candidate jobs classified outside this
//                         domain, with boundary and handoff; no
//                         entities are modeled inside them
//   memory_entities       entities and lists inside those features,
//                         with fixed bands, shared-use and
//                         ownership check, and modeling choices
//   memory_vendors        vendors from model memory, before search
//   vendor_verification   search check: each vendor still exists?
//   vendor_entities       one entry per vendor, from that vendor's
//                         own object list or data model page
//   optional_verification search check of packaging claims, per
//                         feature or neighboring domain
//   ways                  vendor answers only, for the choices the
//                         memory path already wrote
//
// This script is the aggregation path. It is deterministic code,
// no judgment: same research.json in, same result out. Where the
// sources disagree, the disagreement is reported in "variance"
// instead of being blended away.
//
// Boundary step before entities and questions: every candidate
// job from domain knowledge is a core feature, an optional
// feature inside this domain, or a neighboring domain. A
// neighboring domain has its own job, users, lifecycle,
// vendors or market, and entities, with a clear handoff from
// this domain. Sold separately is evidence, not the verdict.
// Neighboring domains are not optional features and carry no
// entities here. Boundary entities and results this domain
// stores belong to the core or optional feature that uses them.
// Packaging evidence checks the classification and notes
// contradictions; it never moves a feature or neighboring
// domain by itself. If the request names a neighboring domain,
// scope expands to a separate domain model for it; it is never
// silently absorbed as an optional feature, and no question is
// counted for it in this domain.
//
// No boxes and no optional mark per entity. Optional means the
// feature is optional. The core feature is always built with its
// entities and lists. An optional feature is yes or no, with its
// entities and lists inside. Every entity and list belongs to
// exactly one feature.
// Vendor-only and request-only things belong to no feature.
// They are candidates named in completeness, never blended into
// the model or built until memory assigns them a feature.
//
// Fixed bands for memory things:
//   size     up_to_20 or more_than_20 values in a mid-sized org
//   fields   name_only or own_fields, with common field names
//   added_by never, admin, or users during daily work
//   list     up_to_20, name_only, added_by never or admin
//   platform more_than_20, name_only: the tag case
//   entity   everything else. Anything users add during work is
//            an entity even when small, never a list.
// Vendor kinds confirm or contradict the band rule; they never
// sort memory things. Feature membership and the band rule
// decide, and a vendor contradiction is only noted, unless the
// request names the thing: then the request wins over the band
// sort and a list or label is built as an entity in its
// feature.
//
// Shared-use and ownership check, before search, for every
// memory thing: is it used by other domains, which domain owns
// it, and is it the same identity across domains? A shared
// reference entity keeps one identity across domains, such as
// Department or Location. Shared means same entity identity
// and same kind reused across domains, owner maintains it, and
// changes propagate to every domain that links to it. Not
// shared merely because another domain reads it, receives a
// handoff, or the same person or thing changes role or
// lifecycle. Candidate is recruiting-owned; Employee is an
// HR-owned successor linked at handoff. A shared Person would
// be a separate identity if modeled. Shared identity forces
// entity even when bands sort list or platform. Feature placement stays
// exactly one feature for scope; ownership is separate. The
// build reuses the existing entity in the instance when present,
// creates the shared entity when absent, links to it, and never
// copies list values into this module. Consistency step before
// questions: feature membership, defining entities, bands,
// shared identity and the request decide which entities exist.
// Modeling answers that turn an entity into a field, mark,
// source value or another entity are removed and named, because
// they duplicate the feature yes or no question. Only shape
// answers that keep the entity can be asked. Vendor kind
// contradiction is noted; the shared rule decides. Packaging evidence checks classification claims: an
// optional feature or neighboring domain is expected sold apart
// or left out, the core feature is expected included. It never
// moves a thing, a feature, or a neighboring domain.
// An optional feature is recommended when the request names it
// or a thing in it, or when its coverage, the highest coverage
// among its entities, is at least 40%. Coverage counts verified
// vendors only.
//
// There is no question cap. Completeness comes first, then the
// optional features yes or no decision, and every open shape
// choice. A choice is settled when at least three vendors were
// checked on shape and every checked vendor agrees.

import { readFileSync } from "node:fs";

const CANDIDATE_COVERAGE = 0.2;
const RECOMMENDED_COVERAGE = 0.4;
// Vendors that must agree on a page before a choice is a settled fact.
const MIN_AGREE = 3;
// From most to least flexible. Decides an even split on the main thing.
const WAYS = ["template", "each", "own", "once", "with", "field"];
const KINDS = ["entity", "list", "platform", "detail"];
const SIZES = ["up_to_20", "more_than_20"];
const FIELDS_KINDS = ["name_only", "own_fields"];
const ADDED_BY = ["never", "admin", "users"];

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
  "memory_features",
  "neighboring_domains",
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
  err(`request: "named" must be an array of thing and feature names.`);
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

// Memory paths. Features first, then the entities and lists
// inside them: the two-level domain model, with fixed bands and
// the fixed set of modeling choices, all written from domain
// knowledge before search. Research checks it later.
const memoryFeatures = arr("memory_features").map((o, i) => {
  const at = `memory_features entry ${i + 1}`;
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  const definingEntities: string[] = [];
  if (!("defining_entities" in o))
    err(`${namedAt}: missing "defining_entities".`);
  else if (!Array.isArray(o.defining_entities) || o.defining_entities.length === 0)
    err(`${namedAt}: "defining_entities" must name at least one entity.`);
  else {
    for (const entity of o.defining_entities) {
      if (typeof entity === "string" && entity.trim()) {
        if (definingEntities.some((x) => key(x) === key(entity)))
          err(`${namedAt}: "defining_entities" lists "${entity.trim()}" twice.`);
        else definingEntities.push(entity.trim());
      } else
        err(`${namedAt}: every "defining_entities" entry must be a non-empty string.`);
    }
  }
  return {
    name,
    optional: bool(o, "optional", namedAt),
    job: str(o, "job", namedAt),
    leaveOut: str(o, "leave_out", namedAt),
    definingEntities,
    note: str(o, "note", namedAt, false) || undefined,
  };
});
const featureByKey = new Map(memoryFeatures.map((f) => [key(f.name), f]));
const coreFeatures = memoryFeatures.filter((f) => !f.optional);
if (memoryFeatures.length === 0) err(`"memory_features" is empty.`);
if (coreFeatures.length !== 1)
  err(
    `"memory_features" must hold exactly one core feature ` +
      `(optional false); it holds ${coreFeatures.length}.`,
  );
// Boundary step: candidate jobs that are neighboring domains sit
// in their own section, never in memory_features as optional
// features. Each one names its job, where this domain ends, and
// what crosses the boundary. No entities are modeled inside a
// neighboring domain; boundary entities and results this domain
// stores belong to the feature that uses them.
const neighboringDomains = arr("neighboring_domains").map((o, i) => {
  const at = `neighboring_domains entry ${i + 1}`;
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  if ("entities" in o || "lists" in o)
    err(
      `${namedAt}: neighboring domains carry no entities or lists ` +
        `in this domain model. Boundary entities belong to the ` +
        `core or optional feature that uses them.`,
    );
  if ("optional" in o)
    err(
      `${namedAt}: a neighboring domain is not an optional ` +
        `feature, so it has no "optional" mark.`,
    );
  return {
    name,
    job: str(o, "job", namedAt),
    boundary: str(o, "boundary", namedAt),
    handoff: str(o, "handoff", namedAt),
    note: str(o, "note", namedAt, false) || undefined,
  };
});
const neighboringByKey = new Map(
  neighboringDomains.map((d) => [key(d.name), d]),
);
for (const d of neighboringDomains) {
  if (featureByKey.has(key(d.name)))
    err(
      `"${d.name}" is listed as both a feature and a neighboring ` +
        `domain. Classify each candidate job once.`,
    );
}
type Bands = {
  size: string;
  fields: string;
  commonFields: string[];
  addedBy: string;
};
type Choice = { is: string; label: string; with?: string };
const memoryEntities = arr("memory_entities").map((o, i) => {
  const at = `memory_entities entry ${i + 1}`;
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  // Feature membership replaces the old scope field. A file
  // written with scope is an error naming it, never silently
  // converted: scope said which job a thing belonged to, but a
  // feature without its entities does not exist, so the model
  // now names the feature and lists what it holds.
  if ("optional" in o)
    err(
      `${namedAt}: "optional" is removed from entities. Optional ` +
        `means the feature is optional; put the thing in an ` +
        `optional feature, or in the core feature where it is ` +
        `always built.`,
    );
  if ("scope" in o)
    err(
      `${namedAt}: "scope" is removed; name the feature this ` +
        `thing belongs to in "feature", and list that feature ` +
        `in "memory_features".`,
    );
  const featureRaw = str(o, "feature", namedAt);
  const feature = featureByKey.get(key(featureRaw));
  if (featureRaw && !feature && neighboringByKey.has(key(featureRaw)))
    err(
      `${namedAt}: "feature" names neighboring domain ` +
        `"${featureRaw}". Entities are not modeled inside a ` +
        `neighboring domain; a boundary entity belongs to the ` +
        `core or optional feature that uses it.`,
    );
  else if (featureRaw && !feature)
    err(
      `${namedAt}: "feature" names "${featureRaw}", which ` +
        `"memory_features" does not list.`,
    );
  // Fixed bands are required. A file written with free estimates,
  // or before bands existed, is an error naming what is missing,
  // never silently sorted by vendor kinds again.
  const band = (field: string, values: string[]): string => {
    if (!(field in o)) {
      err(`${namedAt}: missing band "${field}".`);
      return "";
    }
    if (typeof o[field] === "string" && values.includes(low(o[field])))
      return low(o[field]);
    err(`${namedAt}: "${field}" must be one of ${values.join(", ")}.`);
    return "";
  };
  const size = band("size", SIZES);
  const fieldsKind = band("fields", FIELDS_KINDS);
  const addedBy = band("added_by", ADDED_BY);
  if ("change" in o)
    err(
      `${namedAt}: "change" is a free estimate; use band "added_by" ` +
        `(never, admin, users).`,
    );
  const commonFields: string[] = [];
  if (o.common_fields !== undefined) {
    if (!Array.isArray(o.common_fields))
      err(`${namedAt}: "common_fields" must be an array of field names.`);
    else {
      for (const f of o.common_fields) {
        if (typeof f === "string" && f.trim()) {
          if (commonFields.some((x) => key(x) === key(f)))
            err(`${namedAt}: "common_fields" lists "${f.trim()}" twice.`);
          else commonFields.push(f.trim());
        } else
          err(
            `${namedAt}: every "common_fields" entry must be a non-empty string.`,
          );
      }
    }
  }
  if (fieldsKind === "own_fields" && commonFields.length === 0)
    err(
      `${namedAt}: "fields" is "own_fields", so "common_fields" must ` +
        `name the common fields.`,
    );
  if (fieldsKind === "name_only" && commonFields.length > 0)
    err(
      `${namedAt}: "fields" is "name_only" but "common_fields" is not empty.`,
    );
  // Shared-use and ownership check. Every memory thing answers
  // it before search: used by other domains, owned by which
  // domain, same identity across domains. Missing fields are
  // errors, so the check cannot be skipped silently.
  for (const field of ["shared_reference", "owner_domain", "also_used_by"]) {
    if (!(field in o))
      err(`${namedAt}: missing shared check field "${field}".`);
  }
  const sharedReference =
    "shared_reference" in o ? bool(o, "shared_reference", namedAt) : false;
  let ownerDomain: string | null = null;
  if ("owner_domain" in o) {
    if (o.owner_domain === null) ownerDomain = null;
    else if (typeof o.owner_domain === "string" && o.owner_domain.trim())
      ownerDomain = o.owner_domain.trim();
    else
      err(
        `${namedAt}: "owner_domain" must be a non-empty string or null.`,
      );
  }
  const alsoUsedBy: string[] = [];
  if ("also_used_by" in o) {
    if (!Array.isArray(o.also_used_by))
      err(`${namedAt}: "also_used_by" must be an array of domain names.`);
    else {
      for (const domain of o.also_used_by) {
        if (typeof domain === "string" && domain.trim()) {
          if (alsoUsedBy.some((x) => key(x) === key(domain)))
            err(`${namedAt}: "also_used_by" lists "${domain.trim()}" twice.`);
          else alsoUsedBy.push(domain.trim());
        } else
          err(
            `${namedAt}: every "also_used_by" entry must be a non-empty string.`,
          );
      }
    }
  }
  if (sharedReference) {
    if (!ownerDomain)
      err(
        `${namedAt}: "shared_reference" is true, so "owner_domain" ` +
          `must name the domain that owns it.`,
      );
    if (alsoUsedBy.length === 0)
      err(
        `${namedAt}: "shared_reference" is true, so "also_used_by" ` +
          `must name at least one other domain that uses it.`,
      );
  } else {
    if (ownerDomain !== null)
      err(
        `${namedAt}: "shared_reference" is false, so "owner_domain" ` +
          `must be null.`,
      );
    if (alsoUsedBy.length > 0)
      err(
        `${namedAt}: "shared_reference" is false, so "also_used_by" ` +
          `must be empty.`,
      );
  }
  // Modeling choices, fixed set from domain knowledge, usual way
  // first. Optional per thing: a thing with no genuine choice
  // carries none. Vendor answers later reference these choices;
  // research never invents the choice set.
  const choices: Choice[] = [];
  if (o.choices !== undefined) {
    if (!Array.isArray(o.choices) || o.choices.length < 2) {
      err(`${namedAt}: "choices" must list at least two choices.`);
    } else {
      for (const [j, raw] of o.choices.entries()) {
        const cat = `${namedAt} choice ${j + 1}`;
        if (!isObj(raw)) {
          err(`${cat} must be an object.`);
          continue;
        }
        const is = low(raw.is);
        if (!WAYS.includes(is))
          err(`${cat}: "is" must be one of ${WAYS.join(", ")}.`);
        const label = str(raw, "label", cat);
        const withName = str(raw, "with", cat, false) || undefined;
        if (is === "with" && !withName)
          err(`${cat}: choice "with" must name the other thing in "with".`);
        if (is !== "with" && withName)
          err(`${cat}: "with" only belongs on a choice with "is": "with".`);
        choices.push({ is, label, ...(withName ? { with: withName } : {}) });
      }
      if (new Set(choices.map((c) => c.is)).size !== choices.length)
        err(`${namedAt}: two choices have the same "is".`);
      if (new Set(choices.map((c) => key(c.label))).size !== choices.length)
        err(`${namedAt}: two choices have the same label.`);
    }
  }
  return {
    name,
    feature: feature?.name ?? featureRaw,
    bands: { size, fields: fieldsKind, commonFields, addedBy } as Bands,
    sharedReference,
    ownerDomain,
    alsoUsedBy,
    choices,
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
dupCheck(memoryFeatures.map((f) => f.name), "memory_features");
dupCheck(neighboringDomains.map((d) => d.name), "neighboring_domains");
dupCheck(memoryEntities.map((e) => e.name), "memory_entities");
// A feature without entities does not exist. Lists and platform
// labels inside it do not save it: at least one thing must sort
// as an entity by the band rule, be a shared reference entity,
// or be named by the request, which wins over the band sort.
const memoryBandSortedAs = (e: (typeof memoryEntities)[number]) => {
  if (e.sharedReference) return "entity";
  if (named.some((n) => key(n) === key(e.name))) return "entity";
  if (e.bands.fields === "own_fields") return "entity";
  if (e.bands.size === "more_than_20") return "platform";
  if (e.bands.addedBy === "users") return "entity";
  return "list";
};
for (const f of memoryFeatures) {
  const inside = memoryEntities.filter(
    (e) => key(e.feature) === key(f.name),
  );
  const entities = inside.filter((e) => memoryBandSortedAs(e) === "entity");
  if (entities.length === 0)
    err(
      `memory_features ("${f.name}"): feature has no entities. ` +
        `A feature without entities does not exist; list its ` +
        `entities in "memory_entities" or drop the feature.`,
    );
  for (const defining of f.definingEntities) {
    const entity = memoryEntities.find((e) => key(e.name) === key(defining));
    if (!entity)
      err(
        `memory_features ("${f.name}"): defining entity "${defining}" ` +
          `is not listed in "memory_entities".`,
      );
    else if (key(entity.feature) !== key(f.name))
      err(
        `memory_features ("${f.name}"): defining entity "${defining}" ` +
          `belongs to feature "${entity.feature}", not this feature.`,
      );
    else if (memoryBandSortedAs(entity) !== "entity")
      err(
        `memory_features ("${f.name}"): defining entity "${defining}" ` +
          `does not sort as an entity. A defining entity is an entity ` +
          `whenever its feature is chosen.`,
      );
  }
}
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

// Optional verification path: packaging claims, per feature or
// neighboring domain. This checks the boundary classification:
// optional features and neighboring domains are expected sold
// apart or left out, the core feature is expected included.
// Evidence notes contradictions; it never moves a classification
// by itself. There is no packaging claim per thing.
const optionalVerification: {
  target: string;
  targetKind: "feature" | "neighboring_domain";
  vendor: string;
  soldApart: boolean;
  url: string;
}[] = [];
for (const [i, o] of arr("optional_verification").entries()) {
  const at = `optional_verification entry ${i + 1}`;
  if ("thing" in o)
    err(
      `${at}: packaging is checked per feature or neighboring ` +
        `domain, not per thing. Name it in "feature" or ` +
        `"neighboring_domain".`,
    );
  const hasFeature = "feature" in o;
  const hasNeighbor = "neighboring_domain" in o;
  if (hasFeature === hasNeighbor)
    err(
      `${at}: name exactly one of "feature" or ` +
        `"neighboring_domain".`,
    );
  const targetRaw = hasNeighbor
    ? str(o, "neighboring_domain", at)
    : str(o, "feature", at);
  const feature = hasFeature ? featureByKey.get(key(targetRaw)) : undefined;
  const neighbor = hasNeighbor
    ? neighboringByKey.get(key(targetRaw))
    : undefined;
  if (hasFeature && targetRaw && !feature)
    err(
      `${at}: "feature" names "${targetRaw}", which ` +
        `"memory_features" does not list.`,
    );
  if (hasNeighbor && targetRaw && !neighbor)
    err(
      `${at}: "neighboring_domain" names "${targetRaw}", which ` +
        `"neighboring_domains" does not list.`,
    );
  const targetName = feature?.name ?? neighbor?.name;
  const targetKind = hasNeighbor ? "neighboring_domain" : "feature";
  const rawVendor = str(o, "vendor", at);
  const soldApart = bool(o, "sold_apart_or_left_out", at);
  const url = str(o, "url", at);
  const vendor = resolveVendor(rawVendor);
  const target = `${targetKind.replace("_", " ")} "${targetName ?? targetRaw}"`;
  if (!vendor) {
    if (isDroppedVendor(rawVendor)) {
      warnings.push(
        `optional_verification for ${target} by "${rawVendor}" ignored: vendor dropped.`,
      );
      continue;
    }
    err(`${at}: vendor "${rawVendor}" is not a verified vendor.`);
    continue;
  }
  if (
    targetName &&
    optionalVerification.some(
      (v) =>
        v.vendor === vendor &&
        v.targetKind === targetKind &&
        key(v.target) === key(targetName),
    )
  )
    err(`${at}: two entries for ${target} by "${vendor}".`);
  if (targetName)
    optionalVerification.push({
      target: targetName,
      targetKind,
      vendor,
      soldApart,
      url,
    });
}

// Ways path// Ways path: vendor answers only. The choices themselves live in
// memory_entities, written from domain knowledge before search.
// Each entry answers one memory thing's choices, per vendor, with
// a page. An answer naming a choice memory never wrote is an
// error: research checks the model, it does not extend it here.
const waysSection: {
  thing: string;
  answers: { vendor: string; way: string; url: string }[];
}[] = [];
for (const [i, o] of arr("ways").entries()) {
  const at = `ways entry ${i + 1}`;
  const thing = str(o, "thing", at);
  if ("ways" in o || "choices" in o)
    err(
      `${at}: choices belong in memory_entities, written before ` +
        `search. This section holds vendor answers only.`,
    );
  const memoryThing = memoryEntities.find((e) => key(e.name) === key(thing));
  if (thing && !memoryThing)
    err(
      `${at}: "${thing}" is not in memory_entities, so it has no ` +
        `choices to answer.`,
    );
  else if (memoryThing && memoryThing.choices.length === 0)
    err(
      `${at}: "${thing}" has no choices in memory_entities to answer.`,
    );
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
      if (
        way !== "none" &&
        memoryThing &&
        !memoryThing.choices.some((c) => c.is === way)
      )
        err(
          `${aat}: "way" "${way}" is not a choice memory wrote for ` +
            `"${thing}", and not "none".`,
        );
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
      if (answers.some((a) => a.vendor === vendor))
        err(`${aat}: two answers for vendor "${vendor}".`);
      answers.push({ vendor, way, url });
    }
  }
  waysSection.push({ thing, answers });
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
  feature: string | null;
  featureOptional: boolean | null;
  requestNamed: boolean;
  requestOrder: number;
  present: Set<string>;
  kinds: Set<string>;
  vendorKinds: Map<string, Set<string>>;
  bands: Bands | null;
  sharedReference: boolean;
  ownerDomain: string | null;
  alsoUsedBy: string[];
  choices: Choice[];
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
      feature: null,
      featureOptional: null,
      requestNamed: false,
      requestOrder: Number.MAX_SAFE_INTEGER,
      present: new Set(),
      kinds: new Set(),
      vendorKinds: new Map(),
      bands: null,
      sharedReference: false,
      ownerDomain: null,
      alsoUsedBy: [],
      choices: [],
      objectNames: new Map(),
    };
    things.set(k, t);
  } else if (priority < t.namePriority) {
    t.name = name;
    t.namePriority = priority;
  }
  return t;
};
// The request may name a feature, a neighboring domain, a thing,
// or a name more than one carries. A feature-only or
// neighboring-domain-only name creates no thing; a shared name
// marks each one it names. Naming a neighboring domain expands
// scope to a separate domain model; it never turns that domain
// into an optional feature here.
const featureRequestOrder = new Map<string, number>();
const neighboringRequestOrder = new Map<string, number>();
named.forEach((name, i) => {
  // Exact name match here, not the plural-insensitive key: a
  // request naming the Quotes feature must not rename or mark
  // the Quote entity inside it, and the reverse. A name both
  // carry exactly marks both.
  const feature = memoryFeatures.find((f) => low(f.name) === low(name));
  if (feature)
    featureRequestOrder.set(
      key(feature.name),
      Math.min(featureRequestOrder.get(key(feature.name)) ?? i, i),
    );
  const neighbor = neighboringDomains.find(
    (d) => low(d.name) === low(name),
  );
  if (neighbor)
    neighboringRequestOrder.set(
      key(neighbor.name),
      Math.min(neighboringRequestOrder.get(key(neighbor.name)) ?? i, i),
    );
  const isThing =
    (!feature && !neighbor) ||
    memoryEntities.some((e) => low(e.name) === low(name));
  if (!isThing) return;
  const t = thingFor(name, 0);
  t.requestNamed = true;
  t.requestOrder = Math.min(t.requestOrder, i);
});
for (const e of memoryEntities) {
  const t = thingFor(e.name, 1);
  const feature = featureByKey.get(key(e.feature))!;
  t.inMemory = true;
  t.feature = feature.name;
  t.featureOptional = feature.optional;
  t.bands = e.bands;
  t.sharedReference = e.sharedReference;
  t.ownerDomain = e.ownerDomain;
  t.alsoUsedBy = e.alsoUsedBy;
  t.choices = e.choices;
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
// The band rule. Memory things only; vendor-only and
// request-only things have no bands and keep kind sorting.
const bandSortedAsOf = (t: Thing): "entity" | "list" | "platform" => {
  const b = t.bands;
  if (!b) return kindOf(t) === "list" ? "list" : "entity";
  if (b.fields === "own_fields") return "entity";
  // name_only from here. Users adding values during work can
  // never be a fixed list: small is an entity, large is a label
  // built as a small entity with only a name.
  if (b.size === "more_than_20") return "platform";
  if (b.addedBy === "users") return "entity";
  return "list";
};
// Shared identity and request both win over the sort. A shared
// reference thing is an entity even when bands sort it as a
// list or platform label, because other domains link to the
// same identity. A thing the request names is built as an
// entity in its feature. The band sort is still reported.
const sortedAsOf = (t: Thing): "entity" | "list" | "platform" =>
  t.sharedReference || t.requestNamed ? "entity" : bandSortedAsOf(t);
type Classified = Thing & {
  kind: string;
  sortedAs: "entity" | "list" | "platform";
  bandSortedAs: "entity" | "list" | "platform";
  coverage: number;
};
const classified: Classified[] = [...things.values()].map((t) => {
  const cov = coverage(t);
  const kind = kindOf(t);
  const sortedAs = sortedAsOf(t);
  return {
    ...t,
    kind,
    sortedAs,
    bandSortedAs: bandSortedAsOf(t),
    coverage: cov,
  };
});
const byName = (a: Classified, b: Classified) => a.name.localeCompare(b.name);
const round = (n: number) => Math.round(n * 1000) / 1000;

// Feature summaries: each feature with the entities and lists it
// holds. Feature coverage is the highest coverage among its
// entities, so a feature products commonly include is
// recommended even when its smaller entities are rare.
type FeatureInfo = {
  name: string;
  optional: boolean;
  note?: string;
  requestNamed: boolean;
  namedDirectly: boolean;
  requestOrder: number;
  coverage: number;
  recommended: boolean;
  inside: Classified[];
  entities: Classified[];
  job: string;
  leaveOut: string;
  definingEntities: string[];
  lists: Classified[];
  platform: Classified[];
  packagingChecked: number;
  packagingSoldApart: number;
};
const featureInfos: FeatureInfo[] = memoryFeatures.map((f) => {
  const inside = classified
    .filter((t) => t.inMemory && key(t.feature ?? "") === key(f.name))
    .sort(byName);
  const entities = inside.filter((t) => t.sortedAs === "entity");
  const cov = Math.max(0, ...entities.map((t) => t.coverage));
  const requestOrder = Math.min(
    featureRequestOrder.get(key(f.name)) ?? Number.MAX_SAFE_INTEGER,
    ...inside.map((t) => t.requestOrder),
  );
  const requestNamed = requestOrder !== Number.MAX_SAFE_INTEGER;
  const checks = optionalVerification.filter(
    (v) => v.targetKind === "feature" && key(v.target) === key(f.name),
  );
  return {
    name: f.name,
    optional: f.optional,
    ...(f.note ? { note: f.note } : {}),
    requestNamed,
    namedDirectly: featureRequestOrder.has(key(f.name)),
    requestOrder,
    coverage: cov,
    recommended: !f.optional || requestNamed || cov >= RECOMMENDED_COVERAGE,
    inside,
    entities,
    job: f.job,
    leaveOut: f.leaveOut,
    definingEntities: f.definingEntities,
    lists: inside.filter((t) => t.sortedAs === "list"),
    platform: inside.filter((t) => t.sortedAs === "platform"),
    packagingChecked: checks.length,
    packagingSoldApart: checks.filter((v) => v.soldApart).length,
  };
});
const featureInfoByKey = new Map(featureInfos.map((f) => [key(f.name), f]));
const coreFeature = featureInfos.find((f) => !f.optional)!;
const optionalFeatureInfos = featureInfos.filter((f) => f.optional);
const recommendedFeatures = featureInfos.filter((f) => f.recommended);
const inRecommendedFeature = (t: Classified): boolean =>
  t.feature !== null &&
  (featureInfoByKey.get(key(t.feature))?.recommended ?? false);

const lists = classified
  .filter((t) => t.inMemory && t.sortedAs === "list")
  .sort(byName);
const platform = classified
  .filter((t) => t.inMemory && t.sortedAs === "platform")
  .sort(byName);
// Vendor-only singletons: some vendor has it, memory and the
// request never named it, coverage under the candidate threshold.
const droppedSingletons = classified
  .filter(
    (t) =>
      t.present.size > 0 &&
      !t.inMemory &&
      !t.requestNamed &&
      t.coverage < CANDIDATE_COVERAGE,
  )
  .sort(byName);

// Recommended path: every entity in the core feature and in
// recommended optional features. Optional means the feature is
// optional, so there is no per-entity recommended mark. Lists
// and platform labels of those features are built beside the
// entity list, never asked about as entities.
const entitiesWhenRecommended = classified
  .filter(
    (t) =>
      t.inMemory && t.sortedAs === "entity" && inRecommendedFeature(t),
  )
  .sort(
    (a, b) =>
      a.requestOrder - b.requestOrder ||
      b.coverage - a.coverage ||
      byName(a, b),
  )
  .map((t) => t.name);
const listsWhenRecommended = lists
  .filter((t) => t.inMemory && inRecommendedFeature(t))
  .map((t) => t.name);
const platformWhenRecommended = platform
  .filter((t) => t.inMemory && inRecommendedFeature(t))
  .map((t) => t.name);

// Consistency step before questions. The feature model and the
// band and shared rules already decide which entities exist:
// core entities always, optional feature entities when that
// feature is chosen, defining entities whenever their feature
// exists, shared entities by identity, lists and platform
// labels by sorting. A modeling choice may only decide shape
// inside that model. An answer that turns an entity into a
// field, a mark, a source value or the same entity as another
// thing reopens existence and duplicates the feature yes or no
// question in weaker form, so it is removed and named. Vendor
// answers using a removed way are evidence that vendor lacks
// the feature or entity, not votes on shape. Genuine shape
// answers that keep the entity, such as defined once, in
// templates or separately each time, remain questions unless
// settled: at least MIN_AGREE vendors checked on shape and
// every checked vendor agrees. No cap: ranking is presentation
// order only, main first, then disagreement, then coverage.
const choiceEntities = (thing: string, c: Choice): string[] => {
  switch (c.is) {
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
const answersByThing = new Map(
  waysSection.map((w) => [key(w.thing), w.answers]),
);
const definingEntityKeys = new Set(
  memoryFeatures.flatMap((f) => f.definingEntities.map((name) => key(name))),
);
const choicesNotAsked: string[] = [];
const choicesNotAskedSharedReference: string[] = [];
const choicesNotAskedFeatureExistence: string[] = [];
const choicesNotAskedEntityExistence: string[] = [];
const removedChoiceAnswers: {
  thing: string;
  feature: string | null;
  answer: string;
  is: string;
  decided_by: string;
}[] = [];
type Question = {
  thing: Classified;
  choices: Choice[];
  votes: Map<string, string[]>;
  noneVendors: string[];
  checked: number;
  best: Choice;
  tie: boolean;
  settled: boolean;
  settledWay: string | null;
  disagreement: number;
};
const questionsAll: Question[] = [];
for (const thing of classified.filter((t) => t.choices.length > 0)) {
  if (thing.sortedAs === "list" || thing.sortedAs === "platform") {
    choicesNotAsked.push(thing.name);
    continue;
  }
  const defining = definingEntityKeys.has(key(thing.name));
  const removed = thing.choices.filter(
    (c) => c.is === "field" || c.is === "with",
  );
  const choices = thing.choices.filter(
    (c) => c.is !== "field" && c.is !== "with",
  );
  const decidedBy = defining
    ? "feature_existence"
    : thing.sharedReference
      ? "shared_reference_rule"
      : thing.requestNamed
        ? "request"
        : "band_and_feature_rule";
  for (const c of removed)
    removedChoiceAnswers.push({
      thing: thing.name,
      feature: thing.feature,
      answer: c.label,
      is: c.is,
      decided_by: decidedBy,
    });
  if (choices.length < 2) {
    if (removed.length > 0) {
      if (defining) choicesNotAskedFeatureExistence.push(thing.name);
      else if (thing.sharedReference)
        choicesNotAskedSharedReference.push(thing.name);
      else choicesNotAskedEntityExistence.push(thing.name);
    }
    continue;
  }
  const answers = answersByThing.get(key(thing.name)) ?? [];
  const votes = new Map<string, string[]>(choices.map((c) => [c.is, []]));
  const noneVendors: string[] = [];
  for (const a of answers) {
    if (a.way === "none" || a.way === "field" || a.way === "with")
      noneVendors.push(a.vendor);
    else votes.get(a.way)?.push(a.vendor);
  }
  const checked = choices.reduce(
    (sum, c) => sum + votes.get(c.is)!.length,
    0,
  );
  const counts = choices.map((c) => votes.get(c.is)!.length);
  const top = Math.max(0, ...counts);
  const leaders = choices.filter(
    (c) => votes.get(c.is)!.length === top && top > 0,
  );
  const tie = top > 0 && leaders.length > 1;
  const isMain = mainName !== undefined && key(thing.name) === key(mainName);
  const best =
    checked === 0
      ? choices[0]
      : [...leaders].sort((a, b) =>
          isMain
            ? WAYS.indexOf(a.is) - WAYS.indexOf(b.is)
            : choiceEntities(thing.name, a).length -
                choiceEntities(thing.name, b).length ||
              choices.indexOf(a) - choices.indexOf(b),
        )[0];
  const settledWay =
    checked >= MIN_AGREE && top === checked ? leaders[0].is : null;
  questionsAll.push({
    thing,
    choices,
    votes,
    noneVendors,
    checked,
    best,
    tie,
    settled: settledWay !== null,
    settledWay,
    disagreement: checked === 0 ? 0 : checked - top,
  });
}
const asked = questionsAll
  .filter((q) => !q.settled)
  .sort((a, b) => {
    const aMain = mainName && key(a.thing.name) === key(mainName) ? 0 : 1;
    const bMain = mainName && key(b.thing.name) === key(mainName) ? 0 : 1;
    return (
      aMain - bMain ||
      b.disagreement - a.disagreement ||
      b.thing.coverage - a.thing.coverage ||
      a.thing.name.localeCompare(b.thing.name)
    );
  });

const questionOut = (q: Question) => ({
  about: q.thing.name,
  feature: q.thing.feature,
  recommended: q.best.label,
  evenly_split: q.tie,
  vendors_checked: q.checked,
  answers: [q.best, ...q.choices.filter((c) => c !== q.best)].map((c) => ({
    answer: c.label,
    is: c.is,
    ...(c.with ? { with: c.with } : {}),
    entities: choiceEntities(q.thing.name, c),
    vendors: q.votes.get(c.is)!,
  })),
  ...(q.noneVendors.length
    ? {
        vendors_without_the_entity: q.noneVendors,
      }
    : {}),
});

// Variance: disagreement per source, named, never blended away.
// Classification check: packaging evidence against memory
// features and neighboring domains. An optional feature or
// neighboring domain is expected sold apart or left out. The
// core feature is expected included. Majority decides confirmed
// or contradicted; an even split is mixed and no check is
// unverified. The evidence never moves a classification:
// boundary classification decides, and a contradiction is
// reported for the reader to judge. Note the evidence field
// joins sold apart and left out, so it cannot tell an optional
// capability left out of a simple setup from a neighboring
// domain sold apart.
const featureClaims = featureInfos.map((f) => {
  const included = f.packagingChecked - f.packagingSoldApart;
  const expectedSoldApart = f.optional;
  const status =
    f.packagingChecked === 0
      ? "unverified"
      : f.packagingSoldApart === included
        ? "mixed"
        : (f.packagingSoldApart > included) === expectedSoldApart
          ? "confirmed"
          : "contradicted";
  return {
    feature: f.name,
    optional: f.optional,
    core_feature: !f.optional,
    request_named: f.namedDirectly,
    contains_request_named_thing: f.inside.some((t) => t.requestNamed),
    decided_by: "band_and_feature_rule",
    status,
    checked: f.packagingChecked,
    sold_apart_or_left_out: f.packagingSoldApart,
    included,
  };
});
const featureClaimByKey = new Map(
  featureClaims.map((c) => [key(c.feature), c]),
);
const featureConfirmed = featureClaims.filter(
  (c) => c.status === "confirmed",
);
const featureContradicted = featureClaims.filter(
  (c) => c.status === "contradicted",
);
const neighboringDomainClaims = neighboringDomains.map((d) => {
  const checks = optionalVerification.filter(
    (v) =>
      v.targetKind === "neighboring_domain" &&
      key(v.target) === key(d.name),
  );
  const soldApart = checks.filter((v) => v.soldApart).length;
  const included = checks.length - soldApart;
  const status =
    checks.length === 0
      ? "unverified"
      : soldApart === included
        ? "mixed"
        : soldApart > included
          ? "confirmed"
          : "contradicted";
  return {
    neighboring_domain: d.name,
    request_named: neighboringRequestOrder.has(key(d.name)),
    decided_by: "boundary_classification",
    status,
    checked: checks.length,
    sold_apart_or_left_out: soldApart,
    included,
  };
});
const neighboringClaimByKey = new Map(
  neighboringDomainClaims.map((c) => [key(c.neighboring_domain), c]),
);
const neighboringConfirmed = neighboringDomainClaims.filter(
  (c) => c.status === "confirmed",
);
const neighboringContradicted = neighboringDomainClaims.filter(
  (c) => c.status === "contradicted",
);
const neighboringDomainsOut = neighboringDomains.map((d) => {
  const claim = neighboringClaimByKey.get(key(d.name))!;
  return {
    name: d.name,
    job: d.job,
    boundary: d.boundary,
    handoff: d.handoff,
    ...(d.note ? { note: d.note } : {}),
    request_named: neighboringRequestOrder.has(key(d.name)),
    separate_domain_model_required: neighboringRequestOrder.has(
      key(d.name),
    ),
    entities: [] as string[],
    lists: [] as string[],
    packaging: {
      status: claim.status,
      checked: claim.checked,
      sold_apart_or_left_out: claim.sold_apart_or_left_out,
      included: claim.included,
    },
  };
});

// Kind check: vendor kinds against the band rule, memory
// things only. Shared reference things are checked against the
// shared rule instead: vendor entity confirms, vendor list or
// platform contradicts and is noted, shared identity decides.
// Detail objects are fields or settings, not a kind claim, so
// they neither confirm nor contradict. A thing can be in both
// lists when vendors split.
const kindConfirmed: {
  thing: string;
  sorted_as: string;
  vendors: string[];
}[] = [];
const kindContradicted: {
  thing: string;
  sorted_as: string;
  band_sorted_as: string;
  request_named: boolean;
  shared_reference: boolean;
  decided_by: string;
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
    const expectedKind = t.sharedReference ? "entity" : t.bandSortedAs;
    if (kinds.every((k) => k === expectedKind)) agreeing.push(v);
    else disagreeing[v] = kinds.sort();
  }
  if (agreeing.length > 0)
    kindConfirmed.push({
      thing: t.name,
      sorted_as: t.sharedReference ? "entity" : t.bandSortedAs,
      vendors: agreeing,
    });
  if (Object.keys(disagreeing).length > 0)
    kindContradicted.push({
      thing: t.name,
      sorted_as: t.sortedAs,
      band_sorted_as: t.bandSortedAs,
      request_named: t.requestNamed,
      shared_reference: t.sharedReference,
      // Contradiction is noted only; the rule decides. Shared
      // identity decides shared things, the request decides
      // request-named things, bands and feature decide the rest.
      decided_by: t.sharedReference
        ? "shared_reference_rule"
        : t.requestNamed
          ? "request"
          : "band_and_feature_rule",
      vendor_kinds: disagreeing,
    });
}

const featureOut = (f: FeatureInfo) => ({
  name: f.name,
  optional: f.optional,
  core_feature: !f.optional,
  job: f.job,
  leave_out: f.leaveOut,
  defining_entities: f.definingEntities,
  ...(f.note ? { note: f.note } : {}),
  recommended: f.recommended,
  request_named: f.namedDirectly,
  contains_request_named_thing: f.inside.some((t) => t.requestNamed),
  coverage: round(f.coverage),
  entities: f.entities.map((t) => t.name),
  shared_reference_entities: f.entities
    .filter((t) => t.sharedReference)
    .map((t) => t.name),
  lists: f.lists.map((t) => t.name),
  platform_labels: f.platform.map((t) => t.name),
  counts: {
    things: f.inside.length,
    entities: f.entities.length,
    shared_reference_entities: f.entities.filter((t) => t.sharedReference)
      .length,
    lists: f.lists.length,
    platform_labels: f.platform.length,
  },
  packaging: {
    status: featureClaimByKey.get(key(f.name))!.status,
    checked: f.packagingChecked,
    sold_apart_or_left_out: f.packagingSoldApart,
    included: f.packagingChecked - f.packagingSoldApart,
  },
});
const bandOut = (t: Classified) => ({
  size: t.bands?.size ?? null,
  fields: t.bands?.fields ?? null,
  common_fields: t.bands?.commonFields ?? null,
  added_by: t.bands?.addedBy ?? null,
});

// Question counts, no cap. One optional features yes or no
// decision when optional features exist, and every open modeling
// choice. No optional entities questions: optional means the
// feature is optional. That count is before any answer; modeling
// choices inside a feature the user does not choose are skipped
// and the count drops. The recommended count is the same
// arithmetic on the recommended path, core plus recommended
// optional features.
const optionalFeaturesDecision = optionalFeatureInfos.length > 0 ? 1 : 0;
const modelingWhenRecommended = asked.filter((q) =>
  inRecommendedFeature(q.thing),
).length;
const questionCount = optionalFeaturesDecision + asked.length;
const questionCountWhenRecommended =
  optionalFeaturesDecision + modelingWhenRecommended;

// Completeness, the headline. Every candidate job is accounted
// for as a core feature, an optional feature, or a neighboring
// domain. Every memory thing is in exactly one feature, and
// every feature holds at least one entity, which validation
// already enforced. Neighboring domains hold no entities here.
// Vendor-only candidates memory missed are named with coverage,
// never blended into the model. Gaps in checking are named:
// memory things no vendor read found, choices no vendor
// answered, packaging claims nobody checked, per feature and
// neighboring domain.
const memoryClassified = classified.filter((t) => t.inMemory);
const sharedReferenceEntities = memoryClassified
  .filter((t) => t.sharedReference)
  .sort(byName)
  .map((t) => ({
    name: t.name,
    feature: t.feature,
    owner_domain: t.ownerDomain,
    also_used_by: t.alsoUsedBy,
    sorted_as: t.sortedAs,
    band_sorted_as: t.bandSortedAs,
  }));
const accounted = memoryClassified.filter((t) => t.feature !== null).length;
const featuresWithoutEntities = featureInfos
  .filter((f) => f.entities.length === 0)
  .map((f) => f.name);
const completeness = {
  candidate_features: featureInfos.length + neighboringDomains.length,
  memory_features: featureInfos.length,
  core_feature: coreFeature.name,
  optional_features: optionalFeatureInfos.map((f) => f.name),
  neighboring_domains: neighboringDomains.map((d) => d.name),
  neighboring_domains_accounted: neighboringDomains.length,
  request_named_neighboring_domains: neighboringDomains
    .filter((d) => neighboringRequestOrder.has(key(d.name)))
    .map((d) => d.name),
  scope_expansion_required: neighboringDomains.some((d) =>
    neighboringRequestOrder.has(key(d.name)),
  ),
  memory_things: memoryClassified.length,
  accounted,
  shared_reference_entities: sharedReferenceEntities.map((t) => t.name),
  shared_reference_count: sharedReferenceEntities.length,
  features_without_entities: featuresWithoutEntities,
  complete:
    accounted === memoryClassified.length &&
    featuresWithoutEntities.length === 0,
  vendor_only_candidates: classified
    .filter((t) => !t.inMemory && !t.requestNamed && t.present.size > 0)
    .sort(byName)
    .map((t) => ({
      name: t.name,
      sorted_as: t.sortedAs,
      coverage: round(t.coverage),
      vendors_present: vendors.filter((v) => t.present.has(v)),
    })),
  request_only: classified
    .filter((t) => t.requestNamed && !t.inMemory)
    .sort(byName)
    .map((t) => t.name),
  request_named_features: featureInfos
    .filter((f) => featureRequestOrder.has(key(f.name)))
    .map((f) => f.name),
  memory_zero_vendor_coverage: memoryClassified
    .filter((t) => t.present.size === 0)
    .sort(byName)
    .map((t) => t.name),
  choices_total:
    questionsAll.length +
    choicesNotAsked.length +
    choicesNotAskedSharedReference.length +
    choicesNotAskedFeatureExistence.length +
    choicesNotAskedEntityExistence.length,
  choices_settled: questionsAll.filter((q) => q.settled).length,
  choices_open: asked.length,
  choices_zero_vendor_answers: questionsAll
    .filter((q) => q.checked === 0)
    .map((q) => q.thing.name)
    .sort(),
  choices_not_asked_list_or_platform: [...choicesNotAsked].sort(),
  choices_not_asked_shared_reference: [
    ...choicesNotAskedSharedReference,
  ].sort(),
  choices_not_asked_feature_existence: [
    ...choicesNotAskedFeatureExistence,
  ].sort(),
  choices_not_asked_entity_existence: [
    ...choicesNotAskedEntityExistence,
  ].sort(),
  removed_choice_answers: removedChoiceAnswers,
  packaging_claims_unchecked: featureClaims
    .filter((c) => c.checked === 0)
    .map((c) => c.feature),
  neighboring_domain_claims_unchecked: neighboringDomainClaims
    .filter((c) => c.checked === 0)
    .map((c) => c.neighboring_domain),
};

const featuresOut = [...featureInfos]
  .sort((a, b) => Number(a.optional) - Number(b.optional))
  .map(featureOut);
const optionalFeaturesOut = [...optionalFeatureInfos]
  .sort(
    (a, b) =>
      Number(b.recommended) - Number(a.recommended) ||
      b.coverage - a.coverage ||
      a.name.localeCompare(b.name),
  )
  .map(featureOut);
console.log(
  JSON.stringify(
    {
      status: "done",
      request: requestText,
      ...(mainName ? { main: thingByKey.get(key(mainName))!.name } : {}),
      vendors,
      completeness,
      features: featuresOut,
      neighboring_domains: neighboringDomainsOut,
      shared_reference_entities: sharedReferenceEntities,
      question_count: questionCount,
      question_count_when_recommended: questionCountWhenRecommended,
      question_breakdown: {
        optional_features: optionalFeaturesDecision,
        neighboring_domains: 0,
        modeling: asked.length,
        modeling_when_recommended: modelingWhenRecommended,
      },
      modeling_question_count: asked.length,
      entities_when_recommended: entitiesWhenRecommended,
      lists_when_recommended: listsWhenRecommended,
      platform_labels_when_recommended: platformWhenRecommended,
      features_when_recommended: recommendedFeatures.map((f) => f.name),
      optional_features: optionalFeaturesOut,
      questions: asked.map(questionOut),
      settled_facts: questionsAll
        .filter((q) => q.settled)
        .map((q) => ({
          about: q.thing.name,
          feature: q.thing.feature,
          fact: q.best.label,
          is: q.settledWay,
          vendors_checked: q.checked,
          vendors: q.votes.get(q.settledWay!)!,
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
        band_sorted_as: t.bandSortedAs,
        ...bandOut(t),
        shared_reference: t.sharedReference,
        owner_domain: t.ownerDomain,
        also_used_by: t.alsoUsedBy,
        choices: t.choices,
        in_memory: t.inMemory,
        feature: t.feature,
        feature_optional: t.featureOptional,
        request_named: t.requestNamed,
        vendors_present: vendors.filter((v) => t.present.has(v)),
        vendors_absent: vendors.filter((v) => !t.present.has(v)),
        coverage: round(t.coverage),
        object_names: Object.fromEntries(
          vendors
            .filter((v) => t.objectNames.has(v))
            .map((v) => [v, t.objectNames.get(v)!]),
        ),
      })),
      variance: {
        contradiction_rule:
          "Boundary classification, feature membership, defining " +
          "entities, the shared reference rule and the band rule decide; vendor " +
          "contradiction is noted only, unless the request names " +
          "the thing, then the request wins over the band sort.",
        memory_only: classified
          .filter((t) => t.inMemory && t.present.size === 0)
          .sort(byName)
          .map((t) => t.name),
        vendor_only: classified
          .filter((t) => !t.inMemory && !t.requestNamed && t.present.size > 0)
          .sort(byName)
          .map((t) => ({
            name: t.name,
            sorted_as: t.sortedAs,
            coverage: round(t.coverage),
          })),
        feature_claims: featureClaims,
        feature_confirmed: featureConfirmed,
        feature_contradicted: featureContradicted,
        neighboring_domain_claims: neighboringDomainClaims,
        neighboring_domain_confirmed: neighboringConfirmed,
        neighboring_domain_contradicted: neighboringContradicted,
        vendors_dropped_by_verification: droppedVendors,
        kind_confirmed: kindConfirmed,
        kind_contradicted: kindContradicted,
        mixed_kinds: classified
          .filter((t) => t.kinds.size > 1)
          .sort(byName)
          .map((t) => t.name),
        choices_not_asked_list_or_platform: [...choicesNotAsked].sort(),
        choices_not_asked_shared_reference: [
          ...choicesNotAskedSharedReference,
        ].sort(),
        choices_not_asked_feature_existence: [
          ...choicesNotAskedFeatureExistence,
        ].sort(),
        choices_not_asked_entity_existence: [
          ...choicesNotAskedEntityExistence,
        ].sort(),
        removed_choice_answers: removedChoiceAnswers,
      },
      warnings,
    },
    null,
    2,
  ),
);
