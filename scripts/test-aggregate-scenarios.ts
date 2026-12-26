// Synthetic checks for scenario classification, features and their
// entities in aggregate.ts.
// Run: bun scripts/test-aggregate-scenarios.ts

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

type Obj = Record<string, unknown>;

const entity = (name: string, feature: string): Obj => ({
  name,
  feature,
  size: "more_than_20",
  fields: "own_fields",
  common_fields: ["name", "status"],
  added_by: "users",
  shared_reference: false,
  owner_domain: null,
  also_used_by: [],
});

const base = (scenario: Obj): Obj => ({
  scenario,
  segment: {
    size: { value: "about 100 to 1,000 employees", source: "default", evidence: "" },
    country: { value: "United States", source: "default", evidence: "" },
  },
  obligation_verification: [
    {
      name: "Record retention",
      status: "confirmed",
      url: "https://example.com/law",
      effective: "2020-01-01",
    },
  ],
  request: { text: "Build the core job", named: ["Core Thing"] },
  main: "Core Thing",
  inputs: [{ name: "Core Thing", source: "request" }],
  process: {
    source: "user_request",
    domain: { name: "Core domain", job: "Do the core job" },
    obligations: [
      {
        name: "Record retention",
        duty: "Keep core records for one year.",
        country: "United States",
        applies_to: "all",
        records: ["Core Thing"],
      },
    ],
    actors: [{ name: "Owner", team: "Core team" }],
    steps: [
      {
        name: "Start",
        job: "Start the core job",
        actor: "Owner",
        lifecycle: "Core",
        records: ["Core Thing"],
      },
      {
        name: "Finish",
        job: "Finish the core job",
        actor: "Owner",
        lifecycle: "Core",
        records: ["Core Thing", "Wider Thing"],
      },
    ],
    records_together: [
      {
        records: ["Core Thing", "Wider Thing"],
        reason: "The wider work uses the core record when chosen.",
      },
    ],
    handoffs: [
      {
        name: "Core handoff",
        from_step: "Start",
        to_step: "Finish",
        record: "Core Thing",
        boundary: "inside_domain",
      },
    ],
    boundary_facts: [
      {
        candidate: "Core feature",
        classification: "feature",
        process_steps: ["Start", "Finish"],
        same_team: true,
        same_records: true,
        separate_ownership: false,
        separate_process: false,
        separate_system_of_record: false,
        user_wants_split: false,
        evidence_status: "known",
        evidence: "The request names the core job.",
      },
      {
        candidate: "Wider feature",
        classification: "feature",
        process_steps: ["Finish"],
        same_team: true,
        same_records: true,
        separate_ownership: false,
        separate_process: false,
        separate_system_of_record: false,
        user_wants_split: false,
        evidence_status: "known",
        evidence: "The wider work can be left out whole.",
      },
    ],
  },
  flows: [
    {
      name: "Before flow",
      phase: "before",
      kinds: ["handoff"],
      from: "Requester",
      to: "Owner",
      record: "Core Thing",
    },
    {
      name: "During flow",
      phase: "during",
      kinds: ["handoff"],
      from: "Owner",
      to: "Owner",
      record: "Core Thing",
    },
    {
      name: "After flow",
      phase: "after",
      kinds: ["handoff"],
      from: "Owner",
      to: "Requester",
      record: "Core Thing",
    },
  ],
  boundary_checks: [
    { kind: "external_actor", result: "none", reason: "No external actor." },
    { kind: "approval", result: "none", reason: "No approval." },
    { kind: "money", result: "none", reason: "No money fact." },
    { kind: "compliance", result: "none", reason: "No compliance record." },
  ],
  memory_features: [
    {
      name: "Core feature",
      job: "Do the core job",
      leave_out: "The domain does not exist without it.",
      defining_entities: ["Core Thing"],
    },
    {
      name: "Wider feature",
      job: "Do wider work",
      leave_out: "Core work continues without wider work.",
      defining_entities: ["Wider Thing"],
    },
  ],
  neighboring_domains: [],
  memory_entities: [
    entity("Core Thing", "Core feature"),
    entity("Wider Thing", "Wider feature"),
  ],
  memory_side_effects: [],
  memory_vendors: [{ name: "Product A" }, { name: "Product B" }],
  vendor_verification: [
    { name: "Product A", exists: true, url: "https://example.com/a" },
    { name: "Product B", exists: true, url: "https://example.com/b" },
  ],
  vendor_entities: ["Product A", "Product B"].map((vendor) => ({
    vendor,
    url: `https://example.com/${vendor.slice(-1).toLowerCase()}`,
    objects: [
      { object: "Core Thing", thing: "Core Thing", kind: "entity" },
      { object: "Wider Thing", thing: "Wider Thing", kind: "entity" },
    ],
  })),
  optional_verification: [],
  reconciliation: {
    additions: { features: [], entities: [], neighboring_domains: [] },
    classifications: [
      {
        subject_type: "input",
        subject: "Core Thing",
        outcome: "existing_thing",
        target: "Core Thing",
        reason: "The request names the core thing.",
      },
      ...["Before flow", "During flow", "After flow"].map((subject) => ({
        subject_type: "flow",
        subject,
        outcome: "existing_thing",
        target: "Core Thing",
        reason: "The flow carries the core thing.",
      })),
    ],
  },
});

