// Research steps for the business-analyst skill. One JSON file holds the
// research. This script checks it, says which step is next, and at the
// end works out the entity list, the optional parts and the questions
// from what each vendor does. The agent only fills in small facts.
//
// Usage: bun scripts/research.ts <research.json>
// Output: JSON on stdout. "status" is the next step:
//   entities        fill in "entities", "request" and "main"
//   vendors         name five to six leading products
//   check_vendors   confirm each vendor by search, enter its "url"
//   from_knowledge  say how each vendor handles each entity, from memory
//   object_lists    read the vendors' object lists, add what is missing
//   verify          check the few answers that decide something
//   done            the result
// Exit 0 = ran, 2 = the file has errors (all of them are listed).
//
// The file:
//   request   { "<words of the request>": "<entity>" }, one for
//             everything the request names
//   main      the entity the user's goal turns on
//   entities  in the order of the work:
//     name           one thing, the name most products use
//     type           "record", or "list" (a short list of values other
//                    records pick from: reasons, sources, categories)
//     setup          true for what is set up first and then used many
//                    times: stages, scoring criteria, question sets
//     template_name  for setup entities: what a reusable set of them
//                    is called, such as "Pipeline"
//     part_of        the entity it makes no sense without, if any
//     ways           only for the main entity (at least two) and for
//                    what the request names: the ways systems of this
//                    kind really handle it, in the words below
//   vendors   five to six leading products:
//     name, url      the product and its official page
//     answers        { "<entity>": "<word>" }, how this vendor handles
//                    each entity:
//                      own        an entity of its own
//                      field      a value or fields on another entity
//                      same as X  one entity together with entity X
//                      once       set up once for everyone
//                      template   set up in templates, picked or copied
//                      each       set up separately each time
//                      addon      only as an add-on, a higher plan or a
//                                 separate product
//                      no         does not have it
//                      unsure     not known
//                    setup entities take once, template, each or field;
//                    the others take own, field or same as X
//     objects_url, objects   the page that lists the vendor's objects,
//                    and { "<object>": "<entity>", or "platform" (user
//                    accounts, webhooks, custom fields, notes, files,
//                    tasks) or "detail" (a field, a setting, an action) }
//     no_object_list what was tried, when no such page can be read
//     checked        { "<entity>": { "answer", "url" } } when a page
//                    shows it, or { "searched": "..." } when none does

import { readFileSync } from "node:fs";

// The question about optional parts counts as one of these.
const MAX_QUESTIONS = 8;
// Optional parts offered in that one question.
const MAX_PARTS = 10;
const MIN_VENDORS = 4;
const MIN_OBJECT_LISTS = 3;
// From most to least flexible: the way that can also do what those
// after it do. Decides an even split on the main entity.
const FLEX = ["template", "each", "own", "once", "with", "field"];
const SCOPES = ["once", "template", "each"];
const APART = ["addon", "no"];

type Entity = { name: string; type: string; setup?: boolean; template_name?: string; part_of?: string; ways?: string[] };
type Check = { answer?: string; url?: string; searched?: string };
type Vendor = {
  name: string;
  url?: string;
  objects_url?: string;
  objects?: Record<string, string>;
  no_object_list?: string;
  answers?: Record<string, string>;
  checked?: Record<string, Check>;
};
type Research = { request?: Record<string, string>; main?: string; entities?: Entity[]; vendors?: Vendor[] };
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
const entities = Array.isArray(data.entities) ? data.entities : [];
const vendors = Array.isArray(data.vendors) ? data.vendors : [];

