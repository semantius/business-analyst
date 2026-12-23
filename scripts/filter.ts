// Checks the filter's decisions (references/filter.md) against a
// result (references/research-process.md, section 7) and writes the
// filtered result. The same script serves one run and a merge of
// runs, because both results have the same structure.
//
// Usage: bun scripts/filter.ts <result.json> <filter.json> <filtered.json>
//
// Prints the errors, or one status line and writes <filtered.json>:
// every feature with its status, the core entities with their
// outcome, every question of a kept feature asked or made a note
// with its default and texts, the notes, the limits, and the
// entities under those choices.

import { readFileSync, writeFileSync } from "node:fs";

type Obj = Record<string, any>;

const MAX_FEATURES = 8;
const MAX_QUESTIONS = 6;
// More than half: a feature can be common, an entity can stay.
const COMMON_SHARE = 55;
const MAX_COMMON = 4;
const NOTE_SHARE = 75;
const CORE_SHARE = 85;
const STATUSES = ["core", "common", "also_available", "cut", "merged"];
const OUTCOMES = ["asked", "note", "merged", "cut"];
const CHANGES = ["same_as", "move", "cut", "keep"];
const CORE_OUTCOMES = ["core", "moved", "cut"];

const [resultPath, filterPath, outPath, ...extra] = process.argv.slice(2);
if (!resultPath || !filterPath || !outPath || extra.length) {
  console.error("Usage: bun scripts/filter.ts <result.json> <filter.json> <filtered.json>");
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
const isShare = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100 && v % 10 === 0;

// The share of an item is the result's estimate of use: one run's,
// or the mean of a merge. The filter does not estimate again. It may
// overrule one, with its own share and the reason in "overrule". A
// result without an estimate takes the filter's share.
const shareOf = (used: unknown, raw: Obj, at: string): number | null => {
  const estimated = typeof used === "number" ? Math.round(used) : null;
  if (estimated !== null && raw.overrule === undefined) {
    if (raw.share !== undefined && raw.share !== null && raw.share !== estimated)
      err(`${at}: the result's estimate is ${estimated}; leave "share" out, or say in "overrule" why it is wrong.`);
    return estimated;
  }
  if (raw.overrule !== undefined) text(raw, "overrule", at);
  if (isShare(raw.share)) return raw.share;
  err(`${at}: share must be 0 to 100 in steps of 10.`);
  return null;
};

// How many of the shares, highest first, are within a limit. The same
// share always gets the same result: when a tie crosses the limit,
// all of the tie are in if it began before the last place, and none
// if it began there.
const within = (shares: number[], limit: number): number => {
  if (shares.length <= limit || shares[limit] !== shares[limit - 1]) return Math.min(shares.length, limit);
  const start = shares.indexOf(shares[limit]);
  return start === limit - 1 ? start : shares.lastIndexOf(shares[limit]) + 1;
};

const resultFeatures = list(result.features, "result features");
const resultQuestions = list(result.questions, "result questions");
const resultEntities = list(result.entities, "result entities");
const featureByKey = new Map(resultFeatures.map((f) => [key(f.name), f]));
const questionById = new Map(resultQuestions.map((q) => [String(q.id), q]));
// Entities an answer creates follow their question, not a share.
const answerCreated = new Set(
  resultQuestions.flatMap((q) =>
    (q.answers ?? []).flatMap((a: Obj) => (a.conditional_entities ?? []).map(key)),
  ),
);
const core = resultFeatures.find((f) => f.core);
if (!core) err("result: no feature is core.");

// Features.
type CoreEntity = { name: string; share: number; outcome: string; moved_to: string | null; held_by?: string; reason: string };
type Feature = {
  name: string;
  status: string;
  share: number | null;
  reason: string;
  overrule?: string;
  merged_into?: string;
  entities?: CoreEntity[];
};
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
  if (!STATUSES.includes(status)) err(`${at}: status must be one of ${STATUSES.join(", ")}.`);
  if (info.core && status !== "core") err(`${at}: "${info.name}" is the core feature, so its status is core.`);
  if (!info.core && status === "core") err(`${at}: "${info.name}" is optional; only the core feature is core.`);
  const share = info.core || status === "merged" ? null : shareOf(info.used, raw, at);
  const feature: Feature = { name: info.name, status, share, reason };
  if (raw.overrule !== undefined) feature.overrule = text(raw, "overrule", at);
  if (status === "merged") {
    feature.merged_into = text(raw, "merged_into", at);
    // Merged into the core, a feature is built for everyone.
    if (core && key(feature.merged_into) === key(core.name) && typeof info.used === "number" && Math.round(info.used) < CORE_SHARE && raw.overrule === undefined)
      err(`${at}: ${Math.round(info.used)} of 100 use "${info.name}"; merged into the core everyone gets it, which needs ${CORE_SHARE}, or an "overrule" saying why it is the same thing.`);
  }
  if (info.core) {
    const coreEntities = resultEntities.filter(
      (e) => key(e.feature) === key(info.name) && !answerCreated.has(key(e.name)),
    );
    const coreByKey = new Map(coreEntities.map((e) => [key(e.name), e]));
    const seen = new Set<string>();
    feature.entities = [];
    for (const [j, e] of list(raw.entities ?? [], `${at} entities`).entries()) {
      const eAt = `${at} entities[${j}]`;
      const eName = text(e, "name", eAt);
      const outcome = text(e, "outcome", eAt);
      const eReason = text(e, "reason", eAt);
      const entity = coreByKey.get(key(eName));
      if (!entity) {
        err(`${eAt}: "${eName}" is not an entity of the core that no answer creates.`);
        continue;
      }
      if (seen.has(key(eName))) err(`${eAt}: "${eName}" appears twice.`);
      seen.add(key(eName));
      const eShare = shareOf(entity.used, e, eAt);
      if (!CORE_OUTCOMES.includes(outcome)) err(`${eAt}: outcome must be one of ${CORE_OUTCOMES.join(", ")}.`);
      if (eShare !== null && outcome === "core" && eShare < COMMON_SHARE)
        err(`${eAt}: an entity stays in the core only with a share of ${COMMON_SHARE} or more.`);
      if (eShare !== null && outcome !== "core" && eShare >= CORE_SHARE)
        err(`${eAt}: an entity with a share of ${CORE_SHARE} or more stays in the core.`);
      let movedTo: string | null = null;
      if (outcome === "moved") {
        const target = featureByKey.get(key(e.moved_to));
        if (!target || target.core) err(`${eAt}: moved_to must name an optional feature of the result.`);
        else movedTo = target.name;
      }
      feature.entities.push({
        name: entity.name,
        share: eShare ?? 0,
        outcome,
        moved_to: movedTo,
        ...(outcome === "cut" && e.held_by !== undefined ? { held_by: text(e, "held_by", eAt) } : {}),
        reason: eReason,
      });
    }
    for (const e of coreEntities)
      if (!seen.has(key(e.name)))
        err(`${at} entities: "${e.name}" has no share. Every entity of the core that no answer creates gets one.`);
  }
  features.push(feature);
}
for (const f of resultFeatures)
  if (!seenFeatures.has(key(f.name)))
    err(`filter features: "${f.name}" has no decision. Every feature is kept or cut, with a reason.`);