const scenarios: Record<string, Obj> = {
  saas_domain: {
    primary: "saas_domain",
    secondary_flags: [],
    request_scope: "full_domain",
    request_names_system: true,
    known_category: {
      name: "Known Domain",
      match: "exact",
      categories: ["Known Domain"],
    },
    crosses_categories: false,
    evidence: ["The request asks for the full known domain."],
  },
  no_domain: {
    primary: "no_domain",
    secondary_flags: ["subset_of_saas_domain"],
    request_scope: "outcome",
    known_category: { name: null, match: "none", categories: [] },
    crosses_categories: false,
    evidence: ["No known domain owns the outcome."],
    no_domain: { answer: "Record each open duty; it is finished when none is open." },
  },
};

const subset = (
  scopeAnswer: string,
  expansionPass: string,
  selectedExpansionGroups: string[] = [],
): Obj => ({
  primary: "subset_of_saas_domain",
  secondary_flags: ["no_domain"],
  request_scope: "narrow_job",
  known_category: {
    name: "Known Domain",
    match: "subset",
    categories: ["Known Domain"],
  },
  crosses_categories: false,
  evidence: ["The request names only the narrow job."],
  subset: {
    narrow_job: "core job",
    narrow_scope: ["core records", "core stages"],
    full_domain_name: "Known Domain",
    full_scope: ["wider work", "approvals", "reporting"],
    expansion_groups: [
      { name: "Wider work", scope: ["wider work", "approvals"] },
      { name: "Reporting", scope: ["reporting"] },
    ],
    scope_answer: scopeAnswer,
    expansion_pass: expansionPass,
    selected_expansion_groups: selectedExpansionGroups,
  },
});

// Work with no known domain has no vendors and nothing they show.
const withoutVendors = (data: Obj): Obj => ({ ...data, memory_vendors: [], vendor_verification: [], vendor_entities: [] });

const subsetBase = (
  scopeAnswer: string,
  expansionPass: string,
  options: {
    modeledExpansion?: boolean;
    narrowOptional?: boolean;
    selectedExpansionGroups?: string[];
  } = {},
): Obj => {
  const data = base(
    subset(scopeAnswer, expansionPass, options.selectedExpansionGroups ?? []),
  );
  const features = data.memory_features as Obj[];
  const wider = features[1];
  if (options.modeledExpansion) {
    wider.subset_scope = "expansion";
    wider.expansion_group = "Wider work";
    features[0].subset_scope = "narrow";
    return data;
  }
  if (options.narrowOptional) {
    features[0].subset_scope = "narrow";
    wider.subset_scope = "narrow";
    return data;
  }
  features[0].subset_scope = "narrow";
  data.memory_features = [features[0]];
  data.memory_entities = [(data.memory_entities as Obj[])[0]];
  const process = data.process as Obj;
  const steps = process.steps as Obj[];
  steps[1].records = ["Core Thing"];
  process.records_together = [];
  process.boundary_facts = [(process.boundary_facts as Obj[])[0]];
  const reconciliation = data.reconciliation as Obj;
  (reconciliation.classifications as Obj[]).push({
    subject_type: "vendor_thing",
    subject: "Wider Thing",
    outcome: "expansion_group",
    target: "Wider work",
    reason: "Wider work is unmodeled expansion scope before the scope answer.",
  });
  return data;
};

const dir = mkdtempSync(join(tmpdir(), "business-analyst-scenarios-"));
let checks = 0;
// Every fixture gets an estimate of use for what it models, unless a
// check sets its own.
const withUsage = (data: Obj): Obj => {
  if ("usage" in data) return data;
  const list = (v: unknown) => (Array.isArray(v) ? (v as Obj[]) : []);
  const added = ((data.reconciliation as Obj | undefined)?.additions ?? {}) as Obj;
  const unique = (names: unknown[]) => [...new Map(names.map((n) => [String(n).toLowerCase(), n])).values()];
  const of = (names: unknown[], used: (name: string) => number) =>
    unique(names).map((name) => ({ name, used: used(String(name)), reason: "Fixture." }));
  const everyone = String(list(data.memory_features)[0]?.name);
  return {
    ...data,
    usage: {
      features: of([...list(data.memory_features), ...list(added.features)].map((f) => f.name), (n) => (n === everyone ? 90 : 60)),
    },
  };
};
const run = (name: string, data: Obj) => {
  const file = join(dir, `${name}.json`);
  writeFileSync(file, JSON.stringify(withUsage(data), null, 2));
  return spawnSync("bun", ["scripts/aggregate.ts", file, "--report"], {
    encoding: "utf8",
  });
};
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};

