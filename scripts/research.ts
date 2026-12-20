// Research steps for the business-analyst skill. One JSON file holds the
// research. The agent describes the domain from what it knows: its
// features, one of them core and the others optional, the entities of
// each, and its neighbors. Vendors only confirm: how each handles the
// core entities, and whether it has each optional feature. This script
// checks the file, says which step is next, and at the end works out the
// entity list, the optional features and the questions.
//
// Usage: bun scripts/research.ts <research.json>
// Output: JSON on stdout. "status" is the next step:
//   domain          fill in "scope", "features", "request" and "main"
//   neighbors       name the neighboring systems
//   assign_features say for each optional feature whether it belongs
//                   here or to a neighbor
//   shared          say for each entity other domains use too which
//                   domain owns it and whether it is the same thing
//   vendors         name five to six leading products
//   check_vendors   confirm each vendor by search, enter its "url"
//   from_knowledge  say what each vendor does, from memory
//   object_lists    read the vendors' object lists, add what is missing
//   review_details  look once more at each object filed as a detail
//   verify          check the few answers that decide something
//   done            the result
// Exit 0 = ran, 2 = the file has errors (all of them are listed).
//
// The file:
//   scope      one sentence: where this work starts and where it ends
//   request    { "<words of the request>": "<core entity>" }, one for
//              everything the request names
//   main       the core entity the user's goal turns on
//   features   [{ "name", "core", "entities": [...] }]. Exactly one has
//              "core": true: the entities the work cannot be done
//              without, in the order of the work. The others are
//              optional features of this same work that some companies
//              do without. Every entity is in exactly one feature:
//     name           one thing, the name people in this work use
//     values         how many of them a company has: "few" (up to
//                    about 20) or "many"
//     fields         "name" when it is only a name, "more" when it has
//                    fields of its own
//     added_by       who adds new ones: "nobody" (they are fixed),
//                    "admin" (whoever maintains the system, now and
//                    then) or "users" (people during their daily work)
//     same_for_all   "yes" when everyone uses the same ones, "no" when
//                    each department, job or product has its own set
//     used_elsewhere "yes" when other domains of the company use it
//                    too: departments, locations, employees, vendors
//     owner          only when used elsewhere: "here", or the neighbor
//                    that keeps these records
//     same_thing     only when used elsewhere: "yes" when it is the
//                    same thing there, "no" when only the word is shared
//                    The script sorts each one from these three: few,
//                    only a name, added by nobody or an admin is a
//                    list (fixed choices on a field); many, only a
//                    name is a label (an entity with just a name);
//                    everything else is an entity, and so is anything
//                    that is not the same for all. What other domains
//                    use too, as the same thing, is a shared entity,
//                    never a list: this module links to it. When a
//                    neighbor owns it, it is reused, not built again.
//     setup          true for what is set up first and then used many
//                    times: stages, scoring criteria, question sets.
//                    These are never sorted as a list: the vendors'
//                    ways decide.
//     template_name  for setup entities: what a reusable set of them
//                    is called, such as "Pipeline"
//     ways           only for the main entity (at least two) and for
//                    what the request names: the ways systems of this
//                    kind really handle it, in the words below
//   neighbors  related work that belongs to another system: names only.
//              Every optional feature says where it belongs:
//     belongs_to     "here", or the name of the neighbor that would
//                    keep these records. Such a feature is not built.
//     leaves_here    for a feature that moves to a neighbor: the one
//                    value this work still needs from it, if any
//   vendors    five to six leading products:
//     name, url      the product and its official page
//     answers        { "<core entity>": "<word>" }:
//                      own        an entity of its own
//                      field      a value or fields on another entity
//                      same as X  one entity together with entity X
//                      once       set up once for everyone
//                      template   set up in templates, picked or copied
//                      each       set up separately each time
//                      no         does not have it
//                      unsure     not known
//                    setup entities take once, template, each or field;
//                    the others take own, field or same as X
//     features          { "<feature>": "included" | "addon" (an add-on, a
//                    higher plan or a separate product) | "no" |
//                    "unsure" }
//     objects_url, objects   the page that lists the vendor's objects,
//                    and { "<object>": "<entity>", "platform" (user
//                    accounts, webhooks, custom fields, notes, files,
//                    tasks), "neighbor" (it belongs to a neighboring
//                    system) or "detail" (a field, a setting, an action) }
//     no_object_list what was tried, when no such page can be read
//     checked        { "<core entity or feature>": { "answer", "url" } }
//                    when a page shows it, or { "searched": "..." }
//   details_reviewed  { "<object>": "<entity>", "neighbor", "platform"
//                    or "detail" } for each object filed as a detail

