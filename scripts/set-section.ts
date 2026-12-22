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

data[section] = value;
writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
console.log(`set ${section} in ${file}`);