for (const [name, scenario] of Object.entries(scenarios)) {
  const result = run(name, name === "no_domain" ? withoutVendors(base(scenario)) : base(scenario));
  expect(result.status === 0, `${name} failed: ${result.stderr}`);
  const parsed = JSON.parse(result.stdout) as Obj;
  expect(
    (parsed.scenario as Obj).primary === name,
    `${name} scenario was not preserved.`,
  );
  expect(
    (parsed.question_breakdown as Obj).scope_question === 0,
    `${name} must not create a subset scope question.`,
  );
}

const subsetStates = [
  ["unresolved", "not_started", []],
  ["narrow_only", "not_needed", []],
  ["full_domain", "required", []],
  ["selected_parts", "required", ["Wider work"]],
] as const;
for (const [answer, pass, selected] of subsetStates) {
  const result = run(
    `subset-${answer}-${pass}`,
    subsetBase(answer, pass, { selectedExpansionGroups: [...selected] }),
  );
  expect(result.status === 0, `subset ${answer} ${pass} failed: ${result.stderr}`);
  const parsed = JSON.parse(result.stdout) as Obj;
  expect(
    (parsed.features as Obj[]).length === 1,
    `subset ${answer} must model only the narrow core feature.`,
  );
  expect(
    (parsed.optional_features as Obj[]).length === 0,
    `subset ${answer} must not ask optional features for wider work.`,
  );
  expect(
    (parsed.question_breakdown as Obj).optional_features === 0,
    `subset ${answer} optional-features question count is wrong.`,
  );
  const completeness = parsed.completeness as Obj;
  expect(
    completeness.subset_narrow_feature_count === 1 &&
      completeness.subset_expansion_group_count === 2 &&
      (completeness.subset_expansion_groups_unmodeled as string[]).length ===
        2,
    `subset ${answer} completeness must report narrow features and expansion groups separately.`,
  );
  expect(
    completeness.subset_expansion_required === (pass === "required"),
    `subset ${answer} expansion-required state is wrong.`,
  );
  expect(
    (parsed.question_breakdown as Obj).scope_question ===
      (answer === "unresolved" ? 1 : 0),
    `subset ${answer} scope question count is wrong.`,
  );
  if (answer === "unresolved") {
    const question = parsed.scope_question as Obj;
    expect(
      String(question.question).includes("spreadsheet or Airtable") &&
        String(question.question).includes("Wider work") &&
        String(question.question).includes("Reporting"),
      "subset scope question must explain narrow scope and wider expansion groups.",
    );
    expect(
      (question.answers as Obj[]).map((a) => a.is).join(",") ===
        "narrow_only,full_domain,selected_parts",
      "subset scope answers are wrong.",
    );
    expect(
      (question.answers as Obj[]).every(
        (a) =>
          (a.entities_added as string[]).length === 0 &&
          (a.entities_removed as string[]).length === 0,
      ),
      "unmodeled expansion groups must not claim modeled entities.",
    );
  }
}

for (const [answer, selected] of [
  ["full_domain", []],
  ["selected_parts", ["Wider work"]],
] as const) {
  const result = run(
    `subset-${answer}-complete`,
    subsetBase(answer, "complete", {
      modeledExpansion: true,
      selectedExpansionGroups: [...selected],
    }),
  );
  expect(result.status === 0, `subset ${answer} complete failed: ${result.stderr}`);
  const parsed = JSON.parse(result.stdout) as Obj;
  expect(
    (parsed.features as Obj[]).length === 2,
    `subset ${answer} complete must model the expansion feature.`,
  );
  expect(
    ((parsed.completeness as Obj)
      .subset_expansion_groups_modeled as string[]).join(",") ===
      "Wider work",
    `subset ${answer} complete must report modeled expansion groups.`,
  );
}

const narrowOptional = run(
  "subset-narrow-optional",
  subsetBase("unresolved", "not_started", { narrowOptional: true }),
);
expect(narrowOptional.status === 0, `narrow optional failed: ${narrowOptional.stderr}`);
const narrowOptionalParsed = JSON.parse(narrowOptional.stdout) as Obj;
expect(
  (narrowOptionalParsed.features as Obj[]).length === 2 &&
    (narrowOptionalParsed.question_breakdown as Obj).optional_features === 1,
  "a genuine narrow optional feature may be asked separately.",
);