import { readFileSync } from "node:fs";

// The question about optional features counts as one of these.
const MAX_QUESTIONS = 8;
const MIN_VENDORS = 4;
const MIN_OBJECT_LISTS = 3;
// From most to least flexible: the way that can also do what those
// after it do. Decides an even split on the main entity.
const FLEX = ["template", "each", "own", "once", "with", "field"];
const SCOPES = ["once", "template", "each"];
const STATUS = ["included", "addon", "no", "unsure"];
const BUCKETS = ["platform", "neighbor", "detail"];

type Entity = { name: string; values: string; fields: string; added_by: string; same_for_all: string; used_elsewhere: string; owner?: string; same_thing?: string; setup?: boolean; template_name?: string; ways?: string[] };
type Feature = { name: string; core?: boolean; entities: Entity[]; belongs_to?: string; leaves_here?: string };
type Check = { answer?: string; url?: string; searched?: string };
type Vendor = {
  name: string;
  url?: string;
  answers?: Record<string, string>;
  features?: Record<string, string>;
  objects_url?: string;
  objects?: Record<string, string>;
  no_object_list?: string;
  checked?: Record<string, Check>;
};
type Research = {
  scope?: string;
  request?: Record<string, string>;
  main?: string;
  features?: Feature[];
  neighbors?: string[];
  vendors?: Vendor[];
  details_reviewed?: Record<string, string>;
};
type Parsed = { is: string; with?: string };

const low = (s: unknown): string => String(s ?? "").trim().toLowerCase();
// Upper and lower case and a plural s do not make a different name.
const key = (s: unknown): string => low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const fail = (message: string): never => {
  console.error(message);
  process.exit(2);
};
const print = (result: object): never => {
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
};
const errors: string[] = [];
const warnings: string[] = [];
const stop = (): void => {
  if (errors.length > 0) fail(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);
};

const file = process.argv[2];
if (!file || process.argv.length > 3) fail("Usage: bun scripts/research.ts <research.json>");
let data: Research = {};
try {
  data = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  fail(`Cannot read ${file} as JSON: ${(e as Error).message}`);
}
const all = Array.isArray(data.features) ? data.features : [];
const entitiesOf = (f: Feature | undefined): Entity[] => (Array.isArray(f?.entities) ? f!.entities : []);
const core = entitiesOf(all.find((f) => f.core));
const optional = all.filter((f) => !f.core);
const vendors = Array.isArray(data.vendors) ? data.vendors : [];

