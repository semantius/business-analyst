// Writes one section of a research file (references/research-process.md,
// "Many paths, one file"). Each path writes its own sections through
// this script; no path edits another path's section by hand.
//
// Usage: bun scripts/set-section.ts <research.json> <section> <file | ->
//        bun scripts/set-section.ts <research.json> <section> - <<'EOF'
//        { ... }
//        EOF
//
// The section value is JSON from the file, or from standard input
// with "-". The research file is created when it does not exist.
//
// Memory is written before search and never rewritten. Once a search
// section exists, the script refuses a change to a memory section,
// except what the process allows after search:
// - modeling_choice_checks: candidates found in reconciliation are
//   added; every memory candidate stays exactly as it was;
// - process: boundary_facts covers added features and neighboring
//   domains;
// - with --expansion-pass, the expansion pass of a subset adds
//   features, entities and checks and records the scope answer;
//   memory entries already written stay exactly as they were.
//
// The estimate of use (usage) is written before the first search
// section, so no product page moves it. Estimates for what search
// adds go in usage_added.
//
// main names one of memory_entities. It cannot change after search
// and the aggregate fails on any other text, so it is checked when it
// is written, with usage and before the first search section.

import { existsSync, readFileSync, writeFileSync } from "node:fs";

const MEMORY = [
  "scenario",
  "segment",
  "inputs",
  "request",
  "main",
  "process",
  "memory_features",
  "neighboring_domains",
  "memory_entities",
  "modeling_choice_checks",
  "usage",
  "memory_vendors",
];
const SEARCH = [
  "vendor_verification",
  "obligation_verification",
  "vendor_entities",
  "flows",
  "boundary_checks",
  "reconciliation",
  "optional_verification",
  "ways",
  "usage_added",
];

type Obj = Record<string, unknown>;
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

const args = process.argv.slice(2);
const expansionPass = args.includes("--expansion-pass");
const [file, section, source, ...extra] = args.filter((a) => a !== "--expansion-pass");
if (!file || !section || !source || extra.length) {
  fail("Usage: bun scripts/set-section.ts <research.json> <section> <file | -> [--expansion-pass]");
}
if (!/^[a-z][a-z_]*$/.test(section)) fail(`"${section}" is not a section name`);

const text = source === "-" ? readFileSync(0, "utf8") : readFileSync(source, "utf8");
let value: unknown;
try {
  value = JSON.parse(text);
} catch (e) {
  fail(`${section}: the value is not valid JSON: ${(e as Error).message}`);
}

const data: Obj = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
if (!isObj(data)) fail(`${file} is not a JSON object`);
const searchStarted = SEARCH.some((s) => s in data);

// Entries already written keep their content; with the expansion pass,
// entries may be added. Entries are matched by their "name".
const keepsEntries = (before: unknown, after: unknown, label: string, allowAdd: boolean) => {
  const old = Array.isArray(before) ? before : [];
  const now = Array.isArray(after) ? after : fail(`${label} must be an array`);
  for (const entry of old) {
    if (!now.some((n) => same(n, entry)))
      fail(`${label}: "${(entry as Obj).name ?? JSON.stringify(entry).slice(0, 60)}" was written before search and cannot change.`);
  }
  if (!allowAdd && now.length !== old.length)
    fail(`${label}: memory gets no new entries after search; add them in reconciliation.`);
};

if (SEARCH.includes(section) && !("usage" in data))
  fail(`${section}: write "usage" first; the estimate of use comes before any search.`);

if (searchStarted && MEMORY.includes(section) && section in data) {
  const before = data[section];
  if (section === "modeling_choice_checks") {
    const memoryCandidates = (checks: unknown) =>
      (Array.isArray(checks) ? checks : []).flatMap((c) =>
        ((c as Obj).candidates as Obj[] | undefined ?? []).filter((x) => x.origin === "memory"),
      );
    const now = memoryCandidates(value);
    for (const candidate of memoryCandidates(before))
      if (!now.some((n) => same(n, candidate)))
        fail(`modeling_choice_checks: memory candidate "${candidate.id}" cannot change; add reconciliation candidates instead.`);
    if (!expansionPass) {
      const known = new Set(memoryCandidates(before).map((c) => c.id));
      for (const candidate of now)
        if (!known.has(candidate.id))
          fail(`modeling_choice_checks: "${candidate.id}" is new after search, so its origin is "reconciliation".`);
    }
  } else if (section === "process") {
    if (!isObj(value)) fail("process must be an object");
    for (const k of new Set([...Object.keys(before as Obj), ...Object.keys(value as Obj)]))
      if (k !== "boundary_facts" && !same((before as Obj)[k], (value as Obj)[k]))
        fail(`process.${k} was written before search and cannot change; only boundary_facts covers additions.`);
  } else if (["memory_features", "memory_entities", "neighboring_domains", "memory_vendors"].includes(section)) {
    keepsEntries(before, value, section, expansionPass && section !== "memory_vendors");
  } else if (!(expansionPass && section === "scenario") && !same(before, value)) {
    fail(`${section} was written before search and cannot change.`);
  }
}

