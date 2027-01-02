// Checks scripts/filter.ts: the filter's decisions are checked
// against a result, and the filtered result follows them.
// Usage: bun scripts/test-filter.ts

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { tiesOf } from "./levels.ts";

type Obj = Record<string, any>;
const script = join(import.meta.dir, "filter.ts");
const dir = mkdtempSync(join(tmpdir(), "filter-"));
let checks = 0;
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};

// A feature's score counts 100 organizations of the segment. An
// entity has none.
const feature = (name: string, used: number, entities: string[]) => ({ name, used, entities, lists: [] as string[] });
const entity = (name: string, ...features: string[]) => ({ name, features });
const base = (): Obj => ({
  runs: 1,
  features: [
    feature("Records", 96, ["Record", "Record Note"]),
    feature("Reviews", 80, ["Review"]),
    feature("Plans", 64, ["Plan", "Plan Step"]),
    feature("Surveys", 40, ["Survey", "Survey Reply"]),
    feature("Twins", 34, ["Twin"]),
  ],
  entities: [
    entity("Record", "Records"),
    entity("Record Note", "Records"),
    entity("Review", "Reviews"),
    entity("Plan", "Plans"),
    entity("Plan Step", "Plans"),
    entity("Survey", "Surveys"),
    entity("Survey Reply", "Surveys"),
    entity("Twin", "Twins"),
  ],
  lists: [],
});
const decisions = (): Obj => ({
  features: [
    ["Records", "core"], ["Reviews", "core"], ["Plans", "common"], ["Surveys", "also_available"], ["Twins", "also_available"],
  ].map(([name, status]) => ({ name, status, reason: "By its score." })),
  entities: [],
  notes: [{ text: "Record holds every part.", reason: "From parts." }],
  limits: ["No source was checked."],
});
type Change = (f: Obj, r: Obj) => void;
const run = (name: string, change?: Change, named?: unknown) => {
  const [r, f] = [base(), decisions()];
  change?.(f, r);
  const file = (x: string) => join(dir, `${name}.${x}.json`);
  writeFileSync(file("result"), JSON.stringify(r));
  writeFileSync(file("filter"), JSON.stringify(f));
  if (named !== undefined) writeFileSync(file("named"), JSON.stringify(named));
  const done = spawnSync("bun", [script, file("result"), file("filter"), file("filtered"), ...(named === undefined ? [] : ["--named", file("named")])], { encoding: "utf8" });
  return { ...done, out: done.status === 0 ? (JSON.parse(readFileSync(file("filtered"), "utf8")) as Obj) : null };
};
const fails = (name: string, message: string, change: Change, named?: unknown) => {
  const r = run(name, change, named);
  expect(r.status !== 0 && r.stderr.includes(message), `${name}: expected an error containing "${message}", got: ${r.stderr}`);
};
const passes = (name: string, change: Change, holds: (out: Obj) => boolean = () => true, named?: unknown) => {
  const r = run(name, change, named);
  expect(r.status === 0 && holds(r.out!), `${name}: ${r.stderr || JSON.stringify(r.out)}`);
};
const byName = (list: Obj[], name: string): Obj => list.find((x) => x.name === name || x.id === name)!;
const score = (r: Obj, name: string, used: number | null) => {
  for (const x of r.features) if (x.name === name) x.used = used;
};