// Step 1: the domain, from what the agent knows of this kind of work.
if (all.length === 0) {
  print({
    status: "domain",
    hint: 'Describe the domain from what you know of this kind of work, not from what vendors sell, before any search: "scope", "features" (one of them core), "request" and "main".',
  });
}
if (!low(data.scope)) errors.push(`"scope" is empty: say in one sentence where this work starts and where it ends.`);
if (all.filter((f) => f.core).length !== 1) {
  errors.push(`Mark exactly one feature with "core": true. It holds the entities the work cannot be done without.`);
}
const coreBy = new Map<string, Entity>();
const featureOf = new Map<string, Feature>();
const optionalBy = new Map<string, Feature>();
const multi = (name: unknown): boolean => /[,/&]| and | or /i.test(String(name ?? ""));
const featureNames = new Set<string>();
const placed = new Map<string, string>();
for (const f of all) {
  const at = `Feature "${f.name}"`;
  if (!key(f.name)) errors.push("A feature has no name.");
  if (featureNames.has(key(f.name))) errors.push(`${at} is listed twice.`);
  featureNames.add(key(f.name));
  if (!f.core) optionalBy.set(key(f.name), f);
  if (entitiesOf(f).length === 0) errors.push(`${at}: list its entities, each as { "name", "values", "fields", "added_by", "same_for_all", "used_elsewhere" }.`);
  for (const e of entitiesOf(f)) {
    const name = typeof e === "string" ? e : e?.name;
    if (typeof e === "string" || !key(name)) {
      errors.push(`${at}: entity "${name ?? ""}" must be { "name", "values", "fields", "added_by", "same_for_all", "used_elsewhere" }.`);
      continue;
    }
    if (placed.has(key(name))) errors.push(`"${name}" is in feature "${placed.get(key(name))}" and in "${f.name}". Keep it in one place.`);
    placed.set(key(name), f.name);
    if (multi(name)) errors.push(`"${name}" names more than one thing: make one entry for each.`);
    if (!["few", "many"].includes(low(e.values))) errors.push(`"${name}": values must be few or many.`);
    if (!["name", "more"].includes(low(e.fields))) errors.push(`"${name}": fields must be name or more.`);
    if (!["nobody", "admin", "users"].includes(low(e.added_by))) errors.push(`"${name}": added_by must be nobody, admin or users.`);
    if (!["yes", "no"].includes(low(e.same_for_all))) errors.push(`"${name}": same_for_all must be yes or no.`);
    if (!["yes", "no"].includes(low(e.used_elsewhere))) errors.push(`"${name}": used_elsewhere must be yes or no.`);
    if (f.core) coreBy.set(key(name), e);
    else featureOf.set(key(name), f);
  }
}
const find = (name: unknown): Entity | undefined => coreBy.get(key(name));
// The fixed sort. Few values, only a name, and nobody or an admin adds
// to them: a list, built as fixed choices on a field. Many values with
// only a name: a label, an entity with just a name. Everything else is
// an entity. So is anything whose values are not the same for all: a
// set per department or per job cannot be fixed choices on a field.
// What is set up first and reused is never a list here.
// Shared: other domains use it too, and it is the same thing there. A
// shared entity is never a list, or every module would keep its own
// copy of the values and they would drift apart.
const shared = (e: Entity): boolean => low(e.used_elsewhere) === "yes" && low(e.same_thing) === "yes";
// Linked: a neighbor owns it. This module points to it and does not
// decide how it is modeled.
const linked = (e: Entity): boolean => shared(e) && !["", "here"].includes(low(e.owner));
const requested = new Set(Object.values(data.request ?? {}).map(key));
const kind = (e: Entity): string => {
  if (shared(e)) return "entity";
  if (e.setup || low(e.fields) !== "name" || low(e.same_for_all) === "no") return "entity";
  if (low(e.values) === "many") return "label";
  return low(e.added_by) === "users" ? "entity" : "list";
};
// Only entities are asked about: how each vendor handles them.
const asks = (e: Entity): boolean =>
  kind(e) === "entity" && !(linked(e) && !requested.has(key(e.name)) && key(e.name) !== key(data.main));
const parse = (value: unknown): Parsed | undefined => {
  const v = low(value);
  const same = v.match(/^same as (.+)$/);
  if (same) return { is: "with", with: same[1] };
  return ["own", "field", ...SCOPES, "no", "unsure"].includes(v) ? { is: v } : undefined;
};
const words = (e: Entity): string[] => (e.setup ? [...SCOPES, "field"] : ["own", "field", "same as <core entity>"]);
const fits = (e: Entity, p: Parsed | undefined, any: boolean): boolean => {
  if (!p) return false;
  if (["no", "unsure"].includes(p.is)) return any;
  if (e.setup) return [...SCOPES, "field"].includes(p.is);
  if (p.is === "with") return !!find(p.with) && asks(find(p.with)!) && key(p.with) !== key(e.name);
  return ["own", "field"].includes(p.is);
};
for (const e of core) {
  for (const w of e.ways ?? []) {
    if (!fits(e, parse(w), false)) errors.push(`"${e.name}": way "${w}" must be one of ${words(e).join(", ")}.`);
  }
}
const main = find(data.main);
if (!main) errors.push(`main: "${data.main ?? ""}" is not in core. Name the core entity the user's goal turns on.`);
else if (!asks(main)) errors.push(`"${main.name}" is the main entity, but its values, fields and added_by make it a ${kind(main)}. Correct them, or mark it setup when it is set up first and then reused.`);
else if (new Set((main.ways ?? []).map(low)).size < 2) {
  errors.push(`"${main.name}" is the main entity: list in "ways" at least two ways systems of this kind handle it, from ${words(main).join(", ")}.`);
}
const request = Object.entries(data.request ?? {});
if (request.length === 0) errors.push(`"request" is empty: enter everything the request names, with the core entity that covers it.`);
for (const [said, name] of request) {
  if (find(name)) continue;
  errors.push(
    featureOf.has(key(name))
      ? `request: "${said}" points to "${name}", which is in feature "${featureOf.get(key(name))!.name}". What the request names belongs in the core feature: move it there.`
      : `request: "${said}" points to "${name}", which is not in core. Add it there, or use the right name.`,
  );
}
stop();
const named = new Set(request.map(([, name]) => find(name)!));