const kept = features.filter((f) => f.status !== "cut" && f.status !== "merged");
// Kept are the highest optional features up to the limit, common the
// highest MAX_COMMON of COMMON_SHARE or more.
const ranked = features
  .filter((f): f is Feature & { share: number } => f.status !== "core" && f.status !== "merged" && f.share !== null)
  .sort((a, b) => b.share - a.share);
const keptCount = within(ranked.map((f) => f.share), MAX_FEATURES - 1);
const commonCount = within(ranked.map((f) => f.share).filter((x) => x >= COMMON_SHARE), MAX_COMMON);
for (const [i, f] of ranked.entries()) {
  const expected = i < commonCount ? "common" : i < keptCount ? "also_available" : "cut";
  if (f.status !== expected && STATUSES.includes(f.status))
    err(
      `filter features: "${f.name}" with a share of ${f.share} is ${expected}. Common are the highest ${MAX_COMMON} of ${COMMON_SHARE} or more, ` +
        `kept are the highest ${MAX_FEATURES - 1} optional ones, the same share with the same status. Common: ` +
        `${ranked.slice(0, commonCount).map((x) => x.name).join(", ") || "none"}. Also available: ` +
        `${ranked.slice(commonCount, keptCount).map((x) => x.name).join(", ") || "none"}.`,
    );
}
const keptKeys = new Set(kept.map((f) => key(f.name)));
// A merged feature joins a kept feature: its entities, lists,
// platform labels and questions are that feature's from here on.
const mergedInto = new Map<string, string>();
for (const f of features.filter((x) => x.status === "merged")) {
  const target = kept.find((k) => key(k.name) === key(f.merged_into));
  if (!target) err(`filter features: "${f.name}" is merged into "${f.merged_into}", which is not a kept feature.`);
  else mergedInto.set(key(f.name), target.name);
}
const featureOf = (name: string) => mergedInto.get(key(name)) ?? featureByKey.get(key(name))?.name ?? name;

