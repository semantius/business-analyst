// Synthetic checks for scenario classification and modeling
// choices in aggregate.ts.
// Run: bun scripts/test-aggregate-scenarios.ts

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

type Obj = Record<string, unknown>;

const CHOICE_TYPES = [
  "direct_or_through",
  "one_or_split",
  "child_or_separate",
  "defined_where",
];
const noneChecks = (features: string[]): Obj[] =>
  features.flatMap((feature) =>
    CHOICE_TYPES.map((type) => ({
      feature,
      type,
      result: "none",
      reason: `No genuine ${type} choice in ${feature}.`,
      candidates: [],
    })),
  );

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
        classification: "core_feature",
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
        classification: "optional_feature",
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
      optional: false,
      job: "Do the core job",
      leave_out: "The domain does not exist without it.",
      defining_entities: ["Core Thing"],
    },
    {
      name: "Wider feature",
      optional: true,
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
  modeling_choice_checks: noneChecks(["Core feature", "Wider feature"]),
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
  ways: [],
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
  cross_domain: {
    primary: "cross_domain",
    secondary_flags: ["saas_domain"],
    request_scope: "end_to_end_process",
    known_category: {
      name: null,
      match: "multiple",
      categories: ["Category A", "Category B"],
    },
    crosses_categories: true,
    evidence: ["The process crosses Category A and Category B."],
  },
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
  jtbd: {
    primary: "jtbd",
    secondary_flags: ["cross_domain"],
    request_scope: "outcome",
    known_category: { name: null, match: "none", categories: [] },
    crosses_categories: true,
    evidence: ["No known domain owns the outcome."],
    jtbd: {
      outcome: "Close every obligation",
      obligations: ["Notify affected people", "Prove closure"],
      closure_condition: "Nothing remains open.",
      adjacent_evidence: [
        {
          name: "Product A",
          kind: "adjacent_product",
          covers: "Notification piece",
          url: "https://example.com/a",
        },
        {
          name: "Product B",
          kind: "adjacent_category",
          covers: "Closure proof piece",
          url: "https://example.com/b",
        },
        {
          name: "Closure guide",
          kind: "process_guide",
          covers: "End-to-end checklist",
        },
      ],
    },
  },
};