// Step 2: the neighbors, and which optional features belong to one. One
// narrow question per feature keeps neighboring products out of the
// module.
const neighbors = (Array.isArray(data.neighbors) ? data.neighbors : []).filter((n) => low(n));
if (neighbors.length === 0) {
  print({
    status: "neighbors",
    hint: 'Name in "neighbors" the systems this work hands over to or gets its data from: related work that belongs to another system. Names only.',
  });
}
const unassigned = optional.filter((f) => !low(f.belongs_to));
if (unassigned.length > 0) {
  print({
    status: "assign_features",
    hint: 'Take each optional feature alone. If a company has one of the neighboring systems, would it keep these records there? Then enter that neighbor\'s name in the feature\'s "belongs_to"; otherwise enter "here". When a feature moves to a neighbor but this work still needs one value from it, name that value in "leaves_here".',
    neighbors,
    features: unassigned.map((f) => ({ feature: f.name, entities: entitiesOf(f).map((e) => e.name) })),
  });
}
const here = (f: Feature): boolean => low(f.belongs_to) === "here";
for (const f of optional) {
  if (!here(f) && !neighbors.some((n) => key(n) === key(f.belongs_to))) {
    errors.push(`Feature "${f.name}": belongs_to "${f.belongs_to}" must be "here" or one of the neighbors: ${neighbors.join(", ")}.`);
  }
}
stop();
const features = optional.filter(here);
const moved = optional.filter((f) => !here(f));

// Step 3: shared use and ownership, only for what other domains use too.
const everything = all.flatMap((f) => entitiesOf(f));
const elsewhere = everything.filter((e) => low(e.used_elsewhere) === "yes");
const unowned = elsewhere.filter((e) => !low(e.owner) || !["yes", "no"].includes(low(e.same_thing)));
if (unowned.length > 0) {
  print({
    status: "shared",
    hint: 'Take each entity alone. In "owner": which domain keeps these records, "here" or one of the neighbors. In "same_thing": "yes" when it is the same thing in that domain, "no" when only the word is shared.',
    neighbors,
    entities: unowned.map((e) => e.name),
  });
}
for (const e of elsewhere) {
  if (low(e.owner) !== "here" && !neighbors.some((n) => key(n) === key(e.owner))) {
    errors.push(`"${e.name}": owner "${e.owner}" must be "here" or one of the neighbors: ${neighbors.join(", ")}. Add the domain to neighbors when it is missing.`);
  }
}
if (main && linked(main)) errors.push(`"${main.name}" is the main entity, so this module owns it: its owner must be "here".`);
stop();

// Step 4: the vendors, from what the agent knows, then confirmed.
if (vendors.length < MIN_VENDORS) {
  print({ status: "vendors", hint: 'Name five to six leading products in "vendors", from what you know, before any search.' });
}
const seen = new Set<string>();
for (const v of vendors) {
  if (!low(v.name)) errors.push("A vendor has no name.");
  if (seen.has(low(v.name))) errors.push(`Vendor "${v.name}" is listed twice.`);
  seen.add(low(v.name));
}
stop();
const unconfirmed = vendors.filter((v) => !low(v.url));
if (unconfirmed.length > 0) {
  print({
    status: "check_vendors",
    hint: 'Search each by name. Still sold under this name: enter its official page as "url". Renamed: use the current name. Gone: replace it with the next leading product.',
    vendors: unconfirmed.map((v) => v.name),
  });
}

