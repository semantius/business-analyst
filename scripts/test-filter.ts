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
    // Enough features of a higher share that Twin feature is cut.
    ...[1, 2, 3, 4, 5, 6].map((i) => ({ name: `Filler ${i}`, core: false, entities: [], lists: [], platform_labels: [] })),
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
    ...[1, 2, 3, 4, 5, 6].map((i) => ({ name: `Filler ${i}`, status: "also_available", share: 40, reason: "Some use it." })),
  ],
  questions: [
    { id: "core-link", outcome: "asked", default: "direct", shares: { direct: 60, through: 40 }, reason: "Organizations differ.", text: "Does it link directly?", hint: "Most link directly.", answers: words(["direct", "through"]) },
    { id: "core-split", outcome: "note", default: "one", shares: { one: 90, split: 10 }, reason: "One sensible answer.", note: "Core Thing holds every part." },
    { id: "wider-placement", outcome: "asked", default: "separate", shares: { child: 40, separate: 60 }, reason: "Organizations differ.", text: "Child or separate?", hint: "Most keep it separate.", answers: words(["child", "separate"]) },
    { id: "core-stages", outcome: "asked", default: "template", shares: { once: 30, template: 50, each: 20 }, reason: "Most reuse a few templates.", text: "Where are stages defined?", hint: "Most use templates.", answers: words(["once", "template", "each"]) },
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
  fails("common-below-55", (f) => (f.features[1].share = 50), '"Wider feature" with a share of 50 is also_available');
  expect(run("common-at-60", (f) => (f.features[1].share = 60)).status === 0, "60 is common.");
  fails("default-not-highest", (f) => (f.questions[0].default = "through"), 'default "through" does not have the highest share');
  fails("note-not-highest", (f) => (f.questions[1].default = "split"), 'say in "supports_others"');
  const serves = "Separate parts also hold one part, at the cost of one small list.";
  const supporting = run("note-supports-others", (f) => Object.assign(f.questions[1], { default: "split", supports_others: serves }));
  expect(
    supporting.status === 0 && supporting.out!.questions[1].supports_others === serves && supporting.out!.entities.includes("Core Part"),
    `a note may take an answer that serves the other practices: ${supporting.stderr}`,
  );
  fails("asked-supports-others", (f) => Object.assign(f.questions[0], { default: "through", supports_others: serves }), "only for a question made a note");
  fails("supports-others-highest", (f) => (f.questions[1].supports_others = serves), 'leave "supports_others" out');
  fails("supports-others-empty", (f) => Object.assign(f.questions[1], { default: "split", supports_others: "" }), '"supports_others" must be a non-empty string');
  fails("asked-at-note-share", (f) => Object.assign(f.questions[1], { outcome: "asked", text: "x", hint: "y", answers: words(["one", "split"]) }), "is a model note, not asked");
  fails("note-without-text", (f) => delete f.questions[1].note, '"note" must be a non-empty string');
  fails("share-not-step", (f) => (f.features[1].share = 55), "share must be 0 to 100 in steps of 10");
  fails("bad-outcome", (f) => (f.questions[0].outcome = "dropped"), "outcome must be one of asked, note");
  fails("question-cut-alone", (f) => (f.questions[0] = { id: "core-link", outcome: "cut", reason: "x" }), "cut only when an entity it is about is cut");
  fails("kept-below-the-limit", (f) => (f.features[2].status = "also_available"), '"Twin feature" with a share of 20 is cut');
  fails("cut-within-the-limit", (f) => (f.features[3].status = "cut"), '"Filler 1" with a share of 40 is also_available');
  fails("twice", (f) => f.questions.push({ ...f.questions[0] }), "appears twice");
  fails("asked-without-words", (f) => delete f.questions[0].text, '"text" must be a non-empty string');
  fails("asked-answer-without-result", (f) => delete f.questions[0].answers.through.result, '"result" must be a non-empty string');
  expect(run("core-at-60", (f) => (coreEntity(f).share = 60)).status === 0, "more than half keeps an entity in the core.");
  fails("core-below-55", (f) => (coreEntity(f).share = 50), "stays in the core only with a share of 55 or more");
  fails("core-cut-at-60", (f) => Object.assign(coreEntity(f), { share: 60, outcome: "cut" }), 'named in "held_by"');
  fails("core-moved-to-cut-at-60", (f) => Object.assign(coreEntity(f), { share: 60, outcome: "moved", moved_to: "Twin feature" }), '"Twin feature" is cut');
  expect(run("core-moved-at-60", (f) => Object.assign(coreEntity(f), { share: 60, outcome: "moved", moved_to: "Wider feature" })).status === 0, "an entity with no use without a kept feature moves there.");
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
    f.features[2].merged_into = "Wider feature";
  }, 'which is not a kept feature');
  fails("merged-into-unknown-question", (f) => {
    merging(f);
    f.questions[f.questions.length - 1].merged_into = "missing-id";
  }, 'is merged into "missing-id", which is not asked or made a note');
  fails("bad-change", (f) => {
    f.entities = [{ name: "Twin Thing", change: "rename", reason: "x" }];
  }, "change must be one of same_as, move, cut, keep");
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

  // With estimates in the result, the filter decides from them.
  const estimated: Obj = JSON.parse(JSON.stringify(result));
  estimated.features[1].used = 72.5;
  estimated.features[2].used = 80;
  estimated.entities[0].used = 92;
  Object.assign(estimated.questions[0].answers[0], { used: 64 });
  Object.assign(estimated.questions[0].answers[1], { used: 36 });
  writeFileSync(resultFile, JSON.stringify(estimated));
  const fromResult = (f: Obj) => {
    delete f.features[1].share;
    delete coreEntity(f).share;
    delete f.questions[0].shares;
    f.features[2] = { name: "Twin feature", status: "cut", share: 20, overrule: "The runs counted another job.", reason: "Few use it." };
  };
  const used = run("used", fromResult);
  expect(
    used.status === 0 && used.out!.features[1].share === 73 && coreEntity(used.out!).share === 92 && used.out!.questions[0].shares.direct === 64 && used.out!.features[2].overrule,
    `shares come from the result, and an overrule is kept: ${used.stderr}`,
  );
  fails("used-other-share", (f) => { fromResult(f); f.features[1].share = 90; }, "the result's estimate is 73");
  fails("used-common", (f) => { fromResult(f); f.features[1].status = "also_available"; }, "with a share of 73 is common");
  fails("used-other-shares", (f) => { fromResult(f); f.questions[0].shares = { direct: 40, through: 60 }; }, "the shares come from the result");
  for (const [mean, status] of [[54.4, "also_available"], [55, "common"], [56.7, "common"]] as const) {
    writeFileSync(resultFile, JSON.stringify({ ...estimated, features: estimated.features.map((f: Obj, i: number) => (i === 1 ? { ...f, used: mean } : f)) }));
    expect(run(`line-${mean}`, (f) => { fromResult(f); f.features[1].status = status; }).status === 0, `${mean} is ${status}.`);
  }
  // The highest four are common, and a tie across that limit is not split.
  const none = (x: Obj) => !String(x.name ?? "").startsWith("Filler") && x.name !== "Twin feature";
  const extra = (i: number) => `Extra feature ${i}`;
  const shares = (values: number[], common: number, name: string, keep = values.length) => {
    const added = values.slice(1);
    writeFileSync(
      resultFile,
      JSON.stringify({
        ...estimated,
        features: [
          ...estimated.features.map((f: Obj, i: number) => (i === 1 ? { ...f, used: values[0] } : f)).filter(none),
          ...added.map((used, i) => ({ ...estimated.features[2], name: extra(i), entities: [], lists: [], platform_labels: [], used })),
        ],
        entities: estimated.entities.filter((e: Obj) => e.feature !== "Twin feature"),
        questions: estimated.questions.filter((q: Obj) => q.feature !== "Twin feature"),
      }),
    );
    const decide = (count: number, last = keep) => (f: Obj) => {
      fromResult(f);
      f.features = f.features.filter(none);
      f.features[1].status = count > 0 ? "common" : "also_available";
      added.forEach((_, i) => f.features.push({ name: extra(i), status: i + 1 < count ? "common" : i + 1 < last ? "also_available" : "cut", reason: "x" }));
    };
    const right = run(`common-${name}`, decide(common));
    expect(right.status === 0, `${name}: ${common} common: ${right.stderr}`);
    for (const wrong of [common - 1, common + 1].filter((n) => n >= 0 && n <= values.length))
      expect(run(`common-${name}-${wrong}`, decide(wrong)).status !== 0, `${name}: ${wrong} common must fail.`);
    for (const wrong of [keep - 1, keep + 1].filter((n) => n > common && n <= values.length))
      expect(run(`kept-${name}-${wrong}`, decide(common, wrong)).status !== 0, `${name}: ${wrong} kept must fail.`);
  };
  shares([88, 88, 78, 76, 60, 58, 56], 4, "highest-four");
  shares([80, 70, 60, 58], 4, "exactly-four");
  shares([80, 70, 60, 54], 3, "below-the-line");
  shares([54, 40], 0, "none");
  shares([80, 70, 65, 60, 60, 50], 3, "tie-begins-at-four");
  shares([80, 70, 60, 60, 60, 50], 5, "tie-begins-at-three");
  shares([60, 60, 60, 60, 60, 60], 6, "all-tied");
  shares([80, 70, 60.4, 59.6, 59.5, 58], 5, "tie-of-rounded-shares");
  shares([80, 70, 65, 60, 60, 60, 50], 3, "tie-of-three-at-four");
  // The same rule at the limit of seven optional features.
  shares([88, 78, 70, 64, 52, 50, 44, 42, 34], 4, "highest-seven", 7);
  shares([88, 78, 70, 64, 52, 50, 44, 44, 34], 4, "tie-begins-at-seven", 6);
  shares([88, 78, 70, 64, 52, 44, 44, 44, 34], 4, "tie-begins-at-six", 8);
  writeFileSync(resultFile, JSON.stringify(estimated));
  const intoCore = (f: Obj) => {
    fromResult(f);
    f.features[2] = { name: "Twin feature", status: "merged", merged_into: "Core feature", reason: "Same job." };
    f.questions.push({ id: "twin-placement", outcome: "merged", merged_into: "wider-placement", reason: "Same." });
  };
  fails("merged-into-core-below-85", intoCore, "merged into the core everyone gets it");
  expect(run("merged-into-core-overrule", (f) => { intoCore(f); f.features[2].overrule = "It is the core job itself."; }).status === 0, "an overrule merges it into the core.");

  // Entities of kept features: one few use needs a decision.
  const small: Obj = JSON.parse(JSON.stringify(result));
  small.entities.push(
    { name: "Rare Thing", feature: "Wider feature", used: 40 },
    { name: "Frequent Thing", feature: "Wider feature", used: 70 },
  );
  small.features[1].entities.push("Rare Thing", "Frequent Thing");
  small.features[1].lists.push("Rare Reason");
  small.lists = [{ name: "Rare Reason", feature: "Wider feature", used: null }];
  small.questions.push({ id: "rare-placement", topic: "Rare placement", feature: "Wider feature", entities: ["Wider Thing", "Rare Thing"], answers: [answer("child"), answer("separate")] });
  writeFileSync(resultFile, JSON.stringify(small));
  const cutRare = (f: Obj) => {
    f.entities = [{ name: "Rare Thing", change: "cut", reason: "Few use it." }];
    f.questions.push({ id: "rare-placement", outcome: "cut", reason: "It places an entity that is not built." });
  };
  const rareNote = { id: "rare-placement", outcome: "note", default: "child", shares: { child: 80, separate: 20 }, reason: "x", note: "Fields on Wider Thing hold it." };
  const rare = run("entity-cut", cutRare);
  expect(rare.status === 0 && !rare.out!.entities.includes("Rare Thing") && rare.out!.entities.includes("Frequent Thing"), `a cut entity leaves the result: ${rare.stderr}`);
  fails("entity-undecided", (f) => { cutRare(f); f.entities = []; }, '"Rare Thing" is used by 40 of 100 with "Wider feature" and has no decision');
  const keepRare = run("entity-keep", (f) => { f.entities = [{ name: "Rare Thing", change: "keep", reason: "The law requires it." }]; f.questions.push(rareNote); });
  expect(keepRare.status === 0 && keepRare.out!.entities.includes("Rare Thing"), `an entity few use stays with a reason: ${keepRare.stderr}`);
  fails("entity-cut-frequent", (f) => { cutRare(f); f.entities.push({ name: "Frequent Thing", change: "cut", reason: "x" }); }, '70 of 100 use "Frequent Thing"');
  expect(run("entity-cut-held", (f) => { cutRare(f); f.entities.push({ name: "Frequent Thing", change: "cut", held_by: "Wider Thing", reason: "x" }); }).status === 0, "a field of another entity holds it.");
  fails("entity-held-by-cut", (f) => { cutRare(f); f.entities.push({ name: "Frequent Thing", change: "cut", held_by: "Rare Thing", reason: "x" }); }, "is not an entity that is built");
  expect(run("entity-cut-overruled", (f) => { cutRare(f); f.entities.push({ name: "Frequent Thing", change: "cut", share: 30, overrule: "The runs counted products.", reason: "x" }); }).status === 0, "an overruled share decides.");
  fails("note-about-cut", (f) => { cutRare(f); f.questions[4] = rareNote; }, "which is cut; cut the question too");
  expect(run("note-about-held", (f) => { cutRare(f); f.entities[0].held_by = "Wider Thing"; f.questions[4] = rareNote; }).status === 0, "a note may say what holds a cut entity.");
  fails("asked-about-held", (f) => { cutRare(f); f.entities[0].held_by = "Wider Thing"; f.questions[4] = { ...rareNote, outcome: "asked", shares: { child: 60, separate: 40 }, text: "x", answers: words(["child", "separate"]) }; }, "which is cut; cut the question too");
  fails("core-entity-in-changes", (f) => { cutRare(f); f.entities.push({ name: "Core Thing", change: "cut", reason: "x" }); }, "is an entity of the core; decide it there");
  fails("answer-created-cut", (f) => { cutRare(f); f.entities.push({ name: "Core Link", change: "cut", reason: "x" }); }, "follows its question");
  expect(run("list-cut", (f) => { cutRare(f); f.entities.push({ name: "Rare Reason", change: "cut", reason: "Nothing uses it." }); }).status === 0, "a list nothing uses is cut.");

  console.log(`Filter checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