// Entities the review merges, moves, cuts or keeps below the line.
const thingNames = new Set(
  [
    ...resultEntities,
    ...list(result.lists ?? [], "result lists"),
    ...list(result.platform_labels ?? [], "result platform labels"),
  ].map((t) => key(t.name)),
);
for (const k of answerCreated) thingNames.add(k);
const entityByKey = new Map(resultEntities.map((e) => [key(e.name), e]));
const coreDecisions = new Map(
  (features.find((f) => f.status === "core")?.entities ?? []).map((e) => [key(e.name), e]),
);
for (const e of coreDecisions.values()) if (e.moved_to) e.moved_to = featureOf(e.moved_to);
type Change = { name: string; change: string; target: string | null; to: string | null; held_by?: string; overrule?: string; reason: string };
const changes: Change[] = [];
for (const [i, raw] of list(filter.entities ?? [], "filter entities").entries()) {
  const at = `filter entities[${i}]`;
  const name = text(raw, "name", at);
  const change = text(raw, "change", at);
  const reason = text(raw, "reason", at);
  if (!thingNames.has(key(name))) err(`${at}: "${name}" is not an entity, list or platform label of the result.`);
  if (!CHANGES.includes(change)) err(`${at}: change must be one of ${CHANGES.join(", ")}.`);
  let target: string | null = null;
  let to: string | null = null;
  if (change === "same_as") {
    target = text(raw, "target", at);
    if (!thingNames.has(key(target))) err(`${at}: target "${target}" is not an entity of the result.`);
  }
  if (change === "move" && answerCreated.has(key(name)))
    err(`${at}: an answer creates "${name}", so it moves with its question: set that question's feature.`);
  if (change === "move") {
    to = text(raw, "to", at);
    if (!keptKeys.has(key(featureOf(to)))) err(`${at}: "${to}" is not a kept feature.`);
    else to = featureOf(to);
  }
  if (changes.some((c) => key(c.name) === key(name))) err(`${at}: "${name}" appears twice.`);
  const added: Change = { name, change, target, to, reason };
  if (change === "cut" || change === "keep") {
    if (coreDecisions.has(key(name))) err(`${at}: "${name}" is an entity of the core; decide it there.`);
    if (answerCreated.has(key(name))) err(`${at}: an answer creates "${name}", so it follows its question.`);
    if (raw.overrule !== undefined) added.overrule = text(raw, "overrule", at);
    if (raw.held_by !== undefined) added.held_by = text(raw, "held_by", at);
    const entity = entityByKey.get(key(name));
    const share = entity && (typeof entity.used === "number" || raw.overrule !== undefined) ? shareOf(entity.used, raw, at) : null;
    if (change === "cut" && share !== null && share >= COMMON_SHARE && !added.held_by)
      err(`${at}: ${share} of 100 use "${name}"; it is cut only when a field of another entity holds it, named in "held_by".`);
  }
  changes.push(added);
}
// Nothing few use stays unseen: an entity of a kept feature below the
// line, of the organizations that use the feature, needs a decision.
for (const e of resultEntities)
  if (
    !coreDecisions.has(key(e.name)) &&
    !answerCreated.has(key(e.name)) &&
    keptKeys.has(key(featureOf(e.feature))) &&
    typeof e.used === "number" &&
    Math.round(e.used) < COMMON_SHARE &&
    !changes.some((c) => key(c.name) === key(e.name))
  )
    err(`filter entities: "${e.name}" is used by ${Math.round(e.used)} of 100 with "${featureOf(e.feature)}" and has no decision: cut, same_as, move, or keep with the reason it is needed.`);