// Step 5: what each vendor does, one small fact at a time, from memory.
const entry = <T>(map: Record<string, T> | undefined, name: string): T | undefined =>
  Object.entries(map ?? {}).find(([n]) => key(n) === key(name))?.[1];
const unanswered = vendors
  .map((v) => ({
    vendor: v.name,
    core: core.filter((e) => asks(e) && !low(entry(v.answers, e.name))).map((e) => e.name),
    features: features.filter((p) => !low(entry(v.features, p.name))).map((p) => p.name),
  }))
  .filter((x) => x.core.length + x.features.length > 0);
if (unanswered.length > 0) {
  print({
    status: "from_knowledge",
    hint: 'Take one vendor at a time, from what you know, before any search. In its "answers": one word for every core entity listed. In its "features": whether it has each optional feature listed. Use "unsure" only for what you really do not know.',
    words_for_answers: {
      own: "an entity of its own",
      field: "a value or fields on another entity",
      "same as <core entity>": "one entity together with that entity",
      once: "set up once for everyone",
      template: "set up in templates that are picked or copied",
      each: "set up separately each time",
      no: "does not have it",
      unsure: "you do not know",
    },
    setup_entities_take: [...SCOPES, "field", "no", "unsure"],
    setup_entities: core.filter((e) => e.setup).map((e) => e.name),
    not_asked_lists_and_labels: core.filter((e) => !asks(e)).map((e) => e.name),
    the_others_take: ["own", "field", "same as <core entity>", "no", "unsure"],
    words_for_features: {
      included: "in the basic product",
      addon: "an add-on, a higher plan or a separate product",
      no: "does not have it",
      unsure: "you do not know",
    },
    open: unanswered,
  });
}
const known = (name: unknown): boolean => !!find(name) || featureOf.has(key(name));
for (const v of vendors) {
  for (const [n, value] of Object.entries(v.answers ?? {})) {
    const e = find(n);
    if (!e) errors.push(`${v.name}: answers names "${n}", which is not in core.`);
    else if (asks(e) && !fits(e, parse(value), true)) errors.push(`${v.name}, "${n}": "${value}" must be one of ${[...words(e), "no", "unsure"].join(", ")}.`);
  }
  for (const [n, value] of Object.entries(v.features ?? {})) {
    if (!optionalBy.has(key(n))) errors.push(`${v.name}: features names "${n}", which is not an optional feature.`);
    else if (!STATUS.includes(low(value))) errors.push(`${v.name}, feature "${n}": "${value}" must be one of ${STATUS.join(", ")}.`);
  }
  for (const [object, name] of Object.entries(v.objects ?? {})) {
    if (!BUCKETS.includes(low(name)) && !known(name)) {
      errors.push(`${v.name}, object "${object}": "${name}" is not an entity yet. Add it to the core feature or to another feature, or use ${BUCKETS.join(", ")}.`);
    }
  }
  if (Object.keys(v.objects ?? {}).length > 0 && !low(v.objects_url)) errors.push(`${v.name}: objects needs objects_url, the page they were read from.`);
  for (const [n, c] of Object.entries(v.checked ?? {})) {
    const e = find(n);
    if (!e && !optionalBy.has(key(n))) errors.push(`${v.name}: checked names "${n}", which is neither a core entity nor an optional feature.`);
    else if (low(c?.answer) && e && !fits(e, parse(c.answer), true)) {
      errors.push(`${v.name}, checked "${n}": "${c.answer}" must be one of ${[...words(e), "no", "unsure"].join(", ")}.`);
    } else if (low(c?.answer) && !e && !STATUS.includes(low(c.answer))) {
      errors.push(`${v.name}, checked "${n}": "${c.answer}" must be one of ${STATUS.join(", ")}.`);
    }
    if (low(c?.url) && !low(c?.answer)) errors.push(`${v.name}, checked "${n}": it has a url, so enter the answer that page shows.`);
  }
}
for (const [object, name] of Object.entries(data.details_reviewed ?? {})) {
  if (!BUCKETS.includes(low(name)) && !known(name)) {
    errors.push(`details_reviewed, "${object}": "${name}" is not an entity yet. Add it to the core feature or to another feature, or use ${BUCKETS.join(", ")}.`);
  }
}
stop();