const modeledTooEarly = run(
  "subset-modeled-too-early",
  subsetBase("unresolved", "not_started", { modeledExpansion: true }),
);
expect(modeledTooEarly.status !== 0, "modeled wider feature before answer must fail.");
expect(
  modeledTooEarly.stderr.includes("before the expansion research pass is complete"),
  "modeled wider feature error must name the expansion pass.",
);

const unselectedModeled = run(
  "subset-unselected-modeled",
  subsetBase("selected_parts", "complete", {
    modeledExpansion: true,
    selectedExpansionGroups: ["Reporting"],
  }),
);
expect(unselectedModeled.status !== 0, "unselected expansion feature must fail.");
expect(
  unselectedModeled.stderr.includes("was not selected"),
  "unselected expansion error must name selection.",
);

const selectedNotModeled = run(
  "subset-selected-not-modeled",
  subsetBase("selected_parts", "complete", {
    selectedExpansionGroups: ["Wider work"],
  }),
);
expect(selectedNotModeled.status !== 0, "selected group without modeled feature must fail.");
expect(
  selectedNotModeled.stderr.includes("has no modeled expansion feature"),
  "selected group error must require the expansion pass model.",
);

const oldSubset = subsetBase("selected_parts", "required", {
  selectedExpansionGroups: ["Wider work"],
});
const oldSubsetScenario = oldSubset.scenario as Obj;
const oldSubsetRecord = oldSubsetScenario.subset as Obj;
oldSubsetRecord.selected_features = ["Wider feature"];
const oldSubsetResult = run("subset-selected-features", oldSubset);
expect(oldSubsetResult.status !== 0, "selected_features must fail.");
expect(
  oldSubsetResult.stderr.includes("selected_expansion_groups"),
  "the selected_features error must name selected_expansion_groups.",
);

const jobOnlyDomain = base(scenarios.saas_domain);
(jobOnlyDomain.scenario as Obj).request_names_system = false;
const jobOnlyResult = run("saas-domain-job-only-request", jobOnlyDomain);
expect(jobOnlyResult.status !== 0, "saas_domain from a job-only request must fail.");
expect(
  jobOnlyResult.stderr.includes("request_names_system"),
  "job-only saas_domain error must name the missing evidence.",
);

const widenedDomain = base(scenarios.saas_domain);
(widenedDomain.scenario as Obj).request_names_system = false;
(widenedDomain.scenario as Obj).widened_by_scope_answer = true;
const widenedResult = run("saas-domain-widened-by-scope-answer", widenedDomain);
expect(widenedResult.status === 0, "saas_domain widened by a full-domain scope answer must pass.");

const oldFile = base(scenarios.saas_domain);
delete oldFile.scenario;
const oldResult = run("missing-scenario", oldFile);
expect(oldResult.status !== 0, "a file without scenario must fail.");
expect(
  oldResult.stderr.includes('Missing section "scenario"'),
  "the missing scenario error must name the section.",
);

// Work with no known domain: no vendors, the user's answer or a
// labeled assumption, a vendor role of its own, and a result that
// does not list the whole model as unconfirmed.
const noDomain = (name: string, value: unknown) =>
  run(name, withoutVendors(base({ ...scenarios.no_domain, no_domain: value })));
const noDomainAssumed = noDomain("no-domain-assumed", { assumption: "Each duty has an owner and a date." });
expect(noDomainAssumed.status === 0, `a labeled assumption is enough: ${noDomainAssumed.stderr}`);
const noDomainReport = JSON.parse(noDomainAssumed.stdout) as Obj;
expect(noDomainReport.vendor_role === "no_products", "no_domain has its own vendor role.");
expect(
  ((noDomainReport.scenario as Obj).no_domain as Obj).assumption === "Each duty has an owner and a date.",
  "the assumption is kept with its label.",
);
for (const [name, value] of [["missing", undefined], ["empty", {}]] as const)
  expect(
    noDomain(`no-domain-${name}`, value).stderr.includes('or a labeled "assumption"'),
    "no_domain without an answer or an assumption must fail.",
  );