const sameAs = new Set(changes.filter((c) => c.change === "same_as").map((c) => key(c.name)));
for (const e of coreDecisions.values()) {
  if (e.share < COMMON_SHARE || sameAs.has(key(e.name))) continue;
  if (e.outcome === "cut" && !e.held_by)
    err(`filter features: ${e.share} of 100 use "${e.name}"; it leaves the core only when a field of a core entity holds it, named in "held_by", or when it moves to a kept feature it has no use without.`);
  if (e.outcome === "moved" && e.moved_to && !keptKeys.has(key(e.moved_to)))
    err(`filter features: ${e.share} of 100 use "${e.name}", so it moves only to a kept feature; "${e.moved_to}" is cut.`);
}
// Entities that are not built, and those a field of another holds.
const cutKeys = new Set([
  ...changes.filter((c) => c.change === "cut").map((c) => key(c.name)),
  ...[...coreDecisions.values()]
    .filter((e) => e.outcome === "cut" || (e.outcome === "moved" && !keptKeys.has(key(e.moved_to))))
    .map((e) => key(e.name)),
]);
const heldKeys = new Set<string>();
for (const x of [...changes, ...coreDecisions.values()])
  if (x.held_by) {
    heldKeys.add(key(x.name));
    const holder = entityByKey.get(key(x.held_by));
    const built =
      holder && !cutKeys.has(key(holder.name)) && !sameAs.has(key(holder.name)) &&
      (keptKeys.has(key(featureOf(holder.feature))) || changes.some((c) => c.change === "move" && key(c.name) === key(holder.name)));
    if (!built) err(`"${x.name}": held_by "${x.held_by}" is not an entity that is built.`);
    else if (coreDecisions.has(key(x.name)) && coreDecisions.get(key(holder!.name))?.outcome !== "core")
      err(`"${x.name}": held_by "${x.held_by}" must be an entity that stays in the core.`);
  }

