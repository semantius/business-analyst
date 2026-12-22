// Checks scripts/set-section.ts: sections are written, memory is not
// rewritten after search except where the process allows it.
// Usage: bun scripts/test-set-section.ts

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = join(import.meta.dir, "set-section.ts");
const dir = mkdtempSync(join(tmpdir(), "set-section-"));
const file = join(dir, "research.json");
let checks = 0;
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};
const set = (section: string, value: unknown, flags: string[] = []) => {
  const source = join(dir, "value.json");
  writeFileSync(source, JSON.stringify(value));
  return spawnSync("bun", [script, file, section, source, ...flags], { encoding: "utf8" });
};
const read = () => JSON.parse(readFileSync(file, "utf8"));

try {
  const entity = { name: "Thing", feature: "Core" };
  const candidate = { id: "a-b-link", origin: "memory", answers: [] };
  const checksValue = [{ feature: "Core", type: "direct_or_through", result: "candidate_found", candidates: [candidate] }];

  expect(set("scenario", { primary: "saas_domain" }).status === 0, "a new file gets its first section");
  expect(read().scenario.primary === "saas_domain", "the section is written");
  expect(set("memory_entities", [entity]).status === 0, "memory is written before search");
  expect(set("memory_entities", [entity, { name: "Other", feature: "Core" }]).status === 0, "memory changes freely before search");
  expect(set("memory_entities", [entity]).status === 0, "memory changes freely before search, also removals");
  expect(set("modeling_choice_checks", checksValue).status === 0, "checks are written before search");
  expect(set("process", { steps: ["one"], boundary_facts: [] }).status === 0, "process is written before search");

  const stdin = spawnSync("bun", [script, file, "memory_vendors", "-"], { input: '[{"name":"Vendor A"}]', encoding: "utf8" });
  expect(stdin.status === 0 && read().memory_vendors[0].name === "Vendor A", "a section is read from standard input with -");

  const bad = spawnSync("bun", [script, file, "flows", "-"], { input: "{not json", encoding: "utf8" });
  expect(bad.status !== 0 && bad.stderr.includes("not valid JSON"), "invalid JSON is refused");

  expect(set("vendor_verification", [{ name: "Vendor A", exists: true }]).status === 0, "search sections are written");
  expect(set("vendor_verification", [{ name: "Vendor A", exists: false }]).status === 0, "search sections change freely");

  const changed = set("memory_entities", [{ name: "Thing", feature: "Other" }]);
  expect(changed.status !== 0 && changed.stderr.includes('"Thing" was written before search'), "a memory entity cannot change after search");
  const added = set("memory_entities", [entity, { name: "Late", feature: "Core" }]);
  expect(added.status !== 0 && added.stderr.includes("add them in reconciliation"), "memory gets no new entity after search");
  expect(set("memory_entities", [entity, { name: "Wider", feature: "Wider" }], ["--expansion-pass"]).status === 0, "the expansion pass adds entities");
  const expansionChange = set("memory_entities", [{ name: "Thing", feature: "Other" }], ["--expansion-pass"]);
  expect(expansionChange.status !== 0, "the expansion pass cannot change an entity written before");

  const editedCandidate = set("modeling_choice_checks", [{ ...checksValue[0], candidates: [{ ...candidate, answers: [{ is: "direct" }] }] }]);
  expect(editedCandidate.status !== 0 && editedCandidate.stderr.includes('"a-b-link" cannot change'), "a memory candidate cannot change after search");
  const reconciled = [{ ...checksValue[0], candidates: [candidate, { id: "late-link", origin: "reconciliation", answers: [] }] }];
  expect(set("modeling_choice_checks", reconciled).status === 0, "reconciliation candidates are added after search");
  const lateMemory = set("modeling_choice_checks", [...reconciled, { feature: "Core", type: "one_or_split", result: "candidate_found", candidates: [{ id: "late-memory", origin: "memory", answers: [] }] }]);
  expect(lateMemory.status !== 0 && lateMemory.stderr.includes('origin is "reconciliation"'), "a new candidate after search is not memory");

  expect(set("process", { steps: ["one"], boundary_facts: [{ candidate: "Added" }] }).status === 0, "boundary facts cover additions after search");
  const processChange = set("process", { steps: ["one", "two"], boundary_facts: [{ candidate: "Added" }] });
  expect(processChange.status !== 0 && processChange.stderr.includes("process.steps"), "the rest of process cannot change after search");

  const scenarioChange = set("scenario", { primary: "cross_domain" });
  expect(scenarioChange.status !== 0, "the scenario cannot change after search");
  expect(set("scenario", { primary: "saas_domain", widened_by_scope_answer: true }, ["--expansion-pass"]).status === 0, "the expansion pass records the scope answer");

  console.log(`Set-section checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