const noDomainVendors = run("no-domain-vendors", base(scenarios.no_domain));
expect(
  noDomainVendors.status !== 0 && noDomainVendors.stderr.includes('"memory_vendors" must be empty for "no_domain"'),
  "no_domain with vendors must fail.",
);
const noDomainFile = join(dir, "no-domain-result.json");
spawnSync("bun", ["scripts/aggregate.ts", join(dir, "no_domain.json"), "--result", noDomainFile], { encoding: "utf8" });
const noDomainResult = JSON.parse(readFileSync(noDomainFile, "utf8")) as Obj;
expect(
  noDomainResult.scenario === "no_domain" &&
    (noDomainResult.products as Obj[]).length === 0 &&
    (noDomainResult.features as Obj[]).length === 2 &&
    (noDomainResult.completeness as Obj).complete === true &&
    ((noDomainResult.completeness as Obj).packaging_unchecked as string[]).length === 0 &&
    ((noDomainResult.variance as Obj).memory_only as Obj[]).length === 0,
  "a run without vendors is complete and does not list its model as unconfirmed.",
);
expect(
  run("answer-elsewhere", base({ ...scenarios.saas_domain, no_domain: { answer: "x" } })).stderr.includes("belongs only to primary scenario"),
  "the no_domain answer belongs only to no_domain.",
);
for (const removed of ["cross_domain", "jtbd"])
  expect(
    run(`removed-${removed}`, base({ ...scenarios.saas_domain, primary: removed })).stderr.includes(
      '"primary" must be one of saas_domain, no_domain, subset_of_saas_domain',
    ),
    `${removed} is no scenario.`,
  );

// A part of the job no domain covers is a feature of the run that no
// vendor has, in a domain run and in a subset, and needs no packaging
// check. For other scenarios it is listed as unconfirmed.
for (const [name, data] of [
  ["uncovered-in-domain", base(scenarios.saas_domain)],
  ["uncovered-in-subset", subsetBase("narrow_only", "not_needed", { narrowOptional: true })],
] as const) {
  for (const vendor of data.vendor_entities as Obj[]) vendor.objects = (vendor.objects as Obj[]).slice(0, 1);
  const uncovered = run(name, data);
  expect(uncovered.status === 0, `${name} failed: ${uncovered.stderr}`);
  const file = join(dir, `${name}-result.json`);
  spawnSync("bun", ["scripts/aggregate.ts", join(dir, `${name}.json`), "--result", file], { encoding: "utf8" });
  const uncoveredResult = JSON.parse(readFileSync(file, "utf8")) as Obj;
  expect(
    (uncoveredResult.features as Obj[]).some((f) => f.name === "Wider feature" && f.provided === 0) &&
      ((uncoveredResult.variance as Obj).memory_only as Obj[]).map((x) => x.name).join() === "Wider Thing",
    `${name}: the part is in the model and no product has it.`,
  );
}

// There are no modeling questions: every entity is in a feature, and
// the sections and fields they had are refused.
for (const section of ["modeling_choice_checks", "ways"]) {
  const old = run(`old-${section}`, { ...base(scenarios.saas_domain), [section]: [] });
  expect(
    old.status !== 0 && old.stderr.includes(`"${section}" is no section`) && old.stderr.includes("is a feature of its own"),
    `"${section}" must be refused with what to write instead: ${old.stderr}`,
  );
}
const entityChoices = base(scenarios.saas_domain);
(entityChoices.memory_entities as Obj[])[0].choices = [
  { is: "own", label: "Own entity" },
  { is: "field", label: "A field" },
];
const entityChoicesResult = run("entity-choices", entityChoices);
expect(
  entityChoicesResult.status !== 0 &&
    entityChoicesResult.stderr.includes('"choices" is not a field of an entity'),
  "per-entity choices must fail.",
);

// An added feature brings its entities.
const addedFeatureBase = (): Obj => {
  const data = base(scenarios.saas_domain);
  const features = data.memory_features as Obj[];
  const entities = data.memory_entities as Obj[];
  const widerFeature = {
    ...features[1],
    source: "vendor_page",
    reason: "Products show wider work as its own job.",
  };
  const widerEntity = {
    ...entities[1],
    source: "vendor_page",
    reason: "Products keep Wider Thing as an entity.",
  };
  data.memory_features = [features[0]];
  data.memory_entities = [entities[0]];
  const reconciliation = data.reconciliation as Obj;
  reconciliation.additions = {
    features: [widerFeature],
    entities: [widerEntity],
    neighboring_domains: [],
  };
  return data;
};
const addedFeature = run("added-feature", addedFeatureBase());
expect(
  addedFeature.status === 0,
  `added feature failed: ${addedFeature.stderr}`,
);
// An addition names where it was found as one fixed value; the
// detail goes in its reason.
const freeSource = addedFeatureBase();
((freeSource.reconciliation as Obj).additions as Obj).features = [
  {
    ...(((addedFeatureBase().reconciliation as Obj).additions as Obj).features as Obj[])[0],
    source: "vendor pages: Product A plans",
  },
];
const freeSourceResult = run("addition-free-source", freeSource);
expect(
  freeSourceResult.status !== 0 &&
    freeSourceResult.stderr.includes('"source" must be one of input, vendor_page, flow'),
  "an addition source outside input, vendor_page and flow must fail.",
);

