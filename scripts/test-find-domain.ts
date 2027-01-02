// Checks scripts/find-domain.ts: what is printed of an answer, and that the
// existing research of a domain becomes a result the filter and the combine
// script take. It never asks the real domain finder.
// Usage: bun scripts/test-find-domain.ts

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { add, subjectOf, toResult, type Found } from "./find-domain.ts";

type Obj = Record<string, any>;
const dir = mkdtempSync(join(tmpdir(), "find-domain-"));
let checks = 0;
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};
const throws = (message: string, run: () => unknown) => {
  let said = "";
  try {
    run();
  } catch (e) {
    said = (e as Error).message;
  }
  expect(said.includes(message), `expected an error containing "${message}", got: ${said}`);
};
const feature = (name: string, entities: string[], more: Obj = {}) => ({ name, entities, ...more });
const people = () => ({
  research: "r1",
  features: {
    core: [feature("Employee records", ["Employees", "Departments"], { enums: ["Employment Type"], job: "Keep every employee." }), feature("Time off", ["Time Off Requests"])],
    common: [feature("Benefits", ["Benefit Plans"])],
    alsoAvailable: [feature("Agencies used", ["Agencies", "Employees"])],
    onRequest: [feature("Shift swaps", ["Shifts", "Shift Swaps"]), feature("Shifts", ["Shifts"])],
  },
  products: ["Product A", "Product B"],
  modelNotes: ["Employee records the tax form (tax law).", "Agency records its license.", "Every date is a working day."],
  implementationNotes: [{ name: "Calendar sync", what: "Put time off into calendars.", entities: ["Time Off Requests"] }, { name: "Account setup", what: "Create accounts.", entities: ["Employees"] }],
  relatedDomains: [{ name: "Payroll", entities: ["Employees", "Departments"] }, { name: "Accounting" }],
});
const answer = (...ids: string[]): any => ({
  result: { match: ids.length > 0, matchPercent: 90, domains: ids.map((domainId) => ({ domainId, domainTitle: `The ${domainId}`, percent: 50 })) },
  domains: Object.fromEntries(ids.map((id) => [id, people()])),
});
const empty = (): Found => ({ asked: [], domains: {} });
const byName = (list: Obj[], name: string): Obj => list.find((x) => x.name === name)!;
const script = (name: string, args: string[], env?: Obj) => spawnSync(process.execPath, [join(import.meta.dir, name), ...args], { encoding: "utf8", env: { ...process.env, ...env } });

