// Picks the questions for the business-analyst skill from what could be
// done. The agent lists things and the ways they can be modeled, this
// script checks the list, picks and orders the questions, and works out
// the recommended answers.
//
// Usage: bun scripts/rank-decisions.ts <list.json>
// Output: JSON on stdout. "status" says what to do next:
//   from_knowledge  answer each question from what you know, before
//                any search: fill in "known" in "answers", run again
//   look_up      the answers no page has confirmed yet, the ones that
//                could change a recommendation first: look up each,
//                fill in "answers", run again
//   done         the result
// Exit 0 = ran, 2 = the list has errors (all of them are listed).
//
// The list:
//   products     the leading products
//   main         the thing the user's goal turns on
//   request      { "<words of the request>": "<thing>" }, one for
//                everything the request names
//   object_lists [{ "product", "url", "objects": { "<object>":
//                "<thing>", or "platform" (user accounts, webhooks,
//                custom fields, notes, files, tasks) or "detail" (a
//                field, a setting or an action) } }]
//   answers      { "<thing>": { "<product>": { "known", "way", "url",
//                "searched" } } }
//                known: what you know before searching, the "is" of a
//                way, "none" (does not have it) or "unsure"
//                way and url: what a page shows, and its address. It
//                replaces what was known.
//                searched: without such a page, what was searched and
//                read. What was known then stays.
//   things       in the order of the work:
//   name        one thing, the name most products use
//   type        "record", or "list" (a short list of values other
//               records pick from: reasons, sources, categories)
//   own_record  "same" when every system answers checklist question 1
//               the same way, "differs" when not
//   defined     the same for checklist question 2
//   part_of     the thing it makes no sense without, if any
//   ways        when own_record or defined is "differs", the usual way
//               first: [{ "is", "label", "entities", "with" }]
//               is: "own"       a record of its own
//                   "field"     a value on another record
//                   "with"      the same record as another thing, named
//                               in "with"
//                   "once"      defined once for everyone
//                   "template"  defined in a template, picked or copied
//                   "each"      defined separately each time
//               label: the way in plain words, for the user
//               entities: every entity this way needs. Optional: when
//               left out, the script works it out from "is" and the
//               thing's name (own, once and each need the thing
//               itself, template needs "<thing> template", field and
//               with need none).
//
// The agent does not judge how common a thing is, whether every case
// goes through it, or whether some systems leave it out. The script
// derives that from evidence: a product counts for a thing when its
// object list contains the thing, or a page confirms the product has
// it. A thing with no evidence at all, not named in the request and
// not the main thing, is dropped from the result and named in
// "dropped_no_evidence".

import { readFileSync } from "node:fs";

// The question about optional parts counts as one of these.
const MAX_QUESTIONS = 8;
// Optional parts offered in that one question.
const MAX_PARTS = 10;
const MIN_OBJECT_LISTS = 3;
// Products that must do it the same way before a choice is a settled
// fact, next to every product being confirmed on a page.
const MIN_AGREE = 3;
// From most to least flexible: the way that can also do what those
// after it do. Decides an even split on the main thing.
const WAYS = ["template", "each", "own", "once", "with", "field"];
const SCOPES = ["once", "template", "each"];

type Way = { is: string; label: string; entities?: string[]; with?: string };
type Thing = {
  name: string;
  type: string;
  own_record: string;
  defined: string;
  part_of?: string;
  ways?: Way[];
};
type Answer = { known?: string; way?: string; url?: string; searched?: string };
type List = {
  products?: string[];
  main?: string;
  request?: Record<string, string>;
  object_lists?: { product: string; url: string; objects: Record<string, string> }[];
  things?: Thing[];
  answers?: Record<string, Record<string, Answer>>;
};

const low = (s: unknown): string => String(s ?? "").trim().toLowerCase();
// Upper and lower case and a plural s do not make a different name.
const key = (s: unknown): string => low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const fail = (message: string): never => {
  console.error(message);
  process.exit(2);
};
const stop = (errors: string[]): void => {
  if (errors.length > 0) fail(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);
};
const read = <T>(file: string): T => {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (e) {
    return fail(`Cannot read ${file} as JSON: ${(e as Error).message}`);
  }
};
const print = (result: object): never => {
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
};

const file = process.argv[2];
if (!file || process.argv.length > 3) fail("Usage: bun scripts/rank-decisions.ts <list.json>");
const list = read<List>(file);
const products = list.products ?? [];
const errors: string[] = [];
const warnings: string[] = [];

