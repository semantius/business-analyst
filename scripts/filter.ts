// Checks the filter's decisions (references/filter.md) against a
// result (references/research-process.md, section 6) and writes the
// filtered result. The same script serves one run and a merge of
// runs, because both results have the same structure.
//
// Usage: bun scripts/filter.ts <result.json> <filter.json> <filtered.json> [--named <named.json>]
//
// --named lists what the request names beyond the system itself, each
// with the feature or entity it became: that is core whatever its score.
//
// A feature from existing research (references/existing-research.md) has a
// "level" instead of a score. It is decided: filter.json leaves it out, and
// only what the request names changes it. The "notes" of such a result are
// model notes already.
//
// Prints the errors, or one status line and writes <filtered.json>:
// every feature with its status and share, the notes, the limits, the
// features each entity is built with, and the entities of the kept
// features, and what the request names when --named lists something.

import { readFileSync, writeFileSync } from "node:fs";
import { COMMON_SHARE, CORE_SHARE, LEVELS, levelsOf, MAX_LIST, weightOf, type Level } from "./levels.ts";

type Obj = Record<string, any>;

// One scale decides the level of every feature: of 100 organizations
// of the segment, how many use it (scripts/levels.ts). Nothing else
// does, and nothing overrules it, except that what the request names is
// core.
const STATUSES = ["core", "common", "also_available", "cut", "merged"];
const CHANGES = ["same_as", "move", "cut"];

const argv = process.argv.slice(2);
const namedAt = argv.indexOf("--named");
const namedPath = namedAt >= 0 ? argv[namedAt + 1] : undefined;
const [resultPath, filterPath, outPath, ...extra] = argv.filter((_, i) => namedAt < 0 || (i !== namedAt && i !== namedAt + 1));
if (!resultPath || !filterPath || !outPath || extra.length || (namedAt >= 0 && !namedPath)) {
  console.error("Usage: bun scripts/filter.ts <result.json> <filter.json> <filtered.json> [--named <named.json>]");
  process.exit(2);
}
const read = (path: string): Obj => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    console.error(`Cannot read ${path} as JSON: ${(e as Error).message}`);
    process.exit(2);
  }
};
const result = read(resultPath);
const filter = read(filterPath);
const namedRaw = namedPath ? read(namedPath) : [];

const errors: string[] = [];
const err = (m: string) => errors.push(m);
const low = (s: unknown) => String(s ?? "").trim().toLowerCase();
const key = (s: unknown) => low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown, at: string): Obj[] => {
  if (!Array.isArray(v)) {
    err(`${at} must be an array.`);
    return [];
  }
  return v.filter((x, i) => (isObj(x) ? true : (err(`${at}[${i}] must be an object.`), false)));
};
const text = (o: Obj, field: string, at: string): string => {
  const v = o[field];
  if (typeof v === "string" && v.trim()) return v.trim();
  err(`${at}: "${field}" must be a non-empty string.`);
  return "";
};
// The score of an item is the result's: one run's, or the mean of
// several. The filter neither estimates nor overrules.
const scoreOf = (used: unknown, at: string): number | null => {
  if (typeof used === "number") return Math.round(used);
  err(`${at} has no score in the result ("used"). Score it there; the filter does not estimate.`);
  return null;
};
const noScores = (raw: Obj, at: string) => {
  for (const field of ["share", "shares", "overrule"])
    if (raw[field] !== undefined) err(`${at}: leave "${field}" out; the scores come from the result and nothing overrules them.`);
};

const resultFeatures = list(result.features, "result features");
if (result.questions !== undefined)
  err('result: it has "questions", so an older process wrote it. Every entity belongs to a feature now; run the research again.');
if (filter.questions !== undefined) err('filter: leave "questions" out; there are none. Only features are chosen, and every entity is in one.');
const resultEntities = list(result.entities, "result entities");
const featureByKey = new Map(resultFeatures.map((f) => [key(f.name), f]));
const resultThings = [
  ...resultEntities,
  ...list(result.lists ?? [], "result lists"),
  // Only in results from before tags were entities like any other.
  ...list(result.platform_labels ?? [], "result platform_labels"),
];
const thingByKey = new Map(resultThings.map((t) => [key(t.name), t]));
// The level existing research gave a feature.
const givenLevel = (name: unknown): Level | undefined => featureByKey.get(key(name))?.level;
for (const f of resultFeatures)
  if (f.level !== undefined && !LEVELS.includes(f.level)) err(`result: "${f.name}" has the level "${f.level}", not one of ${LEVELS.join(", ")}.`);

