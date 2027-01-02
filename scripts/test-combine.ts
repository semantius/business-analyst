// Checks scripts/combine.ts: the results of several domains become one
// result with the structure of a single run, which the filter takes.
// Usage: bun scripts/test-combine.ts

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Obj = Record<string, any>;
const dir = mkdtempSync(join(tmpdir(), "combine-"));
let checks = 0;
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};

const named = (names: string[]) => names.map((name) => ({ name, runs: 1 }));
const feature = (name: string, used: number, entities: string[], products: string[], lists: string[] = []): Obj => ({
  name, job: `Do ${name}.`, leave_out: "It is not done.", defining_entities: [entities[0]], subset_scope: null, expansion_group: null,
  request_named: false, descriptions: [{ name, job: `Do ${name}.`, runs: 1 }], used, used_each: [used], provided: 50, runs: 1, memory: 1,
  products: named(products), entities, lists,
});
const thing = (name: string, features: string[], more: Obj = {}): Obj => ({
  name, features, size: "more_than_20", fields: "own_fields", common_fields: ["name"], added_by: "users", shared_reference: false,
  owner_domain: null, also_used_by: [], request_named: false, provided: 50, runs: 1, memory: { entity: 1, list: 0 },
  products: { entity: [], list: [] }, ...more,
});
const department = (feature: string, usedBy: string) => thing("Department", [feature], { shared_reference: true, owner_domain: "HR", also_used_by: [usedBy] });
const kindList = (name: string, feature: string, more: Obj = {}) =>
  thing(name, [feature], { size: "up_to_20", fields: "name_only", common_fields: [], added_by: "admin", memory: { entity: 0, list: 1 }, ...more });
const neighbor = (name: string, handoff: string) => ({ name, job: `Do ${name}.`, boundary: `Ends at ${name}.`, handoff, runs: 1, memory: 1 });
const domain = (parts: Obj): Obj => ({
  runs: 1, request: "One system for recruiting and payroll", scenario: "saas_domain", segment: { size: "100 to 1,000 employees", country: "United States" },
  products: [], features: [], entities: [], lists: [], side_effects: [], neighboring_domains: [], obligations: [], boundary_decisions: [],
  completeness: { complete: true, inputs_unclassified: [], vendor_objects_unclassified: [], flows_unclassified: [], closure_contradictions_unexplained: 0, packaging_unchecked: [] },
  variance: { memory_only: [], kind_contradicted: [], feature_contradicted: [], neighboring_domain_contradicted: [], products_dropped: [], closure_contradictions: [] },
  ...parts,
});
const recruiting = (): Obj => domain({
  products: named(["Product A", "Product B"]),
  features: [
    feature("Applications", 90, ["Applicant", "Department"], ["Product A"], ["Document Kind"]),
    // The part of the job no domain covers: no product has it.
    { ...feature("Referral thanks", 30, ["Thank-you Gift"], []), provided: 0 },
  ],
  entities: [thing("Applicant", ["Applications"]), department("Applications", "Recruiting"), thing("Thank-you Gift", ["Referral thanks"])],
  lists: [kindList("Document Kind", "Applications")],
  side_effects: [{ name: "Applicant import", what: "Take applicants from the career site.", entities: ["Applicant"], used: 60, used_each: [60], provided: 50, runs: 1, memory: 1, products: [] }],
  neighboring_domains: [neighbor("Payroll", "The hired person."), neighbor("Accounting", "Agency invoices.")],
  obligations: [{ name: "Keep records", duty: "Keep them.", country: "United States", applies_to: "all", records: ["Applicant"], status: "confirmed", url: "https://example.com/law", effective: null, runs: 1 }],
  boundary_decisions: [
    { candidate: "Payroll", topic: "Payroll boundary", classification: "neighboring_domain", runs: 1 },
    { candidate: "Applications", topic: "Applications boundary", classification: "feature", runs: 1 },
  ],
});
const payroll = (): Obj => domain({
  products: named(["Product B", "Product C"]),
  features: [feature("Pay runs", 90, ["Employee", "Pay Run", "Department"], ["Product C"]), feature("Payslips", 40, ["Payslip"], ["Product C"])],
  entities: [thing("Employee", ["Pay runs"]), thing("Pay Run", ["Pay runs"]), department("Pay runs", "Payroll"), thing("Payslip", ["Payslips"])],
  neighboring_domains: [neighbor("Recruiting", "The hired person."), neighbor("Accounting", "Pay totals.")],
});