// 1. The list is complete.
const listed = list.things ?? [];
if (products.length < 2) errors.push(`"products" needs at least two names.`);
if (listed.length === 0) errors.push(`"things" is empty.`);
const check = (things: Thing[]): void => {
  const seen = new Set<string>();
  for (const t of things) {
    const at = `"${t.name}"`;
    const oneOf = (field: string, value: unknown, allowed: string[]): void => {
      if (!allowed.includes(low(value))) errors.push(`${at}: ${field} must be one of ${allowed.join(", ")}.`);
    };
    if (!key(t.name)) errors.push("A thing has no name.");
    if (seen.has(key(t.name))) errors.push(`${at} is listed twice.`);
    seen.add(key(t.name));
    if (/[,/&]| and | or /i.test(t.name ?? "")) errors.push(`${at} names more than one thing: make one entry for each.`);
    oneOf("type", t.type, ["record", "list"]);
    oneOf("own_record", t.own_record, ["same", "differs"]);
    oneOf("defined", t.defined, ["same", "differs"]);
    // every_case, left_out and common in older lists are ignored:
    // the script derives them from evidence, see below.
    t.ways ??= [];
    const is = t.ways.map((w) => low(w.is));
    for (const w of t.ways) {
      if (!WAYS.includes(low(w.is))) errors.push(`${at}: a way's "is" must be one of ${WAYS.join(", ")}.`);
      if (!low(w.label)) errors.push(`${at}: way "${w.is}" needs a label.`);
      if (w.entities !== undefined && !Array.isArray(w.entities)) errors.push(`${at}: way "${w.is}" entities must be a list when given, [] when it needs none.`);
      if (low(w.is) === "with" && !low(w.with)) errors.push(`${at}: way "with" must name the other thing in "with".`);
    }
    if (new Set(is).size !== is.length) errors.push(`${at}: two ways have the same "is".`);
    if (low(t.defined) === "differs" && is.filter((x) => SCOPES.includes(x)).length < 2) {
      errors.push(`${at}: defined differs, so list at least two of the ways once, template, each.`);
    }
    if (low(t.own_record) === "differs" && !(is.some((x) => x === "field" || x === "with") && is.some((x) => x === "own" || SCOPES.includes(x)))) {
      errors.push(`${at}: own_record differs, so list a way "own" (or once, template, each) and a way "field" or "with".`);
    }
    if (low(t.own_record) === "same" && low(t.defined) === "same" && is.length > 1) {
      errors.push(`${at}: it has several ways, so own_record or defined must be "differs".`);
    }
  }
};
check(listed);
stop(errors);

type MergedWay = { is: string; label: string; entities: string[]; with?: string };
type Merged = {
  name: string;
  order: number;
  type: string;
  partOf?: string;
  ways: MergedWay[];
};
// Entities a way needs when the list does not name them: the thing
// itself, its template, or none. A supplied list always wins.
const wayEntities = (t: Thing, w: Way): string[] => {
  if (Array.isArray(w.entities)) return w.entities;
  if (["own", "once", "each"].includes(low(w.is))) return [t.name];
  if (low(w.is) === "template") return [`${t.name} template`];
  return [];
};
const things: Merged[] = listed.map((t, order) => {
  // Defined once, in a template or each time says more than "own".
  const scoped = t.ways!.some((w) => SCOPES.includes(low(w.is)));
  const ways = t.ways!
    .map((w) => ({ ...w, is: low(w.is), entities: wayEntities(t, w) }))
    .filter((w) => !(scoped && w.is === "own"));
  return {
    name: t.name,
    order,
    type: low(t.type),
    partOf: t.part_of,
    ways: ways.length > 1 ? ways : [],
  };
});
const find = (name: unknown): Merged | undefined => things.find((t) => key(t.name) === key(name));
const label = (name: string): string => find(name)?.name ?? name;