// What the request names beyond the system itself. Each is a feature,
// or else an entity or list, or it says where it is instead. A name
// written exactly so goes before one that differs in a plural s.
type Named = { words: string; is?: string; not_built?: string };
const named: Named[] = [];
const namedFeatures = new Set<string>();
const namedThings = new Set<string>();
for (const [i, raw] of list(namedRaw, "named").entries()) {
  const at = `named[${i}]`;
  const words = text(raw, "words", at);
  if ((raw.is === undefined) === (raw.not_built === undefined)) {
    err(`${at}: "${words}" needs either "is", the feature or entity it became, or "not_built", where it is instead.`);
    continue;
  }
  if (raw.is === undefined) {
    named.push({ words, not_built: text(raw, "not_built", at) });
    continue;
  }
  const is = text(raw, "is", at);
  const [feature, thing] = [featureByKey.get(key(is)), thingByKey.get(key(is))];
  const isThing = thing && (!feature || (low(thing.name) === low(is) && low(feature.name) !== low(is)));
  const found = isThing ? thing : feature;
  if (!found) {
    err(`${at}: "${is}" is not a feature, entity or list of the result.`);
    continue;
  }
  (isThing ? namedThings : namedFeatures).add(found.name);
  named.push({ words, is: found.name });
}

// Features. The score alone sets the status, except of what is named.
type Feature = { name: string; status: string; share: number | null; reason: string; merged_into?: string };
const features: Feature[] = [];
const seenFeatures = new Set<string>();
for (const [i, raw] of list(filter.features, "filter features").entries()) {
  const at = `filter features[${i}]`;
  const name = text(raw, "name", at);
  const status = text(raw, "status", at);
  const reason = text(raw, "reason", at);
  const info = featureByKey.get(key(name));
  if (!info) {
    err(`${at}: unknown feature "${name}". It is not in the result.`);
    continue;
  }
  if (seenFeatures.has(key(name))) err(`${at}: feature "${name}" appears twice.`);
  seenFeatures.add(key(name));
  if (info.level) {
    err(`${at}: "${info.name}" is from existing research and decided already; leave it out of the filter.`);
    continue;
  }
  noScores(raw, at);
  if (raw.entities !== undefined) err(`${at}: "entities" is not part of a feature's decision; every entity is decided in the "entities" of the filter.`);
  if (!STATUSES.includes(status)) err(`${at}: status must be one of ${STATUSES.join(", ")}.`);
  const feature: Feature = { name: info.name, status, share: scoreOf(info.used, `${at}: "${info.name}"`), reason };
  if (status === "merged") feature.merged_into = text(raw, "merged_into", at);
  features.push(feature);
}
for (const f of resultFeatures)
  if (f.level) features.push({ name: f.name, status: f.level, share: null, reason: "Decided by existing research." });
  else if (!seenFeatures.has(key(f.name)))
    err(`filter features: "${f.name}" has no decision. Every feature is kept or cut, with a reason.`);
const ranked = features
  .filter((f): f is Feature & { share: number } => f.status !== "merged" && f.share !== null)
  .sort((a, b) => b.share - a.share);