// Segment and obligations are required sections of the process.
const noSegment = base(scenarios.saas_domain);
delete noSegment.segment;
const noSegmentResult = run("missing-segment", noSegment);
expect(
  noSegmentResult.status !== 0 && noSegmentResult.stderr.includes('Missing section "segment"'),
  "a file without segment must fail.",
);
const noObligations = base(scenarios.saas_domain);
(noObligations.process as Obj).obligations = [];
noObligations.obligation_verification = [];
const noObligationsResult = run("missing-obligations", noObligations);
expect(
  noObligationsResult.status !== 0 && noObligationsResult.stderr.includes('"obligations_reason"'),
  "no obligations without a reason must fail.",
);
(noObligations.process as Obj).obligations_reason = "No duty applies to the core job.";
expect(
  run("obligations-reason", noObligations).status === 0,
  "no obligations with a reason must pass.",
);

// Every obligation is checked on an official source.
const unchecked = base(scenarios.saas_domain);
unchecked.obligation_verification = [];
const uncheckedResult = run("obligation-unchecked", unchecked);
expect(
  uncheckedResult.status !== 0 && uncheckedResult.stderr.includes('"Record retention" has no obligation_verification entry'),
  "an obligation without a check must fail.",
);
const badStatus = base(scenarios.saas_domain);
(badStatus.obligation_verification as Obj[])[0].status = "probably";
expect(
  run("obligation-bad-status", badStatus).stderr.includes('"status" must be one of confirmed, changed, repealed, unconfirmed'),
  "an obligation check has a fixed status.",
);
const changedDuty = base(scenarios.saas_domain);
(changedDuty.obligation_verification as Obj[])[0] = {
  name: "Record retention",
  status: "changed",
  url: "https://example.com/law",
  effective: "2026-09-21",
  current_duty: "Keep core records for four years.",
};
const changedFile = join(dir, "obligation-changed-result.json");
writeFileSync(join(dir, "obligation-changed.json"), JSON.stringify(withUsage(changedDuty)));
const changedRun = spawnSync("bun", ["scripts/aggregate.ts", join(dir, "obligation-changed.json"), "--result", changedFile], { encoding: "utf8" });
const changedObligation = (JSON.parse(readFileSync(changedFile, "utf8")).obligations as Obj[])[0];
expect(
  changedRun.status === 0 &&
    changedObligation.duty === "Keep core records for four years." &&
    changedObligation.status === "changed" &&
    changedObligation.effective === "2026-09-21",
  `a changed obligation carries its current duty, status and effective date: ${changedRun.stderr}`,
);

// The run's result: one fixed structure, written with --result.
// Without --report the script prints one status line.
const resultFile = join(dir, "result.json");
writeFileSync(join(dir, "one-run.json"), JSON.stringify(withUsage(base(scenarios.saas_domain))));
const resultRun = spawnSync(
  "bun",
  ["scripts/aggregate.ts", join(dir, "one-run.json"), "--result", resultFile],
  { encoding: "utf8" },
);
expect(
  resultRun.status === 0 && resultRun.stdout.trim().startsWith("done: ") && !resultRun.stdout.includes("{"),
  `without --report the aggregate prints one status line: ${resultRun.stdout}${resultRun.stderr}`,
);
const resultJson = JSON.parse(readFileSync(resultFile, "utf8")) as Obj;
expect(
  Object.keys(resultJson).join(",") ===
    "runs,request,scenario,segment,products,features,entities,lists,side_effects,neighboring_domains,obligations,boundary_decisions,completeness,variance",
  `the result has the fixed top-level structure: ${Object.keys(resultJson).join(",")}`,
);
// More than 20 values make an entity, also with only a name.
const tagged = withUsage(base(scenarios.saas_domain)) as { memory_entities: Obj[] };
const coreFeature = tagged.memory_entities.find((e) => e.name === "Core Thing")!.feature as string;
const nameOnly = { fields: "name_only", common_fields: [], added_by: "admin" };
tagged.memory_entities.push({ ...entity("Tag", coreFeature), ...nameOnly }, { ...entity("Core Kind", coreFeature), ...nameOnly, size: "up_to_20" });
writeFileSync(join(dir, "tagged.json"), JSON.stringify(tagged));
const taggedFile = join(dir, "tagged-result.json");
const taggedRun = spawnSync("bun", ["scripts/aggregate.ts", join(dir, "tagged.json"), "--result", taggedFile], { encoding: "utf8" });
expect(taggedRun.status === 0, `the run with a tag is accepted: ${taggedRun.stdout}${taggedRun.stderr}`);
const taggedJson = JSON.parse(readFileSync(taggedFile, "utf8")) as { entities: Obj[]; lists: Obj[] };
expect(
  taggedJson.entities.some((e) => e.name === "Tag") && taggedJson.lists.map((l) => l.name).join() === "Core Kind",
  "a tag is an entity and a short fixed list is a list.",
);
const resultCore = (resultJson.entities as Obj[]).find((e) => e.name === "Core Thing")!;
expect(
  resultJson.runs === 1 &&
    resultCore.runs === 1 &&
    (resultCore.memory as Obj).entity === 1 &&
    (resultCore.memory as Obj).list === 0 &&
    Array.isArray((resultCore.products as Obj).entity),
  "an entity carries runs and the memory and products parts.",
);
expect(
  (resultJson.obligations as Obj[])[0].name === "Record retention" &&
    (resultJson.segment as Obj).country === "United States",
  "the result carries the segment and the obligations.",
);
expect(
  !JSON.stringify(resultJson).includes("recommended") && !("settled_facts" in resultJson),
  "the result decides nothing.",
);