// Step 1: the entities, from what the agent knows.
if (entities.length === 0) {
  print({ status: "entities", hint: 'Fill in "entities", "request" and "main" from what you know, before any search.' });
}
const byName = new Map<string, Entity>();
for (const e of entities) {
  const at = `"${e.name}"`;
  if (!key(e.name)) errors.push("An entity has no name.");
  if (byName.has(key(e.name))) errors.push(`${at} is listed twice.`);
  byName.set(key(e.name), e);
  if (/[,/&]| and | or /i.test(e.name ?? "")) errors.push(`${at} names more than one thing: make one entry for each.`);
  if (!["record", "list"].includes(low(e.type))) errors.push(`${at}: type must be record or list.`);
  if (e.setup && low(e.type) === "list") errors.push(`${at}: a list cannot be setup. Make it a record, or drop setup.`);
}
const find = (name: unknown): Entity | undefined => byName.get(key(name));
const isList = (e: Entity): boolean => low(e.type) === "list";
const parse = (value: unknown): Parsed | undefined => {
  const v = low(value);
  const same = v.match(/^same as (.+)$/);
  if (same) return { is: "with", with: same[1] };
  return ["own", "field", ...SCOPES, ...APART, "unsure"].includes(v) ? { is: v } : undefined;
};
const words = (e: Entity): string[] => (e.setup ? [...SCOPES, "field"] : isList(e) ? ["own", "field"] : ["own", "field", "same as <entity>"]);
const fits = (e: Entity, p: Parsed | undefined, any: boolean): boolean => {
  if (!p) return false;
  if ([...APART, "unsure"].includes(p.is)) return any;
  if (e.setup) return [...SCOPES, "field"].includes(p.is);
  if (p.is === "with") return !isList(e) && !!find(p.with) && key(p.with) !== key(e.name);
  return ["own", "field"].includes(p.is);
};
for (const e of entities) {
  if (e.part_of && !find(e.part_of)) errors.push(`"${e.name}": part_of "${e.part_of}" is not in entities.`);
  for (const w of e.ways ?? []) {
    if (!fits(e, parse(w), false)) errors.push(`"${e.name}": way "${w}" must be one of ${words(e).join(", ")}.`);
  }
}
const main = find(data.main);
if (!main) errors.push(`main: "${data.main ?? ""}" is not in entities. Name the entity the user's goal turns on.`);
else if (new Set((main.ways ?? []).map(low)).size < 2) {
  errors.push(`"${main.name}" is the main entity: list in "ways" at least two ways systems of this kind handle it, from ${words(main).join(", ")}.`);
}
const request = Object.entries(data.request ?? {});
if (request.length === 0) errors.push(`"request" is empty: enter everything the request names, with the entity that covers it.`);
for (const [said, name] of request) {
  if (!find(name)) errors.push(`request: "${said}" points to "${name}", which is not in entities. Add it there, or use the right name.`);
}
stop();
const named = new Set(request.map(([, name]) => find(name)!));

// Step 2: the vendors, from what the agent knows, then confirmed.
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

// Step 3: what each vendor does, one small fact at a time, from memory.
const entry = <T>(map: Record<string, T> | undefined, e: Entity): T | undefined =>
  Object.entries(map ?? {}).find(([n]) => key(n) === key(e.name))?.[1];
const unanswered = vendors
  .map((v) => ({ vendor: v.name, entities: entities.filter((e) => !low(entry(v.answers, e))).map((e) => e.name) }))
  .filter((x) => x.entities.length > 0);
if (unanswered.length > 0) {
  print({
    status: "from_knowledge",
    hint: 'Take one vendor at a time and answer every entity listed for it in its "answers", from what you know, before any search. Use "unsure" only for what you really do not know.',
    words: {
      own: "an entity of its own",
      field: "a value or fields on another entity",
      "same as <entity>": "one entity together with that entity",
      once: "set up once for everyone",
      template: "set up in templates that are picked or copied",
      each: "set up separately each time",
      addon: "only as an add-on, a higher plan or a separate product",
      no: "does not have it",
      unsure: "you do not know",
    },
    setup_entities_take: [...SCOPES, "field", ...APART, "unsure"],
    setup_entities: entities.filter((e) => e.setup).map((e) => e.name),
    lists_take: ["own", "field", ...APART, "unsure"],
    lists: entities.filter(isList).map((e) => e.name),
    the_others_take: ["own", "field", "same as <entity>", ...APART, "unsure"],
    open: unanswered,
  });
}
for (const v of vendors) {
  for (const [n, value] of Object.entries(v.answers ?? {})) {
    const e = find(n);
    if (!e) errors.push(`${v.name}: answers names "${n}", which is not in entities.`);
    else if (!fits(e, parse(value), true)) errors.push(`${v.name}, "${n}": "${value}" must be one of ${[...words(e), ...APART, "unsure"].join(", ")}.`);
  }
  for (const [object, name] of Object.entries(v.objects ?? {})) {
    if (!["platform", "detail"].includes(low(name)) && !find(name)) {
      errors.push(`${v.name}, object "${object}": "${name}" is not in entities. Add it there, or use the right name.`);
    }
  }
  if (Object.keys(v.objects ?? {}).length > 0 && !low(v.objects_url)) errors.push(`${v.name}: objects needs objects_url, the page they were read from.`);
  for (const [n, c] of Object.entries(v.checked ?? {})) {
    const e = find(n);
    if (!e) errors.push(`${v.name}: checked names "${n}", which is not in entities.`);
    else if (low(c?.answer) && !fits(e, parse(c.answer), true)) {
      errors.push(`${v.name}, checked "${n}": "${c.answer}" must be one of ${[...words(e), ...APART, "unsure"].join(", ")}.`);
    }
    if (low(c?.url) && !low(c?.answer)) errors.push(`${v.name}, checked "${n}": it has a url, so enter the answer that page shows.`);
  }
}
stop();