// Step 6: search adds what memory missed.
const hasObjects = (v: Vendor): boolean => Object.keys(v.objects ?? {}).length > 0;
const untried = vendors.filter((v) => !hasObjects(v) && !low(v.no_object_list));
const read = vendors.filter(hasObjects).length;
if (read < MIN_OBJECT_LISTS && untried.length > 0) {
  print({
    status: "object_lists",
    hint: 'Read the page that lists a vendor\'s objects and enter every object in its "objects". An object people in this work create records of, and that fits no entity, is missing: add it to the core feature or to another feature. When no such page can be read, say what you tried in "no_object_list".',
    still_needed: MIN_OBJECT_LISTS - read,
    vendors: untried.map((v) => v.name),
  });
}
if (read < MIN_OBJECT_LISTS) warnings.push(`Object lists of only ${read} vendor(s) read, ${MIN_OBJECT_LISTS} wanted: entities may be missing.`);

// Step 7: a second look at what was filed as a detail, one at a time.
const details = new Map<string, { object: string; vendors: string[] }>();
for (const v of vendors) {
  for (const [object, name] of Object.entries(v.objects ?? {})) {
    if (low(name) !== "detail") continue;
    if (!details.has(low(object))) details.set(low(object), { object, vendors: [] });
    details.get(low(object))!.vendors.push(v.name);
  }
}
const reviewed = new Set(Object.keys(data.details_reviewed ?? {}).map(low));
const unreviewed = [...details.values()].filter((d) => !reviewed.has(low(d.object)));
if (unreviewed.length > 0) {
  print({
    status: "review_details",
    hint: 'Take each object alone and enter the answer in "details_reviewed". Do the people doing this work create these as records of their own? Yes: add it as an entity to the core feature or to another feature, and enter that entity\'s name. It belongs to a neighboring system: "neighbor". The platform has it: "platform". It really is a field, a setting or an action: "detail".',
    objects: unreviewed,
  });
}

// Step 8: count. A page counts before memory; without a page, memory stays.
const onPage = (v: Vendor, name: string): boolean => {
  const c = entry(v.checked, name);
  return low(c?.url) !== "" && !["", "unsure"].includes(low(c?.answer));
};
const answer = (v: Vendor, e: Entity): Parsed => (onPage(v, e.name) ? parse(entry(v.checked, e.name)!.answer)! : parse(entry(v.answers, e.name))!);
const status = (v: Vendor, p: Feature): string => (onPage(v, p.name) ? low(entry(v.checked, p.name)!.answer) : low(entry(v.features, p.name)));

type Way = { is: string; with?: string; meaning: string; entities: string[]; vendors: Vendor[] };
type Info = { e: Entity; order: number; ways: Way[] };
const label = (name: unknown): string => find(name)?.name ?? String(name);
const wayKey = (p: Parsed): string => `${p.is}|${p.is === "with" ? key(p.with) : ""}`;
const makeWay = (e: Entity, p: Parsed): Way => {
  const template = e.template_name?.trim() || `${e.name} template`;
  const meaning: Record<string, string> = {
    own: "an entity of its own",
    field: "a value or fields on another entity, no entity of its own",
    with: `one entity together with ${label(p.with)}`,
    once: "one set for everyone",
    template: `reusable sets (${template}) that are picked or copied`,
    each: "set up separately each time",
  };
  const needs: Record<string, string[]> = { own: [e.name], once: [e.name], each: [e.name], template: [template, e.name], field: [], with: [] };
  return { is: p.is, ...(p.is === "with" ? { with: label(p.with) } : {}), meaning: meaning[p.is], entities: needs[p.is], vendors: [] };
};
const N = vendors.length;
const infos: Info[] = core.filter(asks).map((e, order) => {
  const ways = new Map<string, Way>();
  for (const v of vendors) {
    const p = answer(v, e);
    if (["no", "unsure"].includes(p.is)) continue;
    if (!ways.has(wayKey(p))) ways.set(wayKey(p), makeWay(e, p));
    ways.get(wayKey(p))!.vendors.push(v);
  }
  // What could be done counts for the main entity and for what the
  // request names, also when no vendor here does it.
  if (e === main || named.has(e)) {
    for (const w of e.ways ?? []) {
      const p = parse(w)!;
      if (!ways.has(wayKey(p))) ways.set(wayKey(p), makeWay(e, p));
    }
  }
  return { e, order, ways: [...ways.values()] };
});