// Core because the request names it: a named feature, with the one it is
// merged into, and for a named entity that no core feature holds, the
// highest-scoring feature that does.
const namedCore = new Set<string>();
const nameCore = (feature: string) => {
  namedCore.add(feature);
  const merged = features.find((f) => f.status === "merged" && key(f.name) === feature);
  if (merged) namedCore.add(key(merged.merged_into));
};
for (const name of namedFeatures) nameCore(key(name));
const isCore = (feature: string) =>
  namedCore.has(key(feature)) || features.some((f) => key(f.name) === key(feature) && ((f.share ?? 0) >= CORE_SHARE || givenLevel(f.name) === "core"));
{
  const changed = (Array.isArray(filter.entities) ? filter.entities : []).filter(isObj);
  const targetOf = (c: Obj) => (c.change === "same_as" ? key(c.target) : null);
  const holders = (name: string): string[] => {
    const to = changed.find((c) => key(c.name) === name && c.change === "move")?.to;
    return (to === undefined ? (thingByKey.get(name)?.features ?? []) : [to].flat()).map(key);
  };
  // A merged feature holds nothing itself; the one it joins does.
  const joins = (feature: string) => key(features.find((f) => f.status === "merged" && key(f.name) === feature)?.merged_into ?? feature);
  const open: { name: string; from: string[]; highest: string; score: number; ties: number }[] = [];
  for (const name of [...namedThings].map(key)) {
    const change = changed.find((c) => key(c.name) === name);
    if (change?.change === "cut") err(`filter entities: "${change.name}" is named by the request, so it is built and cannot be cut.`);
    // The same thing under another name brings its features along.
    const built = (change && targetOf(change)) ?? name;
    const from = [built, ...changed.filter((c) => targetOf(c) === built).map((c) => key(c.name))].flatMap(holders);
    const holding = resultFeatures.filter((f) => from.map(joins).includes(key(f.name))).sort((a, b) => weightOf(b) - weightOf(a));
    if (holding[0]) open.push({ name, from, highest: key(holding[0].name), score: weightOf(holding[0]), ties: holding.filter((f) => weightOf(f) === weightOf(holding[0])).length });
  }
  // The lowest first, then the one with the fewest to choose from: what
  // it makes core may hold the others already. So the order in which the
  // request names them does not matter.
  open.sort((a, b) => a.score - b.score || a.ties - b.ties || (a.name < b.name ? -1 : 1));
  for (const x of open) if (!x.from.map(joins).some(isCore)) namedCore.add(x.highest);
  // Where only a merged feature brings the entity into core, that feature
  // is core too, so its merge is not refused below.
  for (const f of open.filter((x) => !x.from.some(isCore)).flatMap((x) => x.from)) if (isCore(joins(f))) namedCore.add(f);
}
for (const f of features)
  if (givenLevel(f.name) && f.status !== "core" && namedCore.has(key(f.name))) Object.assign(f, { status: "core", reason: "The request names it, or an entity it holds." });
const kept = features.filter((f) => f.status !== "cut" && f.status !== "merged");
// In a result combined from several domains every feature has its
// domain, and each domain has lists of its own.
const domainOf = (f: Feature) => key(featureByKey.get(key(f.name))!.domain);
const levels = new Map(
  [...new Set(ranked.map(domainOf))].flatMap((domain) => [
    ...levelsOf(
      ranked
        .filter((f) => !namedCore.has(key(f.name)) && domainOf(f) === domain)
        .map((f) => {
          const info = featureByKey.get(key(f.name))!;
          return { name: f.name, share: f.share, order: info.tie_order, runs: info.runs };
        }),
      result.runs ?? 1,
    ),
  ]),
);
for (const f of ranked) if (namedCore.has(key(f.name))) levels.set(f.name, "core");
const coreCount = ranked.filter((f) => levels.get(f.name) === "core").length;
if (!coreCount && !kept.some((f) => givenLevel(f.name) && f.status === "core"))
  err(`filter features: no feature has a score of ${CORE_SHARE} or more, so nothing would be built for everyone. What the request names is core: list it with --named.`);
for (const f of ranked)
  if (f.status !== levels.get(f.name) && STATUSES.includes(f.status)) {
    if (namedCore.has(key(f.name))) {
      err(`filter features: "${f.name}" is core whatever its score, because the request names it or an entity it holds.`);
      continue;
    }
    const at = (level: string) => ranked.filter((x) => levels.get(x.name) === level && domainOf(x) === domainOf(f)).map((x) => `${x.name} ${x.share}`).join(", ") || "none";
    err(
      `filter features: "${f.name}" with a score of ${f.share} is ${levels.get(f.name)}. Core: ${CORE_SHARE} or more (${at("core")}). ` +
        `Common: the highest from ${COMMON_SHARE}, up to ${MAX_LIST} (${at("common")}). Also available: the next highest, up to ${MAX_LIST} more ` +
        `(${at("also_available")}). Neither has a feature only one of several runs found. The rest is cut. A tie at the end of a list is decided by "tie_order" when the result has it; without it the same score gets the same status, and the border moves.`,
    );
  }