// Step 4: search adds what memory missed.
const hasObjects = (v: Vendor): boolean => Object.keys(v.objects ?? {}).length > 0;
const untried = vendors.filter((v) => !hasObjects(v) && !low(v.no_object_list));
const read = vendors.filter(hasObjects).length;
if (read < MIN_OBJECT_LISTS && untried.length > 0) {
  print({
    status: "object_lists",
    hint: 'Read the page that lists a vendor\'s objects and enter every object in its "objects". An object that fits no entity is a missing entity: add it to "entities". When no such page can be read, say what you tried in "no_object_list".',
    still_needed: MIN_OBJECT_LISTS - read,
    vendors: untried.map((v) => v.name),
  });
}
if (read < MIN_OBJECT_LISTS) warnings.push(`Object lists of only ${read} vendor(s) read, ${MIN_OBJECT_LISTS} wanted: entities may be missing.`);

// Step 5: count. A page counts before memory; without a page, memory stays.
const onPage = (v: Vendor, e: Entity): boolean => {
  const c = entry(v.checked, e);
  return low(c?.url) !== "" && !["", "unsure"].includes(low(c?.answer));
};
const answer = (v: Vendor, e: Entity): Parsed => (onPage(v, e) ? parse(entry(v.checked, e)!.answer)! : parse(entry(v.answers, e))!);