// What most vendors do. Evenly split: the most flexible way for the main
// entity, else the fewest entities. No vendor known: the first way named.
const decide = (i: Info) => {
  if (i.ways.length === 0) return { best: undefined, tie: false, minority: 0 };
  const top = Math.max(...i.ways.map((w) => w.vendors.length));
  const leaders = i.ways.filter((w) => w.vendors.length === top);
  const best = [...leaders].sort((a, b) =>
    i.e === main ? FLEX.indexOf(a.is) - FLEX.indexOf(b.is) : a.entities.length - b.entities.length || i.ways.indexOf(a) - i.ways.indexOf(b),
  )[0];
  return { best, tie: top > 0 && leaders.length > 1, minority: i.ways.reduce((n, w) => n + w.vendors.length, 0) - top };
};

// A question where vendors differ on a core entity. The main entity
// first, then what the request names, then the closest splits.
const place = (i: Info): number => (i.e === main ? 0 : named.has(i.e) ? 1 : 2);
const ranked = infos
  .filter((i) => i.ways.length > 1)
  .sort((a, b) => place(a) - place(b) || decide(b).minority - decide(a).minority || a.order - b.order);
// "A is one entity with B" and "B is one entity with A" are one question.
const pairs = (i: Info): string[] => i.ways.filter((w) => w.is === "with").map((w) => [key(i.e.name), key(w.with)].sort().join("|"));
const taken = new Map<string, Info>();
const mirrored = new Map<Info, Info>();
const choices = ranked.filter((i) => {
  const twin = pairs(i).map((p) => taken.get(p)).find(Boolean);
  if (twin && i.e !== main && i.ways.every((w) => w.is === "own" || w.is === "with")) {
    mirrored.set(i, twin);
    return false;
  }
  for (const p of pairs(i)) if (!taken.has(p)) taken.set(p, i);
  return true;
});
const room = MAX_QUESTIONS - (features.length > 0 ? 1 : 0);
const asked = choices.slice(0, room);

// Every feature is offered. One is recommended when every vendor includes it.
const count = (p: Feature, s: string): Vendor[] => vendors.filter((v) => status(v, p) === s);
const recommended = (p: Feature): boolean => count(p, "addon").length + count(p, "no").length === 0 && count(p, "included").length >= Math.max(2, N - 1);
const offered = features
  .map((p, order) => ({ p, order }))
  .sort((a, b) => Number(recommended(b.p)) - Number(recommended(a.p)) || count(b.p, "included").length - count(a.p, "included").length || a.order - b.order)
  .map((x) => x.p);

// Step 9: check the few answers that decide something: the main entity
// for every vendor, and every vendor that stands alone.
const toCheck = new Map<string, { v: Vendor; name: string; question: string }>();
const mark = (v: Vendor, name: string, choice: string[]): void =>
  void toCheck.set(`${low(v.name)}|${key(name)}`, { v, name, question: `${v.name}, ${name}: which one is it? ${choice.join(", ")}` });
for (const v of vendors) mark(v, main!.name, [...words(main!), "no"]);
for (const i of asked) {
  if (decide(i).minority !== 1) continue;
  for (const w of i.ways) if (w !== decide(i).best && w.vendors.length === 1) mark(w.vendors[0], i.e.name, [...words(i.e), "no"]);
}
for (const p of features) {
  const others = vendors.filter((v) => status(v, p) !== "included");
  if (others.length === 1 && N >= 3) mark(others[0], p.name, STATUS.slice(0, 3));
}
const pending = [...toCheck.values()].filter(({ v, name }) => !onPage(v, name) && !low(entry(v.checked, name)?.searched));
if (pending.length > 0) {
  print({
    status: "verify",
    hint: 'Check each one with its own search: the vendor\'s name and the words its help or pricing page would use. A page shows it: enter { "answer", "url" } in the vendor\'s "checked", also when it is not what you knew. No page shows it: enter { "searched": "what you searched and read" }.',
    verify: pending.map(({ v, name, question }) => ({ vendor: v.name, about: name, known: entry(v.answers, name) ?? entry(v.features, name), question })),
    warnings,
  });
}