// Questions.
type Question = {
  id: string;
  topic: string;
  feature: string;
  outcome: string;
  default: string;
  shares: Record<string, number>;
  reason: string;
  overrule?: string;
  supports_others?: string;
  merged_into?: string;
  note?: string;
  text?: string;
  hint?: string;
  answers?: Record<string, { text: string; result: string }>;
};
const questions: Question[] = [];
const seenQuestions = new Set<string>();
for (const [i, raw] of list(filter.questions, "filter questions").entries()) {
  const at = `filter questions[${i}]`;
  const id = text(raw, "id", at);
  const outcome = text(raw, "outcome", at);
  const reason = text(raw, "reason", at);
  // A merged or cut question has no default of its own.
  const merged = outcome === "merged" || outcome === "cut";
  const chosen = merged ? "" : text(raw, "default", at);
  const q = questionById.get(id);
  if (!q) {
    err(`${at}: unknown question "${id}". It is not in the result.`);
    continue;
  }
  if (seenQuestions.has(id)) err(`${at}: question "${id}" appears twice.`);
  seenQuestions.add(id);
  if (!OUTCOMES.includes(outcome)) err(`${at}: outcome must be one of ${OUTCOMES.join(", ")}.`);
  const answerIs: string[] = (q.answers ?? []).map((a: Obj) => a.is);
  if (!merged && !answerIs.includes(chosen))
    err(`${at}: default "${chosen}" is not an answer of "${id}" (${answerIs.join(", ")}).`);
  // The review may move a question, with the entities its answers
  // create, to another kept feature.
  let feature = featureOf(q.feature);
  if (raw.feature !== undefined) {
    const moved = featureOf(text(raw, "feature", at));
    if (!keptKeys.has(key(moved))) err(`${at}: "${raw.feature}" is not a kept feature.`);
    else feature = moved;
  }
  if (!keptKeys.has(key(feature))) err(`${at}: "${id}" belongs to "${q.feature}", which is not kept.`);
  const shares: Record<string, number> = {};
  const question: Question = { id, topic: q.topic, feature, outcome, default: chosen, shares, reason };
  const sharesRaw = isObj(raw.shares) ? raw.shares : {};
  const estimated: Obj[] = (q.answers ?? []).filter((a: Obj) => typeof a.used === "number");
  if (!merged && raw.overrule !== undefined) question.overrule = text(raw, "overrule", at);
  if (!merged && raw.overrule === undefined && estimated.length === answerIs.length) {
    for (const a of estimated) shares[a.is] = Math.round(a.used);
    if (Object.entries(sharesRaw).some(([is, share]) => shares[is] !== share))
      err(`${at}: the shares come from the result (${Object.entries(shares).map(([is, share]) => `${is} ${share}`).join(", ")}); leave "shares" out, or say in "overrule" why they are wrong.`);
  } else
    for (const is of merged ? [] : answerIs) {
      if (!isShare(sharesRaw[is])) err(`${at}: shares needs "${is}" as 0 to 100 in steps of 10.`);
      else shares[is] = sharesRaw[is];
    }
  const top = Math.max(0, ...Object.values(shares));
  const highest = !(chosen in shares) || shares[chosen] === top;
  // A note may take an answer that also serves the other practices,
  // whatever its share; an asked question never does.
  if (raw.supports_others !== undefined) {
    question.supports_others = text(raw, "supports_others", at);
    if (outcome !== "note") err(`${at}: "supports_others" is only for a question made a note.`);
    else if (highest) err(`${at}: default "${chosen}" has the highest share; leave "supports_others" out.`);
  } else if (!highest)
    err(`${at}: default "${chosen}" does not have the highest share${outcome === "note" ? '; say in "supports_others" how it also serves the other practices at little cost, or choose the highest' : ""}.`);
  if (outcome === "asked" && chosen in shares && shares[chosen] >= NOTE_SHARE)
    err(`${at}: a default with a share of ${NOTE_SHARE} or more is a model note, not asked.`);
  Object.assign(question, { feature, default: chosen, shares });
  if (outcome === "merged") question.merged_into = text(raw, "merged_into", at);
  // A question goes with the entities it is about.
  const about: string[] = (q.entities ?? []).map(key).filter((k: string) => !answerCreated.has(k));
  if (outcome === "cut" && !about.some((k) => cutKeys.has(k)))
    err(`${at}: a question is cut only when an entity it is about is cut (${(q.entities ?? []).join(", ")}).`);
  // Without the cut ones, fewer than two are left to decide between.
  // A note may still say what holds a cut entity.
  const gone = about.filter((k) => cutKeys.has(k));
  if (gone.length > 0 && about.length - gone.length < 2 && (outcome === "asked" || (outcome === "note" && !gone.some((k) => heldKeys.has(k)))))
    err(`${at}: "${id}" is about ${gone.map((k) => entityByKey.get(k)?.name ?? k).join(", ")}, which is cut; cut the question too${outcome === "asked" ? ", or make it a note when a field holds the entity" : ""}.`);
  // A question made a note carries the note the build applies.
  if (outcome === "note") question.note = text(raw, "note", at);
  // An asked question carries the words the user hears: the
  // question, each answer's text and result, and a hint when one
  // helps.
  if (outcome === "asked") {
    question.text = text(raw, "text", at);
    if (raw.hint !== undefined) question.hint = text(raw, "hint", at);
    const answers = isObj(raw.answers) ? raw.answers : {};
    question.answers = {};
    for (const is of answerIs) {
      const a = isObj(answers[is]) ? answers[is] : {};
      question.answers[is] = { text: text(a, "text", `${at} answers ${is}`), result: text(a, "result", `${at} answers ${is}`) };
    }
  }
  questions.push(question);
}
for (const q of resultQuestions)
  if (keptKeys.has(key(featureOf(q.feature))) && !seenQuestions.has(String(q.id)))
    err(`filter questions: "${q.id}" has no decision. Every question of a kept feature is asked, made a note, merged or cut.`);
