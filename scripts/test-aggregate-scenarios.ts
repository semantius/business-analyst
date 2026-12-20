// Synthetic checks for scenario classification in aggregate.ts.
// Run: bun scripts/test-aggregate-scenarios.ts

import { mkdtempSync, writeFileSync } from "node:fs";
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
  request: { text: "Build the core job", named: ["Core Thing"] },
  main: "Core Thing",
  inputs: [{ name: "Core Thing", source: "request" }],
  process: {
    source: "user_request",
    domain: { name: "Core domain", job: "Do the core job" },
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

const subset = (scopeAnswer: string): Obj => ({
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
    scope_answer: scopeAnswer,
    selected_features: scopeAnswer === "selected_parts" ? ["Wider feature"] : [],
  },
});

const dir = mkdtempSync(join(tmpdir(), "business-analyst-scenarios-"));
let checks = 0;
const run = (name: string, data: Obj) => {
  const file = join(dir, `${name}.json`);
  writeFileSync(file, JSON.stringify(data, null, 2));
  return spawnSync("bun", ["scripts/aggregate.ts", file], {
    encoding: "utf8",
  });
};
const expect = (condition: boolean, message: string) => {
  checks += 1;
  if (!condition) throw new Error(message);
};
const widerRecommended = (result: Obj): boolean =>
  (result.optional_features as Obj[])[0].recommended === true;

for (const [name, scenario] of Object.entries(scenarios)) {
  const result = run(name, base(scenario));
  expect(result.status === 0, `${name} failed: ${result.stderr}`);
  const parsed = JSON.parse(result.stdout) as Obj;
  expect(
    (parsed.scenario as Obj).primary === name,
    `${name} scenario was not preserved.`,
  );
  expect(
    widerRecommended(parsed) === (name === "saas_domain"),
    `${name} recommendation behavior is wrong.`,
  );
  expect(
    (parsed.question_breakdown as Obj).scope_question === 0,
    `${name} must not create a subset scope question.`,
  );
}

for (const answer of ["unresolved", "narrow_only", "full_domain", "selected_parts"]) {
  const result = run(`subset-${answer}`, base(subset(answer)));
  expect(result.status === 0, `subset ${answer} failed: ${result.stderr}`);
  const parsed = JSON.parse(result.stdout) as Obj;
  const shouldRecommend = answer === "full_domain" || answer === "selected_parts";
  expect(
    widerRecommended(parsed) === shouldRecommend,
    `subset ${answer} recommendation behavior is wrong.`,
  );
  expect(
    (parsed.question_breakdown as Obj).scope_question ===
      (answer === "unresolved" ? 1 : 0),
    `subset ${answer} scope question count is wrong.`,
  );
  if (answer === "unresolved") {
    const question = parsed.scope_question as Obj;
    expect(
      String(question.question).includes("spreadsheet or Airtable"),
      "subset scope question must explain the narrow starting point.",
    );
    expect(
      (question.answers as Obj[]).map((a) => a.is).join(",") ===
        "narrow_only,full_domain,selected_parts",
      "subset scope answers are wrong.",
    );
  }
}

const oldFile = base(scenarios.saas_domain);
delete oldFile.scenario;
const oldResult = run("old-muse-6", oldFile);
expect(oldResult.status !== 0, "old muse-6 file must fail without scenario.");
expect(
  oldResult.stderr.includes("Muse-6 research files are not silently compatible"),
  "old muse-6 error must name the incompatibility.",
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

console.log(`Scenario aggregate checks passed: ${checks}`);