const keptKeys = new Set(kept.map((f) => key(f.name)));
// A merged feature joins a kept feature: its entities and lists
// are that feature's from here on.
const mergedInto = new Map<string, string>();
for (const f of features.filter((x) => x.status === "merged")) {
  const target = kept.find((k) => key(k.name) === key(f.merged_into));
  if (!target) err(`filter features: "${f.name}" is merged into "${f.merged_into}", which is not a kept feature.`);
  else {
    mergedInto.set(key(f.name), target.name);
    if ((f.share ?? 0) > (target.share ?? weightOf({ level: givenLevel(target.name) })))
      err(`filter features: "${f.name}" (${f.share}) is merged into "${target.name}" (${target.share ?? givenLevel(target.name)}); merge into the one with the higher score.`);
    // Merged into a core feature it would be out of sight again, unless
    // nothing of it is new: each of its entities is one that is there.
    else if (isCore(target.name) && !isCore(f.name)) {
      const same = new Map<string, string>((Array.isArray(filter.entities) ? filter.entities : []).filter((c: Obj) => c?.change === "same_as").map((c: Obj) => [key(c.name), key(c.target)]));
      const inCore = (name: string) => (resultEntities.find((e) => key(e.name) === name)?.features ?? []).some((x: string) => kept.some((k) => key(k.name) === key(x) && isCore(k.name)));
      if (resultEntities.some((e) => (e.features ?? []).some((x: string) => key(x) === key(f.name)) && !inCore(key(e.name)) && !inCore(same.get(key(e.name)) ?? "")))
        err(
          `filter features: "${f.name}" (${f.share}) is not built for everyone, so it does not join "${target.name}" (${target.share ?? givenLevel(target.name)}), which is. It keeps the level of its own score. ` +
            `Only a feature that adds nothing joins it: one whose every entity is in a core feature already, or same_as one that is.`,
        );
    }
  }
}
const featureOf = (name: string) => mergedInto.get(key(name)) ?? featureByKey.get(key(name))?.name ?? name;

// Entities have no score. An entity is built with every kept feature
// that needs it, once; the review corrects which features those are,
// merges the same thing, and cuts what the features do without.
for (const t of resultThings)
  if (!Array.isArray(t.features) || !t.features.length) err(`result: "${t.name}" names no feature in "features". Every entity belongs to at least one.`);
const unique = (names: string[]) => [...new Map(names.map((n) => [key(n), n])).values()];
type Change = { name: string; change: string; target: string | null; to: string[] | null; held_by?: string; reason: string };
const changes: Change[] = [];
for (const [i, raw] of list(filter.entities ?? [], "filter entities").entries()) {
  const at = `filter entities[${i}]`;
  const name = text(raw, "name", at);
  const change = text(raw, "change", at);
  const reason = text(raw, "reason", at);
  noScores(raw, at);
  if (!thingByKey.has(key(name))) err(`${at}: "${name}" is not an entity or list of the result.`);
  if (!CHANGES.includes(change)) err(`${at}: change must be one of ${CHANGES.join(", ")}.`);
  let target: string | null = null;
  let to: string[] | null = null;
  if (change === "same_as") {
    target = text(raw, "target", at);
    if (!thingByKey.has(key(target))) err(`${at}: target "${target}" is not an entity of the result.`);
    else if (key(target) === key(name)) err(`${at}: "${name}" cannot be the same as itself.`);
  }
  if (change === "move") {
    const names: unknown[] = Array.isArray(raw.to) ? raw.to : [raw.to];
    if (!names.length || names.some((x) => typeof x !== "string" || !x.trim())) err(`${at}: "to" must name every kept feature that needs "${name}".`);
    else {
      to = unique((names as string[]).map(featureOf));
      for (const x of to) if (!keptKeys.has(key(x))) err(`${at}: "${x}" is not a kept feature.`);
    }
  }
  if (changes.some((c) => key(c.name) === key(name))) err(`${at}: "${name}" appears twice.`);
  const added: Change = { name, change, target, to, reason };
  if (raw.held_by !== undefined) {
    if (change !== "cut") err(`${at}: "held_by" is only for an entity that is cut.`);
    added.held_by = text(raw, "held_by", at);
  }
  changes.push(added);
}
const changeOf = new Map(changes.map((c) => [key(c.name), c]));
const sameAs = new Set(changes.filter((c) => c.change === "same_as").map((c) => key(c.name)));
// Entities that are not built.
const cutKeys = new Set(changes.filter((c) => c.change === "cut").map((c) => key(c.name)));
for (const c of changes)
  if (c.change === "same_as" && (sameAs.has(key(c.target)) || cutKeys.has(key(c.target))))
    err(`filter entities: "${c.name}" is same_as "${c.target}", which is not built itself. Name the entity that is.`);