const entityList: string[] = [];
const add = (name: string): void => {
  if (!entityList.some((x) => key(x) === key(name))) entityList.push(name);
};
const asFields: string[] = [];
// Lists become fixed choices on a field, not entities. A label is an
// entity with just a name, and a linked entity is one this module
// points to. Core entries keep the order of the work.
const built = (e: Entity): boolean => kind(e) !== "list";
for (const e of core) {
  const i = infos.find((x) => x.e === e);
  if (!i) {
    if (built(e)) add(e.name);
    continue;
  }
  const twin = mirrored.get(i);
  if (twin && decide(twin).best?.is === "with") continue;
  const best = twin ? undefined : decide(i).best;
  if (!best) add(e.name);
  else if (best.is === "with") add(best.with!);
  else if (best.entities.length === 0) asFields.push(e.name);
  else best.entities.forEach(add);
}
for (const p of offered) if (recommended(p)) p.entities.filter(built).forEach((e) => add(e.name));
// Vendors only confirm or contradict the sort: a list that vendors keep
// as an object of its own is noted, never re-sorted.
const sortNotes = everything
  .filter((e) => kind(e) !== "entity")
  .map((e) => ({
    name: e.name,
    sorted_as: kind(e),
    vendors_with_an_object: vendors.filter((v) => Object.values(v.objects ?? {}).some((n) => key(n) === key(e.name))).map((v) => v.name),
  }))
  .filter((n) => n.sorted_as === "list" && n.vendors_with_an_object.length >= 2);
const names = (list: Vendor[]): string[] => list.map((v) => v.name);

print({
  status: "done",
  question_count: (offered.length > 0 ? 1 : 0) + asked.length,
  scope: data.scope,
  entities_when_recommended: entityList,
  features_question: offered.map((p) => ({
    feature: p.name,
    entities: p.entities.filter(built).map((e) => e.name),
    lists: p.entities.filter((e) => kind(e) === "list").map((e) => e.name),
    recommended: recommended(p),
    included_in: names(count(p, "included")),
    sold_separately_by: names(count(p, "addon")),
    not_in: names(count(p, "no")),
    not_known_for: names(count(p, "unsure")),
  })),
  questions: asked.map((i) => {
    const { best, tie } = decide(i);
    return {
      about: i.e.name,
      recommended: best!.meaning,
      evenly_split: tie,
      answers: [best!, ...i.ways.filter((w) => w !== best)].map((w) => ({
        answer: w.meaning,
        is: w.is,
        entities: w.entities,
        vendors: names(w.vendors),
        confirmed_on_a_page: names(w.vendors.filter((v) => onPage(v, i.e.name))),
      })),
    };
  }),
  lists: core.filter((e) => kind(e) === "list").map((e) => e.name),
  labels: everything.filter((e) => kind(e) === "label").map((e) => e.name),
  neighbors,
  moved_to_neighbors: moved.map((f) => ({
    feature: f.name,
    neighbor: neighbors.find((n) => key(n) === key(f.belongs_to)),
    entities: entitiesOf(f).map((e) => e.name),
    ...(low(f.leaves_here) ? { leaves_here: f.leaves_here } : {}),
  })),
  kept_as_fields: asFields,
  lists_that_vendors_keep_as_objects: sortNotes,
  shared_entities: everything.filter(shared).map((e) => ({
    name: e.name,
    owner: linked(e) ? neighbors.find((n) => key(n) === key(e.owner)) : "this module",
    link_only: linked(e),
  })),
  same_word_elsewhere: elsewhere.filter((e) => !shared(e)).map((e) => e.name),
  past_the_limit: choices.slice(room).map((i) => ({ about: i.e.name, answer: decide(i).best!.meaning })),
  warnings,
});