// 2. The list fits the things.
const main = find(list.main);
if (!main) errors.push(`main: "${list.main ?? ""}" is not in things.`);
else if (main.ways.length < 2) errors.push(`"${main.name}" is the main thing: list the ways it can be modeled, at least two.`);
const request = Object.entries(list.request ?? {});
if (request.length === 0) errors.push(`"request" is empty: enter everything the request names, with the thing that covers it.`);
for (const [words, thing] of request) {
  if (!find(thing)) errors.push(`request: "${words}" points to "${thing}", which is not in things. Add it there, or use the right name.`);
}
const named = new Set(request.map(([, thing]) => find(thing)));
for (const t of things) {
  if (t.partOf && !find(t.partOf)) errors.push(`"${t.name}": part_of "${t.partOf}" is not in things.`);
}
for (const l of list.object_lists ?? []) {
  if (!low(l.url)) errors.push(`Object list of ${l.product}: no url.`);
  for (const [object, thing] of Object.entries(l.objects ?? {})) {
    if (!["platform", "detail"].includes(low(thing)) && !find(thing)) {
      errors.push(`Object list of ${l.product}: "${object}" points to "${thing}", which is not in things. Add it there, or use the right name.`);
    }
  }
}
const read3 = new Set((list.object_lists ?? []).filter((l) => Object.keys(l.objects ?? {}).length > 0).map((l) => low(l.product))).size;
if (read3 < MIN_OBJECT_LISTS) warnings.push(`Object lists of only ${read3} product(s) read, ${MIN_OBJECT_LISTS} wanted: parts may be missing.`);
for (const [thing, byProduct] of Object.entries(list.answers ?? {})) {
  const t = find(thing);
  if (!t) {
    errors.push(`answers: "${thing}" is not in things.`);
    continue;
  }
  for (const [p, a] of Object.entries(byProduct)) {
    if (!products.some((x) => low(x) === low(p))) errors.push(`answers, "${thing}": "${p}" is not in products.`);
    const allowed = [...t.ways.map((w) => w.is), "none", "unsure"];
    for (const f of ["known", "way"] as const) {
      if (low(a?.[f]) && !allowed.includes(low(a?.[f]))) errors.push(`answers, "${thing}", ${p}: ${f} must be one of ${allowed.join(", ")}.`);
    }
    if (low(a?.url) && !low(a?.way)) errors.push(`answers, "${thing}", ${p}: it has a url, so enter the way that page shows.`);
  }
}
stop(errors);

// 3. Evidence decides what is core, what is an optional part, and
// what is dropped. A product counts for a thing when its object
// list contains the thing, or a page confirms the product has it
// (a confirmed "none" is evidence of absence, not presence). One
// product counts once, however many pages show it.
const answerOf = (t: Merged, p: string): Answer | undefined => {
  const byProduct = Object.entries(list.answers ?? {}).find(([n]) => key(n) === key(t.name))?.[1] ?? {};
  return Object.entries(byProduct).find(([n]) => low(n) === low(p))?.[1];
};
// What a page shows counts first, then what the model knows. A page that
// was not found never erases what was known.
const onPage = (t: Merged, p: string): boolean => {
  const a = answerOf(t, p);
  return low(a?.url) !== "" && low(a?.way) !== "unsure";
};
const wayOf = (t: Merged, p: string): string => {
  const a = answerOf(t, p);
  if (onPage(t, p)) return low(a?.way);
  return ["", "unsure"].includes(low(a?.known)) ? low(a?.way) : low(a?.known);
};
const inObjectList = (t: Merged, p: string): boolean =>
  (list.object_lists ?? []).some(
    (l) => low(l.product) === low(p) && Object.values(l.objects ?? {}).some((thing) => key(thing) === key(t.name)),
  );
const confirmedHas = (t: Merged, p: string): boolean =>
  onPage(t, p) && !["", "none", "unsure"].includes(low(answerOf(t, p)?.way));