const subset = (
  scopeAnswer: string,
  expansionPass: string,
  selectedExpansionGroups: string[] = [],
): Obj => ({
  primary: "subset_of_saas_domain",
  secondary_flags: ["jtbd"],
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
  data.modeling_choice_checks = (
    data.modeling_choice_checks as Obj[]
  ).filter((check) => check.feature === "Core feature");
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
  const of = (names: unknown[]) => unique(names).map((name) => ({ name, used: 60, reason: "Fixture." }));
  const candidates = list(data.modeling_choice_checks).flatMap((c) => list(c.candidates));
  const byId = [...new Map(candidates.map((c) => [c.id, c])).values()];
  return {
    ...data,
    usage: {
      features: of([...list(data.memory_features), ...list(added.features)].filter((f) => f.optional !== false).map((f) => f.name)),
      things: of([...list(data.memory_entities), ...list(added.entities)].map((e) => e.name)),
      answers: byId.map((c) => ({
        question: c.id,
        used: Object.fromEntries(list(c.answers).map((a, i, all) => [a.is, i === 0 ? 100 - 10 * (all.length - 1) : 10])),
        reason: "Fixture.",
      })),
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
  const result = run(name, base(scenario));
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

const namedOptionalData = subsetBase("unresolved", "not_started", {
  narrowOptional: true,
});
(namedOptionalData.request as Obj).text =
  "Build the core job, and add the wider feature too";
const namedOptional = run("subset-narrow-named-optional", namedOptionalData);
expect(namedOptional.status !== 0, "request-named narrow work as an optional feature must fail.");
expect(
  namedOptional.stderr.includes("matches work the request names"),
  "named optional error must name the rule.",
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

const unlabeled = base(scenarios.jtbd);
(unlabeled.memory_vendors as Obj[]).push({ name: "Product C" });
(unlabeled.vendor_verification as Obj[]).push({
  name: "Product C",
  exists: true,
  url: "https://example.com/c",
});
const unlabeledResult = run("jtbd-unlabeled-vendor", unlabeled);
expect(unlabeledResult.status !== 0, "unlabeled JTBD vendor must fail.");
expect(
  unlabeledResult.stderr.includes("no forced leading-product set"),
  "unlabeled JTBD vendor error must name the rule.",
);

// Modeling-choice expansion: one candidate of each type in the
// core feature, explicit none checks in the optional feature,
// vendor answers by candidate id, and consistency keeping every
// type even when defining, shared or list-sorted things are
// involved.
const candidate = (
  id: string,
  topic: string,
  type: string,
  entities: string[],
  materiality: number,
  answers: Obj[],
): Obj => ({
  id,
  topic,
  type,
  feature: "Core feature",
  entities,
  materiality,
  materiality_reason: `Materiality ${materiality} by structure and reversal cost.`,
  origin: "memory",
  answers,
});
const answer = (
  is: string,
  label: string,
  entities: string[],
  relationships: string[],
  conditionalEntities: string[] = [],
): Obj => ({
  is,
  label,
  changes: `${label} changes the entities and relationships as listed.`,
  entities,
  relationships,
  conditional_entities: conditionalEntities,
});
const modelingBase = (): Obj => {
  const data = base(scenarios.saas_domain);
  const entities = data.memory_entities as Obj[];
  entities[1].shared_reference = true;
  entities[1].owner_domain = "Other domain";
  entities[1].also_used_by = ["Other domain"];
  entities.push({
    name: "Core Stage",
    feature: "Core feature",
    size: "up_to_20",
    fields: "name_only",
    common_fields: [],
    added_by: "admin",
    shared_reference: false,
    owner_domain: null,
    also_used_by: [],
  });
  const candidates: Record<string, Obj> = {
    direct_or_through: candidate(
      "core-link",
      "Core link",
      "direct_or_through",
      ["Core Thing", "Wider Thing"],
      3,
      [
        answer(
          "direct",
          "Core Thing links directly to Wider Thing",
          ["Core Thing", "Wider Thing"],
          ["Core Thing links directly to Wider Thing"],
        ),
        answer(
          "through",
          "Core Thing links through Core Link",
          ["Core Thing", "Wider Thing", "Core Link"],
          [
            "Core Thing links to Core Link",
            "Core Link links to Wider Thing",
          ],
          ["Core Link"],
        ),
      ],
    ),
    one_or_split: candidate(
      "core-split",
      "Core split",
      "one_or_split",
      ["Core Thing"],
      2,
      [
        answer(
          "one",
          "One Core Thing holds every part",
          ["Core Thing"],
          ["Core Thing holds every part"],
        ),
        answer(
          "split",
          "Core Part is split out of Core Thing",
          ["Core Thing", "Core Part"],
          ["Core Thing has many Core Parts"],
          ["Core Part"],
        ),
      ],
    ),
    child_or_separate: candidate(
      "wider-placement",
      "Wider placement",
      "child_or_separate",
      ["Wider Thing", "Core Thing"],
      3,
      [
        answer(
          "child",
          "Wider Thing is a child of Core Thing",
          ["Wider Thing", "Core Thing"],
          ["Core Thing has many Wider Things"],
        ),
        answer(
          "separate",
          "Wider Thing stands separate",
          ["Wider Thing", "Core Thing"],
          ["Wider Thing links to Core Thing and stands separate"],
        ),
      ],
    ),
    defined_where: candidate(
      "core-stages",
      "Core stages",
      "defined_where",
      ["Core Stage", "Core Thing"],
      1,
      [
        answer(
          "once",
          "Core stages defined once for everyone",
          ["Core Stage", "Core Thing"],
          ["Every Core Thing uses the same Core Stages"],
        ),
        answer(
          "template",
          "Core stages defined in a template",
          ["Core Stage", "Core Thing", "Core Stage Template"],
          ["Core Thing picks a Core Stage Template"],
          ["Core Stage Template"],
        ),
        answer(
          "each",
          "Core stages defined for each Core Thing",
          ["Core Stage", "Core Thing"],
          ["Each Core Thing defines its own Core Stages"],
        ),
      ],
    ),
  };
  data.modeling_choice_checks = (data.modeling_choice_checks as Obj[]).map(
    (check) =>
      check.feature === "Core feature"
        ? {
            feature: check.feature,
            type: check.type,
            result: "candidate_found",
            candidates: [candidates[check.type as string]],
          }
        : check,
  );
  (data.memory_vendors as Obj[]).push({ name: "Product C" });
  (data.vendor_verification as Obj[]).push({
    name: "Product C",
    exists: true,
    url: "https://example.com/c",
  });
  (data.vendor_entities as Obj[]).push({
    vendor: "Product C",
    url: "https://example.com/c",
    objects: [
      { object: "Core Thing", thing: "Core Thing", kind: "entity" },
      { object: "Wider Thing", thing: "Wider Thing", kind: "entity" },
    ],
  });
  const vendorAnswers = (ways: Record<string, string>): Obj => ({
    answers: Object.fromEntries(
      Object.entries(ways).map(([vendor, way]) => [
        vendor,
        { way, url: `https://example.com/${vendor.slice(-1).toLowerCase()}` },
      ]),
    ),
  });
  data.ways = [
    {
      candidate: "core-link",
      ...vendorAnswers({
        "Product A": "direct",
        "Product B": "direct",
        "Product C": "direct",
      }),
    },
    {
      candidate: "core-split",
      ...vendorAnswers({ "Product A": "split", "Product B": "one" }),
    },
    {
      candidate: "wider-placement",
      ...vendorAnswers({ "Product A": "child", "Product B": "none" }),
    },
    {
      candidate: "core-stages",
      ...vendorAnswers({ "Product A": "template" }),
    },
  ];
  return data;
};

const modeling = run("modeling-choices", modelingBase());
expect(modeling.status === 0, `modeling choices failed: ${modeling.stderr}`);
const modelingParsed = JSON.parse(modeling.stdout) as Obj;
const modelingQuestions = modelingParsed.questions as Obj[];
expect(
  modelingQuestions.map((q) => q.type).sort().join(",") ===
    "child_or_separate,defined_where,direct_or_through,one_or_split",
  "consistency must not delete a candidate, and agreeing vendors settle nothing: every candidate is a question.",
);
const coreLink = modelingQuestions.find((q) => q.candidate === "core-link")!;
expect(
  (coreLink.answers as Obj[])[0].is === "direct" &&
    ((coreLink.answers as Obj[])[0].vendors as string[]).length === 3 &&
    !("recommended" in coreLink) &&
    !("settled" in coreLink),
  "vendor answers are evidence on each answer, in memory's order, with no recommended or settled mark.",
);
const modelingCompleteness = modelingParsed.completeness as Obj;
const modelingSummary = modelingCompleteness.modeling_choice_checks as Obj;
expect(
  modelingSummary.checks_expected === 8 &&
    modelingSummary.checks_total === 8 &&
    modelingSummary.features_checked === 2 &&
    (modelingSummary.types_found as string[]).join(",") ===
      CHOICE_TYPES.join(",") &&
    modelingSummary.candidates_total === 4,
  "completeness must report every feature check and every choice type found.",
);
expect(
  (modelingSummary.candidates_by_type as Obj).direct_or_through === 1 &&
    (modelingSummary.candidates_by_materiality as Obj)["3"] === 2 &&
    (modelingSummary.none_checks as Obj[]).length === 4,
  "completeness must report candidates by type and materiality and the none checks.",
);
const splitQuestion = modelingQuestions.find(
  (q) => q.candidate === "core-split",
)!;
expect(
  splitQuestion.materiality === 2 &&
    (splitQuestion.answers as Obj[]).some(
      (a) =>
        a.is === "split" &&
        (a.conditional_entities as string[]).join(",") === "Core Part" &&
        (a.entities_added as string[]).join(",") === "Core Part",
    ),
  "question answers must carry materiality and conditional entities.",
);
expect(
  !("entities_when_recommended" in modelingParsed) &&
    !("settled_facts" in modelingParsed) &&
    (modelingParsed.features as Obj[]).every((f) => !("recommended" in f)),
  "research decides nothing: no recommended features, entities or settled facts.",
);
const widerQuestion = modelingQuestions.find(
  (q) => q.candidate === "wider-placement",
)!;
expect(
  (widerQuestion.vendors_without_this_shape as string[]).join(",") ===
    "Product B",
  "a vendor answering none is evidence, not a shape vote.",
);

const missingChecks = base(scenarios.saas_domain);
delete missingChecks.modeling_choice_checks;
const missingChecksResult = run("modeling-missing-section", missingChecks);
expect(
  missingChecksResult.status !== 0 &&
    missingChecksResult.stderr.includes(
      'Missing section "modeling_choice_checks"',
    ),
  "a file without modeling_choice_checks must fail naming the section.",
);

const missingOneCheck = base(scenarios.saas_domain);
missingOneCheck.modeling_choice_checks = (
  missingOneCheck.modeling_choice_checks as Obj[]
).filter(
  (check) =>
    !(check.feature === "Wider feature" && check.type === "one_or_split"),
);
const missingOneCheckResult = run("modeling-missing-check", missingOneCheck);
expect(
  missingOneCheckResult.status !== 0 &&
    missingOneCheckResult.stderr.includes(
      'has no "one_or_split" check for feature "Wider feature"',
    ),
  "every final feature must record all four choice types.",
);

const noneWithoutReason = base(scenarios.saas_domain);
delete (noneWithoutReason.modeling_choice_checks as Obj[])[0].reason;
const noneWithoutReasonResult = run(
  "modeling-none-without-reason",
  noneWithoutReason,
);
expect(
  noneWithoutReasonResult.status !== 0 &&
    noneWithoutReasonResult.stderr.includes('result "none" requires a "reason"'),
  "an explicit none check must carry a reason.",
);

const badVocabulary = modelingBase();
const badCheck = (badVocabulary.modeling_choice_checks as Obj[]).find(
  (check) => check.type === "direct_or_through",
)!;
((badCheck.candidates as Obj[])[0].answers as Obj[])[0].is = "field";
const badVocabularyResult = run("modeling-bad-vocabulary", badVocabulary);
expect(
  badVocabularyResult.status !== 0 &&
    badVocabularyResult.stderr.includes(
      '"is" must be one of direct, through for type "direct_or_through"',
    ),
  "a field answer is not in the type vocabulary.",
);

const badMateriality = modelingBase();
const materialityCheck = (
  badMateriality.modeling_choice_checks as Obj[]
).find((check) => check.type === "one_or_split")!;
(materialityCheck.candidates as Obj[])[0].materiality = 4;
const badMaterialityResult = run("modeling-bad-materiality", badMateriality);
expect(
  badMaterialityResult.status !== 0 &&
    badMaterialityResult.stderr.includes('"materiality" must be 1, 2 or 3'),
  "materiality outside 1 to 3 must fail.",
);

const unknownField = modelingBase();
const unknownFieldCheck = (
  unknownField.modeling_choice_checks as Obj[]
).find((check) => check.type === "one_or_split")!;
(unknownFieldCheck.candidates as Obj[])[0].materialityReason = "Typo field.";
const unknownFieldResult = run("modeling-unknown-field", unknownField);
expect(
  unknownFieldResult.status !== 0 &&
    unknownFieldResult.stderr.includes('unknown field "materialityReason"'),
  "unknown candidate fields must fail so schema typos are named.",
);

const removesDefining = modelingBase();
const splitCheck = (removesDefining.modeling_choice_checks as Obj[]).find(
  (check) => check.type === "one_or_split",
)!;
const splitAnswers = (splitCheck.candidates as Obj[])[0].answers as Obj[];
splitAnswers[1].entities = ["Core Part"];
const removesDefiningResult = run(
  "modeling-removes-defining",
  removesDefining,
);
expect(
  removesDefiningResult.status !== 0 &&
    removesDefiningResult.stderr.includes(
      "must stay in every answer",
    ),
  "an answer removing a defining entity must fail instead of reopening feature existence.",
);

const unmarkedConditional = modelingBase();
const throughCheck = (
  unmarkedConditional.modeling_choice_checks as Obj[]
).find((check) => check.type === "direct_or_through")!;
const throughAnswers = (throughCheck.candidates as Obj[])[0]
  .answers as Obj[];
throughAnswers[1].conditional_entities = [];
const unmarkedConditionalResult = run(
  "modeling-unmarked-conditional",
  unmarkedConditional,
);
expect(
  unmarkedConditionalResult.status !== 0 &&
    unmarkedConditionalResult.stderr.includes("conditional_entities"),
  "a new shape entity must be named conditional.",
);

const entityChoices = base(scenarios.saas_domain);
(entityChoices.memory_entities as Obj[])[0].choices = [
  { is: "own", label: "Own entity" },
  { is: "field", label: "A field" },
];
const entityChoicesResult = run("modeling-entity-choices", entityChoices);
expect(
  entityChoicesResult.status !== 0 &&
    entityChoicesResult.stderr.includes('"choices" is not a field of an entity'),
  "per-entity choices must fail.",
);

const thingWays = modelingBase();
thingWays.ways = [{ thing: "Core Thing", answers: {} }];
const thingWaysResult = run("modeling-ways-by-thing", thingWays);
expect(
  thingWaysResult.status !== 0 &&
    thingWaysResult.stderr.includes('"thing" is not a field of a vendor answer'),
  "vendor answers by thing must fail.",
);

// An added feature records the same four checks, and a candidate
// involving its added entity carries reconciliation origin.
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
const addedFeature = run("modeling-added-feature", addedFeatureBase());
expect(
  addedFeature.status === 0,
  `added feature with all four checks failed: ${addedFeature.stderr}`,
);
const addedMissingCheck = addedFeatureBase();
addedMissingCheck.modeling_choice_checks = (
  addedMissingCheck.modeling_choice_checks as Obj[]
).filter(
  (check) =>
    !(
      check.feature === "Wider feature" &&
      check.type === "child_or_separate"
    ),
);
const addedMissingCheckResult = run(
  "modeling-added-missing-check",
  addedMissingCheck,
);
expect(
  addedMissingCheckResult.status !== 0 &&
    addedMissingCheckResult.stderr.includes(
      'has no "child_or_separate" check for feature "Wider feature"',
    ),
  "an added feature must record all four modeling-choice checks.",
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
const resultRun = spawnSync(
  "bun",
  ["scripts/aggregate.ts", join(dir, "modeling-choices.json"), "--result", resultFile],
  { encoding: "utf8" },
);
expect(
  resultRun.status === 0 && resultRun.stdout.trim().startsWith("done: ") && !resultRun.stdout.includes("{"),
  `without --report the aggregate prints one status line: ${resultRun.stdout}${resultRun.stderr}`,
);
const resultJson = JSON.parse(readFileSync(resultFile, "utf8")) as Obj;
expect(
  Object.keys(resultJson).join(",") ===
    "runs,request,scenario,segment,products,features,entities,lists,platform_labels,neighboring_domains,questions,obligations,boundary_decisions,completeness,variance",
  `the result has the fixed top-level structure: ${Object.keys(resultJson).join(",")}`,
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
const resultLink = (resultJson.questions as Obj[]).find((q) => q.id === "core-link")!;
const resultLinkAnswers = resultLink.answers as Obj[];
expect(
  resultLinkAnswers[0].is === "direct" &&
    resultLinkAnswers[0].memory === 1 &&
    resultLinkAnswers[1].memory === 0 &&
    (resultLinkAnswers[0].products as Obj[]).map((p) => p.name).join(",") === "Product A,Product B,Product C" &&
    (resultLinkAnswers[0].products as Obj[]).every((p) => p.runs === 1),
  "an answer carries memory for the answer memory listed first, and the products using it, each with its run count.",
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
const resultWider = (resultJson.features as Obj[]).find((f) => !f.core)!;
expect(
  (resultJson.features as Obj[]).find((f) => f.core)!.used === 100 &&
    resultWider.used === 60 &&
    typeof resultWider.provided === "number" &&
    (resultWider.descriptions as Obj[]).length === 1 &&
    resultCore.used === 60 &&
    resultLinkAnswers.reduce((s, a) => s + (a.used as number), 0) === 100 &&
    typeof resultLinkAnswers[0].provided === "number",
  "features, entities and answers carry used and provided.",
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
  run("usage-feature-missing", usageCase((u) => (u.features = []))).stderr.includes('Feature "Wider feature" has no estimate of use'),
  "every optional feature needs an estimate.",
);
expect(
  run("usage-entity-missing", usageCase((u) => (u.things = (u.things as Obj[]).slice(1)))).stderr.includes('Entity "Core Thing" has no estimate of use'),
  "every entity needs an estimate.",
);
const usageAdded = usageCase((u) => (u.features = []));
usageAdded.usage_added = { features: [{ name: "Wider feature", used: 40, reason: "Found late." }] };
expect(run("usage-added", usageAdded).status === 0, "usage_added covers what usage does not.");
const usageTwice = usageCase(() => {});
usageTwice.usage_added = { features: [{ name: "Wider feature", used: 40, reason: "Changed." }] };
expect(run("usage-twice", usageTwice).stderr.includes("already has an estimate"), "usage_added never replaces an estimate.");

console.log(`Scenario aggregate checks passed: ${checks}`);