try {
  // What is printed is enough to judge a domain, and no more.
  const found = empty();
  const lines = add(found, "employee records", answer("HR")).join("\n");
  expect(["HR (The HR, 50%)", "core: Employee records, Time off", "on request: Shift swaps, Shifts", "products: Product A, Product B", "not in it: Payroll, Accounting"].every((x) => lines.includes(x)), `the domain is described: ${lines}`);
  expect(!/Time Off Requests|Keep every|tax law/.test(lines), "entities, jobs and notes stay in the file.");
  expect(found.domains.HR.features.core.length === 2 && found.domains.HR.title === "The HR", "the file has the research.");
  expect(lines.includes("- module: The HR (`hr`)"), "the name and slug of the module are given.");
  expect(add(empty(), "x", answer("WORK-MGMT")).includes("- module: The WORK-MGMT (`the-work-mgmt`)"), "an internal id is no slug.");
  const again = add(found, "benefits and crm", answer("HR", "CRM"));
  expect(again.includes("HR: as above") && again.includes("CRM: The CRM") && found.asked.length === 2, "a known domain is not described twice.");
  // Nothing found, a match the finder calls none, or research in a shape
  // this script does not know: the domain is researched.
  expect(add(empty(), "x", answer()).join() === "nothing found: research it", "nothing found.");
  const no = answer("HR");
  no.result.match = false;
  expect(add(empty(), "x", no)[0].startsWith("nothing found"), "no match counts as nothing.");
  const odd = answer("HR");
  delete odd.domains.HR.features.common;
  expect(add(empty(), "x", odd)[0].startsWith("nothing found"), "research without its levels is not used.");
  const unreachable = script("find-domain.ts", ["an app", join(dir, "none.json")], { PATH: dir, Path: dir });
  expect(unreachable.status === 0 && /^not available \(.+\): research it/.test(unreachable.stdout), `without the CLI it says so and goes on: ${unreachable.stdout}${unreachable.stderr}`);
  expect(script("find-domain.ts", ["an app"]).status === 2 && script("find-domain.ts", ["--extract", "HR"]).status === 2, "a wrong call shows the usage.");

  // The result of a whole domain.
  const { result, coreLeftOut, notesLeftOut } = toResult(found, "HR");
  expect(result.features.map((f) => f.level).join() === "core,core,common,also_available,cut,cut" && result.features.every((f, i) => f.used === null && f.tie_order === i + 1), "features have their level and no score.");
  expect(result.features[0].job === "Keep every employee." && result.features[1].job === null, "a job is taken when there is one.");
  expect(byName(result.entities, "Shifts").features.join() === "Shift swaps,Shifts" && result.lists[0].name === "Employment Type", "entities and lists name their features.");
  const employees = byName(result.entities, "Employees");
  expect(employees.shared_reference === true && employees.also_used_by.join() === "Payroll" && byName(result.entities, "Shifts").shared_reference === false, "what a related domain has too is shared.");
  expect(!coreLeftOut.length && !notesLeftOut && result.notes.length === 3 && result.request === "employee records" && result.existing_research === "r1", "nothing is left out.");

  // A narrow job: only its features, and what they need besides.
  const narrow = toResult(found, "HR", { only: ["time off"] });
  expect(narrow.result.features.length === 1 && narrow.coreLeftOut.join() === "Employees,Departments" && narrow.result.scenario === "subset_of_saas_domain", "the core entities left out are named.");
  expect(narrow.result.notes.join() === "Every date is a working day." && narrow.notesLeftOut === 2, "a note goes with its entity, one about no entity stays.");
  const added = toResult(found, "HR", { only: ["Time off", "Benefits"], with: ["Employees"] });
  expect(byName(added.result.entities, "Employees").features.join() === "Time off,Benefits", "an entity added is in every feature taken.");
  // It is only referred to: what the whole system records on it is not taken.
  expect(added.result.notes.join() === "Every date is a working day." && added.notesLeftOut === 2 && added.result.side_effects.map((x) => x.name).join() === "Calendar sync", "notes and automations about an added entity stay out.");
  expect(result.side_effects.length === 2, "a whole domain has its automations.");
  expect(toResult(found, "HR", { only: ["Time off", "Shifts"] }).result.features.map((f) => f.level).join() === "core,also_available", "what is on request is offered when a narrow job takes it.");
  expect(subjectOf("Job Posting records the benefits.", ["Jobs", "Job Postings"]) === "Job Postings" && subjectOf("Agency records it.", ["Agencies"]) === "Agencies" && subjectOf("Every day counts.", ["Jobs"]) === undefined, "a note is about the longest name it starts with.");
  throws('HR has no feature "Missing"', () => toResult(found, "HR", { only: ["Missing"] }));
  throws('HR has no entity "Missing"', () => toResult(found, "HR", { only: ["Time off"], with: ["Missing"] }));
  throws("--with belongs to --only", () => toResult(found, "HR", { with: ["Employees"] }));
  throws('"ERP" is not in the file. It has: HR, CRM', () => toResult(found, "ERP"));

  // From the file to the filtered result, as in a run.
  const at = (name: string) => join(dir, name);
  writeFileSync(at("found.json"), JSON.stringify(found));
  writeFileSync(at("filter.json"), JSON.stringify({ features: [] }));
  writeFileSync(at("named.json"), JSON.stringify([{ words: "shift swaps", is: "Shift swaps" }]));
  const extracted = script("find-domain.ts", ["--extract", "HR", at("found.json"), at("hr/result.json")]);
  expect(extracted.status === 0 && extracted.stdout.includes("6 features (2 core, 1 common, 1 also available, 2 on request)"), `extract: ${extracted.stdout}${extracted.stderr}`);
  const filtered = script("filter.ts", [at("hr/result.json"), at("filter.json"), at("filtered.json"), "--named", at("named.json")]);
  expect(filtered.status === 0, `filter: ${filtered.stderr}`);
  const out: Obj = JSON.parse(readFileSync(at("filtered.json"), "utf8"));
  expect(byName(out.features, "Shift swaps").status === "core" && byName(out.features, "Shifts").status === "cut" && out.entities.includes("Shift Swaps"), "what the request names is core, also from on request.");
  // What the agent reads of it: as built, in short.
  const shown = script("overview.ts", [at("hr/result.json"), at("filtered.json")]);
  const has = (...parts: string[]) => parts.every((x) => shown.stdout.includes(x));
  expect(shown.status === 0 && has("core:\n- Employee records: Keep every employee. Entities: Departments, Employees. Lists: Employment Type.", "- Shift swaps: Entities: Shift Swaps, Shifts.", "on request (1): Shifts", '"shift swaps": built, Shift swaps', "shared with other domains: Departments, Employees", "- Payroll, Accounting", "- Agency records its license. Only with Agencies used.", "- Employee records the tax form (tax law).", "automations, not part of the build: Calendar sync, Account setup", "products: Product A, Product B"), `overview: ${shown.stdout}${shown.stderr}`);
  expect(!/null|undefined|limits:/.test(shown.stdout), "nothing empty is shown.");
  const filteredAgain = { ...out, limits: ["It was rated for other sizes."], named: [{ words: "salaries", not_built: "Payroll" }] };
  const both = JSON.parse(readFileSync(at("hr/result.json"), "utf8"));
  both.features.forEach((f: Obj, i: number) => (f.domain = i === 0 ? "People" : "Shifts"));
  both.links = [{ from: "Employees", to: "Shifts", how: "An employee works a shift." }];
  both.neighboring_domains[0].handoff = "Hours worked.";
  both.boundary_decisions = [{ candidate: "Time off", topic: "Time off boundary", classification: "feature", runs: 1 }];
  both.neighboring_domains.push({ name: "Shift swap", boundary: "", handoff: "" });
  writeFileSync(at("both.json"), JSON.stringify(both));
  writeFileSync(at("filtered2.json"), JSON.stringify(filteredAgain));
  const two = script("overview.ts", [at("both.json"), at("filtered2.json")]).stdout;
  expect(["People, core:", "Shifts, core:", "Employees to Shifts: An employee works a shift.", "- Accounting\n- Payroll: Hours worked.", '"salaries": not built, Payroll', "limits:\n- It was rated"].every((x) => two.includes(x)) && !/boundary/i.test(two) && !two.includes("- Accounting, Shift swap"), `overview of two domains: ${two}`);
  // A file that cannot be read is named, and a bare file name is enough.
  writeFileSync(at("broken.json"), '{"asked":');
  const broken = script("find-domain.ts", ["--extract", "HR", at("broken.json"), at("x.json")]);
  expect(broken.status === 1 && broken.stderr.startsWith("Cannot read") && !broken.stderr.includes(" at "), `a damaged file: ${broken.stderr}`);
  const bare = spawnSync(process.execPath, [join(import.meta.dir, "find-domain.ts"), "--extract", "HR", "found.json", "bare.json"], { encoding: "utf8", cwd: dir });
  expect(bare.status === 0, `a bare file name: ${bare.stderr}`);
  const narrowed = script("find-domain.ts", ["--extract", "HR", at("found.json"), at("narrow.json"), "--only", "Time off, Benefits", "--with", "Employees"]);
  expect(narrowed.status === 0 && narrowed.stdout.includes("core entities left out: Departments."), `the command takes names with commas between: ${narrowed.stdout}${narrowed.stderr}`);

  console.log(`Find-domain checks passed: ${checks}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