type Input = { a: Obj; b: Obj; combine: Obj };
type Change = (x: Input) => void;
const run = (name: string, change?: Change) => {
  const file = (x: string) => join(dir, `${name}.${x}.json`);
  const x: Input = {
    a: recruiting(),
    b: payroll(),
    combine: {
      runs: [{ domain: "Recruiting", path: `${name}.a.json` }, { domain: "Payroll", path: `${name}.b.json` }],
      links: [{ from: "Applicant", to: "Employee", how: "A hired applicant becomes an employee." }],
    },
  };
  change?.(x);
  for (const [part, value] of Object.entries(x)) writeFileSync(file(part), JSON.stringify(value));
  const done = spawnSync("bun", [join(import.meta.dir, "combine.ts"), file("combine"), file("result")], { encoding: "utf8" });
  return { ...done, out: done.status === 0 ? (JSON.parse(readFileSync(file("result"), "utf8")) as Obj) : null };
};
const fails = (name: string, message: string, change: Change) => {
  const r = run(name, change);
  expect(r.status !== 0 && r.stderr.includes(message), `${name}: expected an error containing "${message}", got: ${r.stderr}`);
};
const passes = (name: string, change: Change, holds: (out: Obj) => boolean = () => true) => {
  const r = run(name, change);
  expect(r.status === 0 && holds(r.out!), `${name}: ${r.stderr || JSON.stringify(r.out)}`);
};
const byName = (list: Obj[], name: string): Obj => list.find((x) => x.name === name)!;
const names = (list: Obj[]) => list.map((x) => x.name).join();

