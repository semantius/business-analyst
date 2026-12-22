// Checks scripts/filter.ts: the filter's decisions are checked
// against a result, and the filtered result follows them.
// Usage: bun scripts/test-filter.ts

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Obj = Record<string, any>;
const script = join(import.meta.dir, "filter.ts");
const dir = mkdtempSync(join(tmpdir(), "filter-"));
let checks = 0;
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};

const answer = (is: string, conditional: string[] = []) => ({
  is,
  label: `${is} answer`,
  changes: conditional.length ? `Adds ${conditional.join(", ")}.` : "No entity is added.",
  entities: ["Core Thing", ...conditional],
  relationships: [`${is} relationship`],
  conditional_entities: conditional,
  runs: 1,
  memory: 0,
  products: [],
});
const result: Obj = {
  runs: 1,
  features: [
    { name: "Core feature", core: true, entities: ["Core Thing"], lists: [], platform_labels: [] },
    { name: "Wider feature", core: false, entities: ["Wider Thing"], lists: [], platform_labels: [] },
    { name: "Twin feature", core: false, entities: ["Twin Thing"], lists: [], platform_labels: [] },
  ],
  entities: [
    { name: "Core Thing", feature: "Core feature" },
    { name: "Wider Thing", feature: "Wider feature" },
    { name: "Twin Thing", feature: "Twin feature" },
  ],
  questions: [
    { id: "core-link", topic: "Core link", feature: "Core feature", answers: [answer("direct"), answer("through", ["Core Link"])] },
    { id: "core-split", topic: "Core split", feature: "Core feature", answers: [answer("one"), answer("split", ["Core Part"])] },
    { id: "wider-placement", topic: "Wider placement", feature: "Wider feature", answers: [answer("child"), answer("separate")] },
    { id: "core-stages", topic: "Core stages", feature: "Core feature", answers: [answer("once"), answer("template", ["Core Stage Template"]), answer("each")] },
    { id: "twin-placement", topic: "Twin placement", feature: "Twin feature", answers: [answer("child"), answer("separate")] },
  ],
};
const words = (ids: string[]) =>
  Object.fromEntries(ids.map((is) => [is, { text: `Pick ${is}`, result: `${is} result` }]));
const filterSection = (): Obj => ({
  features: [
    {
      name: "Core feature",
      status: "core",
      reason: "The main job.",
      entities: [{ name: "Core Thing", share: 90, outcome: "core", reason: "Every organization keeps it." }],
    },
    { name: "Wider feature", status: "common", share: 80, reason: "Most organizations of the segment use this." },
    { name: "Twin feature", status: "cut", share: 20, reason: "Few use it." },
  ],
  questions: [
    { id: "core-link", outcome: "asked", default: "direct", shares: { direct: 60, through: 40 }, reason: "Organizations differ.", text: "Does it link directly?", facts: "Most link directly.", answers: words(["direct", "through"]) },
    { id: "core-split", outcome: "note", default: "one", shares: { one: 90, split: 10 }, reason: "One sensible answer.", note: "Core Thing holds every part." },
    { id: "wider-placement", outcome: "asked", default: "separate", shares: { child: 40, separate: 60 }, reason: "Organizations differ.", text: "Child or separate?", facts: "Most keep it separate.", answers: words(["child", "separate"]) },
    { id: "core-stages", outcome: "asked", default: "template", shares: { once: 30, template: 50, each: 20 }, reason: "Most reuse a few templates.", text: "Where are stages defined?", facts: "Most use templates.", answers: words(["once", "template", "each"]) },
  ],
  notes: [{ text: "Core Thing holds every part.", reason: "From core-split." }],
  limits: ["No source was checked."],
});
const resultFile = join(dir, "result.json");
writeFileSync(resultFile, JSON.stringify(result));
const run = (name: string, change?: (f: Obj) => void) => {
  const section = filterSection();
  if (change) change(section);
  const filterFile = join(dir, `${name}.filter.json`);
  const outFile = join(dir, `${name}.filtered.json`);
  writeFileSync(filterFile, JSON.stringify(section));
  const r = spawnSync("bun", [script, resultFile, filterFile, outFile], { encoding: "utf8" });
  return { ...r, out: r.status === 0 ? (JSON.parse(readFileSync(outFile, "utf8")) as Obj) : null };
};
const fails = (name: string, change: (f: Obj) => void, text: string) => {
  const r = run(name, change);
  expect(r.status !== 0 && r.stderr.includes(text), `${name}: expected an error containing "${text}", got: ${r.stderr}`);
};
const coreEntity = (f: Obj): Obj => f.features[0].entities[0];

