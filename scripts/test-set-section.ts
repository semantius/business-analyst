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

  expect(set("scenario", { primary: "saas_domain" }).status === 0, "a new file gets its first section");
  expect(read().scenario.primary === "saas_domain", "the section is written");
  expect(set("memory_entities", [entity]).status === 0, "memory is written before search");
  expect(set("memory_entities", [entity, { name: "Other", feature: "Core" }]).status === 0, "memory changes freely before search");
  expect(set("memory_entities", [entity]).status === 0, "memory changes freely before search, also removals");
  expect(set("process", { steps: ["one"], boundary_facts: [] }).status === 0, "process is written before search");

  const stdin = spawnSync("bun", [script, file, "memory_vendors", "-"], { input: '[{"name":"Vendor A"}]', encoding: "utf8" });
  expect(stdin.status === 0 && read().memory_vendors[0].name === "Vendor A", "a section is read from standard input with -");

  const bad = spawnSync("bun", [script, file, "flows", "-"], { input: "{not json", encoding: "utf8" });
  expect(bad.status !== 0 && bad.stderr.includes("not valid JSON"), "invalid JSON is refused");

  const early = set("vendor_verification", [{ name: "Vendor A", exists: true }]);
  expect(early.status !== 0 && early.stderr.includes('write "usage" first'), "no search before the estimate of use");
  expect(set("memory_features", [{ name: "Core" }, { name: "Extra" }]).status === 0, "features are written before search");
  expect(set("memory_entities", [{ ...entity, fields: "own_fields" }]).status === 0, "the entity gets fields");
  const usage = {
    features: [{ name: "Core", used: 100, reason: "The main work." }, { name: "Extra", used: 40, reason: "Few need it." }],
  };
  const usageFails = (change: Record<string, unknown>, text: string) => {
    const r = set("usage", { ...usage, ...change });
    expect(r.status !== 0 && r.stderr.includes(text), `usage must fail with "${text}": ${r.stderr}`);
  };
  usageFails({ features: [usage.features[0]] }, 'feature "Extra" has no estimate');
  usageFails({ features: [usage.features[1]] }, 'feature "Core" has no estimate');
  usageFails({}, 'feature "Extra" has no entity');
  expect(set("memory_entities", [{ ...entity, also_in_features: ["Extra"], fields: "own_fields" }]).status === 0, "one entity is in two features");
  usageFails({ features: [{ ...usage.features[0], used: 70 }, usage.features[1]] }, "no feature is used by 75 or more");
  usageFails({ things: [{ name: "Thing", used: 90, reason: "Nearly all keep it." }] }, "an entity is built with the features that need it");
  usageFails({ answers: [] }, "only features and side effects have an estimate");
  usageFails({ features: [usage.features[0], { name: "Extra", used: 45, reason: "x" }] }, "in steps of 10");
  const goal = set("main", "Teams know which things they have");
  expect(goal.status !== 0 && goal.stderr.includes("Listed: Thing"), "main is an entity name, not a sentence");
  expect(set("main", ["Thing"]).status !== 0, "main is one name");
  expect(set("main", "things").status === 0, "main names a listed entity, compared as the aggregate does");
  expect(set("memory_entities", [{ ...entity, name: "Renamed", fields: "own_fields" }]).status === 0, "an entity is renamed before search");
  const stale = set("usage", usage);
  expect(stale.status !== 0 && stale.stderr.includes("main must be the name"), "usage is refused while main names no entity");
  expect(set("memory_entities", [{ ...entity, also_in_features: ["Extra"], fields: "own_fields" }]).status === 0, "the entity gets its name back");
  usageFails({}, 'write "memory_side_effects" first');
  const effect = { name: "Sync", what: "Take things from the other system.", entities: ["things"] };
  const rated = { ...usage, side_effects: [{ name: "Sync", used: 60, reason: "Most have the other system." }] };
  expect(set("memory_side_effects", [{ ...effect, entities: ["Nowhere"] }]).status === 0, "side effects are written before search");
  usageFails({ side_effects: rated.side_effects }, 'side effect "Sync" in memory_side_effects needs');
  expect(set("memory_side_effects", [effect]).status === 0, "side effects change before search");
  usageFails({}, 'side effect "Sync" has no estimate');
  usageFails({ side_effects: [{ name: "Sync", used: 55, reason: "x" }] }, 'side_effects "Sync" needs');
  expect(set("usage", rated).status === 0, "a complete estimate is written");
  const written = readFileSync(file, "utf8");
  writeFileSync(file, JSON.stringify({ ...read(), main: "A sentence written before the entities" }));
  const search = set("vendor_verification", [{ name: "Vendor A", exists: true }]);
  expect(search.status !== 0 && search.stderr.includes("main must be the name"), "no search while main names no entity");
  writeFileSync(file, written);
  expect(set("memory_entities", [entity]).status === 0, "memory still changes before search");
  expect(set("vendor_verification", [{ name: "Vendor A", exists: true }]).status === 0, "search sections are written");
  expect(set("usage", { ...usage, features: [{ name: "Extra", used: 90, reason: "Every product has it." }] }).status !== 0, "the estimate cannot change after search");
  expect(set("vendor_verification", [{ name: "Vendor A", exists: false }]).status === 0, "search sections change freely");

  const changed = set("memory_entities", [{ name: "Thing", feature: "Other" }]);
  expect(changed.status !== 0 && changed.stderr.includes('"Thing" was written before search'), "a memory entity cannot change after search");
  const added = set("memory_entities", [entity, { name: "Late", feature: "Core" }]);
  expect(added.status !== 0 && added.stderr.includes("add them in reconciliation"), "memory gets no new entity after search");
  expect(set("memory_entities", [entity, { name: "Wider", feature: "Wider" }], ["--expansion-pass"]).status === 0, "the expansion pass adds entities");
  const expansionChange = set("memory_entities", [{ name: "Thing", feature: "Other" }], ["--expansion-pass"]);
  expect(expansionChange.status !== 0, "the expansion pass cannot change an entity written before");

  expect(set("process", { steps: ["one"], boundary_facts: [{ candidate: "Added" }] }).status === 0, "boundary facts cover additions after search");
  const processChange = set("process", { steps: ["one", "two"], boundary_facts: [{ candidate: "Added" }] });
  expect(processChange.status !== 0 && processChange.stderr.includes("process.steps"), "the rest of process cannot change after search");

  const lateEffect = set("memory_side_effects", [effect, { ...effect, name: "Late" }]);
  expect(lateEffect.status !== 0 && lateEffect.stderr.includes("add them in reconciliation"), "memory gets no new side effect after search");

  const scenarioChange = set("scenario", { primary: "cross_domain" });
  expect(scenarioChange.status !== 0, "the scenario cannot change after search");
  expect(set("scenario", { primary: "saas_domain", widened_by_scope_answer: true }, ["--expansion-pass"]).status === 0, "the expansion pass records the scope answer");

  console.log(`Set-section checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