// The same comparison of names as the aggregate.
const nameKey = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/[\s_-]+/g, " ").replace(/s$/, "");
const checkMain = (main: unknown) => {
  const names = (Array.isArray(data.memory_entities) ? data.memory_entities : []).filter(isObj).map((e) => String(e.name));
  if (typeof main !== "string" || !main.trim() || !names.some((n) => nameKey(n) === nameKey(main)))
    fail(`main must be the name of one entity in memory_entities, not ${JSON.stringify(main)}. Listed: ${names.join(", ")}`);
};
if (section === "main" && "memory_entities" in data) checkMain(value);
if ("main" in data && (section === "usage" || (SEARCH.includes(section) && !searchStarted))) checkMain(data.main);

// usage cannot change after search, so it is checked when written:
// its shape, and one estimate for every optional feature, every
// entity with fields of its own and every question of memory.
if (section === "usage" || section === "usage_added") {
  const problems: string[] = [];
  const usage = isObj(value) ? value : fail(`${section} must be an object with "features", "things" and "answers"`);
  const items = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(isObj) : []);
  const low = (v: unknown) => String(v ?? "").trim().toLowerCase();
  const step = (v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100 && v % 10 === 0;
  const reasoned = (e: Obj) => typeof e.reason === "string" && e.reason.trim() !== "";
  for (const part of Object.keys(usage))
    if (!["features", "things", "answers"].includes(part)) problems.push(`unknown part "${part}"`);
  for (const part of ["features", "things"])
    for (const e of items(usage[part]))
      if (!low(e.name) || !step(e.used) || !reasoned(e))
        problems.push(`${part} "${e.name}" needs "name", "used" as 0 to 100 in steps of 10, and "reason"`);
  const candidates = items(data.modeling_choice_checks).flatMap((c) => items(c.candidates));
  for (const e of items(usage.answers)) {
    const candidate = candidates.find((c) => c.id === e.question);
    if (!candidate) {
      problems.push(`answers: "${e.question}" is not a modeling-choice candidate`);
      continue;
    }
    const is = items(candidate.answers).map((a) => String(a.is));
    const used = isObj(e.used) ? e.used : {};
    const sum = is.reduce((s, k) => s + (typeof used[k] === "number" ? (used[k] as number) : 0), 0);
    if (!is.every((k) => step(used[k])) || Object.keys(used).length !== is.length || sum !== 100 || !reasoned(e))
      problems.push(`answers "${e.question}" needs "reason" and "used" with ${is.join(", ")} in steps of 10, together 100`);
  }
  if (section === "usage") {
    const has = (part: string, field: string) => new Set(items(usage[part]).map((e) => low(e[field])));
    const [features, things, answers] = [has("features", "name"), has("things", "name"), has("answers", "question")];
    const conditional = new Set(
      candidates.flatMap((c) => items(c.answers).flatMap((a) => (Array.isArray(a.conditional_entities) ? a.conditional_entities : []).map(low))),
    );
    for (const f of items(data.memory_features))
      if (f.optional === true && !features.has(low(f.name))) problems.push(`feature "${f.name}" has no estimate`);
    for (const e of items(data.memory_entities))
      if (e.fields === "own_fields" && !conditional.has(low(e.name)) && !things.has(low(e.name)))
        problems.push(`entity "${e.name}" has no estimate`);
    for (const c of candidates) if (!answers.has(low(c.id))) problems.push(`question "${c.id}" has no estimate`);
  }
  if (problems.length) fail(`${section}: ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
}

data[section] = value;
writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
console.log(`set ${section} in ${file}`);