try {
  const valid = run("valid");
  expect(valid.status === 0, `valid failed: ${valid.stderr}`);
  const entities = valid.out!.entities as string[];
  expect(
    entities.includes("Core Stage Template") && !entities.includes("Core Link") && !entities.includes("Core Part"),
    "the filtered entities follow the defaults: template adds Core Stage Template, direct and one add nothing.",
  );
  expect(
    valid.out!.questions.filter((q: Obj) => q.outcome === "asked").length === 3 &&
      valid.out!.questions.find((q: Obj) => q.id === "core-link").answers.through.text === "Pick through",
    "the filtered result keeps the asked questions with their words.",
  );

  fails("unknown-feature", (f) => (f.features[1].name = "Missing feature"), 'unknown feature "Missing feature"');
  fails("unknown-question", (f) => (f.questions[0].id = "missing-id"), 'unknown question "missing-id"');
  fails("missing-reason", (f) => delete f.questions[0].reason, "reason");
  fails("invalid-default", (f) => (f.questions[0].default = "sideways"), 'default "sideways" is not an answer');
  fails("question-without-decision", (f) => (f.questions = f.questions.slice(1)), '"core-link" has no decision');
  fails("feature-without-decision", (f) => (f.features = f.features.slice(0, 1)), '"Wider feature" has no decision');
  fails("common-below-75", (f) => (f.features[1].share = 30), "a common feature has a share of 75 or more");
  fails("default-not-highest", (f) => (f.questions[0].default = "through"), 'default "through" does not have the highest share');
  fails("asked-at-note-share", (f) => Object.assign(f.questions[1], { outcome: "asked", text: "x", facts: "y", answers: words(["one", "split"]) }), "is a model note, not asked");
  fails("note-without-text", (f) => delete f.questions[1].note, '"note" must be a non-empty string');
  fails("share-not-step", (f) => (f.features[1].share = 55), "share must be 0 to 100 in steps of 10");
  fails("bad-outcome", (f) => (f.questions[0].outcome = "cut"), "outcome must be one of asked, note");
  fails("twice", (f) => f.questions.push({ ...f.questions[0] }), "appears twice");
  fails("asked-without-words", (f) => delete f.questions[0].facts, '"facts" must be a non-empty string');
  fails("asked-answer-without-result", (f) => delete f.questions[0].answers.through.result, '"result" must be a non-empty string');
  fails("core-below-85", (f) => (coreEntity(f).share = 80), "stays in the core only with a share of 85 or more");
  fails("core-moved-at-85", (f) => Object.assign(coreEntity(f), { outcome: "moved", moved_to: "Wider feature" }), "with a share of 85 or more stays in the core");
  fails("core-moved-unknown", (f) => Object.assign(coreEntity(f), { share: 50, outcome: "moved", moved_to: "Missing feature" }), "moved_to must name an optional feature");
  fails("core-without-share", (f) => (f.features[0].entities = []), '"Core Thing" has no share');
  fails("core-unknown-entity", (f) => (coreEntity(f).name = "Missing Thing"), '"Missing Thing" is not an entity of the core');
  fails("core-bad-outcome", (f) => (coreEntity(f).outcome = "asked"), "outcome must be one of core, moved, cut");

  const moved = run("core-moved", (f) => Object.assign(coreEntity(f), { share: 50, outcome: "moved", moved_to: "Wider feature" }));
  expect(moved.status === 0, `core-moved failed: ${moved.stderr}`);
  const movedCore = moved.out!.features[0].entities[0];
  expect(
    moved.out!.entities.includes("Core Thing") && movedCore.moved_to === "Wider feature" && movedCore.share === 50,
    "a core entity moved to a kept feature stays in the filtered entities, with its share and target.",
  );
  const cut = run("core-cut", (f) => Object.assign(coreEntity(f), { share: 30, outcome: "cut" }));
  expect(cut.status === 0, `core-cut failed: ${cut.stderr}`);
  expect(!cut.out!.entities.includes("Core Thing"), "a cut core entity is not in the filtered entities.");

  // The review merges what is the same.
  const merging = (f: Obj) => {
    f.features[2] = { name: "Twin feature", status: "merged", merged_into: "Wider feature", reason: "The same job as the wider feature." };
    f.questions.push({ id: "twin-placement", outcome: "merged", merged_into: "wider-placement", reason: "Decides the same placement." });
  };
  const mergedRun = run("merge", merging);
  expect(mergedRun.status === 0, `merge failed: ${mergedRun.stderr}`);
  expect(
    mergedRun.out!.entities.includes("Twin Thing") && mergedRun.out!.features[2].merged_into === "Wider feature",
    "a merged feature's entities join the kept feature.",
  );
  const sameRun = run("same-as", (f) => {
    merging(f);
    f.entities = [{ name: "Twin Thing", change: "same_as", target: "Wider Thing", reason: "The same thing under another name." }];
  });
  expect(sameRun.status === 0 && !sameRun.out!.entities.includes("Twin Thing"), `an entity that is the same as another leaves the result: ${sameRun.stderr}`);
  const moveRun = run("move", (f) => {
    f.entities = [{ name: "Twin Thing", change: "move", to: "Wider feature", reason: "It serves the wider job." }];
  });
  expect(moveRun.status === 0 && moveRun.out!.entities.includes("Twin Thing"), `an entity moved from a cut feature into a kept one stays: ${moveRun.stderr}`);
  fails("merged-question-missing", (f) => {
    f.features[2] = { name: "Twin feature", status: "merged", merged_into: "Wider feature", reason: "Same job." };
  }, '"twin-placement" has no decision');
  fails("merged-into-cut", (f) => {
    merging(f);
    f.features[1] = { ...f.features[1], status: "cut", share: 20 };
  }, 'which is not a kept feature');
  fails("merged-into-unknown-question", (f) => {
    merging(f);
    f.questions[f.questions.length - 1].merged_into = "missing-id";
  }, 'is merged into "missing-id", which is not asked or made a note');
  fails("bad-change", (f) => {
    f.entities = [{ name: "Twin Thing", change: "rename", reason: "x" }];
  }, "change must be one of same_as, move");
  fails("move-to-cut", (f) => {
    f.entities = [{ name: "Wider Thing", change: "move", to: "Twin feature", reason: "x" }];
  }, '"Twin feature" is not a kept feature');

  // A question moves with the entities its answers create.
  const movedQuestion = run("question-move", (f) => {
    f.questions[3].feature = "Wider feature";
  });
  expect(
    movedQuestion.status === 0 && movedQuestion.out!.questions[3].feature === "Wider feature" && movedQuestion.out!.entities.includes("Core Stage Template"),
    `a question moved to a kept feature keeps its default's entities: ${movedQuestion.stderr}`,
  );
  fails("question-move-to-cut", (f) => {
    f.questions[3].feature = "Twin feature";
  }, '"Twin feature" is not a kept feature');
  fails("answer-created-entity-move", (f) => {
    f.entities = [{ name: "Core Stage Template", change: "move", to: "Wider feature", reason: "x" }];
  }, "moves with its question");

  console.log(`Filter checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