type Way = { is: string; with?: string; meaning: string; entities: string[]; vendors: Vendor[] };
type Info = { e: Entity; order: number; has: Vendor[]; addon: Vendor[]; no: Vendor[]; unsure: Vendor[]; place: string; ways: Way[] };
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
const infos: Info[] = entities.map((e, order) => {
  const by = (test: (p: Parsed) => boolean): Vendor[] => vendors.filter((v) => test(answer(v, e)));
  const has = by((p) => !APART.includes(p.is) && p.is !== "unsure");
  const ways = new Map<string, Way>();
  for (const v of has) {
    const p = answer(v, e);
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
  const addon = by((p) => p.is === "addon");
  const no = by((p) => p.is === "no");
  let place = "left out";
  if (e === main || named.has(e)) place = "core";
  else if (isList(e)) place = has.length * 2 >= N ? "core" : "left out";
  else if (addon.length + no.length === 0 && has.length >= Math.max(2, N - 1)) place = "core";
  else if (has.length + addon.length >= 2) place = "optional";
  return { e, order, has, addon, no, unsure: by((p) => p.is === "unsure"), place, ways: [...ways.values()] };
});
const infoOf = (name: unknown): Info | undefined => infos.find((i) => key(i.e.name) === key(name));
const chain = (i: Info): Info[] => {
  const up: Info[] = [];
  for (let p: Info | undefined = i; p && !up.includes(p); p = p.e.part_of ? infoOf(p.e.part_of) : undefined) up.push(p);
  return up;
};
const gone = (i: Info): boolean => chain(i).some((p) => p.place === "left out");
const partAbove = (i: Info): Info | undefined => chain(i).find((p) => p.place === "optional");
// Recommended when it is one vendor short of being in every product.
const nearCore = (i: Info): boolean => i.has.length >= N - 1 && i.addon.length + i.no.length <= 1;
const recommendedPart = (i: Info): boolean => !chain(i).some((p) => p.place === "optional" && !nearCore(p));

const parts = infos
  .filter((i) => i.place === "optional" && !gone(i))
  .sort(
    (a, b) =>
      Number(recommendedPart(b)) - Number(recommendedPart(a)) ||
      b.has.length + b.addon.length - (a.has.length + a.addon.length) ||
      a.order - b.order,
  );
const offered = parts.slice(0, MAX_PARTS);
const inScope = (i: Info): boolean => !gone(i) && (!partAbove(i) || offered.includes(partAbove(i)!));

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

// A question where vendors differ. The main entity first, then what the
// request names, then the closest splits; core before optional parts.
const place = (i: Info): number => (i.e === main ? 0 : named.has(i.e) ? 1 : partAbove(i) ? 3 : 2);
const ranked = infos
  .filter((i) => inScope(i) && i.ways.length > 1 && (!isList(i.e) || named.has(i.e) || i.e === main))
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
const room = MAX_QUESTIONS - (offered.length > 0 ? 1 : 0);
const asked = choices.slice(0, room);

// Step 6: check the few answers that decide something: the main entity
// for every vendor, and every vendor that stands alone.
const toCheck = new Map<string, { v: Vendor; i: Info }>();
const mark = (v: Vendor, i: Info): void => void toCheck.set(`${low(v.name)}|${key(i.e.name)}`, { v, i });
const mainInfo = infoOf(main!.name)!;
for (const v of vendors) mark(v, mainInfo);
for (const i of asked) {
  if (decide(i).minority === 1) for (const w of i.ways) if (w !== decide(i).best && w.vendors.length === 1) mark(w.vendors[0], i);
}
for (const i of offered) {
  const alone = [...i.addon, ...i.no];
  if (alone.length === 1 && i.has.length >= N - 1) mark(alone[0], i);
}
const pending = [...toCheck.values()].filter(({ v, i }) => !onPage(v, i.e) && !low(entry(v.checked, i.e)?.searched));
if (pending.length > 0) {
  print({
    status: "verify",
    hint: 'Check each one with its own search: the vendor\'s name and the words its help page would use. A page shows it: enter { "answer", "url" } in the vendor\'s "checked", also when it is not what you knew. No page shows it: enter { "searched": "what you searched and read" }.',
    verify: pending.map(({ v, i }) => ({
      vendor: v.name,
      entity: i.e.name,
      known: entry(v.answers, i.e),
      question: `${v.name}, ${i.e.name}: which one is it? ${[...words(i.e), ...APART].join(", ")}`,
    })),
    warnings,
  });
}

const entityList: string[] = [];
const add = (name: string): void => {
  if (!entityList.some((x) => key(x) === key(name))) entityList.push(name);
};
const asFields: string[] = [];
for (const i of infos) {
  if (!inScope(i) || !recommendedPart(i)) continue;
  const twin = mirrored.get(i);
  if (twin && decide(twin).best?.is === "with") continue;
  const best = twin ? undefined : decide(i).best;
  if (!best) add(i.e.name);
  else if (best.is === "with") add(best.with!);
  else if (best.entities.length === 0) asFields.push(i.e.name);
  else best.entities.forEach(add);
}
const names = (list: Vendor[]): string[] => list.map((v) => v.name);

print({
  status: "done",
  question_count: (offered.length > 0 ? 1 : 0) + asked.length,
  entities_when_recommended: entityList,
  parts_question: offered.map((i) => ({
    part: i.e.name,
    recommended: recommendedPart(i),
    ...(i.e.part_of ? { part_of: label(i.e.part_of) } : {}),
    standard_in: names(i.has),
    sold_separately_by: names(i.addon),
    not_in: names(i.no),
  })),
  questions: asked.map((i) => {
    const { best, tie } = decide(i);
    const above = partAbove(i);
    return {
      about: i.e.name,
      ...(above ? { ask_only_if_chosen: above.e.name } : {}),
      recommended: best!.meaning,
      evenly_split: tie,
      answers: [best!, ...i.ways.filter((w) => w !== best)].map((w) => ({
        answer: w.meaning,
        is: w.is,
        entities: w.entities,
        vendors: names(w.vendors),
        confirmed_on_a_page: names(w.vendors.filter((v) => onPage(v, i.e))),
      })),
    };
  }),
  kept_as_fields: asFields,
  past_the_limit: choices.slice(room).map((i) => ({ about: i.e.name, answer: decide(i).best!.meaning })),
  parts_not_offered: parts.slice(MAX_PARTS).map((i) => i.e.name),
  left_out: infos.filter((i) => i.place === "left out").map((i) => ({ entity: i.e.name, vendors_with_it: names([...i.has, ...i.addon]) })),
  warnings,
});