const coverage = (t: Merged): number => products.filter((p) => inObjectList(t, p) || confirmedHas(t, p)).length;
const coverageRatio = (t: Merged): number => (products.length === 0 ? 0 : coverage(t) / products.length);
// How common a thing is, derived: most products have it, some do,
// or few do. Left out somewhere is coverage below every product.
const common = (t: Merged): string => (coverageRatio(t) >= 0.6 ? "most" : coverageRatio(t) >= 0.4 ? "some" : "few");
// The evidence gate: a thing the request names, the main thing, a
// thing in an object list, or a thing a page confirms somewhere
// survives. A thing only recalled, with no evidence anywhere, is
// dropped from the result and named. The gate is final: questions
// are still asked while evidence can still arrive.
const survives = (t: Merged): boolean => t === main || named.has(t) || coverage(t) > 0;
const dropped = things.filter((t) => !survives(t));
// Core things go in the entity list: what the request names, the
// main thing, and what most products have. The others are optional
// parts, offered to the user.
const isCore = (t: Merged): boolean => t === main || named.has(t) || coverageRatio(t) >= 0.6;
const isPart = (t: Merged): boolean => t.type === "record" && !isCore(t);
const chain = (t: Merged): Merged[] => {
  const up: Merged[] = [];
  for (let p: Merged | undefined = t; p && !up.includes(p); p = p.partOf ? find(p.partOf) : undefined) up.push(p);
  return up;
};
const partAbove = (t: Merged): Merged | undefined => chain(t).find((p) => isPart(p) && survives(p));
// A part is recommended when a fair share of products have it, or
// it belongs to a core thing. A part under a part that is not
// recommended is not recommended either.
const ownRecommended = (t: Merged): boolean => {
  if (!isPart(t)) return true;
  if (coverageRatio(t) >= 0.4) return true;
  const parent = t.partOf ? find(t.partOf) : undefined;
  return parent !== undefined && isCore(parent);
};
const recommendedPart = (t: Merged): boolean => chain(t).filter(survives).every(ownRecommended);
const inScope = (t: Merged): boolean => t.type === "record" || t === main || named.has(t) || common(t) !== "few";
const commonRank = (t: Merged): number => ["most", "some", "few"].indexOf(common(t));
const parts = things
  .filter((t) => isPart(t) && survives(t))
  .sort((a, b) => Number(recommendedPart(b)) - Number(recommendedPart(a)) || commonRank(a) - commonRank(b) || a.order - b.order);
const offered = parts.slice(0, MAX_PARTS);

// Main thing, what the request names, the core, then optional parts;
// records before lists; then the choices that change most entities, and
// the order of the work.
const spread = (t: Merged): number => {
  const sizes = t.ways.map((w) => w.entities.length);
  return Math.max(...sizes) - Math.min(...sizes);
};
const place = (t: Merged): number => (t === main ? 0 : named.has(t) ? 1 : partAbove(t) ? 3 : 2);
const ranked = things
  .filter((t) => t.ways.length > 1 && inScope(t) && (!partAbove(t) || offered.includes(partAbove(t)!)))
  .sort(
    (a, b) =>
      place(a) - place(b) ||
      Number(a.type === "list") - Number(b.type === "list") ||
      spread(b) - spread(a) ||
      a.order - b.order,
  );
// "A is the same record as B" and "B is the same record as A" are one
// question.
const pairs = (t: Merged): string[] => t.ways.filter((w) => w.is === "with").map((w) => [key(t.name), key(w.with)].sort().join("|"));
const taken = new Map<string, Merged>();
const mirrored = new Map<Merged, Merged>();
const choices = ranked.filter((t) => {
  const twin = pairs(t).map((p) => taken.get(p)).find(Boolean);
  if (twin && t !== main && t.ways.every((w) => w.is === "own" || w.is === "with")) {
    mirrored.set(t, twin);
    return false;
  }
  for (const p of pairs(t)) if (!taken.has(p)) taken.set(p, t);
  return true;
});
const room = MAX_QUESTIONS - (offered.length > 0 ? 1 : 0);
const looked = choices.slice(0, room);
const pastLimit = choices.slice(room);

const ask = (t: Merged, p: string) => ({
  product: p,
  thing: t.name,
  question: `${p}, ${t.name}: which one is it? ${t.ways.map((w) => `${w.is}: "${w.label}"`).join("; or ")}; or none: it has no such thing`,
});
const cells = looked.flatMap((t) => products.map((p) => ({ t, p })));
const unanswered = cells.filter(({ t, p }) => !low(answerOf(t, p)?.known) && !onPage(t, p));
if (unanswered.length > 0) {
  print({
    status: "from_knowledge",
    hint: 'Answer all of them now, before any search, in "known". Use "unsure" only for what you really do not know.',
    from_knowledge: unanswered.map(({ t, p }) => ask(t, p)),
    warnings,
  });
}
// The closer the ways are, the sooner one answer changes what most
// products do. One narrow question each: it names every way, so the
// model also looks for the one it does not expect.
const lead = (t: Merged): number => {
  const counts = t.ways.map((w) => products.filter((p) => wayOf(t, p) === w.is).length).sort((a, b) => b - a);
  return counts[0] - (counts[1] ?? 0);
};
const open = cells
  .filter(({ t, p }) => !onPage(t, p) && !low(answerOf(t, p)?.searched))
  .sort((a, b) => lead(a.t) - lead(b.t) || looked.indexOf(a.t) - looked.indexOf(b.t) || products.indexOf(a.p) - products.indexOf(b.p));