try {
  passes("valid", () => {}, (o) =>
    o.entities.join() === "Plan,Plan Step,Record,Record Note,Review,Survey,Survey Reply,Twin" &&
    o.features.map((f: Obj) => `${f.status}:${f.share}`).join() === "core:96,core:80,common:64,also_available:40,also_available:34" && !("questions" in o),
  );

  // The score alone sets the level, of every feature.
  for (const [used, status] of [[74.4, "common"], [74.5, "core"], [75, "core"], [100, "core"], [45, "common"], [44.5, "common"], [44.4, "also_available"], [0, "also_available"]] as const)
    for (const said of ["core", "common", "also_available", "cut"]) {
      const set: Change = (f, r) => {
        score(r, "Reviews", used);
        byName(f.features, "Reviews").status = said;
      };
      if (said === status) passes(`level-${used}-${said}`, set);
      else fails(`level-${used}-${said}`, `"Reviews" with a score of ${Math.round(used)} is ${status}`, set);
    }
  passes("one-core", (f, r) => { score(r, "Reviews", 60); byName(f.features, "Reviews").status = "common"; });
  fails("no-core", "no feature has a score of 75 or more", (f, r) => {
    for (const x of r.features) x.used = Math.min(x.used, 70);
    for (const n of ["Records", "Reviews"]) byName(f.features, n).status = "common";
  });
  // Nobody can say otherwise.
  fails("share-given", 'leave "share" out', (f) => (f.features[0].share = 96));
  fails("overrule-feature", 'leave "overrule" out', (f) => (f.features[2].overrule = "It feels bigger."));
  fails("overrule-entity", 'leave "overrule" out', (f) => f.entities.push({ name: "Survey Reply", change: "cut", overrule: "x", reason: "x" }));
  fails("entities-in-feature", '"entities" is not part of', (f) => (f.features[0].entities = []));
  fails("feature-without-score", '"Reviews" has no score in the result', (_, r) => score(r, "Reviews", null));

  // The highest eight from 45 are common, the next eight also
  // available, core has no limit, and a tie across either border is not split.
  const levels = (name: string, scores: number[], common: number, keep = scores.length) => {
    const set = (c: number, k: number): Change => (f, r) => {
      const gone = ["Plans", "Surveys", "Twins"];
      r.features = r.features.filter((x: Obj) => !gone.includes(x.name));
      r.entities = r.entities.filter((x: Obj) => !gone.includes(x.features[0]));
      f.features = f.features.filter((x: Obj) => !gone.includes(x.name));
      scores.forEach((used, i) => {
        r.features.push(feature(`F${i}`, used, [`E${i}`]));
        r.entities.push(entity(`E${i}`, `F${i}`));
        f.features.push({ name: `F${i}`, status: i < c ? "common" : i < k ? "also_available" : "cut", reason: "x" });
      });
    };
    passes(`${name}-right`, set(common, keep));
    for (const c of [common - 1, common + 1]) if (c >= 0 && c <= keep) fails(`${name}-common-${c}`, "with a score of", set(c, keep));
    for (const k of [keep - 1, keep + 1]) if (k >= common && k <= scores.length) fails(`${name}-kept-${k}`, "with a score of", set(common, k));
  };
  levels("highest-eight", [74, 72, 70, 68, 66, 64, 62, 60, 58, 56], 8);
  levels("below-the-line", [74, 70, 45, 44, 40], 3);
  levels("nothing-common", [44, 40, 30], 0);
  levels("tie-ends-at-eight", [74, 72, 70, 68, 66, 64, 60, 60, 58], 8);
  levels("tie-begins-at-eight", [74, 72, 70, 68, 66, 64, 62, 60, 60], 7);
  levels("tie-begins-at-five", [74, 72, 70, 68, 60, 60, 60, 60, 60, 55], 4);
  levels("tie-begins-at-four", [74, 72, 70, 60, 60, 60, 60, 60, 60, 55], 9);
  levels("all-tied", [60, 60, 60, 60, 60, 60, 60, 60, 60, 60], 10);
  levels("tie-of-rounded-scores", [74, 72, 70, 68, 66, 64, 62, 60.4, 59.6, 58], 7);
  levels("next-eight", [70, 44, 43, 42, 41, 40, 38, 36, 34, 32, 30], 1, 9);
  levels("next-tie-at-eight", [70, 44, 43, 42, 41, 40, 38, 36, 30, 30, 20], 1, 8);
  levels("next-tie-at-four", [70, 44, 43, 42, 30, 30, 30, 30, 30, 30, 20], 1, 10);
  levels("both-full", [74, 72, 70, 68, 66, 64, 62, 60, 58, 56, 44, 43, 42, 41, 40, 38, 36], 8, 16);
  // The order of a merge decides a tie; those it
  // put in the same place stay equal.
  const tied = (orders: (number | null)[], statuses: string): Change => (f, r) => {
    const gone = ["Plans", "Surveys", "Twins"];
    r.features = r.features.filter((x: Obj) => !gone.includes(x.name));
    r.entities = r.entities.filter((x: Obj) => !gone.includes(x.features[0]));
    f.features = f.features.filter((x: Obj) => !gone.includes(x.name));
    [44, 43, 42, 41, 40, 38, 36, 30, 30, 30].forEach((used, i) => {
      r.features.push({ ...feature(`F${i}`, used, [`E${i}`]), ...(i > 6 && orders[i - 7] !== null ? { tie_order: orders[i - 7] } : {}) });
      r.entities.push(entity(`E${i}`, `F${i}`));
      f.features.push({ name: `F${i}`, status: i < 7 || statuses[i - 7] === "+" ? "also_available" : "cut", reason: "x" });
    });
  };
  passes("tie-open", tied([null, null, null], "---"));
  passes("tie-decided", tied([2.4, 1.2, 2.4], "-+-"));
  fails("tie-decided-other", '"F7" with a score of 30 is cut', tied([2.4, 1.2, 2.4], "+--"));
  passes("tie-same-place", tied([1.5, 1.5, 3], "---"));
  fails("tie-same-place-split", '"F7" with a score of 30 is cut', tied([1.5, 1.5, 3], "+--"));
  const scored = (shares: number[]) => shares.map((share, i) => ({ name: `F${i}`, share, runs: 2 }));
  const ties = (shares: number[]) => tiesOf(scored(shares), 5).map((x) => x.join("+")).join(" ");
  expect(ties([90, 44, 43, 42, 41, 40, 38, 36, 30, 30, 30, 20]) === "F8+F9+F10", "the end of the second list falls into a tie.");
  expect(ties([90, 44, 43, 42, 41, 40, 38, 30, 30, 20]) === "", "a tie that fits needs no comparison.");
  expect(ties([74, 72, 70, 68, 66, 64, 62, 60, 60, 40, 40, 40, 40, 40, 40, 40, 40, 40]) === "F7+F8 F9+F10+F11+F12+F13+F14+F15+F16+F17", "both lists can end in a tie.");
  expect(ties(Array(20).fill(60)).split("+").length === 20, "one tie over both ends is compared once.");
  expect(tiesOf(scored([90, 44, 43, 42, 41, 40, 38, 36, 30, 30]).map((x, i) => ({ ...x, order: i })), 5).length === 0, "a tie that is decided is none.");

  // In a merge, what only one run found is neither common nor in
  // the second list, and takes no place there.
  const once = (used: number, status: string, runs = 1, of = 5): Change => (f, r) => {
    r.runs = of;
    for (const x of r.features) x.runs = 5;
    byName(r.features, "Twins").runs = runs;
    score(r, "Twins", used);
    byName(f.features, "Twins").status = status;
  };
  passes("found-once-cut", once(40, "cut"));
  fails("found-once-offered", '"Twins" with a score of 40 is cut', once(40, "also_available"));
  fails("found-once-common", '"Twins" with a score of 60 is cut', once(60, "common"));
  passes("found-once-cut-high", once(60, "cut"));
  passes("found-twice-common", once(60, "common", 2));
  passes("one-run-common", once(60, "common", 1, 1));
  passes("found-twice-offered", once(40, "also_available", 2));
  passes("one-run-offers-all", once(40, "also_available", 1, 1));

  // Entities have no score: each is built with every feature that
  // needs it, and only the review changes that.
  const note = (f: Obj, change: Obj) => f.entities.push({ name: "Record Note", reason: "x", ...change });
  const step = (f: Obj, change: Obj) => f.entities.push({ name: "Plan Step", reason: "x", ...change });
  const featuresOf = (o: Obj, name: string) => byName(o.placement, name)?.features.join();
  passes("entity-without-a-word", () => {}, (o) => featuresOf(o, "Plan Step") === "Plans" && !("share" in byName(o.placement, "Plan Step")));
  passes("entity-in-two", (_, r) => { byName(r.entities, "Plan Step").features = ["Plans", "Surveys"]; }, (o) => featuresOf(o, "Plan Step") === "Plans,Surveys");
  passes("entity-in-kept-and-cut", (f, r) => {
    byName(r.entities, "Plan Step").features = ["Plans", "Rare"];
    r.features.push(feature("Rare", 5, ["Rare Thing"]), ...[1, 2, 3, 4, 5, 6].map((i) => feature(`F${i}`, 30, [`E${i}`])));
    r.entities.push(entity("Rare Thing", "Rare"), ...[1, 2, 3, 4, 5, 6].map((i) => entity(`E${i}`, `F${i}`)));
    f.features.push({ name: "Rare", status: "cut", reason: "x" }, ...[1, 2, 3, 4, 5, 6].map((i) => ({ name: `F${i}`, status: "also_available", reason: "x" })));
  }, (o) => featuresOf(o, "Plan Step") === "Plans" && !byName(o.placement, "Rare Thing") && o.entities.includes("Plan Step"));
  fails("entity-in-none", '"Plan Step" names no feature', (_, r) => (byName(r.entities, "Plan Step").features = []));
  passes("entity-cut", (f) => note(f, { change: "cut" }), (o) => !o.entities.includes("Record Note") && !byName(o.placement, "Record Note"));
  passes("entity-moved", (f) => note(f, { change: "move", to: ["Plans"] }), (o) => featuresOf(o, "Record Note") === "Plans");
  passes("entity-moved-to-two", (f) => step(f, { change: "move", to: ["Plans", "Reviews"] }), (o) => featuresOf(o, "Plan Step") === "Plans,Reviews");
  passes("moved-to-one-name", (f) => note(f, { change: "move", to: "Plans" }), (o) => featuresOf(o, "Record Note") === "Plans");
  fails("moved-to-none", '"to" must name every kept feature', (f) => note(f, { change: "move", to: [] }));
  fails("moved-to-unknown", '"Missing" is not a kept feature', (f) => note(f, { change: "move", to: ["Plans", "Missing"] }));
  passes("cut-held", (f) => note(f, { change: "cut", held_by: "Record" }));
  passes("cut-held-in-other-core", (f) => note(f, { change: "cut", held_by: "Review" }));
  fails("cut-held-in-optional", 'is in "Plans", which is not built whenever "Records" is', (f) => note(f, { change: "cut", held_by: "Plan" }));
  fails("cut-held-in-one-of-two", 'which is not built whenever "Surveys" is', (f, r) => { byName(r.entities, "Plan Step").features = ["Plans", "Surveys"]; step(f, { change: "cut", held_by: "Plan" }); });
  fails("held-by-cut", "is not an entity that is built", (f) => { note(f, { change: "cut", held_by: "Plan Step" }); step(f, { change: "cut", held_by: "Plan" }); });
  // The same thing takes over the features of the one it replaces.
  passes("same-as", (f) => step(f, { change: "same_as", target: "Survey" }), (o) => !o.entities.includes("Plan Step") && featuresOf(o, "Survey") === "Surveys,Plans");
  fails("same-as-cut", "which is not built itself", (f) => { step(f, { change: "same_as", target: "Record Note" }); note(f, { change: "cut" }); });
  fails("same-as-itself", "cannot be the same as itself", (f) => step(f, { change: "same_as", target: "Plan Step" }));
  fails("nothing-left", 'nothing is left of "Twins"', (f) => f.entities.push({ name: "Twin", change: "cut", reason: "x" }));
  fails("nothing-left-moved", 'nothing is left of "Twins"', (f) => f.entities.push({ name: "Twin", change: "move", to: ["Surveys"], reason: "x" }));
  fails("nothing-left-of-two", 'nothing is left of "Plans"', (f) => { for (const name of ["Plan", "Plan Step"]) f.entities.push({ name, change: "move", to: ["Surveys"], reason: "x" }); });
  passes("same-as-leaves-the-other", (f) => f.entities.push({ name: "Twin", change: "same_as", target: "Survey", reason: "x" }), (o) => featuresOf(o, "Survey") === "Surveys,Twins");

  // Merged features bring their entities along.
  const merge = (into: string): Change => (f) => {
    Object.assign(byName(f.features, "Twins"), { status: "merged", merged_into: into });
  };
  passes("merge", merge("Surveys"), (o) => o.entities.includes("Twin"));
  fails("merge-into-core", '"Twins" (34) is not built for everyone, so it does not join "Records" (96)', merge("Records"));
  fails("merge-into-core-cut", "It keeps the level of its own score", (f, r) => { merge("Records")(f, r); f.entities.push({ name: "Twin", change: "cut", reason: "x" }); });
  passes("merge-into-core-adds-nothing", (f, r) => { merge("Records")(f, r); f.entities.push({ name: "Twin", change: "same_as", target: "Record", reason: "A twin is a record under a record." }); }, (o) => !o.entities.includes("Twin"));
  passes("merge-into-core-all-there", (f, r) => { merge("Records")(f, r); byName(r.entities, "Twin").features = ["Twins", "Reviews"]; }, (o) => featuresOf(o, "Twin") === "Records,Reviews");
  fails("merge-into-core-same-as-optional", "It keeps the level of its own score", (f, r) => { merge("Records")(f, r); f.entities.push({ name: "Twin", change: "same_as", target: "Survey", reason: "x" }); });
  passes("merge-core-into-core", (f) => { Object.assign(byName(f.features, "Reviews"), { status: "merged", merged_into: "Records" }); }, (o) => o.entities.includes("Review"));
  fails("merge-into-lower", "merge into the one with the higher score", (f, r) => { merge("Surveys")(f, r); score(r, "Twins", 50); });
  fails("merge-into-unknown", "which is not a kept feature", merge("Missing"));

  // What the request names is core whatever its score: never offered,
  // never cut. It takes no place in the lists.
  const is = (...names: string[]) => names.map((name) => ({ words: name.toLowerCase(), is: name }));
  const status = (name: string, to: string): Change => (f) => { byName(f.features, name).status = to; };
  const statusOf = (o: Obj, name: string) => byName(o.features, name).status;
  for (const used of [60, 20]) {
    const set = (to: string): Change => (f, r) => { score(r, "Surveys", used); status("Surveys", to)(f, r); };
    passes(`named-core-${used}`, set("core"), (o) => statusOf(o, "Surveys") === "core" && o.named[0].is === "Surveys", is("Surveys"));
    for (const to of ["common", "also_available", "cut"])
      fails(`named-${used}-${to}`, '"Surveys" is core whatever its score', set(to), is("Surveys"));
  }
  // Two core features and 18 others: the 18th place is cut.
  const eighteen = (last: string): Change => (f, r) => {
    const scores = [74, 72, 70, 68, 66, 64, 62, 60, 58, 56, 54, 52, 50, 48, 46, 30, 28, 26];
    for (const list of [r.features, f.features]) list.splice(2);
    r.entities.splice(3);
    scores.forEach((used, i) => {
      r.features.push(feature(`F${i + 1}`, used, [`E${i + 1}`]));
      r.entities.push(entity(`E${i + 1}`, `F${i + 1}`));
      f.features.push({ name: `F${i + 1}`, status: i === 17 ? last : i < 8 ? "common" : i < 16 ? "also_available" : "cut", reason: "x" });
    });
  };
  passes("unnamed-18th-cut", eighteen("cut"), (o) => !o.entities.includes("E18"));
  fails("unnamed-18th-core", '"F18" with a score of 26 is cut', eighteen("core"));
  passes("named-18th-core", eighteen("core"), (o) => statusOf(o, "F18") === "core" && o.entities.includes("E18"), is("F18"));
  passes("named-takes-no-place", (f, r) => { eighteen("cut")(f, r); status("F1", "core")(f, r); status("F9", "common")(f, r); status("F17", "also_available")(f, r); }, () => true, is("F1"));
  passes("named-only-core", (f, r) => {
    for (const x of r.features) x.used = Math.min(x.used, 70);
    status("Records", "core")(f, r);
    status("Reviews", "common")(f, r);
  }, (o) => statusOf(o, "Records") === "core", is("Records"));
  // In a result combined from two domains each has its own two lists:
  // the first has F1 to F9, the second F10 to F18, so nothing is cut.
  const twoDomains: Change = (f, r) => {
    eighteen("also_available")(f, r);
    r.features.forEach((x: Obj, i: number) => (x.domain = i < 11 ? "Recruiting" : "Payroll"));
    for (const n of [10, 11, 12, 13, 14, 15]) status(`F${n}`, "common")(f, r);
    status("F17", "also_available")(f, r);
  };
  passes("two-domains", twoDomains, (o) => o.entities.includes("E18"));
  fails("two-domains-one-list", '"F10" with a score of 56 is common', (f, r) => { twoDomains(f, r); status("F10", "also_available")(f, r); });
  fails("two-domains-ninth", '"F9" with a score of 58 is also_available', (f, r) => { twoDomains(f, r); status("F9", "common")(f, r); });
  // A named entity is always built: a core feature holds it, or the
  // highest-scoring one that does becomes core.
  passes("named-entity-in-core", () => {}, (o) => statusOf(o, "Plans") === "common" && o.named[0].is === "Record Note", is("Record Note"));
  passes("named-entity", status("Twins", "core"), (o) => o.entities.includes("Twin") && statusOf(o, "Surveys") === "also_available", is("Twin"));
  fails("named-entity-offered", '"Twins" is core whatever its score', () => {}, is("Twin"));
  passes("named-entity-highest", (f, r) => { byName(r.entities, "Twin").features = ["Twins", "Surveys"]; status("Surveys", "core")(f, r); }, (o) => statusOf(o, "Twins") === "also_available", is("Twin"));
  passes("named-entity-moved", (f) => step(f, { change: "move", to: ["Reviews"] }), (o) => featuresOf(o, "Plan Step") === "Reviews", is("Plan Step"));
  passes("named-list", (f, r) => { r.lists.push({ name: "Reply Kind", features: ["Surveys"] }); status("Surveys", "core")(f, r); }, (o) => featuresOf(o, "Reply Kind") === "Surveys", is("Reply Kind"));
  fails("named-entity-cut", '"Record Note" is named by the request, so it is built and cannot be cut', (f) => note(f, { change: "cut", held_by: "Record" }), is("Record Note"));
  passes("named-entity-same-as", (f) => step(f, { change: "same_as", target: "Record" }), (o) => o.entities.includes("Record") && o.named[0].is === "Record", is("Plan Step"));
  passes("named-entity-same-as-optional", (f, r) => { step(f, { change: "same_as", target: "Survey" }); status("Plans", "core")(f, r); }, (o) => featuresOf(o, "Survey") === "Surveys,Plans", is("Plan Step"));
  passes("named-entity-replaces-core", (f) => note(f, { change: "same_as", target: "Survey Reply" }), (o) => featuresOf(o, "Survey Reply") === "Surveys,Records", is("Survey Reply"));
  fails("named-entity-same-as-cut", "which is not built itself", (f) => { step(f, { change: "same_as", target: "Record Note" }); note(f, { change: "cut" }); }, is("Plan Step"));
  // Twin is in Twins and Plan; Survey Reply only in Surveys. Which is
  // named first makes no difference: Surveys holds both.
  const shared: Change = (f, r) => { byName(r.entities, "Twin").features = ["Plans", "Surveys"]; status("Surveys", "core")(f, r); f.features.splice(4, 1); r.features.splice(4, 1); };
  for (const names of [["Twin", "Survey Reply"], ["Survey Reply", "Twin"]])
    passes(`named-order-${names[0]}`, shared, (o) => statusOf(o, "Plans") === "common" && statusOf(o, "Surveys") === "core", is(...names));
  // The same with equal scores: only Surveys holds both.
  const evenly: Change = (f, r) => {
    for (const name of ["Plans", "Surveys", "Twins"]) { score(r, name, 50); status(name, "common")(f, r); }
    byName(r.entities, "Survey").features = ["Plans", "Surveys"];
    status("Surveys", "core")(f, r);
  };
  for (const names of [["Survey", "Survey Reply"], ["Survey Reply", "Survey"]]) passes(`named-tie-${names[0]}`, evenly, () => true, is(...names));
  for (const names of [["Survey", "Twin"], ["Twin", "Survey"]])
    passes(`named-tie-chain-${names[0]}`, (f, r) => { evenly(f, r); byName(r.entities, "Twin").features = ["Surveys", "Twins"]; status("Plans", "core")(f, r); }, () => true, is(...names));
  // Merged features count as the one they join.
  // Twin is only in Twins, whatever made the one it joins core.
  passes("named-entity-only-in-merged", merge("Records"), (o) => featuresOf(o, "Twin") === "Records", is("Twin"));
  for (const names of [["Twin", "Survey"], ["Survey", "Twin"], ["Surveys", "Twin"]])
    passes(`named-merged-order-${names[0]}`, (f, r) => { merge("Surveys")(f, r); status("Surveys", "core")(f, r); }, (o) => statusOf(o, "Surveys") === "core" && featuresOf(o, "Twin") === "Surveys", is(...names));
  passes("named-entity-in-merged", (f, r) => {
    byName(r.entities, "Twin").features = ["Twins", "Surveys"];
    score(r, "Surveys", 50);
    Object.assign(byName(f.features, "Twins"), { status: "merged", merged_into: "Plans" });
    status("Plans", "core")(f, r);
    status("Surveys", "common")(f, r);
  }, (o) => featuresOf(o, "Twin") === "Plans,Surveys", is("Twin"));
  passes("named-entity-merged-into-core", (f, r) => { merge("Records")(f, r); note(f, { change: "same_as", target: "Record" }); byName(r.entities, "Twin").features = ["Twins", "Records"]; }, (o) => statusOf(o, "Plans") === "common", is("Twin"));
  // A named feature that is merged makes the other one core.
  passes("named-merged", (f, r) => { merge("Surveys")(f, r); status("Surveys", "core")(f, r); }, (o) => statusOf(o, "Surveys") === "core" && o.entities.includes("Twin") && o.named[0].is === "Surveys", is("Twins"));
  fails("named-merged-offered", '"Surveys" is core whatever its score', merge("Surveys"), is("Twins"));
  passes("named-merged-into-core", merge("Records"), (o) => o.entities.includes("Twin"), is("Twins"));
  fails("merge-into-named", "It keeps the level of its own score", (f, r) => { merge("Surveys")(f, r); status("Surveys", "core")(f, r); }, is("Surveys"));
  // A feature goes before an entity with the same name, not before one
  // that is written exactly so.
  passes("named-entity-not-its-plural", (f, r) => { byName(r.entities, "Twin").features = ["Twins", "Records"]; }, (o) => statusOf(o, "Twins") === "also_available", is("Twin"));
  passes("named-feature-first", (f, r) => { Object.assign(byName(r.entities, "Twin"), entity("Twins", "Twins", "Records")); status("Twins", "core")(f, r); }, (o) => statusOf(o, "Twins") === "core", is("Twins"));
  // Work named but built elsewhere is listed, and an empty list changes nothing.
  passes("named-not-built", () => {}, (o) => o.named[0].not_built === "Payroll" && o.named[0].words === "salaries", [{ words: "salaries", not_built: "Payroll" }]);
  expect(JSON.stringify(run("named-nothing", undefined, []).out) === JSON.stringify(run("named-not-given").out), "an empty list gives the output of a run without one.");
  fails("named-neither", 'needs either "is"', () => {}, [{ words: "visa register" }]);
  fails("named-unknown", '"Visa Register" is not a feature, entity or list of the result', () => {}, is("Visa Register"));

  // Existing research has levels instead of scores. They are final, except
  // of what the request names, and its notes are model notes.
  const given = (levels: Obj): Change => (f, r) => {
    for (const x of r.features) if (levels[x.name]) Object.assign(x, { used: null, level: levels[x.name] });
    f.features = f.features.filter((x: Obj) => !levels[x.name]);
  };
  const all = { Records: "core", Reviews: "common", Plans: "also_available", Surveys: "cut", Twins: "cut" };
  passes("given-levels", given(all), (o) => ["core", "common", "also_available", "cut", "cut"].every((x, i) => o.features[i].status === x) && !o.entities.includes("Twin"));
  passes("given-notes", (f, r) => { given(all)(f, r); r.notes = ["Record has a date."]; }, (o) => o.notes.length === 2 && o.notes[0].text === "Record has a date.");
  passes("given-named", given(all), (o) => statusOf(o, "Twins") === "core" && statusOf(o, "Surveys") === "cut", is("Twins"));
  passes("given-named-entity", (f, r) => { given(all)(f, r); byName(r.entities, "Twin").features = ["Twins", "Plans"]; }, (o) => statusOf(o, "Plans") === "core" && statusOf(o, "Twins") === "cut", is("Twin"));
  passes("given-named-entity-first", (f, r) => { given(all)(f, r); byName(r.entities, "Twin").features = ["Surveys", "Twins"]; }, (o) => statusOf(o, "Surveys") === "core" && statusOf(o, "Twins") === "cut", is("Twin"));
  fails("given-decided-again", '"Records" is from existing research and decided already', (f, r) => { const d = f.features[0]; given(all)(f, r); f.features.push(d); });
  fails("given-unknown-level", 'has the level "onRequest"', (f, r) => given({ ...all, Twins: "onRequest" })(f, r));
  fails("given-no-core", "What the request names is core", given({ ...all, Records: "common" }));
  passes("given-no-core-named", given({ ...all, Records: "common" }), (o) => statusOf(o, "Plans") === "core", is("Plans"));
  // Beside features with a score, which keep their own lists.
  const mixed = given({ Records: "core", Plans: "common" });
  passes("given-and-scored", mixed, (o) => byName(o.features, "Plans").share === null && byName(o.features, "Reviews").share === 80);
  passes("given-takes-merge", (f, r) => { mixed(f, r); Object.assign(byName(f.features, "Twins"), { status: "merged", merged_into: "Plans" }); }, (o) => featuresOf(o, "Twin") === "Plans");
  fails("given-core-takes-no-optional", 'does not join "Records" (core)', (f, r) => { mixed(f, r); Object.assign(byName(f.features, "Twins"), { status: "merged", merged_into: "Records" }); });

  // There are no questions: every entity is in a feature.
  fails("questions-in-filter", 'leave "questions" out', (f) => (f.questions = []));
  fails("questions-in-result", "run the research again", (_, r) => (r.questions = []));

  // Names and changes that are not there.
  fails("unknown-feature", 'unknown feature "Missing"', (f) => (f.features[1].name = "Missing"));
  fails("feature-without-decision", '"Plans" has no decision', (f) => f.features.splice(2, 1));
  fails("missing-reason", '"reason" must be a non-empty string', (f) => delete f.features[0].reason);
  fails("feature-twice", 'feature "Records" appears twice', (f) => f.features.push({ ...f.features[0] }));
  fails("bad-change", "change must be one of same_as, move, cut.", (f) => note(f, { change: "rename" }));
  fails("keep-is-gone", "change must be one of", (f) => note(f, { change: "keep" }));
  fails("entity-twice", '"Record Note" appears twice', (f) => { note(f, { change: "cut" }); note(f, { change: "cut" }); });
  fails("unknown-entity", '"Missing" is not an entity or list of the result', (f) => f.entities.push({ name: "Missing", change: "cut", reason: "x" }));
  passes("list-cut", (f, r) => { r.lists.push({ name: "Rare Reason", features: ["Surveys"] }); f.entities.push({ name: "Rare Reason", change: "cut", reason: "Nothing uses it." }); });

  console.log(`Filter checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