// The two percentages: used from the estimate, provided from products.
const resultWider = (resultJson.features as Obj[]).find((f) => f.name !== "Core feature")!;
expect(
  (resultJson.features as Obj[])[0].used === 90 &&
    (resultJson.features as Obj[]).every((f) => !("core" in f)) &&
    resultWider.used === 60 &&
    typeof resultWider.provided === "number" &&
    (resultWider.descriptions as Obj[]).length === 1 &&
    !("used" in resultCore) &&
    (resultCore.features as string[]).join() === "Core feature",
  "features carry used and provided; an entity names its features and has no use of its own.",
);
const usageCase = (change: (u: Obj) => void) => {
  const data = withUsage(base(scenarios.saas_domain));
  change(data.usage as Obj);
  return data;
};
const noUsage = usageCase(() => {});
delete noUsage.usage;
writeFileSync(join(dir, "no-usage.json"), JSON.stringify(noUsage));
expect(
  spawnSync("bun", ["scripts/aggregate.ts", join(dir, "no-usage.json")], { encoding: "utf8" }).stderr.includes('Missing section "usage"'),
  "a file without usage must fail.",
);
expect(
  run("usage-feature-missing", usageCase((u) => (u.features = (u.features as Obj[]).slice(0, 1)))).stderr.includes('Feature "Wider feature" has no estimate of use'),
  "every feature needs an estimate.",
);
expect(
  run("usage-entity", usageCase((u) => (u.things = [{ name: "Core Thing", used: 80, reason: "Fixture." }]))).stderr.includes("Only features and side effects have an estimate"),
  "an entity has no estimate.",
);
expect(
  run("usage-answers", usageCase((u) => (u.answers = []))).stderr.includes("Only features and side effects have an estimate"),
  "an answer has no estimate: there are none.",
);
const inBoth = usageCase(() => {});
const coreThing = (inBoth.memory_entities as Obj[]).find((e) => e.name === "Core Thing")!;
const inBothWith = (value: unknown) => {
  coreThing.also_in_features = value;
  return run("entity-in-two", inBoth);
};
const shared = inBothWith(["Wider feature"]);
const sharedFile = join(dir, "shared-result.json");
spawnSync("bun", ["scripts/aggregate.ts", join(dir, "entity-in-two.json"), "--result", sharedFile], { encoding: "utf8" });
expect(
  shared.status === 0 &&
    ((JSON.parse(readFileSync(sharedFile, "utf8")).features as Obj[]).every((f) => (f.entities as string[]).includes("Core Thing"))),
  "an entity two features need is listed in both.",
);
expect(inBothWith(["Core feature"]).stderr.includes('names "Core feature" twice'), "an entity names each feature once.");
expect(inBothWith(["Nowhere"]).stderr.includes("which no feature in the final model lists"), "an entity names features of the model.");
expect(
  run("usage-main-feature-missing", usageCase((u) => (u.features = (u.features as Obj[]).slice(1)))).stderr.includes('Feature "Core feature" has no estimate of use'),
  "the main feature is scored like every other.",
);
expect(
  run("usage-nothing-main", usageCase((u) => ((u.features as Obj[])[0].used = 70))).stderr.includes("no feature has an estimate of use of 75 or more"),
  "a domain has main work nearly everyone uses.",
);
const marked = usageCase(() => {});
(marked.memory_features as Obj[])[0] = { ...(marked.memory_features as Obj[])[0], optional: false };
expect(run("feature-marked", marked).stderr.includes('has no "optional" or "core" mark'), "nobody marks a feature core.");
// Side effects: once for the domain, with entities of the model, an
// estimate, and one check for every vendor.
const reminder: Obj = { name: "Reminders", what: "Send a text message before the core thing is due.", entities: ["core things"] };
const check = (vendor: string, included: string, name = "Reminders"): Obj => ({ side_effect: name, vendor, included, ...(included === "not_established" ? {} : { url: "https://example.com/x" }) });
const effectCase = (change: (data: Obj) => void = () => {}) => {
  const data = usageCase((u) => (u.side_effects = [{ name: "Reminders", used: 50, reason: "Fixture." }]));
  data.memory_side_effects = [reminder];
  data.side_effect_verification = [check("Product A", "yes"), check("Product B", "not_established")];
  change(data);
  return data;
};
const refuses = (name: string, change: (data: Obj) => void, text: string, message: string) => {
  const r = run(name, effectCase(change));
  expect(r.status !== 0 && r.stderr.includes(text), `${message} ${r.stderr}`);
};
const noList = effectCase((d) => delete d.memory_side_effects);
expect(run("effects-no-list", noList).stderr.includes('Missing section "memory_side_effects"'), "a list of side effects is required, also an empty one.");
refuses("effects-entity", (d) => (d.memory_side_effects = [{ ...reminder, entities: ["Nowhere"] }]), 'names "Nowhere", which the final model does not list', "a side effect works with entities of the model.");
refuses("effects-no-entity", (d) => (d.memory_side_effects = [{ ...reminder, entities: [] }]), "at least one entity it works with", "a side effect works with an entity.");
refuses("effects-what", (d) => (d.memory_side_effects = [{ ...reminder, what: "" }]), '"what" must be a non-empty string', "a side effect says what the system does.");
refuses("effects-twice", (d) => (d.memory_side_effects = [reminder, reminder]), "is there twice", "a side effect is listed once.");
refuses("effects-estimate", (d) => delete (d.usage as Obj).side_effects, 'Side effect "Reminders" has no estimate of use', "a side effect has an estimate.");
refuses("effects-vendor", (d) => (d.side_effect_verification as Obj[]).pop(), "is not checked for Product B", "every vendor is checked.");
refuses("effects-kind", (d) => ((d.side_effect_verification as Obj[])[1].included = "maybe"), '"included" must be one of', "the check has three answers.");
refuses("effects-url", (d) => delete (d.side_effect_verification as Obj[])[0].url, '"url" must be a non-empty string', "a yes needs the page.");
refuses("effects-double", (d) => (d.side_effect_verification as Obj[]).push(check("Product A", "no")), "two entries", "a vendor is checked once.");
refuses("effects-unknown", (d) => (d.side_effect_verification as Obj[]).push(check("Product A", "no", "Else")), "no side effect of the final model", "a check names a side effect.");
const late = { name: "Late sync", what: "Take new wider things from the other system every night.", entities: ["Wider Thing"], source: "vendor_page", reason: "Both products have it." };
const lateCase = effectCase((d) => {
  ((d.reconciliation as Obj).additions as Obj).side_effects = [late];
  d.usage_added = { side_effects: [{ name: "Late sync", used: 70, reason: "Fixture." }] };
  (d.side_effect_verification as Obj[]).push(check("Product A", "yes", "Late sync"), check("Product B", "yes", "Late sync"));
});
const effectsFile = join(dir, "effects-result.json");
const effectsRun = run("effects-kept", lateCase);
expect(effectsRun.status === 0, `side effects pass: ${effectsRun.stderr}`);
spawnSync("bun", ["scripts/aggregate.ts", join(dir, "effects-kept.json"), "--result", effectsFile], { encoding: "utf8" });
const effectsOut = JSON.parse(readFileSync(effectsFile, "utf8")) as Obj;
const effects = effectsOut.side_effects as Obj[];
expect(
  effects.map((x) => `${x.name} ${x.used} ${x.provided} ${x.memory} ${(x.entities as string[]).join()}`).join("; ") === "Late sync 70 100 0 Wider Thing; Reminders 50 50 1 Core Thing",
  `the result has every side effect with its rating, products and entities: ${JSON.stringify(effects)}`,
);
expect(!JSON.stringify(effectsOut.features).includes("Reminders") && (effectsOut.features as Obj[]).length === 2, "a side effect is no feature.");
delete ((lateCase.reconciliation as Obj).additions as Obj & { side_effects: Obj[] }).side_effects[0].source;
expect(run("effects-source", lateCase).stderr.includes('"source" must be one of'), "an added side effect says where it was found.");
const usageAdded = usageCase((u) => (u.features = (u.features as Obj[]).slice(0, 1)));
usageAdded.usage_added = { features: [{ name: "Wider feature", used: 60, reason: "Found late." }] };
expect(run("usage-added", usageAdded).status === 0, "usage_added covers what usage does not.");
const usageTwice = usageCase(() => {});
usageTwice.usage_added = { features: [{ name: "Wider feature", used: 40, reason: "Changed." }] };
expect(run("usage-twice", usageTwice).stderr.includes("already has an estimate"), "usage_added never replaces an estimate.");

console.log(`Scenario aggregate checks passed: ${checks}`);