try {
  // Today's structure, with the links added. "runs" stays 1.
  passes("structure", () => {}, (o) =>
    Object.keys(o).join() === [...Object.keys(recruiting()), "links"].join() &&
    Object.keys(o.features[0]).join() === [...Object.keys(recruiting().features[0]), "domain"].join() &&
    o.features.map((f: Obj) => f.domain).join() === "Recruiting,Payroll,Payroll,Recruiting" &&
    Object.keys(o.entities[0]).join() === Object.keys(recruiting().entities[0]).join() &&
    Object.keys(o.variance).join() === Object.keys(recruiting().variance).join() &&
    o.runs === 1 && names(o.features) === "Applications,Pay runs,Payslips,Referral thanks" && names(o.products) === "Product A,Product B,Product C" &&
    names(o.lists) === "Document Kind" && o.links[0].to === "Employee" && o.obligations.length === 1);
  passes("no-links", (x) => delete x.combine.links, (o) => !("links" in o));
  // A link names what the combined result has, under its name there.
  const link = (from: string, to: string): Change => (x) => { x.combine.links = [{ from, to, how: "One leads to the other." }]; };
  fails("link-from-nothing", 'links[0]: "Missing" is not an entity or list of the combined result', link("Missing", "Employee"));
  fails("link-to-nothing", 'links[0]: "Missing" is not an entity or list of the combined result', link("Applicant", "Missing"));
  passes("link-to-list", link("Employee", "Document Kind"));
  const person: Change = (x) => { x.combine.same = [{ what: "entity", name: "Person", in: { Recruiting: "Applicant", Payroll: "Employee" } }]; };
  passes("link-combined-name", (x) => { person(x); link("Person", "Pay Run")(x); });
  fails("link-old-name", 'links[0]: "Applicant" is not an entity', (x) => { person(x); link("Applicant", "Pay Run")(x); });
  // A shared reference both have marked is one thing without a word.
  passes("shared-reference", () => {}, (o) =>
    names(o.entities) === "Applicant,Department,Employee,Pay Run,Payslip,Thank-you Gift" &&
    byName(o.entities, "Department").features.join() === "Applications,Pay runs" && byName(o.entities, "Department").also_used_by.join() === "Recruiting,Payroll");
  fails("shared-in-one-only", 'The entity "Department" is in "Recruiting" and "Payroll"', (x) => { byName(x.b.entities, "Department").shared_reference = false; });
  // The request answered where a domain with its own run belongs.
  passes("neighbors", (x) => { x.a.variance.neighboring_domain_contradicted = named(["Payroll", "Accounting"]); }, (o) =>
    names(o.neighboring_domains) === "Accounting" && o.neighboring_domains[0].handoff === "Agency invoices. Pay totals." &&
    o.boundary_decisions.map((d: Obj) => d.candidate).join() === "Applications" && names(o.variance.neighboring_domain_contradicted) === "Accounting");

  // Every run is complete, has a verified vendor and the same segment.
  fails("incomplete", '"Payroll": the run is incomplete', (x) => { x.b.completeness.complete = false; });
  fails("no-vendor", '"Payroll": the run has no verified vendor', (x) => { x.b.products = []; });
  fails("other-size", "the run is for another segment", (x) => { x.b.segment.size = "10 employees"; });
  fails("other-country", "the run is for another segment", (x) => { x.b.segment.country = "Germany"; });
  fails("one-domain", "two domains or more", (x) => x.combine.runs.pop());

  // The same name needs a word.
  const both: Change = (x) => {
    x.a.entities.push(thing("Document", ["Applications"], { products: { entity: named(["Product A"]), list: [] }, common_fields: ["name", "file"] }));
    x.a.features[0].entities.push("Document");
    x.b.entities.push(thing("Documents", ["Payslips"], { common_fields: ["name", "period"], request_named: true }));
    x.b.features[1].entities.push("Documents");
    x.a.variance.memory_only = named(["Applicant"]);
    x.b.variance.memory_only = named(["Documents"]);
  };
  fails("same-name", 'Say in combine.json whether it is "same" or "different"', both);
  fails("same-feature-name", 'The feature "Payslips" is in "Recruiting" and "Payroll"', (x) => { x.a.features[1].name = "Payslips"; x.a.entities[2].features = ["Payslips"]; });
  fails("same-list-name", 'The entity "Document Kind" is in', (x) => { x.b.lists.push(kindList("Document Kind", "Payslips")); });
  passes("same", (x) => { both(x); x.combine.same = [{ what: "entity", name: "Document", in: { Recruiting: "Document", Payroll: "Documents" } }]; }, (o) => {
    const d = byName(o.entities, "Document");
    return d.features.join() === "Applications,Payslips" && d.common_fields.join() === "name,file,period" && d.request_named && d.provided === 33 &&
      byName(o.features, "Payslips").entities.join() === "Payslip,Document" && names(o.variance.memory_only) === "Applicant";
  });
  passes("different", (x) => { both(x); x.combine.different = [{ what: "entity", name: "Document", becomes: { Recruiting: "Applicant Document", Payroll: "Pay Document" } }]; }, (o) =>
    !byName(o.entities, "Document") && byName(o.entities, "Applicant Document").features.join() === "Applications" &&
    byName(o.features, "Payslips").entities.join() === "Payslip,Pay Document" && names(o.variance.memory_only) === "Applicant,Pay Document");
  fails("different-with-one-name", 'The entity "Document" is in', (x) => { both(x); x.combine.different = [{ what: "entity", name: "Document", becomes: { Payroll: "Document" } }]; });
  // The larger band wins: a list in one domain is an entity when the
  // other needs one.
  passes("larger-band", (x) => {
    x.b.entities.push(thing("Document Kind", ["Payslips"], { size: "up_to_20", added_by: "admin", products: { entity: named(["Product B"]), list: [] } }));
    x.b.features[1].entities.push("Document Kind");
    x.combine.same = [{ what: "entity", name: "Document Kind", in: { Recruiting: "Document Kind", Payroll: "Document Kind" } }];
  }, (o) => {
    const k = byName(o.entities, "Document Kind");
    return !o.lists.length && k.size === "up_to_20" && k.fields === "own_fields" && k.added_by === "admin" && k.memory.entity === 1 && k.memory.list === 0 &&
      byName(o.features, "Applications").entities.join() === "Applicant,Department,Document Kind" && !byName(o.features, "Applications").lists.length;
  });
  // Different names for one thing, and the same feature in both.
  passes("same-under-two-names", (x) => { x.combine.links = []; x.combine.same = [{ what: "entity", name: "Person", in: { Recruiting: "Applicant", Payroll: "Employee" } }]; }, (o) =>
    byName(o.entities, "Person").features.join() === "Applications,Pay runs" && byName(o.features, "Pay runs").defining_entities[0] === "Person" && o.obligations[0].records[0] === "Person" && o.side_effects[0].entities[0] === "Person");
  passes("same-feature", (x) => {
    x.a.completeness.packaging_unchecked = ["Referral thanks"];
    x.combine.same = [{ what: "feature", name: "Extras", in: { Recruiting: "Referral thanks", Payroll: "Payslips" } }];
  }, (o) => {
    const e = byName(o.features, "Extras");
    return e.used === 40 && e.domain === "Payroll" && e.descriptions.length === 2 && e.entities.join() === "Thank-you Gift,Payslip" && e.provided === 33 &&
      byName(o.entities, "Payslip").features.join() === "Extras" && !o.completeness.packaging_unchecked.length;
  });
  const same = (domains: Obj, what = "entity"): Change => (x) => { x.combine.same = [{ what, name: "Person", in: domains }]; };
  fails("unknown-domain", '"Travel" is not the domain of a run', same({ Travel: "Applicant" }));
  fails("unknown-name", '"Payroll" has no entity "Missing"', same({ Payroll: "Missing" }));
  fails("unknown-kind", '"what" must be feature or entity', same({ Payroll: "Employee" }, "thing"));

  // Existing research has levels and no scores, and is for an organization
  // of any size. The segment is that of the run made for this job.
  const existing = (x: Obj, levels: string[]) => {
    x.existing_research = "r1";
    x.segment.size = "about 100 to 1,000 employees";
    x.notes = ["Applicant records the source."];
    x.features.forEach((f: Obj, i: number) => Object.assign(f, { level: levels[i], tie_order: i + 1, used: null, used_each: [], provided: null, products: [], descriptions: [], job: null }));
  };
  const one: Change = (x) => { existing(x.a, ["core", "also_available"]); x.b.segment.size = "20 employees"; };
  passes("existing-and-run", one, (o) =>
    names(o.features) === "Applications,Pay runs,Referral thanks,Payslips" && o.segment.size === "20 employees" && o.notes.length === 1 && byName(o.features, "Pay runs").used === 90);
  fails("existing-other-country", "the run is for another segment", (x) => { one(x); x.b.segment.country = "Germany"; });
  passes("existing-both", (x) => { existing(x.a, ["core", "cut"]); existing(x.b, ["common", "core"]); }, (o) =>
    names(o.features) === "Applications,Payslips,Pay runs,Referral thanks" && o.notes.length === 1);
  const sameFeature = (used: number): Change => (x) => {
    one(x);
    x.b.features[1].used = used;
    x.combine.same = [{ what: "feature", name: "Extras", in: { Recruiting: "Referral thanks", Payroll: "Payslips" } }];
  };
  passes("existing-wins-at-same-level", sameFeature(40), (o) => byName(o.features, "Extras").level === "also_available" && byName(o.features, "Extras").job === "Do Payslips." && byName(o.features, "Extras").provided === null);
  passes("higher-level-wins", sameFeature(60), (o) => byName(o.features, "Extras").used === 60 && !("level" in byName(o.features, "Extras")));
  // A part no domain covers has its own run beside existing research only.
  const part: Change = (x) => { x.b.products = []; x.b.scenario = "no_domain"; };
  passes("part-beside-existing", (x) => { one(x); part(x); }, (o) => names(o.products) === "Product A,Product B");
  fails("part-beside-a-run", "the run has no verified vendor", part);

  // The filter takes the combined result as it takes one run: the
  // features that are also available stay on offer, the one no product
  // has among them.
  const combined = run("filtered");
  const filterFile = join(dir, "filter.json");
  const filteredFile = join(dir, "filtered.json");
  writeFileSync(filterFile, JSON.stringify({
    features: [["Applications", "core"], ["Pay runs", "core"], ["Payslips", "also_available"], ["Referral thanks", "also_available"]].map(([name, status]) => ({ name, status, reason: "By its score." })),
  }));
  const filtered = spawnSync("bun", [join(import.meta.dir, "filter.ts"), join(dir, "filtered.result.json"), filterFile, filteredFile], { encoding: "utf8" });
  expect(combined.status === 0 && filtered.status === 0, `the filter takes the combined result: ${combined.stderr}${filtered.stderr}`);
  expect(JSON.parse(readFileSync(filteredFile, "utf8")).entities.includes("Payslip"), "an also available feature keeps its entities.");

  console.log(`Combine checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