// A merged question is the same as a question asked or made a note.
for (const q of questions.filter((x) => x.outcome === "merged")) {
  const target = questions.find((x) => x.id === q.merged_into);
  if (!target || target.outcome === "merged" || target.outcome === "cut")
    err(`filter questions: "${q.id}" is merged into "${q.merged_into}", which is not asked or made a note.`);
}
const asked = questions.filter((q) => q.outcome === "asked");
if (asked.length > MAX_QUESTIONS)
  err(`filter questions: ${asked.length} asked questions exceeds the maximum of ${MAX_QUESTIONS}.`);

const notes = list(filter.notes ?? [], "filter notes").map((raw, i) => ({
  text: text(raw, "text", `filter notes[${i}]`),
  reason: text(raw, "reason", `filter notes[${i}]`),
}));
const limits = Array.isArray(filter.limits) ? filter.limits.map(String) : [];

if (errors.length > 0) {
  console.error(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

// The entities under these choices: those of the kept features, the
// core entities by their outcome, and per question the entities its
// default creates instead of those other answers create.
const scope = new Set<string>();
for (const f of resultFeatures)
  if (keptKeys.has(key(featureOf(f.name))))
    for (const name of f.entities ?? []) {
      const decision = f.core ? coreDecisions.get(key(name)) : undefined;
      if (!decision || decision.outcome === "core") scope.add(name);
    }
for (const e of coreDecisions.values())
  if (e.outcome === "moved" && e.moved_to && keptKeys.has(key(e.moved_to))) scope.add(e.name);
for (const q of questions) {
  const answers: Obj[] = questionById.get(q.id)?.answers ?? [];
  if (q.outcome === "merged" || q.outcome === "cut") {
    for (const a of answers) for (const c of a.conditional_entities ?? []) scope.delete(c);
    continue;
  }
  const picked = answers.find((a) => a.is === q.default);
  if (!picked) continue;
  for (const a of answers) if (a !== picked) for (const c of a.conditional_entities ?? []) scope.delete(c);
  for (const c of picked.conditional_entities ?? []) scope.add(c);
}

for (const c of changes) {
  if (c.change === "same_as") scope.delete(c.name);
  if (c.change === "move" && c.to && keptKeys.has(key(c.to)) && thingNames.has(key(c.name))) scope.add(c.name);
}
// Names compared case-insensitively: keep the scope free of a name
// a change merged away or cut under another spelling.
for (const c of changes.filter((x) => x.change === "same_as" || x.change === "cut"))
  for (const name of [...scope]) if (key(name) === key(c.name)) scope.delete(name);
writeFileSync(
  outPath,
  JSON.stringify({ features, entity_changes: changes, questions, notes, limits, entities: [...scope].sort() }, null, 2) + "\n",
);
console.log(
  `filtered: ${kept.length} features kept, ${asked.length} questions asked, ` +
    `${questions.filter((q) => q.outcome === "note").length} made notes, ${notes.length} notes; written to ${outPath}`,
);