if (open.length > 0) {
  print({ status: "look_up", open: open.length, look_up: open.map(({ t, p }) => ({ ...ask(t, p), known: wayOf(t, p) || "unsure" })), warnings });
}

// 4. What most products do. Evenly split: the most flexible way for the
// main thing, else the fewest entities. Nothing known: the usual way.
const decide = (t: Merged) => {
  const votes = new Map(t.ways.map((w) => [w, products.filter((p) => wayOf(t, p) === w.is)]));
  const top = Math.max(...t.ways.map((w) => votes.get(w)!.length));
  if (top === 0) return { best: t.ways[0], votes, tie: false };
  const leaders = t.ways.filter((w) => votes.get(w)!.length === top);
  const best = [...leaders].sort((a, b) =>
    t === main ? WAYS.indexOf(a.is) - WAYS.indexOf(b.is) : a.entities.length - b.entities.length || t.ways.indexOf(a) - t.ways.indexOf(b),
  )[0];
  return { best, votes, tie: leaders.length > 1 };
};

// When every product is confirmed on a page, and all that have it do the
// same, there is nothing to ask: it is a settled fact. One product that
// is not confirmed keeps it a question.
const agreed = (t: Merged): boolean => {
  const { best, votes } = decide(t);
  const others = t.ways.some((w) => w !== best && votes.get(w)!.length > 0);
  return products.every((p) => onPage(t, p)) && !others && votes.get(best)!.length >= MIN_AGREE;
};
// The evidence gate applies here, at the end: dropped things leave
// questions, settled facts and past-the-limit choices, and are
// named in the result instead.
const facts = looked.filter((t) => survives(t) && agreed(t));
const asked = looked.filter((t) => survives(t) && !facts.includes(t));
const pastLimitKept = pastLimit.filter(survives);

const entities: string[] = [];
const add = (name: string): void => {
  if (!entities.some((x) => key(x) === key(name))) entities.push(name);
};
for (const t of things) {
  if (!survives(t) || !inScope(t) || !recommendedPart(t)) continue;
  const twin = mirrored.get(t);
  if (twin && survives(twin) && decide(twin).best.is === "with") continue;
  if (t.ways.length === 0 || (twin && survives(twin))) {
    add(t.name);
    continue;
  }
  const { best } = decide(t);
  if (best.is === "with" && find(best.with!) && survives(find(best.with!)!)) add(label(best.with!));
  best.entities.forEach(add);
}

print({
  status: "done",
  question_count: (offered.length > 0 ? 1 : 0) + asked.length,
  entities_when_recommended: entities,
  parts_question: offered.map((t) => ({
    part: t.name,
    recommended: recommendedPart(t),
    common: common(t),
    ...(t.partOf ? { part_of: label(t.partOf) } : {}),
  })),
  questions: asked.map((t) => {
    const { best, votes, tie } = decide(t);
    const above = partAbove(t);
    return {
      about: t.name,
      ...(above ? { ask_only_if_chosen: above.name } : {}),
      recommended: best.label,
      evenly_split: tie,
      answers: [best, ...t.ways.filter((w) => w !== best)].map((w) => ({
        answer: w.label,
        is: w.is,
        entities: w.entities,
        products_confirmed: votes.get(w)!.filter((p) => onPage(t, p)),
        products_not_confirmed: votes.get(w)!.filter((p) => !onPage(t, p)),
      })),
    };
  }),
  settled_facts: facts.map((t) => {
    const { best, votes } = decide(t);
    const above = partAbove(t);
    return {
      about: t.name,
      ...(above ? { only_if_chosen: above.name } : {}),
      fact: best.label,
      products_confirmed: votes.get(best)!,
    };
  }),
  // A choice past the limit is settled without asking, so it shows
  // its evidence: which products a page confirms for each way, and
  // whether the products are evenly split.
  past_the_limit: pastLimitKept.map((t) => {
    const { best, votes, tie } = decide(t);
    return {
      about: t.name,
      answer: best.label,
      evenly_split: tie,
      answers: [best, ...t.ways.filter((w) => w !== best)].map((w) => ({
        answer: w.label,
        is: w.is,
        products_confirmed: votes.get(w)!.filter((p) => onPage(t, p)),
        products_not_confirmed: votes.get(w)!.filter((p) => !onPage(t, p)),
      })),
    };
  }),
  parts_not_offered: parts.slice(MAX_PARTS).map((t) => t.name),
  dropped_no_evidence: dropped.map((t) => t.name),
  warnings,
});