// The kept features an entity is built with, after merges and moves.
// What is the same as another brings its features along: they need
// the other one now.
const ownHomes = (t: Obj): string[] => changeOf.get(key(t.name))?.to ?? unique((t.features ?? []).map(featureOf)).filter((x) => keptKeys.has(key(x)));
const homes = new Map<string, string[]>(resultThings.map((t) => [key(t.name), ownHomes(t)]));
for (const c of changes)
  if (c.change === "same_as" && homes.has(key(c.target)))
    homes.set(key(c.target), unique([...homes.get(key(c.target))!, ...(homes.get(key(c.name)) ?? [])]));
const homesOf = (name: unknown) => homes.get(key(name)) ?? [];
// Built whenever the feature is: in the feature itself or a core one.
const builtWith = (name: unknown, feature: string) => homesOf(name).some((h) => isCore(h) || key(h) === key(feature));
const isBuilt = (name: unknown) => homesOf(name).length > 0 && !cutKeys.has(key(name)) && !sameAs.has(key(name));
for (const x of changes)
  if (x.held_by) {
    if (!isBuilt(x.held_by)) err(`"${x.name}": held_by "${x.held_by}" is not an entity that is built.`);
    // Whoever has a feature of it must have the entity that holds it.
    else
      for (const h of homesOf(x.name))
        if (!builtWith(x.held_by, h)) err(`"${x.name}": held_by "${x.held_by}" is in "${homesOf(x.held_by).join('", "')}", which is not built whenever "${h}" is.`);
  }
for (const f of kept)
  if (!resultEntities.some((e) => isBuilt(e.name) && homesOf(e.name).some((h) => key(h) === key(f.name))))
    err(`filter entities: nothing is left of "${f.name}". A kept feature has at least one entity.`);

const notes = [
  ...((result.notes ?? []) as string[]).map((note) => ({ text: note, reason: "From existing research." })),
  ...list(filter.notes ?? [], "filter notes").map((raw, i) => ({
    text: text(raw, "text", `filter notes[${i}]`),
    reason: text(raw, "reason", `filter notes[${i}]`),
  })),
];
const limits = Array.isArray(filter.limits) ? filter.limits.map(String) : [];

if (errors.length > 0) {
  console.error(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

// The entities of the kept features.
const scope = new Set<string>();
for (const e of resultEntities) if (homesOf(e.name).length) scope.add(e.name);

// Names compared case-insensitively: keep the scope free of a name
// a change merged away or cut under another spelling.
for (const c of changes.filter((x) => x.change === "same_as" || x.change === "cut"))
  for (const name of [...scope]) if (key(name) === key(c.name)) scope.delete(name);
// Every entity and list that is always built with a
// kept feature, with all of those features.
const placement = resultThings.filter((t) => isBuilt(t.name)).map((t) => ({ name: t.name, features: homesOf(t.name) }));
// What is named, under the name it is built with.
const builtAs = (is: string) =>
  namedFeatures.has(is) ? featureOf(is) : sameAs.has(key(is)) ? thingByKey.get(key(changeOf.get(key(is))!.target))!.name : is;
const namedOut = named.map((n) => (n.is ? { ...n, is: builtAs(n.is) } : n));
const levelCount = (level: string) => kept.filter((f) => f.status === level).length;
writeFileSync(
  outPath,
  JSON.stringify({ features, entity_changes: changes, placement, notes, limits, entities: [...scope].sort(), ...(named.length ? { named: namedOut } : {}) }, null, 2) + "\n",
);
console.log(
  `filtered: ${kept.length} features kept (${levelCount("core")} core, ${levelCount("common")} common), ${scope.size} entities, ` +
    `${notes.length} notes; written to ${outPath}`,
);
