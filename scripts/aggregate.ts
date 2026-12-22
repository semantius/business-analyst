// Aggregates one multi-path research file into a completeness
// report, features with their entities, questions and a variance
// report.
//
// Scenario classification comes first. A cross-domain request is
// defined by the user's process and products are comparison
// evidence. A SaaS-domain request mirrors a known category, so
// leading products are strong evidence. A job to be done with no
// known domain uses adjacent products, categories and process
// guides for pieces only. A subset of a known SaaS domain names
// the wider domain as unmodeled expansion groups until the
// requester answers the guided scope question. A narrow request
// must not model the full wider domain as optional features just
// to explain that question: that makes the narrow model a
// superset of the full-domain model. Full or selected expansion
// needs a second research pass before those parts become
// features.
//
// A domain is the user's end-to-end process, not a product
// category. One domain can contain several lifecycles. The
// process record comes first: actors, work steps, records that
// must stay together, and handoffs. Candidate features are then
// classified by that process. The domain model is two levels,
// written from memory before search: features hold entities and
// lists. Exactly one feature is the core feature, the main job.
// Optional features are optional capabilities inside this
// domain. Neighboring domains are separate domains with a
// boundary and handoff, not optional features. The build creates
// one Semantius module from the chosen features; the word for
// that build target is the only place the domain model uses it.
// A feature without entities does not exist. Each feature
// names its defining entities, without which it does not exist.
// Research checks the model; it does not discover it from zero
// each run.
//
// The research paths each write one section of research.json and
// never edit another path's section:
//   scenario              primary request scenario and evidence,
//                         classified before process or products
//   request               what the user asked, and the things and
//                         features it names
//   inputs                every name that entered the process,
//                         with its source: request, user named
//                         products, and the like
//   process               the user's end-to-end process, or a
//                         labeled typical-process assumption for
//                         research with no specific user: actors, steps,
//                         records together, handoffs, and process
//                         evidence for every boundary candidate
//   flows                 handoffs and boundary crossings before,
//                         during and after the main work
//   boundary_checks       one check each for external actors,
//                         approvals, money and compliance
//   memory_features       features from memory, before any search
//   neighboring_domains   candidate jobs classified outside this
//                         domain, with boundary and handoff; no
//                         entities are modeled inside them
//   memory_entities       entities and lists inside those features,
//                         with fixed bands and the shared-use and
//                         ownership check
//   modeling_choice_checks
//                         after features and entities, before
//                         vendor answers: one check for every
//                         final feature and each of the four
//                         modeling-choice types, candidate found
//                         or explicitly none with a reason
//   memory_vendors        vendors from model memory, before search
//   vendor_verification   search check: each vendor still exists?
//   vendor_entities       one entry per vendor, from that vendor's
//                         own object list or data model page
//   optional_verification search check of packaging claims, per
//                         feature or neighboring domain
//   ways                  vendor answers only, by candidate id,
//                         for the modeling-choice candidates the
//                         final model already wrote
//   reconciliation        closure: additions with source and
//                         reason, and one classification for every
//                         input, flow, vendor-only thing and vendor
//                         object that needs one. Memory sections are
//                         never rewritten to hide a miss. Additions
//                         merge into the final model with their
//                         origin, source and reason showing.
//
// This script is the aggregation path. It is deterministic code,
// no judgment: same research.json in, same result out. Where the
// sources disagree, the disagreement is reported in "variance"
// instead of being blended away.
//
// Boundary step before entities and questions: every candidate
// job from domain knowledge is a core feature, an optional
// feature inside this domain, or a neighboring domain. The
// user's process decides. Work done by the same team around the
// same records stays a feature, even when SaaS products sell it
// separately and even when it has its own lifecycle. A
// neighboring domain means separate ownership, process, or
// system of record, or the user wants it split, with a clear
// handoff from this domain. Sold separately is product
// evidence, never the verdict. Neighboring domains are not
// optional features and carry no entities here. Boundary
// entities and results this domain stores belong to the core or
// optional feature that uses them. Vendor research compares
// product boundaries and entities with the process. Known
// user process evidence settles a crossing and packaging is
// noted. Assumed evidence crossing a product boundary, or
// conflicting process evidence, creates an explicit boundary
// decision. It never silently classifies work as neighboring. If the request names a neighboring
// domain with separate process evidence, scope expands to a
// separate domain model for it.
//
// No boxes and no optional mark per entity. Optional means the
// feature is optional. The core feature is always built with its
// entities and lists. An optional feature is yes or no, with its
// entities and lists inside. Every entity and list belongs to
// exactly one feature.
// Closure reconciliation before questions: nothing that entered
// the process may disappear unclassified. An input, a
// vendor object, a flow or a request name that memory missed is
// a leftover until reconciliation classifies it: existing
// feature or thing, synonym, added feature, thing or
// neighboring domain, shared reference, neighboring internal,
// boundary record, detail, platform label, list, existing
// vendor, or rejected with a reason. Unclassified leftovers
// are errors naming each one. Added features are always
// optional, so the core invariant holds. Added entities carry
// the same bands and shared check as memory entities. An added
// feature records the same four modeling-choice checks, and a
// candidate involving an added entity carries origin
// "reconciliation".
// An added neighboring domain carries job, boundary, handoff
// and provenance, and no entities modeled inside it.
// Neighboring internal, rejected, synonym, detail and boundary
// record classifications carry a structured justification,
// because closure alone catches disappearance, not a wrong
// semantic classification. Work between this domain and a
// neighboring one may be an optional feature, an added
// neighboring domain of its own, a boundary entity only,
// neighboring internal, or rejected. Ownership, users,
// lifecycle, separate vendors or system of record, and the
// handoff decide, not the label. Calling it internal to a
// neighboring domain must name the boundary record, the
// handoff, and why it is neither a feature nor a neighboring
// domain, in the open, where a reader can judge it. An
// input or vendor thing present as an entity or object
// in checked products and classified neighboring internal or
// rejected is a closure contradiction: explained only when a
// boundary record and handoff are named, otherwise the result
// is not clean and completeness is false. The script enforces
// the shape deterministically; the agent makes the semantic
// classification, and the script cannot prove it true.
//
// Fixed bands for final things, memory and added alike:
//   size     up_to_20 or more_than_20 values in a mid-sized org
//   fields   name_only or own_fields, with common field names
//   added_by never, admin, or users during daily work
//   list     up_to_20, name_only, added_by never or admin
//   platform more_than_20, name_only: the tag case
//   entity   everything else. Anything users add during work is
//            an entity even when small, never a list.
// Vendor kinds confirm or contradict the band rule; they never
// sort final things. Feature membership and the band rule
// decide, and a vendor contradiction is only noted, unless the
// request names the thing: then the request wins over the band
// sort and a list or label is built as an entity in its
// feature.
//
// Shared-use and ownership check, before search, for every
// memory thing: is it used by other domains, which domain owns
// it, and is it the same identity across domains? A shared
// reference entity keeps one identity across domains, such as
// Department or Location. Shared means same entity identity
// and same kind reused across domains, owner maintains it, and
// changes propagate to every domain that links to it. Not
// shared merely because another domain reads it, receives a
// handoff, or the same person or thing changes role or
// lifecycle. A successor entity in another domain is its own
// entity, linked at the handoff. A shared person would be a
// separate identity if modeled. Shared identity forces
// entity even when bands sort list or platform. Feature placement stays
// exactly one feature for scope; ownership is separate. The
// build reuses the existing entity in the instance when present,
// creates the shared entity when absent, links to it, and never
// copies list values into this module. Consistency step before
// questions: feature membership, defining entities, bands,
// shared identity and the request decide which entities exist.
// The four modeling-choice types decide shape inside that
// model and are not deleted by consistency. Validation refuses
// an answer that turns a defining or shared entity into a
// field, mark or source value, or removes an entity without
// naming it conditional in another answer, because that would
// duplicate the feature yes or no question. Vendor kind
// contradiction is noted; the shared rule decides. Packaging evidence checks classification claims: an
// optional feature or neighboring domain is expected sold apart
// or left out, the core feature is expected included. It never
// moves a thing, a feature, or a neighboring domain.
// Recommendation follows the scenario. In a SaaS domain, and in
// a subset after a completed full-domain expansion pass, an
// optional feature is recommended when the request names it or a
// thing in it, or when coverage is at least 40%. In cross-domain
// and job-to-be-done research, product coverage is comparison or
// adjacent evidence and does not recommend unnamed work. While a
// subset is unresolved or narrow only, only narrow features are
// modeled; wider work stays in expansion groups, outside the
// feature, entity, thing and question counts. Selected parts
// recommend only modeled features from selected expansion groups
// after the expansion pass. Coverage counts verified vendors
// only.
//
// There is no question cap. Completeness comes first, then the
// optional features yes or no decision, and every open shape
// choice. A choice is settled when at least three vendors were
// checked on shape and every checked vendor agrees.

import { readFileSync } from "node:fs";

const CANDIDATE_COVERAGE = 0.2;
const RECOMMENDED_COVERAGE = 0.4;
// Vendors that must agree on a page before a choice is a settled fact.
const MIN_AGREE = 3;
// The four modeling-choice types checked for every final
// feature. Answer vocabulary is fixed per type. Defined-where
// keeps once, template and each.
const CHOICE_TYPES = [
  "direct_or_through",
  "one_or_split",
  "child_or_separate",
  "defined_where",
] as const;
type ChoiceType = (typeof CHOICE_TYPES)[number];
const CHOICE_ANSWERS: Record<ChoiceType, string[]> = {
  direct_or_through: ["direct", "through"],
  one_or_split: ["one", "split"],
  child_or_separate: ["child", "separate"],
  defined_where: ["once", "template", "each"],
};
// From most to least flexible. Decides an even vendor split on
// a defined-where choice involving the main thing.
const DEFINED_WHERE_FLEXIBILITY = ["template", "each", "once"];
const KINDS = ["entity", "list", "platform", "detail"];
const SIZES = ["up_to_20", "more_than_20"];
const FIELDS_KINDS = ["name_only", "own_fields"];
const ADDED_BY = ["never", "admin", "users"];
const FLOW_PHASES = ["before", "during", "after"];
const FLOW_KINDS = [
  "handoff",
  "external_actor",
  "approval",
  "money",
  "compliance",
];
const BOUNDARY_KINDS = ["external_actor", "approval", "money", "compliance"];
const OUTCOMES = [
  "existing_feature",
  "existing_thing",
  "synonym",
  "added_feature",
  "added_thing",
  "added_neighboring_domain",
  "expansion_group",
  "shared_reference",
  "neighboring_internal",
  "boundary_record",
  "detail",
  "platform_label",
  "list",
  "existing_vendor",
  "rejected",
];
const SUBJECT_TYPES = ["input", "vendor_thing", "vendor_object", "flow"];
const OWNERSHIP = [
  "inside_this_domain",
  "outside_this_domain",
  "shared",
];
const PROCESS_SOURCES = [
  "user_request",
  "intake_answer",
  "typical_assumption",
];
const BOUNDARY_CLASSIFICATIONS = [
  "core_feature",
  "optional_feature",
  "neighboring_domain",
];
const EVIDENCE_STATUSES = ["known", "assumed", "unknown"];
const HANDOFF_BOUNDARIES = [
  "inside_domain",
  "crosses_domain",
  "unknown",
];
const PACKAGING_KINDS = [
  "included",
  "sold_apart",
  "left_out",
  "integration",
];
const SCENARIOS = [
  "cross_domain",
  "saas_domain",
  "jtbd",
  "subset_of_saas_domain",
];
const REQUEST_SCOPES = [
  "end_to_end_process",
  "full_domain",
  "outcome",
  "narrow_job",
];
const CATEGORY_MATCHES = ["multiple", "exact", "none", "subset"];
const SUBSET_SCOPE_ANSWERS = [
  "unresolved",
  "narrow_only",
  "full_domain",
  "selected_parts",
];
const SUBSET_EXPANSION_PASSES = [
  "not_started",
  "not_needed",
  "required",
  "complete",
];
const FEATURE_SUBSET_SCOPES = ["narrow", "expansion"];
const ADJACENT_EVIDENCE_KINDS = [
  "adjacent_product",
  "adjacent_category",
  "process_guide",
];

type Obj = Record<string, unknown>;

const low = (s: unknown): string => String(s ?? "").trim().toLowerCase();
// Case, separators and a plural s do not make a different name.
const key = (s: unknown): string =>
  low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const fail = (message: string): never => {
  console.error(message);
  process.exit(2);
};

const file = process.argv[2];
if (!file || process.argv.length > 3)
  fail("Usage: bun scripts/aggregate.ts <research.json>");
let data: Obj;
try {
  data = JSON.parse(readFileSync(file, "utf8")) as Obj;
} catch (e) {
  fail(`Cannot read ${file} as JSON: ${(e as Error).message}`);
}

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);

// Sections. ways and optional_verification may be empty or absent;
// every other section must be present, so a path that never ran is
// an error, not a silent gap.
if (!("scenario" in data))
  err(
    `Missing section "scenario": classify the request first as ` +
      `${SCENARIOS.join(", ")} and add the scenario evidence.`,
  );
if (!("modeling_choice_checks" in data))
  err(
    `Missing section "modeling_choice_checks": add one check for every final ` +
      `feature and each choice type (${CHOICE_TYPES.join(", ")}), ` +
      `with result "candidate_found" and candidates, or result ` +
      `"none" with a reason and no candidates.`,
  );
for (const section of [
  "request",
  "inputs",
  "process",
  "flows",
  "boundary_checks",
  "memory_features",
  "neighboring_domains",
  "memory_entities",
  "memory_vendors",
  "vendor_verification",
  "vendor_entities",
  "reconciliation",
]) {
  if (!(section in data)) err(`Missing section "${section}".`);
}
const arr = (section: string): Obj[] => {
  const v = data[section];
  if (v === undefined) return [];
  if (!Array.isArray(v)) {
    err(`"${section}" must be an array.`);
    return [];
  }
  return v.filter((item, i) => {
    if (!isObj(item)) {
      err(`"${section}" entry ${i + 1} must be an object.`);
      return false;
    }
    return true;
  });
};
const arrFrom = (value: unknown, at: string): Obj[] => {
  if (!Array.isArray(value)) {
    err(`${at} must be an array.`);
    return [];
  }
  return value.filter((item, i) => {
    if (!isObj(item)) {
      err(`${at} entry ${i + 1} must be an object.`);
      return false;
    }
    return true;
  });
};
const str = (o: Obj, field: string, at: string, required = true): string => {
  const v = o[field];
  if (typeof v === "string" && v.trim()) return v.trim();
  if (required) err(`${at}: "${field}" must be a non-empty string.`);
  return "";
};
const bool = (o: Obj, field: string, at: string): boolean => {
  if (typeof o[field] === "boolean") return o[field] as boolean;
  err(`${at}: "${field}" must be true or false.`);
  return false;
};

// Request.
const request = isObj(data.request) ? data.request : {};
if ("request" in data && !isObj(data.request))
  err(`"request" must be an object.`);
const requestText = str(request, "text", "request");
const namedRaw = request.named;
const named: string[] = [];
if (!Array.isArray(namedRaw)) {
  err(`request: "named" must be an array of thing and feature names.`);
} else {
  for (const n of namedRaw) {
    if (typeof n === "string" && n.trim()) named.push(n.trim());
    else err(`request: every "named" entry must be a non-empty string.`);
  }
}
const mainName =
  typeof data.main === "string" && data.main.trim()
    ? (data.main as string).trim()
    : undefined;

// Scenario first. The primary scenario controls what product
// evidence may prove and what may be recommended. Secondary flags
// record overlap without creating a second primary behavior.
const stringList = (value: unknown, at: string, min = 0): string[] => {
  if (!Array.isArray(value)) {
    err(`${at} must be an array of non-empty strings.`);
    return [];
  }
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item.trim()) {
      if (out.some((x) => key(x) === key(item)))
        err(`${at} lists "${item.trim()}" twice.`);
      else out.push(item.trim());
    } else err(`${at} must hold non-empty strings only.`);
  }
  if (out.length < min)
    err(`${at} must name at least ${min} ${min === 1 ? "entry" : "entries"}.`);
  return out;
};
const scenarioRaw = isObj(data.scenario) ? data.scenario : {};
if ("scenario" in data && !isObj(data.scenario))
  err(`"scenario" must be an object.`);
const scenarioPrimary = low(scenarioRaw.primary);
if (!SCENARIOS.includes(scenarioPrimary))
  err(`scenario: "primary" must be one of ${SCENARIOS.join(", ")}.`);
const scenarioSecondaryFlags = stringList(
  scenarioRaw.secondary_flags,
  `scenario "secondary_flags"`,
).map((flag) => low(flag));
for (const flag of scenarioSecondaryFlags) {
  if (!SCENARIOS.includes(flag))
    err(
      `scenario: secondary flag "${flag}" must be one of ${SCENARIOS.join(", ")}.`,
    );
  if (flag === scenarioPrimary)
    err(`scenario: secondary flags cannot repeat the primary scenario.`);
}
const scenarioRequestScope = low(scenarioRaw.request_scope);
if (!REQUEST_SCOPES.includes(scenarioRequestScope))
  err(
    `scenario: "request_scope" must be one of ${REQUEST_SCOPES.join(", ")}.`,
  );
const knownCategoryRaw = isObj(scenarioRaw.known_category)
  ? scenarioRaw.known_category
  : {};
if (!isObj(scenarioRaw.known_category))
  err(`scenario: "known_category" must be an object.`);
const knownCategoryMatch = low(knownCategoryRaw.match);
if (!CATEGORY_MATCHES.includes(knownCategoryMatch))
  err(
    `scenario known_category: "match" must be one of ${CATEGORY_MATCHES.join(", ")}.`,
  );
const knownCategoryName =
  knownCategoryRaw.name === null
    ? null
    : str(knownCategoryRaw, "name", "scenario known_category", false) || null;
const knownCategories = stringList(
  knownCategoryRaw.categories,
  `scenario known_category "categories"`,
);
const scenarioCrossesCategories = bool(
  scenarioRaw,
  "crosses_categories",
  "scenario",
);
const scenarioEvidence = stringList(
  scenarioRaw.evidence,
  `scenario "evidence"`,
  1,
);
if (scenarioPrimary === "cross_domain") {
  if (!scenarioCrossesCategories)
    err(
      `scenario: "cross_domain" requires "crosses_categories" true. ` +
        `The user process crosses known product categories.`,
    );
  if (knownCategories.length < 2)
    err(
      `scenario: "cross_domain" must name at least two crossed ` +
        `categories in known_category.categories.`,
    );
  if (knownCategoryMatch !== "multiple")
    err(
      `scenario: "cross_domain" requires known_category.match "multiple".`,
    );
}
const scenarioRequestNamesSystem =
  scenarioRaw.request_names_system === undefined
    ? null
    : bool(scenarioRaw, "request_names_system", "scenario");
const scenarioWidenedByScopeAnswer =
  scenarioRaw.widened_by_scope_answer === undefined
    ? null
    : bool(scenarioRaw, "widened_by_scope_answer", "scenario");
const scenarioCoversMainProcess =
  scenarioRaw.request_covers_main_process === undefined
    ? null
    : bool(scenarioRaw, "request_covers_main_process", "scenario");
if (scenarioPrimary === "saas_domain") {
  if (knownCategoryMatch !== "exact" || !knownCategoryName)
    err(
      `scenario: "saas_domain" requires known_category.match "exact" ` +
        `and the known category name.`,
    );
  if (
    scenarioRequestNamesSystem !== true &&
    scenarioCoversMainProcess !== true &&
    scenarioWidenedByScopeAnswer !== true
  )
    err(
      `scenario: "saas_domain" requires one of "request_names_system" ` +
        `true (the request text names the full system), ` +
        `"request_covers_main_process" true (the request names the ` +
        `domain's main process from its start to its end), or ` +
        `"widened_by_scope_answer" true (the user answered the subset ` +
        `scope question with the full domain). A request that only ` +
        `names a job inside the category starts as ` +
        `"subset_of_saas_domain" with the scope question unresolved.`,
    );
  if (scenarioRequestScope !== "full_domain")
    err(
      `scenario: "saas_domain" requires request_scope "full_domain". ` +
        `A narrow job inside the category is "subset_of_saas_domain".`,
    );
  if (scenarioCrossesCategories)
    err(
      `scenario: "saas_domain" cannot also cross categories as its ` +
        `primary behavior. Use "cross_domain" primary and record ` +
        `"saas_domain" as a secondary flag when needed.`,
    );
}
if (scenarioPrimary === "jtbd") {
  if (knownCategoryMatch !== "none" || knownCategoryName !== null)
    err(
      `scenario: "jtbd" requires known_category.match "none" and ` +
        `known_category.name null. Adjacent categories are evidence, ` +
        `not a known domain to mirror.`,
    );
  if (scenarioRequestScope !== "outcome")
    err(`scenario: "jtbd" requires request_scope "outcome".`);
}
if (scenarioPrimary === "subset_of_saas_domain") {
  if (knownCategoryMatch !== "subset" || !knownCategoryName)
    err(
      `scenario: "subset_of_saas_domain" requires ` +
        `known_category.match "subset" and the wider category name.`,
    );
  if (scenarioRequestScope !== "narrow_job")
    err(
      `scenario: "subset_of_saas_domain" requires request_scope ` +
        `"narrow_job".`,
    );
}
type ExpansionGroup = { name: string; scope: string[] };
type SubsetScope = {
  narrowJob: string;
  narrowScope: string[];
  fullDomainName: string;
  fullScope: string[];
  expansionGroups: ExpansionGroup[];
  scopeAnswer: string;
  expansionPass: string;
  selectedExpansionGroups: string[];
};
let subsetScope: SubsetScope | null = null;
if (scenarioPrimary === "subset_of_saas_domain") {
  const subsetRaw = isObj(scenarioRaw.subset) ? scenarioRaw.subset : {};
  if (!isObj(scenarioRaw.subset))
    err(`scenario: "subset" must be an object for a subset request.`);
  if ("selected_features" in subsetRaw)
    err(
      `scenario subset: "selected_features" is not a field. Wider work is ` +
        `named in "expansion_groups" and chosen in ` +
        `"selected_expansion_groups"; it becomes features only in a ` +
        `completed expansion research pass.`,
    );
  const scopeAnswer = low(subsetRaw.scope_answer);
  if (!SUBSET_SCOPE_ANSWERS.includes(scopeAnswer))
    err(
      `scenario subset: "scope_answer" must be one of ` +
        `${SUBSET_SCOPE_ANSWERS.join(", ")}.`,
    );
  const expansionPass = low(subsetRaw.expansion_pass);
  if (!SUBSET_EXPANSION_PASSES.includes(expansionPass))
    err(
      `scenario subset: "expansion_pass" must be one of ` +
        `${SUBSET_EXPANSION_PASSES.join(", ")}.`,
    );
  const expansionGroups = arrFrom(
    subsetRaw.expansion_groups,
    "scenario subset expansion_groups",
  ).map((o, i) => {
    const at = `scenario subset expansion_groups entry ${i + 1}`;
    const name = str(o, "name", at);
    return {
      name,
      scope: stringList(
        o.scope,
        `${name ? `${at} ("${name}")` : at} "scope"`,
        1,
      ),
    };
  });
  if (expansionGroups.length === 0)
    err(
      `scenario subset: "expansion_groups" must name the wider work ` +
        `for the guided scope question. Groups are scope names only, ` +
        `not features or entities.`,
    );
  {
    const seen = new Set<string>();
    for (const group of expansionGroups) {
      if (seen.has(key(group.name)))
        err(
          `scenario subset: "expansion_groups" lists "${group.name}" twice.`,
        );
      seen.add(key(group.name));
    }
  }
  subsetScope = {
    narrowJob: str(subsetRaw, "narrow_job", "scenario subset"),
    narrowScope: stringList(
      subsetRaw.narrow_scope,
      `scenario subset "narrow_scope"`,
      1,
    ),
    fullDomainName: str(subsetRaw, "full_domain_name", "scenario subset"),
    fullScope: stringList(
      subsetRaw.full_scope,
      `scenario subset "full_scope"`,
      1,
    ),
    expansionGroups,
    scopeAnswer,
    expansionPass,
    selectedExpansionGroups: stringList(
      subsetRaw.selected_expansion_groups,
      `scenario subset "selected_expansion_groups"`,
    ),
  };
  if (
    knownCategoryName &&
    key(subsetScope.fullDomainName) !== key(knownCategoryName)
  )
    err(
      `scenario subset: "full_domain_name" must match ` +
        `known_category.name "${knownCategoryName}".`,
    );
  const expectedPass =
    scopeAnswer === "unresolved"
      ? ["not_started"]
      : scopeAnswer === "narrow_only"
        ? ["not_needed"]
        : ["required", "complete"];
  if (
    SUBSET_SCOPE_ANSWERS.includes(scopeAnswer) &&
    SUBSET_EXPANSION_PASSES.includes(expansionPass) &&
    !expectedPass.includes(expansionPass)
  )
    err(
      `scenario subset: scope_answer "${scopeAnswer}" requires ` +
        `expansion_pass ${expectedPass.map((x) => `"${x}"`).join(" or ")}; ` +
        `it is "${expansionPass}".`,
    );
  if (
    scopeAnswer === "selected_parts" &&
    subsetScope.selectedExpansionGroups.length === 0
  )
    err(
      `scenario subset: scope_answer "selected_parts" must name ` +
        `selected_expansion_groups.`,
    );
  if (
    scopeAnswer !== "selected_parts" &&
    subsetScope.selectedExpansionGroups.length > 0
  )
    err(
      `scenario subset: "selected_expansion_groups" belongs only to ` +
        `scope_answer "selected_parts".`,
    );
  for (const selected of subsetScope.selectedExpansionGroups) {
    if (
      !subsetScope.expansionGroups.some(
        (group) => key(group.name) === key(selected),
      )
    )
      err(
        `scenario subset: selected expansion group "${selected}" is ` +
          `not named in expansion_groups.`,
      );
  }
} else if ("subset" in scenarioRaw) {
  err(`scenario: "subset" belongs only to "subset_of_saas_domain".`);
}
type AdjacentEvidence = {
  name: string;
  kind: string;
  covers: string;
  url?: string;
};
type JtbdScope = {
  outcome: string;
  obligations: string[];
  closureCondition: string;
  adjacentEvidence: AdjacentEvidence[];
};
let jtbdScope: JtbdScope | null = null;
if (scenarioPrimary === "jtbd") {
  const jtbdRaw = isObj(scenarioRaw.jtbd) ? scenarioRaw.jtbd : {};
  if (!isObj(scenarioRaw.jtbd))
    err(`scenario: "jtbd" must be an object for a job-to-be-done request.`);
  const adjacentEvidence = arrFrom(
    jtbdRaw.adjacent_evidence,
    "scenario jtbd adjacent_evidence",
  ).map((o, i) => {
    const at = `scenario jtbd adjacent_evidence entry ${i + 1}`;
    const name = str(o, "name", at);
    const namedAt = name ? `${at} ("${name}")` : at;
    const kind = low(o.kind);
    if (!ADJACENT_EVIDENCE_KINDS.includes(kind))
      err(
        `${namedAt}: "kind" must be one of ` +
          `${ADJACENT_EVIDENCE_KINDS.join(", ")}. Adjacent evidence ` +
          `is labeled as pieces, never as a leading-product category.`,
      );
    return {
      name,
      kind,
      covers: str(o, "covers", namedAt),
      url: str(o, "url", namedAt, false) || undefined,
    };
  });
  if (adjacentEvidence.length === 0)
    err(
      `scenario jtbd: "adjacent_evidence" must name at least one ` +
        `adjacent product, adjacent category or process guide.`,
    );
  jtbdScope = {
    outcome: str(jtbdRaw, "outcome", "scenario jtbd"),
    obligations: stringList(
      jtbdRaw.obligations,
      `scenario jtbd "obligations"`,
      1,
    ),
    closureCondition: str(jtbdRaw, "closure_condition", "scenario jtbd"),
    adjacentEvidence,
  };
} else if ("jtbd" in scenarioRaw) {
  err(`scenario: "jtbd" belongs only to primary scenario "jtbd".`);
}
const vendorRole =
  scenarioPrimary === "saas_domain"
    ? "leading_products"
    : scenarioPrimary === "cross_domain"
      ? "comparison_products"
      : scenarioPrimary === "jtbd"
        ? "adjacent_products"
        : "wider_domain_products";
const scenarioRecord = {
  primary: scenarioPrimary,
  secondary_flags: scenarioSecondaryFlags,
  request_scope: scenarioRequestScope,
  known_category: {
    name: knownCategoryName,
    match: knownCategoryMatch,
    categories: knownCategories,
  },
  crosses_categories: scenarioCrossesCategories,
  request_names_system: scenarioRequestNamesSystem,
  request_covers_main_process: scenarioCoversMainProcess,
  widened_by_scope_answer: scenarioWidenedByScopeAnswer,
  evidence: scenarioEvidence,
  vendor_role: vendorRole,
  ...(subsetScope
    ? {
        subset: {
          narrow_job: subsetScope.narrowJob,
          narrow_scope: subsetScope.narrowScope,
          full_domain_name: subsetScope.fullDomainName,
          full_scope: subsetScope.fullScope,
          expansion_groups: subsetScope.expansionGroups,
          scope_answer: subsetScope.scopeAnswer,
          expansion_pass: subsetScope.expansionPass,
          selected_expansion_groups:
            subsetScope.selectedExpansionGroups,
        },
      }
    : {}),
  ...(jtbdScope
    ? {
        jtbd: {
          outcome: jtbdScope.outcome,
          obligations: jtbdScope.obligations,
          closure_condition: jtbdScope.closureCondition,
          adjacent_evidence: jtbdScope.adjacentEvidence,
        },
      }
    : {}),
};

// Inputs: every name that entered the process, with its source.
// An input memory dropped is still an input, and closure
// requires one explicit classification for it. The same name
// from two sources is two inputs; the same name and source
// twice is an error.
const inputs = arr("inputs").map((o, i) => {
  const at = `inputs entry ${i + 1}`;
  const name = str(o, "name", at);
  return {
    name,
    source: str(o, "source", name ? `${at} ("${name}")` : at),
  };
});
{
  const seen = new Set<string>();
  for (const input of inputs) {
    const id = `${key(input.name)}|${key(input.source)}`;
    if (seen.has(id))
      err(
        `inputs lists "${input.name}" from source "${input.source}" twice.`,
      );
    seen.add(id);
  }
}

// Process first. A domain is the user's end-to-end process,
// not a product category, and one domain can contain several
// lifecycles. Research records process facts from the request
// or intake. Research with no specific user records a typical
// process as an assumption,
// labeled as an assumption and never as a user fact. Boundary
// candidates carry process evidence, so a SaaS packaging
// boundary cannot silently become this domain's boundary.
const strArray = (value: unknown, at: string, min = 0): string[] => {
  if (!Array.isArray(value)) {
    err(`${at} must be an array of non-empty strings.`);
    return [];
  }
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item.trim()) {
      if (out.some((x) => key(x) === key(item)))
        err(`${at} lists "${item.trim()}" twice.`);
      else out.push(item.trim());
    } else err(`${at} must hold non-empty strings only.`);
  }
  if (out.length < min)
    err(`${at} must name at least ${min} ${min === 1 ? "entry" : "entries"}.`);
  return out;
};
const processRaw = isObj(data.process) ? data.process : {};
if ("process" in data && !isObj(data.process))
  err(`"process" must be an object.`);
const processSource = low(processRaw.source);
if (!PROCESS_SOURCES.includes(processSource))
  err(
    `process: "source" must be one of ${PROCESS_SOURCES.join(", ")}. ` +
      `Use "typical_assumption" only when no specific user process is known.`,
  );
const processAssumption =
  str(processRaw, "assumption", "process", false) || undefined;
if (processSource === "typical_assumption" && !processAssumption)
  err(
    `process: "assumption" must state the typical process being assumed. ` +
      `An assumption is never presented as a user fact.`,
  );
if (processSource !== "typical_assumption" && processAssumption)
  err(
    `process: "assumption" belongs only to source "typical_assumption". ` +
      `User process facts are not assumptions.`,
  );
const processDomainRaw = isObj(processRaw.domain) ? processRaw.domain : {};
if (!isObj(processRaw.domain)) err(`process: "domain" must be an object.`);
const processDomain = {
  name: str(processDomainRaw, "name", "process domain"),
  job: str(processDomainRaw, "job", "process domain"),
};
const processActors = arrFrom(processRaw.actors, "process actors").map(
  (o, i) => {
    const at = `process actors entry ${i + 1}`;
    const name = str(o, "name", at);
    return {
      name,
      team: str(o, "team", name ? `${at} ("${name}")` : at, false) || undefined,
      role: str(o, "role", name ? `${at} ("${name}")` : at, false) || undefined,
    };
  },
);
if (processActors.length === 0)
  err(`process: "actors" must name at least one actor or team.`);
dupCheckProcess(processActors.map((a) => a.name), "process actors");
function dupCheckProcess(names: string[], section: string) {
  const seen = new Set<string>();
  for (const n of names) {
    if (seen.has(key(n))) err(`"${section}" lists "${n}" twice.`);
    seen.add(key(n));
  }
}
const processSteps = arrFrom(processRaw.steps, "process steps").map((o, i) => {
  const at = `process steps entry ${i + 1}`;
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  const actor = str(o, "actor", namedAt);
  if (
    actor &&
    !processActors.some((a) => key(a.name) === key(actor))
  )
    err(`${namedAt}: "actor" names "${actor}", which process actors do not list.`);
  return {
    name,
    job: str(o, "job", namedAt),
    actor,
    lifecycle: str(o, "lifecycle", namedAt),
    records: strArray(o.records, `${namedAt} "records"`, 1),
  };
});
if (processSteps.length === 0)
  err(`process: "steps" must record the work from first step to last.`);
dupCheckProcess(processSteps.map((s) => s.name), "process steps");
const processRecordsTogether = arrFrom(
  processRaw.records_together,
  "process records_together",
).map((o, i) => {
  const at = `process records_together entry ${i + 1}`;
  return {
    records: strArray(o.records, `${at} "records"`, 2),
    reason: str(o, "reason", at),
  };
});
const processHandoffs = arrFrom(processRaw.handoffs, "process handoffs").map(
  (o, i) => {
    const at = `process handoffs entry ${i + 1}`;
    const name = str(o, "name", at);
    const namedAt = name ? `${at} ("${name}")` : at;
    const fromStep = str(o, "from_step", namedAt);
    const toStep = str(o, "to_step", namedAt);
    for (const [field, value] of [
      ["from_step", fromStep],
      ["to_step", toStep],
    ] as const) {
      if (
        value &&
        !processSteps.some((s) => key(s.name) === key(value))
      )
        err(
          `${namedAt}: "${field}" names "${value}", which process steps do not list.`,
        );
    }
    const boundary = low(o.boundary);
    if (!HANDOFF_BOUNDARIES.includes(boundary))
      err(
        `${namedAt}: "boundary" must be one of ${HANDOFF_BOUNDARIES.join(", ")}.`,
      );
    return {
      name,
      fromStep,
      toStep,
      record: str(o, "record", namedAt),
      boundary,
    };
  },
);
dupCheckProcess(processHandoffs.map((h) => h.name), "process handoffs");
type BoundaryFact = {
  candidate: string;
  classification: string;
  processSteps: string[];
  sameTeam: boolean;
  sameRecords: boolean;
  separateOwnership: boolean;
  separateProcess: boolean;
  separateSystemOfRecord: boolean;
  userWantsSplit: boolean;
  evidenceStatus: string;
  evidence: string;
};
const boundaryFacts: BoundaryFact[] = arrFrom(
  processRaw.boundary_facts,
  "process boundary_facts",
).map((o, i) => {
  const at = `process boundary_facts entry ${i + 1}`;
  const candidate = str(o, "candidate", at);
  const namedAt = candidate ? `${at} ("${candidate}")` : at;
  const classification = low(o.classification);
  if (!BOUNDARY_CLASSIFICATIONS.includes(classification))
    err(
      `${namedAt}: "classification" must be one of ${BOUNDARY_CLASSIFICATIONS.join(", ")}.`,
    );
  const evidenceStatus = low(o.evidence_status);
  if (!EVIDENCE_STATUSES.includes(evidenceStatus))
    err(
      `${namedAt}: "evidence_status" must be one of ${EVIDENCE_STATUSES.join(", ")}.`,
    );
  if (processSource === "typical_assumption" && evidenceStatus === "known")
    err(
      `${namedAt}: a typical-process assumption cannot claim evidence_status "known". ` +
        `Use "assumed" or "unknown".`,
    );
  const steps = strArray(o.process_steps, `${namedAt} "process_steps"`, 1);
  for (const step of steps) {
    if (!processSteps.some((s) => key(s.name) === key(step)))
      err(
        `${namedAt}: "process_steps" names "${step}", which process steps do not list.`,
      );
  }
  return {
    candidate,
    classification,
    processSteps: steps,
    sameTeam: bool(o, "same_team", namedAt),
    sameRecords: bool(o, "same_records", namedAt),
    separateOwnership: bool(o, "separate_ownership", namedAt),
    separateProcess: bool(o, "separate_process", namedAt),
    separateSystemOfRecord: bool(
      o,
      "separate_system_of_record",
      namedAt,
    ),
    userWantsSplit: bool(o, "user_wants_split", namedAt),
    evidenceStatus,
    evidence: str(o, "evidence", namedAt),
  };
});
if (boundaryFacts.length === 0)
  err(
    `process: "boundary_facts" must carry process evidence for every ` +
      `core feature, optional feature and neighboring domain.`,
  );
dupCheckProcess(
  boundaryFacts.map((f) => f.candidate),
  "process boundary_facts",
);
const boundaryFactByKey = new Map(
  boundaryFacts.map((f) => [key(f.candidate), f]),
);
const processRecord = {
  source: processSource,
  ...(processAssumption ? { assumption: processAssumption } : {}),
  domain: processDomain,
  actors: processActors,
  steps: processSteps,
  recordsTogether: processRecordsTogether,
  handoffs: processHandoffs,
  boundaryFacts,
};

// Flows: handoffs and boundary crossings before, during and
// after the main work. At least one flow in each phase, so the
// walk cannot stop at the main job. Every flow needs one
// explicit classification in reconciliation.
const flows = arr("flows").map((o, i) => {
  const at = `flows entry ${i + 1}`;
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  const phase = low(o.phase);
  if (!FLOW_PHASES.includes(phase))
    err(`${namedAt}: "phase" must be one of ${FLOW_PHASES.join(", ")}.`);
  const kinds: string[] = [];
  if (!Array.isArray(o.kinds) || o.kinds.length === 0)
    err(
      `${namedAt}: "kinds" must list at least one of ${FLOW_KINDS.join(", ")}.`,
    );
  else {
    for (const kind of o.kinds) {
      const value = low(kind);
      if (!FLOW_KINDS.includes(value))
        err(
          `${namedAt}: "kinds" entry "${String(kind)}" must be one of ${FLOW_KINDS.join(", ")}.`,
        );
      else if (kinds.includes(value))
        err(`${namedAt}: "kinds" lists "${value}" twice.`);
      else kinds.push(value);
    }
  }
  return {
    name,
    phase,
    kinds,
    from: str(o, "from", namedAt),
    to: str(o, "to", namedAt),
    record: str(o, "record", namedAt, false) || undefined,
    actor: str(o, "actor", namedAt, false) || undefined,
  };
});
{
  const seen = new Set<string>();
  for (const flow of flows) {
    if (seen.has(key(flow.name)))
      err(`flows lists "${flow.name}" twice; flow names must be unique.`);
    seen.add(key(flow.name));
  }
  for (const phase of FLOW_PHASES) {
    if (!flows.some((f) => f.phase === phase))
      err(
        `flows has no "${phase}" flow. Walk the boundary before, ` +
          `during and after the main work.`,
      );
  }
}

// Boundary checks: exactly one each for external actors,
// approvals, money and compliance. A check that says a flow was
// recorded needs a flow of that kind; a check that says none
// needs a reason and no flow of that kind.
const boundaryChecks = arr("boundary_checks").map((o, i) => {
  const at = `boundary_checks entry ${i + 1}`;
  const kind = low(o.kind);
  if (!BOUNDARY_KINDS.includes(kind))
    err(`${at}: "kind" must be one of ${BOUNDARY_KINDS.join(", ")}.`);
  const result = low(o.result);
  if (result !== "flow_recorded" && result !== "none")
    err(`${at}: "result" must be "flow_recorded" or "none".`);
  return {
    kind,
    result,
    reason: str(o, "reason", at),
  };
});
for (const kind of BOUNDARY_KINDS) {
  const checks = boundaryChecks.filter((c) => c.kind === kind);
  if (checks.length !== 1) {
    err(
      `boundary_checks must hold exactly one "${kind}" check; ` +
        `it holds ${checks.length}.`,
    );
    continue;
  }
  const hasFlow = flows.some((f) => f.kinds.includes(kind));
  if (checks[0].result === "flow_recorded" && !hasFlow)
    err(
      `boundary_checks ("${kind}"): result is "flow_recorded" but ` +
        `no flow has kind "${kind}".`,
    );
  if (checks[0].result === "none" && hasFlow)
    err(
      `boundary_checks ("${kind}"): result is "none" but a flow ` +
        `has kind "${kind}".`,
    );
}

// Memory paths. Features first, then the entities and lists
// inside them: the two-level domain model with fixed bands,
// then the four modeling-choice type checks per feature, all
// written from domain knowledge before search. Research checks
// it later.
type FeatureDef = {
  name: string;
  optional: boolean;
  subsetScope?: string;
  expansionGroup?: string;
  job: string;
  leaveOut: string;
  definingEntities: string[];
  note?: string;
  origin: string;
  source?: string;
  reason?: string;
};
const parseFeature = (
  o: Obj,
  at: string,
  origin: string,
): FeatureDef => {
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  const definingEntities: string[] = [];
  if (!("defining_entities" in o))
    err(`${namedAt}: missing "defining_entities".`);
  else if (!Array.isArray(o.defining_entities) || o.defining_entities.length === 0)
    err(`${namedAt}: "defining_entities" must name at least one entity.`);
  else {
    for (const entity of o.defining_entities) {
      if (typeof entity === "string" && entity.trim()) {
        if (definingEntities.some((x) => key(x) === key(entity)))
          err(`${namedAt}: "defining_entities" lists "${entity.trim()}" twice.`);
        else definingEntities.push(entity.trim());
      } else
        err(`${namedAt}: every "defining_entities" entry must be a non-empty string.`);
    }
  }
  const optional = bool(o, "optional", namedAt);
  if (origin === "reconciliation" && !optional)
    err(
      `${namedAt}: an added feature must be optional true. The ` +
        `core feature comes from memory; closure adds optional ` +
        `features only, so the core invariant holds.`,
    );
  let featureSubsetScope: string | undefined;
  let expansionGroup: string | undefined;
  if (subsetScope) {
    featureSubsetScope = low(o.subset_scope);
    if (!FEATURE_SUBSET_SCOPES.includes(featureSubsetScope))
      err(
        `${namedAt}: subset research requires "subset_scope" as ` +
          `"narrow" or "expansion". Narrow features are inside the ` +
          `requested job. Expansion features exist only after a ` +
          `completed expansion research pass.`,
      );
    expansionGroup = str(o, "expansion_group", namedAt, false) || undefined;
    if (featureSubsetScope === "narrow" && expansionGroup)
      err(
        `${namedAt}: a narrow feature takes no "expansion_group". ` +
          `Wider work belongs in scenario subset expansion_groups ` +
          `until the expansion pass models it.`,
      );
    if (featureSubsetScope === "narrow" && optional) {
      const namedTokens = new Set<string>();
      const addTokens = (text: string) => {
        for (const token of text.toLowerCase().split(/[^a-z]+/))
          if (token.length >= 4) namedTokens.add(token);
      };
      for (const entry of named) addTokens(entry);
      addTokens(requestText);
      const featureTokens = name
        .toLowerCase()
        .split(/[^a-z]+/)
        .filter((token) => token.length >= 4);
      const matchesNamed = featureTokens.some((token) =>
        [...namedTokens].some(
          (namedToken) =>
            namedToken.startsWith(token) || token.startsWith(namedToken),
        ),
      );
      if (matchesNamed)
        err(
          `${namedAt}: optional feature "${name}" matches work the ` +
            `request names. Request-named work inside the narrow job ` +
            `is inside the module, not an optional feature. Make it ` +
            `a non-optional narrow feature.`,
        );
    }
    if (featureSubsetScope === "expansion") {
      if (!optional)
        err(
          `${namedAt}: an expansion feature must be optional true. ` +
            `The narrow core feature stays the core.`,
        );
      if (!expansionGroup)
        err(
          `${namedAt}: an expansion feature must name its ` +
            `"expansion_group".`,
        );
      else if (
        !subsetScope.expansionGroups.some(
          (group) => key(group.name) === key(expansionGroup),
        )
      )
        err(
          `${namedAt}: expansion_group "${expansionGroup}" is not ` +
            `named in scenario subset expansion_groups.`,
        );
      else
        expansionGroup = subsetScope.expansionGroups.find(
          (group) => key(group.name) === key(expansionGroup),
        )!.name;
      if (subsetScope.expansionPass !== "complete")
        err(
          `${namedAt}: wider-domain work is modeled as an expansion ` +
            `feature before the expansion research pass is complete ` +
            `(scope_answer "${subsetScope.scopeAnswer}", ` +
            `expansion_pass "${subsetScope.expansionPass}"). Keep it ` +
            `in scenario subset expansion_groups only. It must not ` +
            `enter memory_features, entities, things, optional ` +
            `features or modeling questions yet.`,
        );
      if (
        subsetScope.scopeAnswer === "selected_parts" &&
        expansionGroup &&
        !subsetScope.selectedExpansionGroups.some(
          (group) => key(group) === key(expansionGroup),
        )
      )
        err(
          `${namedAt}: expansion_group "${expansionGroup}" was not ` +
            `selected, so it must not be modeled as a feature.`,
        );
    }
  } else if ("subset_scope" in o || "expansion_group" in o) {
    err(
      `${namedAt}: "subset_scope" and "expansion_group" belong only ` +
        `to subset_of_saas_domain research.`,
    );
  }
  return {
    name,
    optional,
    ...(featureSubsetScope ? { subsetScope: featureSubsetScope } : {}),
    ...(expansionGroup ? { expansionGroup } : {}),
    job: str(o, "job", namedAt),
    leaveOut: str(o, "leave_out", namedAt),
    definingEntities,
    note: str(o, "note", namedAt, false) || undefined,
    origin,
    ...(origin === "reconciliation"
      ? {
          source: str(o, "source", namedAt),
          reason: str(o, "reason", namedAt),
        }
      : {}),
  };
};
const memoryFeatures = arr("memory_features").map((o, i) =>
  parseFeature(o, `memory_features entry ${i + 1}`, "memory"),
);
const coreFeatures = memoryFeatures.filter((f) => !f.optional);
if (memoryFeatures.length === 0) err(`"memory_features" is empty.`);
if (coreFeatures.length !== 1)
  err(
    `"memory_features" must hold exactly one core feature ` +
      `(optional false); it holds ${coreFeatures.length}.`,
  );
// Boundary step: candidate jobs that are neighboring domains sit
// in their own section, never in memory_features as optional
// features. Each one names its job, where this domain ends, and
// what crosses the boundary. No entities are modeled inside a
// neighboring domain; boundary entities and results this domain
// stores belong to the feature that uses them.
type NeighborDef = {
  name: string;
  job: string;
  boundary: string;
  handoff: string;
  note?: string;
  origin: string;
  source?: string;
  reason?: string;
};
const parseNeighbor = (
  o: Obj,
  at: string,
  origin: string,
): NeighborDef => {
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  if ("entities" in o || "lists" in o)
    err(
      `${namedAt}: neighboring domains carry no entities or lists ` +
        `in this domain model. Boundary entities belong to the ` +
        `core or optional feature that uses them.`,
    );
  if ("optional" in o)
    err(
      `${namedAt}: a neighboring domain is not an optional ` +
        `feature, so it has no "optional" mark.`,
    );
  if (
    subsetScope?.expansionGroups.some(
      (group) => key(group.name) === key(name),
    )
  )
    err(
      `${namedAt}: this is wider-domain expansion work, not a ` +
        `neighboring domain. Keep it in scenario subset ` +
        `expansion_groups until the expansion pass models it.`,
    );
  return {
    name,
    job: str(o, "job", namedAt),
    boundary: str(o, "boundary", namedAt),
    handoff: str(o, "handoff", namedAt),
    note: str(o, "note", namedAt, false) || undefined,
    origin,
    ...(origin === "reconciliation"
      ? {
          source: str(o, "source", namedAt),
          reason: str(o, "reason", namedAt),
        }
      : {}),
  };
};
const memoryNeighboringDomains = arr("neighboring_domains").map((o, i) =>
  parseNeighbor(o, `neighboring_domains entry ${i + 1}`, "memory"),
);
type Bands = {
  size: string;
  fields: string;
  commonFields: string[];
  addedBy: string;
};
type EntityDef = {
  name: string;
  feature: string;
  bands: Bands;
  sharedReference: boolean;
  ownerDomain: string | null;
  alsoUsedBy: string[];
  origin: string;
  source?: string;
  reason?: string;
};
const parseEntity = (
  o: Obj,
  at: string,
  features: FeatureDef[],
  neighbors: NeighborDef[],
  origin: string,
): EntityDef => {
  const featureLookup = new Map(features.map((f) => [key(f.name), f]));
  const neighborLookup = new Map(neighbors.map((d) => [key(d.name), d]));
  const name = str(o, "name", at);
  const namedAt = name ? `${at} ("${name}")` : at;
  // An entity names its feature; a feature without its entities
  // does not exist.
  if ("optional" in o)
    err(
      `${namedAt}: "optional" is not a field of an entity. Optional ` +
        `means the feature is optional; put the thing in an ` +
        `optional feature, or in the core feature where it is ` +
        `always built.`,
    );
  if ("scope" in o)
    err(
      `${namedAt}: "scope" is not a field of an entity; name the feature this ` +
        `thing belongs to in "feature", and list that feature ` +
        `in "memory_features".`,
    );
  const featureRaw = str(o, "feature", namedAt);
  const feature = featureLookup.get(key(featureRaw));
  if (featureRaw && !feature && neighborLookup.has(key(featureRaw)))
    err(
      `${namedAt}: "feature" names neighboring domain ` +
        `"${featureRaw}". Entities are not modeled inside a ` +
        `neighboring domain; a boundary entity belongs to the ` +
        `core or optional feature that uses it.`,
    );
  else if (featureRaw && !feature)
    err(
      `${namedAt}: "feature" names "${featureRaw}", which no ` +
        `feature in the final model lists. An added entity names ` +
        `a memory feature or an added feature.`,
    );
  // Fixed bands are required. A file written with free estimates,
  // or before bands existed, is an error naming what is missing,
  // never silently sorted by vendor kinds again.
  const band = (field: string, values: string[]): string => {
    if (!(field in o)) {
      err(`${namedAt}: missing band "${field}".`);
      return "";
    }
    if (typeof o[field] === "string" && values.includes(low(o[field])))
      return low(o[field]);
    err(`${namedAt}: "${field}" must be one of ${values.join(", ")}.`);
    return "";
  };
  const size = band("size", SIZES);
  const fieldsKind = band("fields", FIELDS_KINDS);
  const addedBy = band("added_by", ADDED_BY);
  if ("change" in o)
    err(
      `${namedAt}: "change" is a free estimate; use band "added_by" ` +
        `(never, admin, users).`,
    );
  const commonFields: string[] = [];
  if (o.common_fields !== undefined) {
    if (!Array.isArray(o.common_fields))
      err(`${namedAt}: "common_fields" must be an array of field names.`);
    else {
      for (const f of o.common_fields) {
        if (typeof f === "string" && f.trim()) {
          if (commonFields.some((x) => key(x) === key(f)))
            err(`${namedAt}: "common_fields" lists "${f.trim()}" twice.`);
          else commonFields.push(f.trim());
        } else
          err(
            `${namedAt}: every "common_fields" entry must be a non-empty string.`,
          );
      }
    }
  }
  if (fieldsKind === "own_fields" && commonFields.length === 0)
    err(
      `${namedAt}: "fields" is "own_fields", so "common_fields" must ` +
        `name the common fields.`,
    );
  if (fieldsKind === "name_only" && commonFields.length > 0)
    err(
      `${namedAt}: "fields" is "name_only" but "common_fields" is not empty.`,
    );
  // Shared-use and ownership check. Every memory thing answers
  // it before search: used by other domains, owned by which
  // domain, same identity across domains. Missing fields are
  // errors, so the check cannot be skipped silently.
  for (const field of ["shared_reference", "owner_domain", "also_used_by"]) {
    if (!(field in o))
      err(`${namedAt}: missing shared check field "${field}".`);
  }
  const sharedReference =
    "shared_reference" in o ? bool(o, "shared_reference", namedAt) : false;
  let ownerDomain: string | null = null;
  if ("owner_domain" in o) {
    if (o.owner_domain === null) ownerDomain = null;
    else if (typeof o.owner_domain === "string" && o.owner_domain.trim())
      ownerDomain = o.owner_domain.trim();
    else
      err(
        `${namedAt}: "owner_domain" must be a non-empty string or null.`,
      );
  }
  const alsoUsedBy: string[] = [];
  if ("also_used_by" in o) {
    if (!Array.isArray(o.also_used_by))
      err(`${namedAt}: "also_used_by" must be an array of domain names.`);
    else {
      for (const domain of o.also_used_by) {
        if (typeof domain === "string" && domain.trim()) {
          if (alsoUsedBy.some((x) => key(x) === key(domain)))
            err(`${namedAt}: "also_used_by" lists "${domain.trim()}" twice.`);
          else alsoUsedBy.push(domain.trim());
        } else
          err(
            `${namedAt}: every "also_used_by" entry must be a non-empty string.`,
          );
      }
    }
  }
  if (sharedReference) {
    if (!ownerDomain)
      err(
        `${namedAt}: "shared_reference" is true, so "owner_domain" ` +
          `must name the domain that owns it.`,
      );
    if (alsoUsedBy.length === 0)
      err(
        `${namedAt}: "shared_reference" is true, so "also_used_by" ` +
          `must name at least one other domain that uses it.`,
      );
  } else {
    if (ownerDomain !== null)
      err(
        `${namedAt}: "shared_reference" is false, so "owner_domain" ` +
          `must be null.`,
      );
    if (alsoUsedBy.length > 0)
      err(
        `${namedAt}: "shared_reference" is false, so "also_used_by" ` +
          `must be empty.`,
      );
  }
  // Modeling choices are candidates in modeling_choice_checks,
  // after features and entities. A candidate can involve several
  // entities, so it does not live on one entity.
  if ("choices" in o)
    err(
      `${namedAt}: "choices" is not a field of an entity. Record the ` +
        `candidate in "modeling_choice_checks" under its feature ` +
        `and one of ${CHOICE_TYPES.join(", ")}. Entity-versus-field ` +
        `and same-entity answers are not modeling choices.`,
    );
  return {
    name,
    feature: feature?.name ?? featureRaw,
    bands: { size, fields: fieldsKind, commonFields, addedBy } as Bands,
    sharedReference,
    ownerDomain,
    alsoUsedBy,
    origin,
    ...(origin === "reconciliation"
      ? {
          source: str(o, "source", namedAt),
          reason: str(o, "reason", namedAt),
        }
      : {}),
  };
};
const memoryEntities = arr("memory_entities").map((o, i) =>
  parseEntity(
    o,
    `memory_entities entry ${i + 1}`,
    memoryFeatures,
    memoryNeighboringDomains,
    "memory",
  ),
);

// Reconciliation additions. Closure never rewrites the memory
// sections to hide a miss. A feature, entity or neighboring
// domain found from inputs, vendor pages or flows is added here
// with its source and reason, and merges into the final model
// with that provenance showing. Added features are optional
// only. Added entities carry the same bands and shared check
// as memory entities, and may sit in a memory feature or an
// added feature. Modeling-choice candidates involving them are
// recorded in modeling_choice_checks with origin
// "reconciliation" before vendor answers.
const reconciliation = isObj(data.reconciliation)
  ? data.reconciliation
  : {};
if ("reconciliation" in data && !isObj(data.reconciliation))
  err(`"reconciliation" must be an object.`);
const additionsRaw = isObj(reconciliation.additions)
  ? reconciliation.additions
  : {};
if (!isObj(reconciliation.additions))
  err(
    `reconciliation: "additions" must be an object with ` +
      `"features", "entities" and "neighboring_domains" arrays.`,
  );
for (const field of ["features", "entities", "neighboring_domains"]) {
  if (!(field in additionsRaw))
    err(`reconciliation additions: missing "${field}" array.`);
}
if (!("classifications" in reconciliation))
  err(`reconciliation: missing "classifications" array.`);
const addedFeatures = arrFrom(
  additionsRaw.features,
  "reconciliation additions features",
).map((o, i) =>
  parseFeature(
    o,
    `reconciliation additions features entry ${i + 1}`,
    "reconciliation",
  ),
);
const addedNeighbors = arrFrom(
  additionsRaw.neighboring_domains,
  "reconciliation additions neighboring_domains",
).map((o, i) =>
  parseNeighbor(
    o,
    `reconciliation additions neighboring_domains entry ${i + 1}`,
    "reconciliation",
  ),
);
const allFeatures: FeatureDef[] = [...memoryFeatures, ...addedFeatures];
const neighboringDomains: NeighborDef[] = [
  ...memoryNeighboringDomains,
  ...addedNeighbors,
];
const addedEntities = arrFrom(
  additionsRaw.entities,
  "reconciliation additions entities",
).map((o, i) =>
  parseEntity(
    o,
    `reconciliation additions entities entry ${i + 1}`,
    allFeatures,
    neighboringDomains,
    "reconciliation",
  ),
);
const allEntities: EntityDef[] = [...memoryEntities, ...addedEntities];
const featureByKey = new Map(allFeatures.map((f) => [key(f.name), f]));
const neighboringByKey = new Map(
  neighboringDomains.map((d) => [key(d.name), d]),
);
const entityByKey = new Map(allEntities.map((e) => [key(e.name), e]));
const memoryEntityByKey = new Map(
  memoryEntities.map((e) => [key(e.name), e]),
);
const addedFeatureByKey = new Map(
  addedFeatures.map((f) => [key(f.name), f]),
);
const addedEntityByKey = new Map(
  addedEntities.map((e) => [key(e.name), e]),
);
const addedNeighborByKey = new Map(
  addedNeighbors.map((d) => [key(d.name), d]),
);

// Modeling-choice checks. This expands the existing modeling
// choices step in section 1, after features and entities and
// before vendor answers. It is not a new process step. Every
// final feature, core and optional, memory and added, records
// one check for each of the four types: candidates found, or
// explicitly none with a reason. A candidate is a shape choice
// inside the feature model. It never reopens whether a feature
// or a defining or shared entity exists: those entities stay in
// every answer, and a final-model entity an answer removes must
// be marked conditional in another answer, so its existence is
// the shape choice itself and is named as such.
type ModelingChoiceAnswer = {
  is: string;
  label: string;
  changes: string;
  entities: string[];
  relationships: string[];
  conditionalEntities: string[];
};
type ModelingChoiceCandidate = {
  id: string;
  topic: string;
  type: string;
  feature: string;
  entities: string[];
  materiality: number;
  materialityReason: string;
  origin: string;
  answers: ModelingChoiceAnswer[];
};
type ModelingChoiceCheck = {
  feature: string;
  type: string;
  result: string;
  reason?: string;
  candidates: ModelingChoiceCandidate[];
};
const definingEntityKeySet = new Set(
  allFeatures.flatMap((f) => f.definingEntities.map((name) => key(name))),
);
const rejectExtraFields = (o: Obj, allowed: string[], at: string) => {
  for (const field of Object.keys(o)) {
    if (!allowed.includes(field))
      err(
        `${at}: unknown field "${field}". Allowed fields are ` +
          `${allowed.join(", ")}.`,
      );
  }
};
const modelingChoiceChecks: ModelingChoiceCheck[] = arr(
  "modeling_choice_checks",
).map((o, i) => {
  const at = `modeling_choice_checks entry ${i + 1}`;
  rejectExtraFields(
    o,
    ["feature", "type", "result", "reason", "candidates"],
    at,
  );
  const featureRaw = str(o, "feature", at);
  const feature = featureByKey.get(key(featureRaw));
  if (featureRaw && !feature && neighboringByKey.has(key(featureRaw)))
    err(
      `${at}: "feature" names neighboring domain "${featureRaw}". ` +
        `Neighboring domains model no entities here, so they take ` +
        `no modeling-choice check. Boundary entities belong to ` +
        `the feature that uses them.`,
    );
  else if (featureRaw && !feature)
    err(
      `${at}: "feature" names "${featureRaw}", which no final ` +
        `feature lists.`,
    );
  const featureName = feature?.name ?? featureRaw;
  const type = low(o.type);
  if (!CHOICE_TYPES.includes(type as ChoiceType))
    err(`${at}: "type" must be one of ${CHOICE_TYPES.join(", ")}.`);
  const namedAt = `${at} ("${featureName}", "${type}")`;
  const result = low(o.result);
  if (result !== "candidate_found" && result !== "none")
    err(`${namedAt}: "result" must be "candidate_found" or "none".`);
  const reason = str(o, "reason", namedAt, false) || undefined;
  if (result === "none" && !reason)
    err(
      `${namedAt}: result "none" requires a "reason" in plain ` +
        `words saying why this feature has no genuine choice of ` +
        `this type.`,
    );
  if (result === "candidate_found" && reason)
    err(
      `${namedAt}: "reason" belongs only to result "none". A ` +
        `found candidate carries its own topic, answers and ` +
        `materiality reason.`,
    );
  const candidateRaw = arrFrom(o.candidates, `${namedAt} "candidates"`);
  if (result === "none" && candidateRaw.length > 0)
    err(`${namedAt}: result "none" must carry an empty "candidates" array.`);
  if (result === "candidate_found" && candidateRaw.length === 0)
    err(
      `${namedAt}: result "candidate_found" must list at least ` +
        `one candidate. Use result "none" with a reason when ` +
        `the check found no genuine choice.`,
    );
  const candidates = candidateRaw.map((raw, j) => {
    const cat = `${namedAt} candidate ${j + 1}`;
    rejectExtraFields(
      raw,
      [
        "id",
        "topic",
        "type",
        "feature",
        "entities",
        "materiality",
        "materiality_reason",
        "origin",
        "answers",
      ],
      cat,
    );
    const id = str(raw, "id", cat);
    if (id && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
      err(
        `${cat}: "id" must be a lowercase slug with hyphens, ` +
          `such as "application-link". Vendor answers reference it.`,
      );
    const candidateAt = id ? `${cat} ("${id}")` : cat;
    const candidateType = low(raw.type);
    if (candidateType !== type)
      err(
        `${candidateAt}: "type" is "${candidateType}" but the ` +
          `check type is "${type}". They must match.`,
      );
    const candidateFeatureRaw = str(raw, "feature", candidateAt);
    if (key(candidateFeatureRaw) !== key(featureName))
      err(
        `${candidateAt}: "feature" is "${candidateFeatureRaw}" ` +
          `but the check feature is "${featureName}". They must match.`,
      );
    const minEntities =
      type === "direct_or_through" || type === "child_or_separate" ? 2 : 1;
    const entities = stringList(
      raw.entities,
      `${candidateAt} "entities"`,
      minEntities,
    ).map((name) => entityByKey.get(key(name))?.name ?? name);
    for (const name of entities) {
      if (!entityByKey.has(key(name)))
        err(
          `${candidateAt}: "entities" names "${name}", which is ` +
            `not in the final model. Entities involved are final ` +
            `model entities; a shape entity that exists only ` +
            `under one answer belongs in that answer's ` +
            `"conditional_entities".`,
        );
    }
    if (
      feature &&
      entities.length > 0 &&
      !entities.some(
        (name) =>
          key(entityByKey.get(key(name))?.feature ?? "") ===
          key(feature.name),
      )
    )
      err(
        `${candidateAt}: at least one entity in "entities" must ` +
          `belong to feature "${feature.name}". Other entities ` +
          `may be endpoints in other features.`,
      );
    const materiality =
      typeof raw.materiality === "number" ? raw.materiality : 0;
    if (![1, 2, 3].includes(materiality))
      err(
        `${candidateAt}: "materiality" must be 1, 2 or 3. ` +
          `3 changes core entities or relationships, is hard to ` +
          `reverse, or changes permissions or reporting. ` +
          `2 adds or removes a conditional entity in one feature ` +
          `and can be reversed with a migration. 1 changes a ` +
          `field, list or default and is easy to reverse.`,
      );
    const origin = low(raw.origin);
    if (origin !== "memory" && origin !== "reconciliation")
      err(`${candidateAt}: "origin" must be "memory" or "reconciliation".`);
    if (origin === "memory") {
      if (feature && feature.origin !== "memory")
        err(
          `${candidateAt}: a candidate in added feature ` +
            `"${feature.name}" has origin "reconciliation", not "memory".`,
        );
      for (const name of entities) {
        if (entityByKey.get(key(name))?.origin === "reconciliation")
          err(
            `${candidateAt}: "entities" names added entity ` +
              `"${name}", so origin must be "reconciliation", ` +
              `not "memory".`,
          );
      }
    }
    const allowedAnswers =
      CHOICE_ANSWERS[type as ChoiceType] ?? [];
    const answersRaw = arrFrom(raw.answers, `${candidateAt} "answers"`);
    const answers: ModelingChoiceAnswer[] = answersRaw.map((answerRaw, k) => {
      const aat = `${candidateAt} answer ${k + 1}`;
      rejectExtraFields(
        answerRaw,
        [
          "is",
          "label",
          "changes",
          "entities",
          "relationships",
          "conditional_entities",
        ],
        aat,
      );
      const is = low(answerRaw.is);
      if (!allowedAnswers.includes(is))
        err(
          `${aat}: "is" must be one of ${allowedAnswers.join(", ")} ` +
            `for type "${type}".`,
        );
      const answerAt = is ? `${aat} ("${is}")` : aat;
      const answerEntities = stringList(
        answerRaw.entities,
        `${answerAt} "entities"`,
        1,
      ).map((name) => entityByKey.get(key(name))?.name ?? name);
      const conditionalEntities = stringList(
        answerRaw.conditional_entities,
        `${answerAt} "conditional_entities"`,
      ).map((name) => entityByKey.get(key(name))?.name ?? name);
      for (const name of conditionalEntities) {
        if (!answerEntities.some((entity) => key(entity) === key(name)))
          err(
            `${answerAt}: "conditional_entities" names "${name}", ` +
              `which this answer's "entities" does not list.`,
          );
        const conditional = entityByKey.get(key(name));
        if (conditional && feature && key(conditional.feature) !== key(feature.name))
          err(
            `${answerAt}: conditional entity "${name}" belongs ` +
              `to feature "${conditional.feature}", not candidate ` +
              `feature "${feature.name}". A choice in one feature ` +
              `must not switch an entity in another feature on or off.`,
          );
        if (definingEntityKeySet.has(key(name)))
          err(
            `${answerAt}: "${name}" is a defining entity, so it ` +
              `cannot be conditional. A modeling choice must not ` +
              `reopen feature existence.`,
          );
        if (conditional?.sharedReference)
          err(
            `${answerAt}: "${name}" is a shared reference entity, ` +
              `so it cannot be conditional. Shared identity ` +
              `already settled that it is an entity.`,
          );
      }
      for (const name of answerEntities) {
        const existing = entityByKey.get(key(name));
        const conditional = conditionalEntities.some(
          (entity) => key(entity) === key(name),
        );
        if (!existing && !conditional)
          err(
            `${answerAt}: "entities" names "${name}", which is ` +
              `not in the final model and is not listed in ` +
              `"conditional_entities". A new shape entity exists ` +
              `only under this answer, so name it conditional.`,
          );
        if (
          existing &&
          !entities.some((entity) => key(entity) === key(name)) &&
          !conditional
        )
          err(
            `${answerAt}: "entities" names final model entity ` +
              `"${name}", which is not in the candidate's ` +
              `"entities" and is not conditional. Add it to the ` +
              `candidate entities, or mark it conditional.`,
          );
      }
      if (
        entities.length > 0 &&
        !answerEntities.some((name) =>
          entities.some((entity) => key(entity) === key(name)),
        )
      )
        err(
          `${answerAt}: "entities" keeps none of the candidate ` +
            `entities. An answer changes shape; it does not ` +
            `replace the whole choice with other entities.`,
        );
      for (const name of entities) {
        const existing = entityByKey.get(key(name));
        const mustStay =
          definingEntityKeySet.has(key(name)) || existing?.sharedReference;
        if (
          mustStay &&
          !answerEntities.some((entity) => key(entity) === key(name))
        )
          err(
            `${answerAt}: "${name}" is a defining or shared ` +
              `reference entity and must stay in every answer's ` +
              `"entities". A modeling choice must not reopen ` +
              `feature or entity existence.`,
          );
      }
      if (is === "template" && conditionalEntities.length === 0)
        err(
          `${answerAt}: a "template" answer must name its ` +
            `template entity in "conditional_entities".`,
        );
      return {
        is,
        label: str(answerRaw, "label", answerAt),
        changes: str(answerRaw, "changes", answerAt),
        entities: answerEntities,
        relationships: stringList(
          answerRaw.relationships,
          `${answerAt} "relationships"`,
          1,
        ),
        conditionalEntities,
      };
    });
    const answerValues = answers.map((answer) => answer.is);
    if (new Set(answerValues).size !== answerValues.length)
      err(`${candidateAt}: two answers have the same "is".`);
    if (type === "defined_where") {
      if (answers.length < 2 || answers.length > 3)
        err(
          `${candidateAt}: a "defined_where" candidate lists two ` +
            `or three answers from once, template and each.`,
        );
    } else if (
      allowedAnswers.length === 2 &&
      !allowedAnswers.every((value) => answerValues.includes(value))
    ) {
      err(
        `${candidateAt}: a "${type}" candidate lists both ` +
          `answers, ${allowedAnswers.join(" and ")}. A candidate ` +
          `exists only when both shapes are genuine.`,
      );
    }
    if (
      new Set(answers.map((answer) => key(answer.label))).size !==
      answers.length
    )
      err(`${candidateAt}: two answers have the same label.`);
    const signatures = answers.map((answer) =>
      [
        [...answer.entities].map(key).sort().join("|"),
        [...answer.relationships].map(key).sort().join("|"),
      ].join("::"),
    );
    if (new Set(signatures).size !== signatures.length)
      err(
        `${candidateAt}: two answers give the same entities and ` +
          `relationships. That is a naming choice, not a decision.`,
      );
    for (const name of entities) {
      const removedBy = answers.filter(
        (answer) =>
          !answer.entities.some((entity) => key(entity) === key(name)),
      );
      if (
        removedBy.length > 0 &&
        !answers.some((answer) =>
          answer.conditionalEntities.some(
            (entity) => key(entity) === key(name),
          ),
        )
      )
        err(
          `${candidateAt}: answer "${removedBy[0].is}" removes ` +
            `"${name}", but no answer marks it in ` +
            `"conditional_entities". An answer may remove only a ` +
            `named conditional shape entity, never silently ` +
            `reopen entity existence.`,
        );
    }
    for (const answer of answers) {
      for (const name of answer.conditionalEntities) {
        if (
          answers.every((other) =>
            other.entities.some((entity) => key(entity) === key(name)),
          )
        )
          err(
            `${candidateAt}: "${name}" is marked conditional but ` +
              `every answer keeps it. Conditional means it exists ` +
              `only under the answers that list it as conditional.`,
          );
      }
    }
    if (type === "one_or_split") {
      const one = answers.find((answer) => answer.is === "one");
      const split = answers.find((answer) => answer.is === "split");
      if (one && split && split.entities.length <= one.entities.length)
        err(
          `${candidateAt}: the "split" answer must list more ` +
            `entities than the "one" answer. Split across several ` +
            `entities, or it is not a one-or-split choice.`,
        );
    }
    return {
      id,
      topic: str(raw, "topic", candidateAt),
      type,
      feature: featureName,
      entities,
      materiality,
      materialityReason: str(raw, "materiality_reason", candidateAt),
      origin,
      answers,
    };
  });
  return {
    feature: featureName,
    type,
    result,
    ...(reason ? { reason } : {}),
    candidates,
  };
});
{
  const seenChecks = new Set<string>();
  for (const check of modelingChoiceChecks) {
    const id = `${key(check.feature)}|${check.type}`;
    if (seenChecks.has(id))
      err(
        `modeling_choice_checks lists feature "${check.feature}" ` +
          `type "${check.type}" twice. One check per feature and type.`,
      );
    seenChecks.add(id);
  }
  for (const feature of allFeatures) {
    for (const type of CHOICE_TYPES) {
      if (
        !modelingChoiceChecks.some(
          (check) =>
            key(check.feature) === key(feature.name) && check.type === type,
        )
      )
        err(
          `modeling_choice_checks has no "${type}" check for ` +
            `feature "${feature.name}". Every final feature records ` +
            `all four modeling-choice types: result ` +
            `"candidate_found" with candidates, or result "none" ` +
            `with a reason.`,
        );
    }
  }
  const seenCandidates = new Set<string>();
  for (const candidate of modelingChoiceChecks.flatMap(
    (check) => check.candidates,
  )) {
    if (seenCandidates.has(candidate.id))
      err(
        `modeling_choice_checks lists candidate id ` +
          `"${candidate.id}" twice. Candidate ids are unique; ` +
          `vendor answers reference them.`,
      );
    seenCandidates.add(candidate.id);
  }
}
const modelingChoiceCandidates = modelingChoiceChecks.flatMap(
  (check) => check.candidates,
);
const modelingCandidateById = new Map(
  modelingChoiceCandidates.map((candidate) => [candidate.id, candidate]),
);
// Process boundary cross-check. Every final candidate carries
// process evidence matching its classification. Same team and
// same records cannot be filed as neighboring only because a
// product sells the work separately or because it has its own
// lifecycle. Neighboring needs separate ownership, process, or
// system of record, or the user wants it split.
{
  const candidates = [
    ...allFeatures.map((f) => ({
      name: f.name,
      classification: f.optional ? "optional_feature" : "core_feature",
    })),
    ...neighboringDomains.map((d) => ({
      name: d.name,
      classification: "neighboring_domain",
    })),
  ];
  for (const candidate of candidates) {
    const fact = boundaryFactByKey.get(key(candidate.name));
    if (!fact) {
      err(
        `process boundary_facts has no process evidence for "${candidate.name}". ` +
          `Record the process before classifying candidate features.`,
      );
      continue;
    }
    if (fact.classification !== candidate.classification)
      err(
        `process boundary_facts ("${candidate.name}"): classification is ` +
          `"${fact.classification}" but the model classifies it as ` +
          `"${candidate.classification}".`,
      );
    const separate =
      fact.separateOwnership ||
      fact.separateProcess ||
      fact.separateSystemOfRecord ||
      fact.userWantsSplit;
    if (
      candidate.classification === "neighboring_domain" &&
      fact.sameTeam &&
      fact.sameRecords &&
      !fact.separateOwnership &&
      !fact.separateSystemOfRecord &&
      !fact.userWantsSplit
    )
      err(
        `process boundary_facts ("${candidate.name}"): same team and same records ` +
          `cannot be a neighboring domain only because products sell it separately ` +
          `or because it has its own lifecycle. Classify it as a feature, or record ` +
          `separate ownership, separate system of record, or that the user wants it split.`,
      );
    if (candidate.classification === "neighboring_domain" && !separate)
      err(
        `process boundary_facts ("${candidate.name}"): a neighboring domain needs ` +
          `separate ownership, separate process, separate system of record, or the ` +
          `user wants it split. Sold separately alone is not a process boundary.`,
      );
    if (
      candidate.classification !== "neighboring_domain" &&
      fact.userWantsSplit
    )
      err(
        `process boundary_facts ("${candidate.name}"): the user wants it split, so ` +
          `classify it as a neighboring domain, not as a feature in this domain.`,
      );
  }
  if (subsetScope) {
    for (const feature of allFeatures) {
      if (
        feature.subsetScope === "narrow" &&
        subsetScope.expansionGroups.some(
          (group) => key(group.name) === key(feature.name),
        )
      )
        err(
          `feature ("${feature.name}"): wider-domain expansion work ` +
            `is modeled as a narrow feature. Keep it in scenario ` +
            `subset expansion_groups until the expansion pass.`,
        );
    }
    for (const entity of allEntities) {
      const feature = featureByKey.get(key(entity.feature));
      if (
        feature?.subsetScope === "narrow" &&
        subsetScope.expansionGroups.some(
          (group) => key(group.name) === key(entity.name),
        )
      )
        err(
          `entity ("${entity.name}"): wider-domain expansion work ` +
            `is modeled inside narrow feature "${feature.name}". ` +
            `Keep it in scenario subset expansion_groups until the ` +
            `expansion pass.`,
        );
    }
  }
  for (const fact of boundaryFacts) {
    if (
      subsetScope?.expansionGroups.some(
        (group) => key(group.name) === key(fact.candidate),
      )
    )
      err(
        `process boundary_facts ("${fact.candidate}") treats an ` +
          `unmodeled expansion group as a boundary candidate. ` +
          `Expansion groups get no boundary fact, feature, entity ` +
          `or question before the expansion pass.`,
      );
    else if (!candidates.some((c) => key(c.name) === key(fact.candidate)))
      err(
        `process boundary_facts ("${fact.candidate}") names no final feature or ` +
          `neighboring domain. Every boundary candidate must be accounted for.`,
      );
  }
  // Every request-named job or thing is accounted for in the
  // process record, by step, record, records-together group, or
  // boundary candidate. A request name cannot enter only as a
  // product-category label.
  const processNames = new Set<string>();
  const addProcessName = (name: string) => processNames.add(key(name));
  addProcessName(processDomain.name);
  for (const actor of processActors) addProcessName(actor.name);
  for (const step of processSteps) {
    addProcessName(step.name);
    addProcessName(step.lifecycle);
    for (const record of step.records) addProcessName(record);
  }
  for (const group of processRecordsTogether)
    for (const record of group.records) addProcessName(record);
  for (const handoff of processHandoffs) {
    addProcessName(handoff.name);
    addProcessName(handoff.record);
  }
  for (const fact of boundaryFacts) addProcessName(fact.candidate);
  for (const name of named) {
    if (!processNames.has(key(name)))
      err(
        `process does not account for request-named "${name}". Record it in a ` +
          `process step, its records, a records_together group, a handoff, or ` +
          `boundary_facts before classifying features.`,
      );
  }
}
const additionsBySource: Record<
  string,
  { features: number; entities: number; neighboring_domains: number; total: number }
> = {};
const countAddition = (
  source: string | undefined,
  kind: "features" | "entities" | "neighboring_domains",
) => {
  const name = source ?? "";
  additionsBySource[name] ??= {
    features: 0,
    entities: 0,
    neighboring_domains: 0,
    total: 0,
  };
  additionsBySource[name][kind] += 1;
  additionsBySource[name].total += 1;
};
for (const f of addedFeatures) countAddition(f.source, "features");
for (const e of addedEntities) countAddition(e.source, "entities");
for (const d of addedNeighbors) countAddition(d.source, "neighboring_domains");

const memoryVendors = arr("memory_vendors").map((o, i) =>
  str(o, "name", `memory_vendors entry ${i + 1}`),
);
const dupCheck = (names: string[], section: string) => {
  const seen = new Set<string>();
  for (const n of names) {
    if (seen.has(key(n))) err(`"${section}" lists "${n}" twice.`);
    seen.add(key(n));
  }
};
dupCheck(memoryFeatures.map((f) => f.name), "memory_features");
dupCheck(
  memoryNeighboringDomains.map((d) => d.name),
  "neighboring_domains",
);
dupCheck(memoryEntities.map((e) => e.name), "memory_entities");
dupCheck(allFeatures.map((f) => f.name), "final model features");
dupCheck(
  neighboringDomains.map((d) => d.name),
  "final model neighboring domains",
);
dupCheck(allEntities.map((e) => e.name), "final model entities");
for (const d of neighboringDomains) {
  if (featureByKey.has(key(d.name)))
    err(
      `"${d.name}" is listed as both a feature and a neighboring ` +
        `domain in the final model. Classify each candidate job once.`,
    );
}
if (allFeatures.filter((f) => !f.optional).length !== 1)
  err(
    `the final model must hold exactly one core feature ` +
      `(optional false); it holds ${allFeatures.filter((f) => !f.optional).length}.`,
  );
// Defining entities must exist in the final model and belong to
// their feature. Whether they sort as entities is checked after
// classifications, because a request classification can name an
// added thing and the request wins over the band sort.
for (const f of allFeatures) {
  for (const defining of f.definingEntities) {
    const entity = entityByKey.get(key(defining));
    if (!entity)
      err(
        `feature ("${f.name}"): defining entity "${defining}" is ` +
          `not listed in memory_entities or reconciliation ` +
          `additions entities. An added feature without defining ` +
          `entities does not exist.`,
      );
    else if (key(entity.feature) !== key(f.name))
      err(
        `feature ("${f.name}"): defining entity "${defining}" ` +
          `belongs to feature "${entity.feature}", not this feature.`,
      );
  }
}
// A feature without entities does not exist. Lists and platform
// labels inside it do not save it: at least one thing must sort
// as an entity by the band rule, be a shared reference entity,
// or be named by the request, which wins over the band sort.
const sortedAsForEntity = (
  e: EntityDef,
  requestNamedThingKeys: Set<string>,
): "entity" | "list" | "platform" => {
  if (e.sharedReference) return "entity";
  if (requestNamedThingKeys.has(key(e.name))) return "entity";
  if (e.bands.fields === "own_fields") return "entity";
  if (e.bands.size === "more_than_20") return "platform";
  if (e.bands.addedBy === "users") return "entity";
  return "list";
};
const validateFeatureEntities = (requestNamedThingKeys: Set<string>) => {
  for (const f of allFeatures) {
    const inside = allEntities.filter(
      (e) => key(e.feature) === key(f.name),
    );
    const entities = inside.filter(
      (e) => sortedAsForEntity(e, requestNamedThingKeys) === "entity",
    );
    if (entities.length === 0)
      err(
        `feature ("${f.name}"): feature has no entities. A ` +
          `feature without entities does not exist; list its ` +
          `entities in memory_entities or reconciliation ` +
          `additions entities, or drop the feature.`,
      );
    for (const defining of f.definingEntities) {
      const entity = entityByKey.get(key(defining));
      if (
        entity &&
        key(entity.feature) === key(f.name) &&
        sortedAsForEntity(entity, requestNamedThingKeys) !== "entity"
      )
        err(
          `feature ("${f.name}"): defining entity "${defining}" ` +
            `does not sort as an entity. A defining entity is an ` +
            `entity whenever its feature is chosen.`,
        );
    }
  }
};
if (
  subsetScope?.scopeAnswer === "selected_parts" &&
  subsetScope.expansionPass === "complete"
) {
  for (const selected of subsetScope.selectedExpansionGroups) {
    if (
      !allFeatures.some(
        (feature) =>
          feature.subsetScope === "expansion" &&
          key(feature.expansionGroup ?? "") === key(selected),
      )
    )
      err(
        `scenario subset: selected expansion group "${selected}" ` +
          `has no modeled expansion feature, although ` +
          `expansion_pass is "complete". The expansion pass must ` +
          `model selected parts as features and entities before ` +
          `build.`,
      );
  }
}
dupCheck(memoryVendors, "memory_vendors");
if (memoryVendors.length === 0 && scenarioPrimary !== "jtbd")
  err(`"memory_vendors" is empty.`);
if (scenarioPrimary === "jtbd" && jtbdScope) {
  for (const vendor of memoryVendors) {
    if (
      !jtbdScope.adjacentEvidence.some(
        (evidence) =>
          key(evidence.name) === key(vendor) &&
          evidence.kind !== "process_guide",
      )
    )
      err(
        `memory_vendors names "${vendor}", but scenario jtbd ` +
          `adjacent_evidence does not label it as an adjacent product ` +
          `or adjacent category. A job to be done has no forced ` +
          `leading-product set.`,
      );
  }
}

// Vendor verification path. It must cover every memory vendor once.
// A vendor search found that memory never named has no path here;
// adding it to memory_vendors after the fact would rewrite the
// memory section, so it is an error, not a silent addition.
const verification = arr("vendor_verification").map((o, i) => {
  const at = `vendor_verification entry ${i + 1}`;
  return {
    name: str(o, "name", at),
    exists: bool(o, "exists", at),
    currentName: str(o, "current_name", at, false) || undefined,
    url: str(o, "url", at),
    note: str(o, "note", at, false) || undefined,
  };
});
dupCheck(verification.map((v) => v.name), "vendor_verification");
for (const name of memoryVendors) {
  if (!verification.some((v) => key(v.name) === key(name)))
    err(`vendor_verification has no entry for memory vendor "${name}".`);
}
for (const v of verification) {
  if (!memoryVendors.some((n) => key(n) === key(v.name)))
    err(
      `vendor_verification names "${v.name}", which memory_vendors does not. ` +
        `Search adds vendors only by a new memory path, never by editing this section.`,
    );
}
// Display name per memory vendor name, and the verified vendor list.
const displayOf = new Map<string, string>();
const droppedVendors: { name: string; note?: string }[] = [];
for (const v of verification) {
  if (v.exists) displayOf.set(key(v.name), v.currentName ?? v.name);
  else droppedVendors.push({ name: v.name, ...(v.note ? { note: v.note } : {}) });
}
const vendors = memoryVendors
  .filter((n) => displayOf.has(key(n)))
  .map((n) => displayOf.get(key(n))!);
if (vendors.length === 0 && scenarioPrimary !== "jtbd")
  err("No vendor survived verification; there is nothing to aggregate.");
// Resolve a vendor reference written as memory name or current name.
const resolveVendor = (name: string): string | undefined => {
  if (displayOf.has(key(name))) return displayOf.get(key(name));
  return vendors.find((v) => key(v) === key(name));
};
const isDroppedVendor = (name: string): boolean =>
  droppedVendors.some((v) => key(v.name) === key(name));

// Per-vendor entities path.
type VendorObject = { object: string; thing: string | null; kind: string };
const vendorEntities: { vendor: string; url: string; objects: VendorObject[] }[] =
  [];
for (const [i, o] of arr("vendor_entities").entries()) {
  const at = `vendor_entities entry ${i + 1}`;
  const rawVendor = str(o, "vendor", at);
  const url = str(o, "url", at);
  const vendor = resolveVendor(rawVendor);
  if (!vendor) {
    if (isDroppedVendor(rawVendor)) {
      warnings.push(
        `vendor_entities for "${rawVendor}" ignored: verification dropped that vendor.`,
      );
      continue;
    }
    err(`${at}: vendor "${rawVendor}" is not a verified vendor.`);
    continue;
  }
  if (vendorEntities.some((e) => e.vendor === vendor)) {
    err(`vendor_entities has two entries for "${vendor}"; one path per vendor.`);
    continue;
  }
  const objects: VendorObject[] = [];
  if (!Array.isArray(o.objects)) {
    err(`${at}: "objects" must be an array.`);
  } else {
    for (const [j, raw] of (o.objects as unknown[]).entries()) {
      const oat = `${at} object ${j + 1}`;
      if (!isObj(raw)) {
        err(`${oat} must be an object.`);
        continue;
      }
      const object = str(raw, "object", oat);
      const kind = low(raw.kind);
      if (!KINDS.includes(kind))
        err(`${oat}: "kind" must be one of ${KINDS.join(", ")}.`);
      let thing: string | null = null;
      if (raw.thing !== null && raw.thing !== undefined) {
        if (typeof raw.thing === "string" && raw.thing.trim())
          thing = raw.thing.trim();
        else err(`${oat}: "thing" must be a thing name or null.`);
      }
      objects.push({ object, thing, kind });
    }
  }
  vendorEntities.push({ vendor, url, objects });
}
for (const v of vendors) {
  if (!vendorEntities.some((e) => e.vendor === v))
    warnings.push(
      `No vendor_entities entry for "${v}": it counts as absent for every thing.`,
    );
}

// Closure classifications. Every input and flow needs exactly
// one explicit classification. Every vendor object is accounted
// for: platform and detail objects are classified by their
// kind, entity and list objects mapped to a final memory or
// added thing are classified by that mapping, and every other
// entity or list object needs an explicit classification, by
// vendor thing or by vendor object. A distinct vendor-only
// thing needs a vendor_thing classification, or a vendor_object
// classification for every one of its objects. Duplicate
// explicit and automatic coverage is an error. Leftovers are
// errors naming each one, so an input or vendor object
// cannot vanish while completeness says complete.
type FeatureTest = {
  ownJob: string;
  users: string;
  lifecycle: string;
  canLeaveOutWhole: boolean;
  definingEntityCandidate: string;
};
type Justification = {
  whyNotFeatureOrEntity?: string;
  whyNotNeighboringDomain?: string;
  ownership?: string;
  separateVendorsOrSystemOfRecord?: string;
  featureTest?: FeatureTest;
  neighboringDomain?: string;
  boundaryRecord?: string;
  handoff?: string;
};
type SubjectRef = {
  display: string;
  name: string;
  inputIndices: number[];
  flowIndices: number[];
  vendorThingKey?: string;
  vendorObjectIndices: number[];
};
type Classification = {
  index: number;
  subjectType: string;
  subjects: SubjectRef[];
  outcome: string;
  targetRaw?: string;
  featureRaw?: string;
  reason: string;
  justificationRaw?: Obj;
  justification?: Justification;
  targetKind?: string;
  targetName?: string;
};
const vendorObjectsFlat = vendorEntities.flatMap((entry) =>
  entry.objects.map((o) => ({
    vendor: entry.vendor,
    url: entry.url,
    object: o.object,
    thing: o.thing,
    kind: o.kind,
    index: -1,
  })),
);
vendorObjectsFlat.forEach((o, i) => {
  o.index = i;
});
const isFinalThingName = (name: string | null): boolean =>
  name !== null && entityByKey.has(key(name));
const vendorObjectAuto = (o: (typeof vendorObjectsFlat)[number]): boolean =>
  o.kind === "platform" ||
  o.kind === "detail" ||
  ((o.kind === "entity" || o.kind === "list") && isFinalThingName(o.thing));
type VendorOnlyThing = {
  name: string;
  thingKey: string;
  objects: typeof vendorObjectsFlat;
  vendors: string[];
};
const vendorOnlyByKey = new Map<string, VendorOnlyThing>();
for (const o of vendorObjectsFlat) {
  if (o.kind !== "entity" && o.kind !== "list") continue;
  if (o.thing !== null && isFinalThingName(o.thing)) continue;
  const name = o.thing ?? o.object;
  const thingKey = key(name);
  const entry = vendorOnlyByKey.get(thingKey) ?? {
    name,
    thingKey,
    objects: [],
    vendors: [],
  };
  entry.objects.push(o);
  if (!entry.vendors.includes(o.vendor)) entry.vendors.push(o.vendor);
  vendorOnlyByKey.set(thingKey, entry);
}
const classifications: Classification[] = [];
const inputCoverage = new Map<number, Classification>();
const flowCoverage = new Map<number, Classification>();
const vendorThingCoverage = new Map<string, Classification>();
const vendorObjectCoverage = new Map<number, Classification>();
const coverOnce = <K,>(
  map: Map<K, Classification>,
  id: K,
  classification: Classification,
  display: string,
) => {
  const existing = map.get(id);
  if (existing)
    err(
      `reconciliation classifications entry ${classification.index + 1}: ` +
        `${display} is already classified by entry ${existing.index + 1}. ` +
        `Each subject has exactly one classification.`,
    );
  else map.set(id, classification);
};
for (const [i, o] of arrFrom(
  reconciliation.classifications,
  "reconciliation classifications",
).entries()) {
  const at = `reconciliation classifications entry ${i + 1}`;
  const subjectType = low(o.subject_type);
  if (!SUBJECT_TYPES.includes(subjectType))
    err(`${at}: "subject_type" must be one of ${SUBJECT_TYPES.join(", ")}.`);
  const outcome = low(o.outcome);
  if (!OUTCOMES.includes(outcome))
    err(`${at}: "outcome" must be one of ${OUTCOMES.join(", ")}.`);
  const classification: Classification = {
    index: i,
    subjectType,
    subjects: [],
    outcome,
    targetRaw: str(o, "target", at, false) || undefined,
    featureRaw: str(o, "feature", at, false) || undefined,
    reason: str(o, "reason", at),
    justificationRaw: isObj(o.justification) ? o.justification : undefined,
  };
  if ("justification" in o && !isObj(o.justification))
    err(`${at}: "justification" must be an object.`);
  if ("target" in o && o.target !== null && !classification.targetRaw)
    err(`${at}: "target" must be a non-empty string when present.`);
  // Subjects: one "subject", a grouped "subjects" array, or
  // "vendor" plus "object" for one vendor object. Grouping is
  // allowed; each subject still has exactly one classification.
  let subjectRaws: unknown[] = [];
  if ("subjects" in o) {
    if (!Array.isArray(o.subjects) || o.subjects.length === 0)
      err(`${at}: "subjects" must be a non-empty array.`);
    else subjectRaws = o.subjects;
    if ("subject" in o)
      err(`${at}: name subjects in "subject" or "subjects", not both.`);
  } else if (subjectType === "vendor_object" && ("vendor" in o || "object" in o)) {
    subjectRaws = [{ vendor: o.vendor, object: o.object }];
  } else if ("subject" in o) {
    subjectRaws = [o.subject];
  } else {
    err(
      `${at}: missing "subject" or "subjects"` +
        (subjectType === "vendor_object" ? `, or "vendor" and "object".` : "."),
    );
  }
  for (const raw of subjectRaws) {
    const subject: SubjectRef = {
      display: "",
      name: "",
      inputIndices: [],
      flowIndices: [],
      vendorObjectIndices: [],
    };
    if (subjectType === "vendor_object") {
      if (!isObj(raw)) {
        err(
          `${at}: a vendor_object subject must be an object with ` +
            `"vendor" and "object".`,
        );
        continue;
      }
      const rawVendor = str(raw, "vendor", at);
      const objectName = str(raw, "object", at);
      subject.name = objectName;
      subject.display = `vendor object "${objectName}" from "${rawVendor}"`;
      const vendor = resolveVendor(rawVendor);
      if (!vendor) {
        err(
          `${at}: vendor "${rawVendor}" is not a verified vendor, ` +
            `so its objects cannot be classified here.`,
        );
        continue;
      }
      const matches = vendorObjectsFlat.filter(
        (entry) =>
          entry.vendor === vendor && key(entry.object) === key(objectName),
      );
      if (matches.length === 0) {
        err(
          `${at}: unknown vendor object "${objectName}" from ` +
            `"${vendor}". No checked page listed it.`,
        );
        continue;
      }
      for (const match of matches) {
        subject.vendorObjectIndices.push(match.index);
        if (vendorObjectAuto(match))
          err(
            `${at}: ${subject.display} is already classified ` +
              `automatically by its kind "${match.kind}"` +
              (match.thing ? ` and mapping to "${match.thing}"` : "") +
              `. Duplicate explicit and automatic coverage is an error.`,
          );
        coverOnce(
          vendorObjectCoverage,
          match.index,
          classification,
          subject.display,
        );
      }
    } else {
      let subjectName = "";
      let subjectSource = "";
      if (typeof raw === "string" && raw.trim()) subjectName = raw.trim();
      else if (isObj(raw)) {
        subjectName = str(raw, "name", at);
        subjectSource = str(raw, "source", at, false);
      } else {
        err(`${at}: every subject must be a name or an object with "name".`);
        continue;
      }
      subject.name = subjectName;
      if (subjectType === "input") {
        subject.display = subjectSource
          ? `input "${subjectName}" from source "${subjectSource}"`
          : `input "${subjectName}"`;
        const matches = inputs
          .map((input, index) => ({ input, index }))
          .filter(
            ({ input }) =>
              key(input.name) === key(subjectName) &&
              (!subjectSource || key(input.source) === key(subjectSource)),
          );
        if (matches.length === 0) {
          err(`${at}: unknown ${subject.display}. It is not in "inputs".`);
          continue;
        }
        for (const { index } of matches) {
          subject.inputIndices.push(index);
          coverOnce(
            inputCoverage,
            index,
            classification,
            `input "${inputs[index].name}" from source "${inputs[index].source}"`,
          );
        }
      } else if (subjectType === "flow") {
        subject.display = `flow "${subjectName}"`;
        const index = flows.findIndex((f) => key(f.name) === key(subjectName));
        if (index < 0) {
          err(`${at}: unknown ${subject.display}. It is not in "flows".`);
          continue;
        }
        subject.flowIndices.push(index);
        coverOnce(flowCoverage, index, classification, subject.display);
      } else if (subjectType === "vendor_thing") {
        subject.display = `vendor-only thing "${subjectName}"`;
        const entry = vendorOnlyByKey.get(key(subjectName));
        if (!entry) {
          if (entityByKey.has(key(subjectName)))
            err(
              `${at}: "${subjectName}" is a thing in the final model, ` +
                `so vendor objects mapped to it are already classified ` +
                `automatically. Duplicate explicit and automatic ` +
                `coverage is an error.`,
            );
          else
            err(
              `${at}: unknown vendor-only thing "${subjectName}". No ` +
                `checked vendor object needs that classification.`,
            );
          continue;
        }
        subject.name = entry.name;
        subject.vendorThingKey = entry.thingKey;
        coverOnce(
          vendorThingCoverage,
          entry.thingKey,
          classification,
          subject.display,
        );
      } else {
        continue;
      }
    }
    classification.subjects.push(subject);
  }
  classifications.push(classification);
}
// A vendor_thing classification covers every object mapped to
// that thing. A vendor_object classification for one of those
// objects as well is duplicate coverage.
for (const entry of vendorOnlyByKey.values()) {
  const thingClassification = vendorThingCoverage.get(entry.thingKey);
  if (!thingClassification) continue;
  for (const o of entry.objects) {
    const objectClassification = vendorObjectCoverage.get(o.index);
    if (objectClassification)
      err(
        `reconciliation classifications entry ${objectClassification.index + 1}: ` +
          `vendor object "${o.object}" from "${o.vendor}" is already ` +
          `classified by the vendor_thing classification for ` +
          `"${entry.name}" in entry ${thingClassification.index + 1}. ` +
          `Each subject has exactly one classification.`,
      );
  }
}
// Request naming in the final model. The request may name an
// added feature, thing or neighboring domain. A request input
// classified as a synonym, existing or added thing or feature,
// shared reference, list, boundary record or neighboring
// internal also names its target, so the target counts as
// request named and no request-only leftover is created.
const requestNamedThingKeys = new Set<string>();
const requestNamedFeatureKeys = new Set<string>();
const requestNamedNeighborKeys = new Set<string>();
const requestOrderByKey = new Map<string, number>();
named.forEach((name, index) => {
  const entity = entityByKey.get(key(name));
  if (entity) requestNamedThingKeys.add(key(entity.name));
  const feature = featureByKey.get(key(name));
  if (feature) requestNamedFeatureKeys.add(key(feature.name));
  const neighbor = neighboringByKey.get(key(name));
  if (neighbor) requestNamedNeighborKeys.add(key(neighbor.name));
  if (!requestOrderByKey.has(key(name)))
    requestOrderByKey.set(key(name), index);
});
for (const classification of classifications) {
  if (classification.subjectType !== "input" || !classification.targetRaw)
    continue;
  const isRequest = classification.subjects.some(
    (subject) =>
      subject.inputIndices.some(
        (index) => key(inputs[index].source) === "request",
      ) || named.some((name) => key(name) === key(subject.name)),
  );
  if (!isRequest) continue;
  const target = classification.targetRaw;
  if (
    [
      "synonym",
      "existing_thing",
      "added_thing",
      "shared_reference",
      "list",
      "boundary_record",
    ].includes(classification.outcome) &&
    entityByKey.has(key(target))
  )
    requestNamedThingKeys.add(key(target));
  if (
    ["synonym", "existing_feature", "added_feature"].includes(
      classification.outcome,
    ) &&
    featureByKey.has(key(target))
  )
    requestNamedFeatureKeys.add(key(target));
  if (
    ["synonym", "neighboring_internal", "added_neighboring_domain"].includes(
      classification.outcome,
    ) &&
    neighboringByKey.has(key(target))
  )
    requestNamedNeighborKeys.add(key(target));
}
validateFeatureEntities(requestNamedThingKeys);

// Target and justification validation. The script checks the
// shape deterministically. Neighboring internal, rejected,
// synonym, detail and boundary record classifications must say
// why the subject is not a feature or entity in this domain,
// with ownership, separate vendors or system of record, and a
// feature test: own job, users, lifecycle, whether it can be
// left out whole, and a defining entity candidate. Neighboring
// internal and rejected must also say why the subject is not a
// neighboring domain of its own. The plain exceptions are a
// synonym for a vendor and a rejected vendor hint, which could
// not be a thing or feature. Neighboring internal is not a
// dumping ground: it must name the neighboring domain, the
// boundary record this domain keeps, the handoff, and outside
// ownership. Boundary record must name its thing, its feature
// and the handoff.
const vendorTargetName = (name: string): string | undefined => {
  const verified = resolveVendor(name);
  if (verified) return verified;
  return memoryVendors.find((vendor) => key(vendor) === key(name));
};
for (const classification of classifications) {
  const at = `reconciliation classifications entry ${classification.index + 1}`;
  const subjectsLabel =
    classification.subjects.map((s) => s.display).join(", ") || "no subject";
  const target = classification.targetRaw;
  const needTarget = () => {
    if (!target)
      err(
        `${at} (${subjectsLabel}): outcome "${classification.outcome}" ` +
          `needs a "target".`,
      );
    return target;
  };
  const setTarget = (kind: string, name: string) => {
    classification.targetKind = kind;
    classification.targetName = name;
  };
  switch (classification.outcome) {
    case "existing_feature": {
      const name = needTarget();
      const feature = name ? featureByKey.get(key(name)) : undefined;
      if (name && !feature)
        err(`${at} (${subjectsLabel}): unknown target feature "${name}".`);
      if (feature) setTarget("feature", feature.name);
      break;
    }
    case "existing_thing": {
      const name = needTarget();
      const entity = name ? memoryEntityByKey.get(key(name)) : undefined;
      if (name && !entity)
        err(
          `${at} (${subjectsLabel}): unknown target memory thing "${name}". ` +
            `Use added_thing for a reconciliation addition.`,
        );
      if (entity) setTarget("thing", entity.name);
      break;
    }
    case "added_feature": {
      const name = needTarget();
      const feature = name ? addedFeatureByKey.get(key(name)) : undefined;
      if (name && !feature)
        err(
          `${at} (${subjectsLabel}): unknown target added feature "${name}". ` +
            `Add it in reconciliation additions features first.`,
        );
      if (feature) setTarget("feature", feature.name);
      break;
    }
    case "added_thing": {
      const name = needTarget();
      const entity = name ? addedEntityByKey.get(key(name)) : undefined;
      if (name && !entity)
        err(
          `${at} (${subjectsLabel}): unknown target added thing "${name}". ` +
            `Add it in reconciliation additions entities first.`,
        );
      if (entity) setTarget("thing", entity.name);
      break;
    }
    case "added_neighboring_domain": {
      const name = needTarget();
      const neighbor = name ? addedNeighborByKey.get(key(name)) : undefined;
      if (name && !neighbor)
        err(
          `${at} (${subjectsLabel}): unknown target added neighboring ` +
            `domain "${name}". Add it in reconciliation additions ` +
            `neighboring_domains first, with job, boundary, handoff, ` +
            `source and reason.`,
        );
      if (neighbor) setTarget("neighboring_domain", neighbor.name);
      break;
    }
    case "synonym": {
      const name = needTarget();
      if (name) {
        const feature = featureByKey.get(key(name));
        const entity = entityByKey.get(key(name));
        const neighbor = neighboringByKey.get(key(name));
        const vendor = vendorTargetName(name);
        if (entity) setTarget("thing", entity.name);
        else if (feature) setTarget("feature", feature.name);
        else if (neighbor) setTarget("neighboring_domain", neighbor.name);
        else if (vendor) setTarget("vendor", vendor);
        else
          err(
            `${at} (${subjectsLabel}): unknown synonym target "${name}". ` +
              `Name a final feature, thing, neighboring domain or vendor.`,
          );
      }
      break;
    }
    case "expansion_group": {
      const name = needTarget();
      const group = name
        ? subsetScope?.expansionGroups.find(
            (candidate) => key(candidate.name) === key(name),
          )
        : undefined;
      if (!subsetScope)
        err(
          `${at} (${subjectsLabel}): outcome "expansion_group" ` +
            `belongs only to subset_of_saas_domain research.`,
        );
      else if (name && !group)
        err(
          `${at} (${subjectsLabel}): unknown target expansion ` +
            `group "${name}". Name a group in scenario subset ` +
            `expansion_groups.`,
        );
      else if (
        group &&
        subsetScope.expansionPass === "complete" &&
        (subsetScope.scopeAnswer === "full_domain" ||
          subsetScope.selectedExpansionGroups.some(
            (selected) => key(selected) === key(group.name),
          ))
      )
        err(
          `${at} (${subjectsLabel}): expansion group "${group.name}" ` +
            `was chosen and the expansion pass is complete, so ` +
            `classify this subject against the modeled expansion ` +
            `feature or entity, not the unmodeled group.`,
        );
      if (group) setTarget("expansion_group", group.name);
      break;
    }
    case "shared_reference": {
      const name = needTarget();
      const entity = name ? entityByKey.get(key(name)) : undefined;
      if (name && !entity)
        err(`${at} (${subjectsLabel}): unknown target thing "${name}".`);
      else if (entity && !entity.sharedReference)
        err(
          `${at} (${subjectsLabel}): target "${entity.name}" is not a ` +
            `shared reference entity in the final model.`,
        );
      if (entity) setTarget("thing", entity.name);
      break;
    }
    case "neighboring_internal": {
      const name = needTarget();
      const neighbor = name ? neighboringByKey.get(key(name)) : undefined;
      if (name && !neighbor)
        err(
          `${at} (${subjectsLabel}): unknown target neighboring domain "${name}".`,
        );
      if (neighbor) setTarget("neighboring_domain", neighbor.name);
      break;
    }
    case "boundary_record": {
      const name = needTarget();
      const entity = name ? entityByKey.get(key(name)) : undefined;
      if (name && !entity)
        err(`${at} (${subjectsLabel}): unknown target thing "${name}".`);
      if (entity) {
        setTarget("thing", entity.name);
        if (!classification.featureRaw)
          err(
            `${at} (${subjectsLabel}): outcome "boundary_record" needs ` +
              `"feature" naming "${entity.feature}", the feature that ` +
              `holds "${entity.name}".`,
          );
        else if (key(classification.featureRaw) !== key(entity.feature))
          err(
            `${at} (${subjectsLabel}): "feature" names ` +
              `"${classification.featureRaw}" but boundary record ` +
              `"${entity.name}" belongs to feature "${entity.feature}".`,
          );
      }
      break;
    }
    case "detail":
    case "platform_label": {
      if (target) {
        const entity = entityByKey.get(key(target));
        if (!entity)
          err(
            `${at} (${subjectsLabel}): unknown target thing "${target}" ` +
              `for outcome "${classification.outcome}".`,
          );
        else setTarget("thing", entity.name);
      }
      break;
    }
    case "list": {
      const name = needTarget();
      const entity = name ? entityByKey.get(key(name)) : undefined;
      if (name && !entity)
        err(`${at} (${subjectsLabel}): unknown target thing "${name}".`);
      else if (
        entity &&
        sortedAsForEntity(entity, requestNamedThingKeys) !== "list"
      )
        err(
          `${at} (${subjectsLabel}): target "${entity.name}" does not ` +
            `sort as a list in the final model.`,
        );
      if (entity) setTarget("thing", entity.name);
      break;
    }
    case "existing_vendor": {
      const name = needTarget();
      const vendor = name ? vendorTargetName(name) : undefined;
      if (name && !vendor)
        err(
          `${at} (${subjectsLabel}): unknown target vendor "${name}". ` +
            `Name a memory or verified vendor.`,
          );
      if (vendor) setTarget("vendor", vendor);
      break;
    }
    case "rejected": {
      if (target)
        err(
          `${at} (${subjectsLabel}): outcome "rejected" takes no ` +
            `"target"; the reason says why it is rejected.`,
        );
      break;
    }
    default:
      break;
  }
  if (
    classification.featureRaw &&
    classification.outcome === "expansion_group"
  )
    err(
      `${at} (${subjectsLabel}): outcome "expansion_group" takes no ` +
        `"feature". The group is unmodeled scope, not a feature.`,
    );
  if (classification.featureRaw && classification.outcome !== "boundary_record") {
    const feature = featureByKey.get(key(classification.featureRaw));
    if (!feature)
      err(
        `${at} (${subjectsLabel}): "feature" names unknown feature ` +
          `"${classification.featureRaw}".`,
      );
    else if (
      classification.targetKind === "thing" &&
      classification.targetName
    ) {
      const entity = entityByKey.get(key(classification.targetName));
      if (entity && key(entity.feature) !== key(feature.name))
        err(
          `${at} (${subjectsLabel}): "feature" names "${feature.name}" ` +
            `but target "${entity.name}" belongs to feature ` +
            `"${entity.feature}".`,
        );
    } else if (
      classification.targetKind === "feature" &&
      classification.targetName &&
      key(classification.targetName) !== key(feature.name)
    )
      err(
        `${at} (${subjectsLabel}): "feature" names "${feature.name}" ` +
          `but target feature is "${classification.targetName}".`,
      );
  }
  const justificationOutcomes = [
    "neighboring_internal",
    "rejected",
    "synonym",
    "detail",
    "boundary_record",
  ];
  const rejectedNamedProduct =
    classification.outcome === "rejected" &&
    classification.subjectType === "input" &&
    classification.subjects.length > 0 &&
    classification.subjects.every((subject) =>
      subject.inputIndices.every((index) =>
        ["user_named_product"].includes(
          key(inputs[index].source).replace(/ /g, "_"),
        ),
      ),
    );
  const synonymVendor =
    classification.outcome === "synonym" &&
    classification.targetKind === "vendor";
  const needsJustification =
    justificationOutcomes.includes(classification.outcome) &&
    !rejectedNamedProduct &&
    !synonymVendor;
  const raw = classification.justificationRaw;
  if (needsJustification && !raw) {
    err(
      `${at} (${subjectsLabel}): outcome "${classification.outcome}" ` +
        `needs a structured "justification" with ` +
        `"why_not_feature_or_entity", "ownership", ` +
        `"separate_vendors_or_system_of_record" and "feature_test"` +
        (classification.outcome === "neighboring_internal"
          ? `, plus "neighboring_domain", "boundary_record" and "handoff".`
          : classification.outcome === "boundary_record"
            ? `, plus "boundary_record" and "handoff".`
            : "."),
    );
    continue;
  }
  if (!raw) continue;
  const justification: Justification = {
    whyNotFeatureOrEntity:
      str(raw, "why_not_feature_or_entity", at, false) || undefined,
    whyNotNeighboringDomain:
      str(raw, "why_not_neighboring_domain", at, false) || undefined,
    ownership: low(raw.ownership) || undefined,
    separateVendorsOrSystemOfRecord:
      str(raw, "separate_vendors_or_system_of_record", at, false) ||
      undefined,
    neighboringDomain:
      str(raw, "neighboring_domain", at, false) || undefined,
    boundaryRecord: str(raw, "boundary_record", at, false) || undefined,
    handoff: str(raw, "handoff", at, false) || undefined,
  };
  if (isObj(raw.feature_test)) {
    const test = raw.feature_test;
    justification.featureTest = {
      ownJob: str(test, "own_job", `${at} justification feature_test`, false),
      users: str(test, "users", `${at} justification feature_test`, false),
      lifecycle: str(
        test,
        "lifecycle",
        `${at} justification feature_test`,
        false,
      ),
      canLeaveOutWhole:
        typeof test.can_leave_out_whole === "boolean"
          ? test.can_leave_out_whole
          : false,
      definingEntityCandidate: str(
        test,
        "defining_entity_candidate",
        `${at} justification feature_test`,
        false,
      ),
    };
    if (typeof test.can_leave_out_whole !== "boolean")
      err(
        `${at} (${subjectsLabel}): justification feature_test ` +
          `"can_leave_out_whole" must be true or false.`,
      );
  }
  classification.justification = justification;
  if (!needsJustification) {
    if (
      justification.boundaryRecord &&
      !entityByKey.has(key(justification.boundaryRecord))
    )
      err(
        `${at} (${subjectsLabel}): justification "boundary_record" ` +
          `names unknown final thing "${justification.boundaryRecord}".`,
      );
    continue;
  }
  if (!justification.whyNotFeatureOrEntity)
    err(
      `${at} (${subjectsLabel}): justification needs ` +
        `"why_not_feature_or_entity" in plain words.`,
    );
  if (!justification.ownership || !OWNERSHIP.includes(justification.ownership))
    err(
      `${at} (${subjectsLabel}): justification "ownership" must be ` +
        `one of ${OWNERSHIP.join(", ")}.`,
    );
  if (!justification.separateVendorsOrSystemOfRecord)
    err(
      `${at} (${subjectsLabel}): justification needs ` +
        `"separate_vendors_or_system_of_record", or "none" when ` +
        `there are none. Separate vendors or a separate system ` +
        `of record point to a neighboring domain of its own.`,
    );
  if (
    (classification.outcome === "neighboring_internal" ||
      classification.outcome === "rejected") &&
    !justification.whyNotNeighboringDomain
  )
    err(
      `${at} (${subjectsLabel}): justification needs ` +
        `"why_not_neighboring_domain" in plain words. Neighboring ` +
        `internal and rejected must say why the subject is ` +
        `neither a feature in this domain nor a neighboring ` +
        `domain of its own.`,
    );
  if (!justification.featureTest)
    err(
      `${at} (${subjectsLabel}): justification needs "feature_test" ` +
        `with "own_job", "users", "lifecycle", ` +
        `"can_leave_out_whole" and "defining_entity_candidate".`,
    );
  else {
    const test = justification.featureTest;
    for (const [field, value] of [
      ["own_job", test.ownJob],
      ["users", test.users],
      ["lifecycle", test.lifecycle],
      ["defining_entity_candidate", test.definingEntityCandidate],
    ] as const) {
      if (!value)
        err(
          `${at} (${subjectsLabel}): justification feature_test ` +
            `needs "${field}", or "none" when there is none.`,
        );
    }
  }
  if (classification.outcome === "neighboring_internal") {
    if (justification.ownership !== "outside_this_domain")
      err(
        `${at} (${subjectsLabel}): neighboring internal needs ` +
          `justification "ownership": "outside_this_domain". If the ` +
          `work, users and lifecycle are inside this domain, classify ` +
          `it as a candidate optional feature first. If they are ` +
          `outside with a separate system of record, classify it as ` +
          `an added neighboring domain.`,
      );
    if (!justification.neighboringDomain)
      err(
        `${at} (${subjectsLabel}): neighboring internal justification ` +
          `needs "neighboring_domain".`,
      );
    else if (
      classification.targetName &&
      key(justification.neighboringDomain) !== key(classification.targetName)
    )
      err(
        `${at} (${subjectsLabel}): justification "neighboring_domain" ` +
          `names "${justification.neighboringDomain}" but target is ` +
          `"${classification.targetName}".`,
      );
    if (!justification.boundaryRecord)
      err(
        `${at} (${subjectsLabel}): neighboring internal justification ` +
          `needs "boundary_record", the record this domain keeps. ` +
          `Without it the classification is a dumping ground.`,
      );
    if (!justification.handoff)
      err(
        `${at} (${subjectsLabel}): neighboring internal justification ` +
          `needs "handoff", what crosses the boundary.`,
      );
  }
  if (classification.outcome === "boundary_record") {
    if (!justification.boundaryRecord)
      err(
        `${at} (${subjectsLabel}): boundary record justification ` +
          `needs "boundary_record".`,
      );
    else if (
      classification.targetName &&
      key(justification.boundaryRecord) !== key(classification.targetName)
    )
      err(
        `${at} (${subjectsLabel}): justification "boundary_record" ` +
          `names "${justification.boundaryRecord}" but target is ` +
          `"${classification.targetName}".`,
      );
    if (!justification.handoff)
      err(
        `${at} (${subjectsLabel}): boundary record justification ` +
          `needs "handoff", what crosses the boundary.`,
      );
  }
  if (justification.boundaryRecord) {
    const boundaryEntity = entityByKey.get(key(justification.boundaryRecord));
    if (!boundaryEntity)
      err(
        `${at} (${subjectsLabel}): justification "boundary_record" ` +
          `names unknown final thing "${justification.boundaryRecord}". ` +
          `Name the record this domain keeps.`,
      );
    else justification.boundaryRecord = boundaryEntity.name;
  }
  if (
    (justification.boundaryRecord && !justification.handoff) ||
    (!justification.boundaryRecord && justification.handoff)
  )
    err(
      `${at} (${subjectsLabel}): justification "boundary_record" ` +
        `and "handoff" go together. Name both or neither.`,
    );
}
// Leftovers. Each one is named. Nothing that entered the
// process may disappear unclassified.
const inputsUnclassified = inputs.filter(
  (_, index) => !inputCoverage.has(index),
);
for (const input of inputsUnclassified)
  err(
    `closure: input "${input.name}" from source "${input.source}" ` +
      `is unclassified. Classify it in reconciliation or it has ` +
      `disappeared from the process.`,
  );
const flowsUnclassified = flows.filter((_, index) => !flowCoverage.has(index));
for (const flow of flowsUnclassified)
  err(
    `closure: flow "${flow.name}" (${flow.phase}) is unclassified. ` +
      `Classify it in reconciliation.`,
  );
const vendorObjectClassified = (
  o: (typeof vendorObjectsFlat)[number],
): boolean => {
  if (vendorObjectAuto(o)) return true;
  if (vendorObjectCoverage.has(o.index)) return true;
  const entry = vendorOnlyByKey.get(key(o.thing ?? o.object));
  return entry !== undefined && vendorThingCoverage.has(entry.thingKey);
};
const vendorObjectsUnclassified = vendorObjectsFlat.filter(
  (o) => !vendorObjectClassified(o),
);
for (const o of vendorObjectsUnclassified)
  err(
    `closure: vendor object "${o.object}" from "${o.vendor}" ` +
      `(kind "${o.kind}", thing ${o.thing ? `"${o.thing}"` : "null"}) ` +
      `is unclassified. Classify its vendor-only thing or the ` +
      `vendor object in reconciliation.`,
  );
const vendorOnlyLeftovers = [...vendorOnlyByKey.values()].filter(
  (entry) =>
    !vendorThingCoverage.has(entry.thingKey) &&
    !entry.objects.every((o) => vendorObjectCoverage.has(o.index)),
);
for (const entry of vendorOnlyLeftovers)
  err(
    `closure: vendor-only thing "${entry.name}" from ` +
      `${entry.vendors.join(", ")} is unclassified. It cannot ` +
      `disappear while completeness says complete.`,
  );
const classifiedInputNames = new Set(
  classifications
    .filter((c) => c.subjectType === "input")
    .flatMap((c) => c.subjects.map((s) => key(s.name))),
);
for (const name of named) {
  const inFinalModel =
    entityByKey.has(key(name)) ||
    featureByKey.has(key(name)) ||
    neighboringByKey.has(key(name));
  if (!inFinalModel && !classifiedInputNames.has(key(name)))
    err(
      `closure: request names "${name}", which is not in the final ` +
        `model and has no input classification. That is an ` +
        `unclassified request-only leftover.`,
    );
}
// Closure contradictions. An input or vendor thing present
// as an entity or object in checked products, classified
// neighboring internal or rejected, contradicts the product
// evidence unless a named boundary record and handoff explain
// it. Explained contradictions stay listed for the reader to
// judge. Unexplained contradictions make the result not clean:
// completeness is false and status is not done. The script
// cannot prove the semantic classification true.
type ClosureContradiction = {
  subject_type: string;
  subject: string;
  outcome: string;
  target: string | null;
  vendors_present: string[];
  explained: boolean;
  boundary_record: string | null;
  handoff: string | null;
  reason: string;
  why: string;
};
const closureContradictions: ClosureContradiction[] = [];
const presentInProducts = (name: string): string[] => {
  const vendorsPresent: string[] = [];
  const subjectKey = key(name);
  // Exact name, or one name is the other with a qualifier in
  // front: input "Qualifier Thing" is present when a checked
  // product keeps "Things". A longer name with a word after it
  // does not count: "Thing result" is a boundary record, not
  // the thing itself.
  const matches = (candidate: string): boolean => {
    const candidateKey = key(candidate);
    return (
      candidateKey === subjectKey ||
      subjectKey.endsWith(` ${candidateKey}`) ||
      candidateKey.endsWith(` ${subjectKey}`)
    );
  };
  for (const o of vendorObjectsFlat) {
    if (o.kind !== "entity" && o.kind !== "list") continue;
    if (matches(o.object) || matches(o.thing ?? o.object)) {
      if (!vendorsPresent.includes(o.vendor)) vendorsPresent.push(o.vendor);
    }
  }
  return vendorsPresent;
};
const justificationOut = (justification?: Justification) =>
  justification
    ? {
        ...(justification.whyNotFeatureOrEntity
          ? { why_not_feature_or_entity: justification.whyNotFeatureOrEntity }
          : {}),
        ...(justification.whyNotNeighboringDomain
          ? {
              why_not_neighboring_domain:
                justification.whyNotNeighboringDomain,
            }
          : {}),
        ...(justification.ownership
          ? { ownership: justification.ownership }
          : {}),
        ...(justification.separateVendorsOrSystemOfRecord
          ? {
              separate_vendors_or_system_of_record:
                justification.separateVendorsOrSystemOfRecord,
            }
          : {}),
        ...(justification.featureTest
          ? {
              feature_test: {
                own_job: justification.featureTest.ownJob,
                users: justification.featureTest.users,
                lifecycle: justification.featureTest.lifecycle,
                can_leave_out_whole:
                  justification.featureTest.canLeaveOutWhole,
                defining_entity_candidate:
                  justification.featureTest.definingEntityCandidate,
              },
            }
          : {}),
        ...(justification.neighboringDomain
          ? { neighboring_domain: justification.neighboringDomain }
          : {}),
        ...(justification.boundaryRecord
          ? { boundary_record: justification.boundaryRecord }
          : {}),
        ...(justification.handoff ? { handoff: justification.handoff } : {}),
      }
    : undefined;
const classificationOut = (classification: Classification) => ({
  subject_type: classification.subjectType,
  subjects: classification.subjects.map((s) => s.display),
  outcome: classification.outcome,
  target: classification.targetName ?? null,
  ...(classification.featureRaw
    ? {
        feature:
          featureByKey.get(key(classification.featureRaw))?.name ??
          classification.featureRaw,
      }
    : {}),
  reason: classification.reason,
  ...(justificationOut(classification.justification)
    ? { justification: justificationOut(classification.justification) }
    : {}),
});
for (const classification of classifications) {
  if (
    classification.outcome !== "neighboring_internal" &&
    classification.outcome !== "rejected"
  )
    continue;
  for (const subject of classification.subjects) {
    if (classification.subjectType === "flow") continue;
    const vendorsPresent =
      classification.subjectType === "vendor_object"
        ? subject.vendorObjectIndices
            .map((index) => vendorObjectsFlat[index])
            .filter((o) => o.kind === "entity" || o.kind === "list")
            .map((o) => o.vendor)
        : presentInProducts(subject.name);
    const test = classification.justification?.featureTest;
    const featureTestSaysInsideFeature =
      classification.outcome === "rejected" &&
      classification.justification?.ownership === "inside_this_domain" &&
      test !== undefined &&
      test.canLeaveOutWhole &&
      key(test.ownJob) !== "none" &&
      key(test.users) !== "none" &&
      key(test.lifecycle) !== "none" &&
      key(test.definingEntityCandidate) !== "none";
    if (vendorsPresent.length === 0 && !featureTestSaysInsideFeature)
      continue;
    const explained = Boolean(
      classification.justification?.boundaryRecord &&
        classification.justification?.handoff &&
        entityByKey.has(key(classification.justification.boundaryRecord)),
    );
    closureContradictions.push({
      subject_type: classification.subjectType,
      subject: subject.display,
      outcome: classification.outcome,
      target: classification.targetName ?? null,
      vendors_present: [...new Set(vendorsPresent)],
      explained,
      boundary_record: classification.justification?.boundaryRecord ?? null,
      handoff: classification.justification?.handoff ?? null,
      reason: classification.reason,
      why: featureTestSaysInsideFeature
        ? "The feature test says own job, users and lifecycle inside " +
          "this domain, can be left out whole, with a defining entity " +
          "candidate. That is a candidate optional feature, not a " +
          "rejection, unless a boundary record and handoff explain it."
        : "Present as an entity or object in checked products for " +
          "this domain, but classified " +
          (classification.outcome === "neighboring_internal"
            ? "as internal to a neighboring domain."
            : "as rejected.") +
          (explained
            ? " A boundary record and handoff are named; a reader " +
              "still judges whether they explain it."
            : " No boundary record and handoff explain it."),
    });
  }
}
const unexplainedContradictions = closureContradictions.filter(
  (c) => !c.explained,
);
for (const contradiction of unexplainedContradictions)
  warnings.push(
    `closure contradiction: ${contradiction.subject} classified ` +
      `"${contradiction.outcome}" is present in checked products ` +
      `(${contradiction.vendors_present.join(", ")}) with no boundary ` +
      `record and handoff explaining it. The result is not clean.`,
  );
const rejectedClassifications = classifications
  .filter((c) => c.outcome === "rejected")
  .map(classificationOut);
const neighboringInternalClassifications = classifications
  .filter((c) => c.outcome === "neighboring_internal")
  .map(classificationOut);
const vendorOnlyClassified = [...vendorOnlyByKey.values()]
  .filter((entry) => !vendorOnlyLeftovers.includes(entry))
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((entry) => {
    const thingClassification = vendorThingCoverage.get(entry.thingKey);
    const objectClassifications = entry.objects
      .map((o) => vendorObjectCoverage.get(o.index))
      .filter((c): c is Classification => c !== undefined);
    const relevant = thingClassification
      ? [thingClassification]
      : [...new Set(objectClassifications)];
    return {
      name: entry.name,
      vendors_present: entry.vendors,
      objects: entry.objects.map((o) => ({
        vendor: o.vendor,
        object: o.object,
        thing: o.thing,
        kind: o.kind,
      })),
      classifications: relevant.map((c) => ({
        subject_type: c.subjectType,
        outcome: c.outcome,
        target: c.targetName ?? null,
        reason: c.reason,
      })),
    };
  });
// Vendor presence transfer. When a vendor-only thing is
// classified as an added or existing thing, a synonym, a shared
// reference, a list or a boundary record, the vendors that have
// it count as present for the target thing. Neighboring
// internal, rejected, detail and platform label classifications
// do not make the target present as an entity.
const vendorPresenceTransfers: {
  vendor: string;
  object: string;
  kind: string;
  target: string;
}[] = [];
for (const classification of classifications) {
  if (
    ![
      "added_thing",
      "existing_thing",
      "synonym",
      "shared_reference",
      "list",
      "boundary_record",
    ].includes(classification.outcome) ||
    classification.targetKind !== "thing" ||
    !classification.targetName
  )
    continue;
  for (const subject of classification.subjects) {
    const objects =
      classification.subjectType === "vendor_thing" &&
      subject.vendorThingKey
        ? (vendorOnlyByKey.get(subject.vendorThingKey)?.objects ?? [])
        : classification.subjectType === "vendor_object"
          ? subject.vendorObjectIndices.map(
              (index) => vendorObjectsFlat[index],
            )
          : [];
    for (const o of objects) {
      if (o.kind !== "entity" && o.kind !== "list") continue;
      vendorPresenceTransfers.push({
        vendor: o.vendor,
        object: o.object,
        kind: o.kind,
        target: classification.targetName,
      });
    }
  }
}
const classificationByVendorThingKey = new Map(
  [...vendorThingCoverage.entries()].map(([thingKey, c]) => [
    thingKey,
    classificationOut(c),
  ]),
);

// Optional verification path: packaging claims, per feature or
// neighboring domain. This checks the boundary classification:
// optional features and neighboring domains are expected sold
// apart or left out, the core feature is expected included.
// Evidence notes contradictions; it never moves a classification
// by itself. There is no packaging claim per thing.
const optionalVerification: {
  target: string;
  targetKind: "feature" | "neighboring_domain";
  vendor: string;
  soldApart: boolean;
  packaging: string;
  url: string;
}[] = [];
for (const [i, o] of arr("optional_verification").entries()) {
  const at = `optional_verification entry ${i + 1}`;
  if ("thing" in o)
    err(
      `${at}: packaging is checked per feature or neighboring ` +
        `domain, not per thing. Name it in "feature" or ` +
        `"neighboring_domain".`,
    );
  const hasFeature = "feature" in o;
  const hasNeighbor = "neighboring_domain" in o;
  if (hasFeature === hasNeighbor)
    err(
      `${at}: name exactly one of "feature" or ` +
        `"neighboring_domain".`,
    );
  const targetRaw = hasNeighbor
    ? str(o, "neighboring_domain", at)
    : str(o, "feature", at);
  const feature = hasFeature ? featureByKey.get(key(targetRaw)) : undefined;
  const neighbor = hasNeighbor
    ? neighboringByKey.get(key(targetRaw))
    : undefined;
  if (hasFeature && targetRaw && !feature)
    err(
      `${at}: "feature" names "${targetRaw}", which the final ` +
        `model features do not list. An added feature may be ` +
        `checked here.`,
    );
  if (hasNeighbor && targetRaw && !neighbor)
    err(
      `${at}: "neighboring_domain" names "${targetRaw}", which ` +
        `the final model neighboring domains do not list. An ` +
        `added neighboring domain may be checked here.`,
    );
  const targetName = feature?.name ?? neighbor?.name;
  const targetKind = hasNeighbor ? "neighboring_domain" : "feature";
  const rawVendor = str(o, "vendor", at);
  const soldApart = bool(o, "sold_apart_or_left_out", at);
  const packaging = low(o.packaging);
  if (!PACKAGING_KINDS.includes(packaging))
    err(
      `${at}: "packaging" must be one of ${PACKAGING_KINDS.join(", ")}. ` +
        `Sold apart and left out are different product-boundary facts.`,
    );
  if (
    PACKAGING_KINDS.includes(packaging) &&
    soldApart !== (packaging === "sold_apart" || packaging === "left_out")
  )
    err(
      `${at}: "sold_apart_or_left_out" must match "packaging" "${packaging}".`,
    );
  const url = str(o, "url", at);
  const vendor = resolveVendor(rawVendor);
  const target = `${targetKind.replace("_", " ")} "${targetName ?? targetRaw}"`;
  if (!vendor) {
    if (isDroppedVendor(rawVendor)) {
      warnings.push(
        `optional_verification for ${target} by "${rawVendor}" ignored: vendor dropped.`,
      );
      continue;
    }
    err(`${at}: vendor "${rawVendor}" is not a verified vendor.`);
    continue;
  }
  if (
    targetName &&
    optionalVerification.some(
      (v) =>
        v.vendor === vendor &&
        v.targetKind === targetKind &&
        key(v.target) === key(targetName),
    )
  )
    err(`${at}: two entries for ${target} by "${vendor}".`);
  if (targetName)
    optionalVerification.push({
      target: targetName,
      targetKind,
      vendor,
      soldApart,
      packaging,
      url,
    });
}

// Ways path: vendor answers only, one entry per modeling-choice
// candidate, referenced by candidate id. The candidates live in
// modeling_choice_checks, written after features and entities
// and before vendor answers. Each vendor answer names the
// candidate answer that product uses, with a page, or "none"
// when the product has no such shape. An answer naming a shape
// the candidate never wrote is an error: research checks the
// model, it does not extend the choice set here.
const waysSection: {
  candidate: string;
  answers: { vendor: string; way: string; url: string }[];
}[] = [];
for (const [i, o] of arr("ways").entries()) {
  const at = `ways entry ${i + 1}`;
  rejectExtraFields(o, ["candidate", "answers"], at);
  if ("thing" in o)
    err(
      `${at}: "thing" is not a field of a vendor answer. Name the ` +
        `modeling-choice candidate in "candidate" by its id ` +
        `from modeling_choice_checks.`,
    );
  if ("ways" in o || "choices" in o || "candidates" in o)
    err(
      `${at}: candidates belong in modeling_choice_checks. ` +
        `This section holds vendor answers only.`,
    );
  const candidateId = str(o, "candidate", at);
  const candidate = modelingCandidateById.get(candidateId);
  if (candidateId && !candidate)
    err(
      `${at}: "candidate" names "${candidateId}", which no ` +
        `modeling_choice_checks candidate lists.`,
    );
  const answers: { vendor: string; way: string; url: string }[] = [];
  if (!isObj(o.answers)) {
    err(`${at}: "answers" must be an object keyed by vendor.`);
  } else {
    for (const [rawVendor, raw] of Object.entries(o.answers)) {
      const aat = `${at} answer for "${rawVendor}"`;
      if (!isObj(raw)) {
        err(`${aat} must be an object.`);
        continue;
      }
      rejectExtraFields(raw, ["way", "url"], aat);
      const way = low(raw.way);
      if (
        way !== "none" &&
        candidate &&
        !candidate.answers.some((answer) => answer.is === way)
      )
        err(
          `${aat}: "way" "${way}" is not an answer candidate ` +
            `"${candidateId}" wrote, and not "none".`,
        );
      const url = str(raw, "url", aat);
      const vendor = resolveVendor(rawVendor);
      if (!vendor) {
        if (isDroppedVendor(rawVendor)) {
          warnings.push(
            `ways answer for candidate "${candidateId}" by ` +
              `"${rawVendor}" ignored: vendor dropped.`,
          );
          continue;
        }
        err(`${aat}: vendor "${rawVendor}" is not a verified vendor.`);
        continue;
      }
      if (answers.some((a) => a.vendor === vendor))
        err(`${aat}: two answers for vendor "${vendor}".`);
      answers.push({ vendor, way, url });
    }
  }
  waysSection.push({ candidate: candidateId, answers });
}
dupCheck(waysSection.map((w) => w.candidate), "ways");

if (errors.length > 0)
  fail(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);

// Aggregation. Union of things from the final model, vendor
// paths and the request. The final model is memory plus
// reconciliation additions, with origin, source and reason on
// every addition. Display name priority: final model, then the
// name a vendor path mapped to, then the object name itself. A
// request name classified as a synonym does not rename its
// target; the target counts as request named instead.
type Thing = {
  name: string;
  namePriority: number;
  inMemory: boolean;
  inModel: boolean;
  origin: string | null;
  source?: string;
  reason?: string;
  feature: string | null;
  featureOptional: boolean | null;
  requestNamed: boolean;
  requestOrder: number;
  present: Set<string>;
  kinds: Set<string>;
  vendorKinds: Map<string, Set<string>>;
  bands: Bands | null;
  sharedReference: boolean;
  ownerDomain: string | null;
  alsoUsedBy: string[];
  objectNames: Map<string, string[]>;
};
const things = new Map<string, Thing>();
const thingFor = (name: string, priority: number): Thing => {
  const k = key(name);
  let t = things.get(k);
  if (!t) {
    t = {
      name,
      namePriority: priority,
      inMemory: false,
      inModel: false,
      origin: null,
      feature: null,
      featureOptional: null,
      requestNamed: false,
      requestOrder: Number.MAX_SAFE_INTEGER,
      present: new Set(),
      kinds: new Set(),
      vendorKinds: new Map(),
      bands: null,
      sharedReference: false,
      ownerDomain: null,
      alsoUsedBy: [],
      objectNames: new Map(),
    };
    things.set(k, t);
  } else if (priority < t.namePriority) {
    t.name = name;
    t.namePriority = priority;
  }
  return t;
};
// The request may name a final feature, neighboring domain or
// thing, including an added one, or a name more than one
// carries. A feature-only or neighboring-domain-only name
// creates no thing; a shared name marks each one it names. A
// request name with an input classification creates no
// request-only thing; its classification target counts as
// request named. Naming a neighboring domain expands scope to
// a separate domain model; it never turns that domain into an
// optional feature here.
const featureRequestOrder = new Map<string, number>();
const neighboringRequestOrder = new Map<string, number>();
named.forEach((name, i) => {
  // Exact name match here, not the plural-insensitive key: a
  // request naming the Quotes feature must not rename or mark
  // the Quote entity inside it, and the reverse. A name both
  // carry exactly marks both.
  const feature = allFeatures.find((f) => low(f.name) === low(name));
  if (feature)
    featureRequestOrder.set(
      key(feature.name),
      Math.min(featureRequestOrder.get(key(feature.name)) ?? i, i),
    );
  const neighbor = neighboringDomains.find(
    (d) => low(d.name) === low(name),
  );
  if (neighbor)
    neighboringRequestOrder.set(
      key(neighbor.name),
      Math.min(neighboringRequestOrder.get(key(neighbor.name)) ?? i, i),
    );
  const isThing =
    (!feature && !neighbor) ||
    allEntities.some((e) => low(e.name) === low(name));
  if (!isThing) return;
  if (!entityByKey.has(key(name)) && classifiedInputNames.has(key(name)))
    return;
  const t = thingFor(
    entityByKey.get(key(name))?.name ?? name,
    entityByKey.has(key(name)) ? 1 : 0,
  );
  t.requestNamed = true;
  t.requestOrder = Math.min(t.requestOrder, i);
});
for (const featureKey of requestNamedFeatureKeys) {
  const feature = featureByKey.get(featureKey);
  if (!feature) continue;
  const order =
    requestOrderByKey.get(featureKey) ??
    Math.min(
      ...named
        .map((name, i) => (classifiedInputNames.has(key(name)) ? i : Infinity))
        .filter((i) => i !== Infinity),
      named.length,
    );
  featureRequestOrder.set(
    featureKey,
    Math.min(featureRequestOrder.get(featureKey) ?? order, order),
  );
}
for (const neighborKey of requestNamedNeighborKeys) {
  const neighbor = neighboringByKey.get(neighborKey);
  if (!neighbor) continue;
  const order = requestOrderByKey.get(neighborKey) ?? named.length;
  neighboringRequestOrder.set(
    neighborKey,
    Math.min(neighboringRequestOrder.get(neighborKey) ?? order, order),
  );
}
for (const e of allEntities) {
  const t = thingFor(e.name, 1);
  const feature = featureByKey.get(key(e.feature))!;
  t.inMemory = e.origin === "memory";
  t.inModel = true;
  t.origin = e.origin;
  t.source = e.source;
  t.reason = e.reason;
  t.feature = feature.name;
  t.featureOptional = feature.optional;
  t.bands = e.bands;
  t.sharedReference = e.sharedReference;
  t.ownerDomain = e.ownerDomain;
  t.alsoUsedBy = e.alsoUsedBy;
  if (requestNamedThingKeys.has(key(e.name))) {
    t.requestNamed = true;
    t.requestOrder = Math.min(
      t.requestOrder,
      requestOrderByKey.get(key(e.name)) ?? named.length,
    );
  }
}
for (const entry of vendorEntities) {
  for (const o of entry.objects) {
    if (o.kind === "platform" || o.kind === "detail") {
      // Platform and detail objects are not things. A mapped thing
      // name on one is kept in the union so it can be reported,
      // but it never counts as presence. Its kind still counts as
      // vendor evidence about that thing, for the kind check.
      if (o.thing) {
        const t = thingFor(o.thing, 2);
        const vk = t.vendorKinds.get(entry.vendor) ?? new Set<string>();
        vk.add(o.kind);
        t.vendorKinds.set(entry.vendor, vk);
      }
      continue;
    }
    const t = thingFor(o.thing ?? o.object, o.thing ? 2 : 3);
    t.present.add(entry.vendor);
    t.kinds.add(o.kind);
    const vk = t.vendorKinds.get(entry.vendor) ?? new Set<string>();
    vk.add(o.kind);
    t.vendorKinds.set(entry.vendor, vk);
    const names = t.objectNames.get(entry.vendor) ?? [];
    if (!names.includes(o.object)) names.push(o.object);
    t.objectNames.set(entry.vendor, names);
  }
}
for (const transfer of vendorPresenceTransfers) {
  const t = thingFor(transfer.target, 1);
  t.present.add(transfer.vendor);
  t.kinds.add(transfer.kind);
  const vk = t.vendorKinds.get(transfer.vendor) ?? new Set<string>();
  vk.add(transfer.kind);
  t.vendorKinds.set(transfer.vendor, vk);
  const names = t.objectNames.get(transfer.vendor) ?? [];
  if (!names.includes(transfer.object)) names.push(transfer.object);
  t.objectNames.set(transfer.vendor, names);
}
if (mainName && !things.has(key(mainName)))
  fail(`"main" names "${mainName}", which no path listed.`);

const coverage = (t: Thing): number =>
  vendors.length === 0 ? 0 : t.present.size / vendors.length;
const kindOf = (t: Thing): string =>
  t.kinds.has("entity") ? "entity" : t.kinds.has("list") ? "list" : "entity";
// The band rule. Memory things only; vendor-only and
// request-only things have no bands and keep kind sorting.
const bandSortedAsOf = (t: Thing): "entity" | "list" | "platform" => {
  const b = t.bands;
  if (!b) return kindOf(t) === "list" ? "list" : "entity";
  if (b.fields === "own_fields") return "entity";
  // name_only from here. Users adding values during work can
  // never be a fixed list: small is an entity, large is a label
  // built as a small entity with only a name.
  if (b.size === "more_than_20") return "platform";
  if (b.addedBy === "users") return "entity";
  return "list";
};
// Shared identity and request both win over the sort. A shared
// reference thing is an entity even when bands sort it as a
// list or platform label, because other domains link to the
// same identity. A thing the request names is built as an
// entity in its feature. The band sort is still reported.
const sortedAsOf = (t: Thing): "entity" | "list" | "platform" =>
  t.sharedReference || t.requestNamed ? "entity" : bandSortedAsOf(t);
type Classified = Thing & {
  kind: string;
  sortedAs: "entity" | "list" | "platform";
  bandSortedAs: "entity" | "list" | "platform";
  coverage: number;
};
const classified: Classified[] = [...things.values()].map((t) => {
  const cov = coverage(t);
  const kind = kindOf(t);
  const sortedAs = sortedAsOf(t);
  return {
    ...t,
    kind,
    sortedAs,
    bandSortedAs: bandSortedAsOf(t),
    coverage: cov,
  };
});
const byName = (a: Classified, b: Classified) => a.name.localeCompare(b.name);
const round = (n: number) => Math.round(n * 1000) / 1000;

// Feature summaries: each feature with the entities and lists it
// holds. Feature coverage is the highest coverage among its
// entities, so a feature products commonly include is
// recommended even when its smaller entities are rare.
type FeatureInfo = {
  name: string;
  optional: boolean;
  subsetScope?: string;
  expansionGroup?: string;
  note?: string;
  origin: string;
  source?: string;
  reason?: string;
  requestNamed: boolean;
  namedDirectly: boolean;
  requestOrder: number;
  coverage: number;
  recommended: boolean;
  recommendationBasis: string;
  inside: Classified[];
  entities: Classified[];
  job: string;
  leaveOut: string;
  definingEntities: string[];
  lists: Classified[];
  platform: Classified[];
  packagingChecked: number;
  packagingSoldApart: number;
};
const featureInfos: FeatureInfo[] = allFeatures.map((f) => {
  const inside = classified
    .filter((t) => t.inModel && key(t.feature ?? "") === key(f.name))
    .sort(byName);
  const entities = inside.filter((t) => t.sortedAs === "entity");
  const cov = Math.max(0, ...entities.map((t) => t.coverage));
  const requestOrder = Math.min(
    featureRequestOrder.get(key(f.name)) ?? Number.MAX_SAFE_INTEGER,
    ...inside.map((t) => t.requestOrder),
  );
  const requestNamed = requestOrder !== Number.MAX_SAFE_INTEGER;
  const checks = optionalVerification.filter(
    (v) => v.targetKind === "feature" && key(v.target) === key(f.name),
  );
  const selected =
    f.subsetScope === "expansion" &&
    subsetScope?.expansionPass === "complete" &&
    (subsetScope?.selectedExpansionGroups.some(
      (group) => key(group) === key(f.expansionGroup ?? ""),
    ) ??
      false);
  const coverageMayRecommend =
    scenarioPrimary === "saas_domain" ||
    (scenarioPrimary === "subset_of_saas_domain" &&
      subsetScope?.scopeAnswer === "full_domain" &&
      subsetScope.expansionPass === "complete");
  const recommended =
    !f.optional ||
    requestNamed ||
    selected ||
    (coverageMayRecommend && cov >= RECOMMENDED_COVERAGE);
  const recommendationBasis = !f.optional
    ? "core_feature"
    : requestNamed
      ? "request_named"
      : selected
        ? "selected_part"
        : coverageMayRecommend && cov >= RECOMMENDED_COVERAGE
          ? "leading_product_coverage"
          : scenarioPrimary === "subset_of_saas_domain" &&
              f.subsetScope === "narrow"
            ? "narrow_optional_not_request_named"
            : scenarioPrimary === "subset_of_saas_domain"
              ? "outside_answered_subset_scope"
              : scenarioPrimary === "cross_domain"
                ? "comparison_evidence_only"
                : scenarioPrimary === "jtbd"
                  ? "adjacent_evidence_only"
                  : "below_coverage_threshold";
  return {
    name: f.name,
    optional: f.optional,
    subsetScope: f.subsetScope,
    expansionGroup: f.expansionGroup,
    ...(f.note ? { note: f.note } : {}),
    origin: f.origin,
    source: f.source,
    reason: f.reason,
    requestNamed,
    namedDirectly: featureRequestOrder.has(key(f.name)),
    requestOrder,
    coverage: cov,
    recommended,
    recommendationBasis,
    inside,
    entities,
    job: f.job,
    leaveOut: f.leaveOut,
    definingEntities: f.definingEntities,
    lists: inside.filter((t) => t.sortedAs === "list"),
    platform: inside.filter((t) => t.sortedAs === "platform"),
    packagingChecked: checks.length,
    packagingSoldApart: checks.filter((v) => v.soldApart).length,
  };
});
const featureInfoByKey = new Map(featureInfos.map((f) => [key(f.name), f]));
const coreFeature = featureInfos.find((f) => !f.optional)!;
const optionalFeatureInfos = featureInfos.filter((f) => f.optional);
const recommendedFeatures = featureInfos.filter((f) => f.recommended);
const inRecommendedFeature = (t: Classified): boolean =>
  t.feature !== null &&
  (featureInfoByKey.get(key(t.feature))?.recommended ?? false);

// Guided subset scope question. The requester may not know the
// wider category, so the question explains both scopes in plain
// work terms before asking. It counts once and only while the
// scope answer is unresolved. Wider unnamed features stay offered
// but not recommended until the answer switches the behavior.
type ScopeQuestion = {
  topic: string;
  question: string;
  narrow_job: string;
  narrow_scope: string[];
  full_domain_name: string;
  full_scope: string[];
  expansion_groups: ExpansionGroup[];
  answers: {
    is: string;
    label: string;
    recommended: boolean;
    entities_added: string[];
    entities_removed: string[];
    facts: string;
  }[];
  recommended: string;
};
let scopeQuestion: ScopeQuestion | null = null;
if (
  scenarioPrimary === "subset_of_saas_domain" &&
  subsetScope?.scopeAnswer === "unresolved"
) {
  scopeQuestion = {
    topic: `${subsetScope.narrowJob} or the whole ${subsetScope.fullDomainName}`,
    question:
      `Your request names ${subsetScope.narrowJob}: ` +
      `${subsetScope.narrowScope.join(", ")}. That can mean replacing ` +
      `a spreadsheet or Airtable base for that job. A whole ` +
      `${subsetScope.fullDomainName} usually also covers ` +
      `${subsetScope.expansionGroups
        .map((group) => `${group.name} (${group.scope.join(", ")})`)
        .join("; ")}. Do you want just ` +
      `${subsetScope.narrowJob}, the whole ${subsetScope.fullDomainName}, ` +
      `or only parts of it?`,
    narrow_job: subsetScope.narrowJob,
    narrow_scope: subsetScope.narrowScope,
    full_domain_name: subsetScope.fullDomainName,
    full_scope: subsetScope.fullScope,
    expansion_groups: subsetScope.expansionGroups,
    answers: [
      {
        is: "narrow_only",
        label: `Only ${subsetScope.narrowJob}`,
        recommended: true,
        entities_added: [],
        entities_removed: [],
        facts:
          "Recommended from the request as written. The rest of the system is not built.",
      },
      {
        is: "full_domain",
        label: `Whole ${subsetScope.fullDomainName}`,
        recommended: false,
        entities_added: [],
        entities_removed: [],
        facts:
          "The whole system becomes the scope. The wider parts are researched and modeled as features and entities before anything is built.",
      },
      {
        is: "selected_parts",
        label: "Only parts of the whole system",
        recommended: false,
        entities_added: [],
        entities_removed: [],
        facts:
          "Name the parts you need. Only those parts are researched and modeled as features and entities before anything is built.",
      },
    ],
    recommended: "narrow_only",
  };
}
const scopeQuestionCount = scopeQuestion ? 1 : 0;

const lists = classified
  .filter((t) => t.inModel && t.sortedAs === "list")
  .sort(byName);
const platform = classified
  .filter((t) => t.inModel && t.sortedAs === "platform")
  .sort(byName);
// Vendor-only singletons left unclassified cannot occur in a
// result: closure names each one as an error. Classified
// vendor-only things are reported in completeness, not dropped.
const droppedSingletons = classified
  .filter(
    (t) =>
      t.present.size > 0 &&
      !t.inModel &&
      !t.requestNamed &&
      !vendorOnlyByKey.has(key(t.name)) &&
      t.coverage < CANDIDATE_COVERAGE,
  )
  .sort(byName);

// Recommended path: every entity in the core feature and in
// recommended optional features. Optional means the feature is
// optional, so there is no per-entity recommended mark. Lists
// and platform labels of those features are built beside the
// entity list, never asked about as entities. The recommended
// or settled modeling-choice answers then adjust these lists
// below: a conditional entity they add is in, an entity they
// remove is out.
let entitiesWhenRecommended = classified
  .filter(
    (t) =>
      t.inModel && t.sortedAs === "entity" && inRecommendedFeature(t),
  )
  .sort(
    (a, b) =>
      a.requestOrder - b.requestOrder ||
      b.coverage - a.coverage ||
      byName(a, b),
  )
  .map((t) => t.name);
let listsWhenRecommended = lists
  .filter((t) => t.inModel && inRecommendedFeature(t))
  .map((t) => t.name);
let platformWhenRecommended = platform
  .filter((t) => t.inModel && inRecommendedFeature(t))
  .map((t) => t.name);

// Consistency step before questions. The feature model and the
// band and shared rules already decide which entities exist:
// core entities always, optional feature entities when that
// feature is chosen, defining entities whenever their feature
// exists, shared entities by identity, lists and platform
// labels by sorting. The four modeling-choice types decide
// shape inside that model: direct or through another entity,
// one entity or split across several, child entity or separate
// entity, and defined where. Validation already refused an
// answer that removes a defining or shared entity, or removes
// any entity without naming it conditional in another answer.
// The consistency step therefore does not delete a candidate of
// any of the four types, including one involving a defining,
// shared, request-named, list-sorted or platform-sorted thing.
// A candidate is settled when at least MIN_AGREE vendors were
// checked on shape and every checked vendor agrees. Vendors
// answering "none" have no such shape; they are named as
// evidence and never settle or recommend no such thing. No cap:
// ranking is presentation order only, main thing first, then
// materiality, disagreement and coverage.
const thingByKey = new Map(classified.map((t) => [key(t.name), t]));
const answersByCandidate = new Map(
  waysSection.map((w) => [w.candidate, w.answers]),
);
type Question = {
  candidate: ModelingChoiceCandidate;
  featureOptional: boolean;
  coverage: number;
  votes: Map<string, string[]>;
  noneVendors: string[];
  checked: number;
  best: ModelingChoiceAnswer;
  tie: boolean;
  settled: boolean;
  settledWay: string | null;
  disagreement: number;
};
const questionsAll: Question[] = modelingChoiceCandidates.map(
  (candidate) => {
    const answers = answersByCandidate.get(candidate.id) ?? [];
    const votes = new Map<string, string[]>(
      candidate.answers.map((answer) => [answer.is, []]),
    );
    const noneVendors: string[] = [];
    for (const answer of answers) {
      if (answer.way === "none") noneVendors.push(answer.vendor);
      else votes.get(answer.way)?.push(answer.vendor);
    }
    const checked = candidate.answers.reduce(
      (sum, answer) => sum + votes.get(answer.is)!.length,
      0,
    );
    const counts = candidate.answers.map(
      (answer) => votes.get(answer.is)!.length,
    );
    const top = Math.max(0, ...counts);
    const leaders = candidate.answers.filter(
      (answer) => votes.get(answer.is)!.length === top && top > 0,
    );
    const tie = top > 0 && leaders.length > 1;
    const involvesMain =
      mainName !== undefined &&
      candidate.entities.some((name) => key(name) === key(mainName));
    const best =
      checked === 0
        ? candidate.answers[0]
        : [...leaders].sort((a, b) =>
            candidate.type === "defined_where" && involvesMain
              ? DEFINED_WHERE_FLEXIBILITY.indexOf(a.is) -
                DEFINED_WHERE_FLEXIBILITY.indexOf(b.is)
              : candidate.answers.indexOf(a) -
                candidate.answers.indexOf(b),
          )[0];
    const settledWay =
      checked >= MIN_AGREE && top === checked ? leaders[0].is : null;
    return {
      candidate,
      featureOptional:
        featureByKey.get(key(candidate.feature))?.optional ?? false,
      coverage: Math.max(
        0,
        ...candidate.entities.map(
          (name) => thingByKey.get(key(name))?.coverage ?? 0,
        ),
      ),
      votes,
      noneVendors,
      checked,
      best,
      tie,
      settled: settledWay !== null,
      settledWay,
      disagreement: checked === 0 ? 0 : checked - top,
    };
  },
);
const questionOrder = (a: Question, b: Question): number => {
  const aMain =
    mainName &&
    a.candidate.entities.some((name) => key(name) === key(mainName))
      ? 0
      : 1;
  const bMain =
    mainName &&
    b.candidate.entities.some((name) => key(name) === key(mainName))
      ? 0
      : 1;
  return (
    aMain - bMain ||
    b.candidate.materiality - a.candidate.materiality ||
    b.disagreement - a.disagreement ||
    b.coverage - a.coverage ||
    Number(a.featureOptional) - Number(b.featureOptional) ||
    a.candidate.topic.localeCompare(b.candidate.topic) ||
    a.candidate.id.localeCompare(b.candidate.id)
  );
};
questionsAll.sort(questionOrder);
const asked = questionsAll.filter((q) => !q.settled);

const candidateAnswerOut = (q: Question, answer: ModelingChoiceAnswer) => ({
  answer: answer.label,
  is: answer.is,
  changes: answer.changes,
  entities: answer.entities,
  relationships: answer.relationships,
  conditional_entities: answer.conditionalEntities,
  entities_added: answer.conditionalEntities,
  entities_removed: q.candidate.entities.filter(
    (name) =>
      !answer.entities.some((entity) => key(entity) === key(name)),
  ),
  vendors: q.votes.get(answer.is)!,
});
const questionOut = (q: Question) => ({
  candidate: q.candidate.id,
  about: q.candidate.topic,
  topic: q.candidate.topic,
  type: q.candidate.type,
  feature: q.candidate.feature,
  feature_optional: q.featureOptional,
  entities: q.candidate.entities,
  materiality: q.candidate.materiality,
  materiality_reason: q.candidate.materialityReason,
  origin: q.candidate.origin,
  recommended: q.best.label,
  recommended_is: q.best.is,
  evenly_split: q.tie,
  vendors_checked: q.checked,
  settled: q.settled,
  answers: [
    q.best,
    ...q.candidate.answers.filter((answer) => answer !== q.best),
  ].map((answer) => candidateAnswerOut(q, answer)),
  ...(q.noneVendors.length
    ? {
        vendors_without_this_shape: q.noneVendors,
      }
    : {}),
});
const modelingChoiceCheckOut = (check: ModelingChoiceCheck) => ({
  feature: check.feature,
  type: check.type,
  result: check.result,
  ...(check.reason ? { reason: check.reason } : {}),
  candidates: check.candidates.map((candidate) => candidate.id),
});
const modelingChoiceSummary = {
  checks_expected: allFeatures.length * CHOICE_TYPES.length,
  checks_total: modelingChoiceChecks.length,
  features_checked: allFeatures.filter((feature) =>
    CHOICE_TYPES.every((type) =>
      modelingChoiceChecks.some(
        (check) =>
          key(check.feature) === key(feature.name) && check.type === type,
      ),
    ),
  ).length,
  types: [...CHOICE_TYPES],
  types_found: CHOICE_TYPES.filter((type) =>
    modelingChoiceCandidates.some((candidate) => candidate.type === type),
  ),
  candidates_total: modelingChoiceCandidates.length,
  candidates_by_type: Object.fromEntries(
    CHOICE_TYPES.map((type) => [
      type,
      modelingChoiceCandidates.filter(
        (candidate) => candidate.type === type,
      ).length,
    ]),
  ),
  candidates_by_materiality: Object.fromEntries(
    [1, 2, 3].map((materiality) => [
      String(materiality),
      modelingChoiceCandidates.filter(
        (candidate) => candidate.materiality === materiality,
      ).length,
    ]),
  ),
  checks_by_type: Object.fromEntries(
    CHOICE_TYPES.map((type) => {
      const checks = modelingChoiceChecks.filter(
        (check) => check.type === type,
      );
      return [
        type,
        {
          candidate_found: checks.filter(
            (check) => check.result === "candidate_found",
          ).length,
          none: checks.filter((check) => check.result === "none").length,
          candidates: checks.reduce(
            (sum, check) => sum + check.candidates.length,
            0,
          ),
        },
      ];
    }),
  ),
  none_checks: modelingChoiceChecks
    .filter((check) => check.result === "none")
    .map((check) => ({
      feature: check.feature,
      type: check.type,
      reason: check.reason,
    })),
};


// Recommended-path adjustment from modeling choices. A
// candidate in a recommended feature contributes its
// recommended or settled answer: conditional entities are
// added, entities that answer removes are taken out. A
// conditional entity already sorted as a list or platform
// label stays in that list and is not duplicated as an entity.
for (const q of questionsAll) {
  const feature = featureInfoByKey.get(key(q.candidate.feature));
  if (!feature?.recommended) continue;
  const removed = q.candidate.entities.filter(
    (name) =>
      !q.best.entities.some((entity) => key(entity) === key(name)),
  );
  const withoutRemoved = (names: string[]): string[] =>
    names.filter(
      (name) => !removed.some((entity) => key(entity) === key(name)),
    );
  entitiesWhenRecommended = withoutRemoved(entitiesWhenRecommended);
  listsWhenRecommended = withoutRemoved(listsWhenRecommended);
  platformWhenRecommended = withoutRemoved(platformWhenRecommended);
  for (const name of q.best.conditionalEntities) {
    const alreadyListed = [
      ...entitiesWhenRecommended,
      ...listsWhenRecommended,
      ...platformWhenRecommended,
    ].some((entity) => key(entity) === key(name));
    if (!alreadyListed) entitiesWhenRecommended.push(name);
  }
}

// Variance: disagreement per source, named, never blended away.
// Classification check: packaging evidence against memory
// features and neighboring domains. An optional feature or
// neighboring domain is expected sold apart or left out. The
// core feature is expected included. Majority decides confirmed
// or contradicted; an even split is mixed and no check is
// unverified. The evidence never moves a classification:
// boundary classification decides, and a contradiction is
// reported for the reader to judge. Note the evidence field
// joins sold apart and left out, so it cannot tell an optional
// capability left out of a simple setup from a neighboring
// domain sold apart.
const featureClaims = featureInfos.map((f) => {
  const included = f.packagingChecked - f.packagingSoldApart;
  const expectedSoldApart = f.optional;
  const status =
    f.packagingChecked === 0
      ? "unverified"
      : f.packagingSoldApart === included
        ? "mixed"
        : (f.packagingSoldApart > included) === expectedSoldApart
          ? "confirmed"
          : "contradicted";
  return {
    feature: f.name,
    optional: f.optional,
    core_feature: !f.optional,
    request_named: f.namedDirectly,
    contains_request_named_thing: f.inside.some((t) => t.requestNamed),
    decided_by: "process_boundary",
    status,
    checked: f.packagingChecked,
    sold_apart_or_left_out: f.packagingSoldApart,
    included,
  };
});
const featureClaimByKey = new Map(
  featureClaims.map((c) => [key(c.feature), c]),
);
const featureConfirmed = featureClaims.filter(
  (c) => c.status === "confirmed",
);
const featureContradicted = featureClaims.filter(
  (c) => c.status === "contradicted",
);
const neighboringDomainClaims = neighboringDomains.map((d) => {
  const checks = optionalVerification.filter(
    (v) =>
      v.targetKind === "neighboring_domain" &&
      key(v.target) === key(d.name),
  );
  const soldApart = checks.filter((v) => v.soldApart).length;
  const included = checks.length - soldApart;
  const status =
    checks.length === 0
      ? "unverified"
      : soldApart === included
        ? "mixed"
        : soldApart > included
          ? "confirmed"
          : "contradicted";
  return {
    neighboring_domain: d.name,
    request_named: neighboringRequestOrder.has(key(d.name)),
    decided_by: "process_boundary",
    status,
    checked: checks.length,
    sold_apart_or_left_out: soldApart,
    included,
  };
});
const neighboringClaimByKey = new Map(
  neighboringDomainClaims.map((c) => [key(c.neighboring_domain), c]),
);
const neighboringConfirmed = neighboringDomainClaims.filter(
  (c) => c.status === "confirmed",
);
const neighboringContradicted = neighboringDomainClaims.filter(
  (c) => c.status === "contradicted",
);
// Boundary decisions. Vendor research compares product
// boundaries with the user's process. When the process crosses
// a product boundary, or process evidence itself conflicts,
// the user decides. Aggregate never silently moves work across
// the boundary, and never lets sold separately alone make work
// neighboring when the same team works around the same records.
// Unknown evidence is different: request-named work collapses
// into one bundled intake question about team and ownership.
// Unknown work the request never named creates no question
// pile. It is named in completeness as an assumption or limit.
// A typical-process assumption asks no fictional user.
const packagingDetail = (
  target: string,
  targetKind: "feature" | "neighboring_domain",
) => {
  const checks = optionalVerification.filter(
    (v) => v.targetKind === targetKind && key(v.target) === key(target),
  );
  const count = (packaging: string) =>
    checks.filter((v) => v.packaging === packaging).length;
  return {
    checked: checks.length,
    included: count("included"),
    sold_apart: count("sold_apart"),
    left_out: count("left_out"),
    integration: count("integration"),
    sold_apart_or_left_out: checks.filter((v) => v.soldApart).length,
    vendors_sold_apart: checks
      .filter((v) => v.packaging === "sold_apart")
      .map((v) => v.vendor),
    vendors_integration: checks
      .filter((v) => v.packaging === "integration")
      .map((v) => v.vendor),
    vendors_included: checks
      .filter((v) => v.packaging === "included")
      .map((v) => v.vendor),
  };
};
const boundaryFactOut = (fact: BoundaryFact) => ({
  candidate: fact.candidate,
  classification: fact.classification,
  process_steps: fact.processSteps,
  same_team: fact.sameTeam,
  same_records: fact.sameRecords,
  separate_ownership: fact.separateOwnership,
  separate_process: fact.separateProcess,
  separate_system_of_record: fact.separateSystemOfRecord,
  user_wants_split: fact.userWantsSplit,
  evidence_status: fact.evidenceStatus,
  evidence: fact.evidence,
});
type BoundaryDecision = {
  candidate: string;
  classification: string;
  topic: string;
  reasons: string[];
  process_source: string;
  process_assumption?: string;
  process_evidence: ReturnType<typeof boundaryFactOut>;
  packaging: ReturnType<typeof packagingDetail>;
  answers: {
    is: string;
    label: string;
    recommended: boolean;
    entities_added: string[];
    entities_removed: string[];
    facts: string;
  }[];
  recommended: string;
};
type BoundaryIntakeQuestion = {
  topic: string;
  question: string;
  candidates: string[];
  candidate_details: {
    candidate: string;
    classification: string;
    process_evidence: ReturnType<typeof boundaryFactOut>;
    packaging: ReturnType<typeof packagingDetail>;
  }[];
  process_source: string;
  answers: BoundaryDecision["answers"];
  recommended: string;
};
const boundaryDecisions: BoundaryDecision[] = [];
let boundaryIntakeQuestion: BoundaryIntakeQuestion | null = null;
const boundaryIntakeCandidateKeys = new Set<string>();
const unknownBoundaryNotAsked: { candidate: string; reason: string }[] = [];
{
  const candidates = [
    ...featureInfos.map((f) => ({
      name: f.name,
      classification: f.optional ? "optional_feature" : "core_feature",
      targetKind: "feature" as const,
      entities: f.entities.map((t) => t.name),
      requestNamed: f.requestNamed,
    })),
    ...neighboringDomains.map((d) => ({
      name: d.name,
      classification: "neighboring_domain",
      targetKind: "neighboring_domain" as const,
      entities: [] as string[],
      requestNamed: neighboringRequestOrder.has(key(d.name)),
    })),
  ];
  const unknownNamed = candidates.filter((candidate) => {
    const fact = boundaryFactByKey.get(key(candidate.name))!;
    return (
      fact.evidenceStatus === "unknown" &&
      candidate.requestNamed &&
      processSource !== "typical_assumption"
    );
  });
  for (const candidate of unknownNamed)
    boundaryIntakeCandidateKeys.add(key(candidate.name));
  for (const candidate of candidates) {
    const fact = boundaryFactByKey.get(key(candidate.name))!;
    if (fact.evidenceStatus !== "unknown") continue;
    if (boundaryIntakeCandidateKeys.has(key(candidate.name))) continue;
    unknownBoundaryNotAsked.push({
      candidate: candidate.name,
      reason:
        processSource === "typical_assumption"
          ? "Unknown under the labeled typical-process assumption. No fictional user is asked; the classification is an assumption to review, not a user fact."
          : "Unknown boundary evidence for work the request never named. No boundary question is created; the classification stays provisional and is named as a limit.",
    });
  }
  if (unknownNamed.length > 0) {
    const names = unknownNamed.map((c) => c.name);
    const splitEntitiesRemoved = unknownNamed
      .filter((c) => c.classification === "optional_feature")
      .flatMap((c) => c.entities);
    boundaryIntakeQuestion = {
      topic: "Team and ownership for the named work",
      question:
        `For ${names.join(", ")}: does the same team own this work ` +
        "around the same records, or does a separate team own part of it " +
        "in its own process or system of record? If separate, which part, " +
        "and should it stay in this module or split out?",
      candidates: names,
      candidate_details: unknownNamed.map((candidate) => ({
        candidate: candidate.name,
        classification: candidate.classification,
        process_evidence: boundaryFactOut(
          boundaryFactByKey.get(key(candidate.name))!,
        ),
        packaging: packagingDetail(candidate.name, candidate.targetKind),
      })),
      process_source: processSource,
      answers: [
        {
          is: "same_team_same_records",
          label:
            "Same team, same records: keep the named work together in this domain",
          recommended: true,
          entities_added: [],
          entities_removed: [],
          facts:
            "The request named this work together. Same team around the same records stays inside the domain even when products sell parts separately.",
        },
        {
          is: "separate_ownership_keep_inside",
          label:
            "Separate team, process or system for part of it, but keep that part in this module",
          recommended: false,
          entities_added: [],
          entities_removed: [],
          facts:
            "Separate ownership is recorded, and the separate part stays a feature with its boundary records and handoff named.",
        },
        {
          is: "separate_ownership_split",
          label:
            "Separate team, process or system for part of it, and split that part out",
          recommended: false,
          entities_added: [],
          entities_removed: splitEntitiesRemoved,
          facts:
            "The separate part becomes a neighboring domain with a separate domain model and handoff. Its optional-feature entities leave this module.",
        },
      ],
      recommended: "same_team_same_records",
    };
  }
  for (const candidate of candidates) {
    const fact = boundaryFactByKey.get(key(candidate.name))!;
    // Unknown evidence never creates one decision per candidate.
    // Named work is covered by the bundled intake question.
    // Unnamed and typical-assumption unknowns are completeness
    // limits above.
    if (fact.evidenceStatus === "unknown") continue;
    const packaging = packagingDetail(candidate.name, candidate.targetKind);
    const reasons: string[] = [];
    const productBoundary =
      packaging.sold_apart + packaging.integration;
    if (
      candidate.classification !== "neighboring_domain" &&
      fact.evidenceStatus === "assumed" &&
      (fact.sameTeam || fact.sameRecords) &&
      productBoundary > 0 &&
      productBoundary >= packaging.included
    )
      reasons.push(
        "The assumed typical process keeps this work with the same team or records, " +
          "but checked products sell it apart or reach it by integration. " +
          "This decision reviews the assumption, not a user fact.",
      );
    if (
      candidate.classification === "neighboring_domain" &&
      !fact.userWantsSplit &&
      (fact.sameTeam || fact.sameRecords || candidate.requestNamed) &&
      packaging.included > productBoundary + packaging.left_out
    )
      reasons.push(
        "The process classification is neighboring, but checked products " +
          "mostly include this work inside the product boundary.",
      );
    if (
      candidate.classification !== "neighboring_domain" &&
      (fact.separateOwnership || fact.separateSystemOfRecord)
    )
      reasons.push(
        "Process evidence says ownership or system of record is separate, " +
          "but the model keeps this work as a feature in this domain.",
      );
    if (
      candidate.classification === "neighboring_domain" &&
      !fact.userWantsSplit &&
      fact.sameTeam &&
      fact.sameRecords &&
      (fact.separateOwnership || fact.separateSystemOfRecord)
    )
      reasons.push(
        "The same team works around the same records, but ownership, system " +
          "of record, or the user's split request points across the boundary.",
      );
    if (reasons.length === 0) continue;
    const keepLabel =
      candidate.classification === "neighboring_domain"
        ? `Keep ${candidate.name} as a neighboring domain with a handoff`
        : `Keep ${candidate.name} inside this domain as a feature`;
    const moveLabel =
      candidate.classification === "neighboring_domain"
        ? `Bring ${candidate.name} inside this domain as a feature`
        : `Split ${candidate.name} out as a neighboring domain`;
    boundaryDecisions.push({
      candidate: candidate.name,
      classification: candidate.classification,
      topic: `${candidate.name} boundary`,
      reasons,
      process_source: processSource,
      ...(processAssumption
        ? { process_assumption: processAssumption }
        : {}),
      process_evidence: boundaryFactOut(fact),
      packaging,
      answers: [
        {
          is: "keep_process_boundary",
          label: keepLabel,
          recommended: true,
          entities_added: [],
          entities_removed: [],
          facts:
            processSource === "typical_assumption"
              ? "Recommended from the labeled typical-process assumption, not from a user fact."
              : "Recommended because the user's process decides the boundary.",
        },
        {
          is: "move_across_boundary",
          label: moveLabel,
          recommended: false,
          entities_added:
            candidate.classification === "neighboring_domain"
              ? []
              : [],
          entities_removed:
            candidate.classification === "neighboring_domain"
              ? []
              : candidate.entities,
          facts:
            candidate.classification === "neighboring_domain"
              ? "Bringing it inside requires modeling its entities as a feature in this domain."
              : "Splitting it out removes its entities from this module and requires a separate domain model and handoff.",
        },
      ],
      recommended: "keep_process_boundary",
    });
  }
}
const boundaryDecisionKeys = new Set(
  boundaryDecisions.map((d) => key(d.candidate)),
);
const neighboringDomainsOut = neighboringDomains.map((d) => {
  const claim = neighboringClaimByKey.get(key(d.name))!;
  return {
    name: d.name,
    job: d.job,
    boundary: d.boundary,
    handoff: d.handoff,
    ...(d.note ? { note: d.note } : {}),
    origin: d.origin,
    ...(d.source ? { source: d.source } : {}),
    ...(d.reason ? { reason: d.reason } : {}),
    request_named: neighboringRequestOrder.has(key(d.name)),
    separate_domain_model_required:
      neighboringRequestOrder.has(key(d.name)) &&
      !boundaryDecisionKeys.has(key(d.name)) &&
      !boundaryIntakeCandidateKeys.has(key(d.name)),
    boundary_decision: boundaryDecisionKeys.has(key(d.name)),
    boundary_intake_question: boundaryIntakeCandidateKeys.has(key(d.name)),
    process_boundary: boundaryFactOut(boundaryFactByKey.get(key(d.name))!),
    entities: [] as string[],
    lists: [] as string[],
    packaging: {
      status: claim.status,
      ...packagingDetail(d.name, "neighboring_domain"),
    },
  };
});

// Kind check: vendor kinds against the band rule, final model
// things only. Shared reference things are checked against the
// shared rule instead: vendor entity confirms, vendor list or
// platform contradicts and is noted, shared identity decides.
// Detail objects are fields or settings, not a kind claim, so
// they neither confirm nor contradict. A thing can be in both
// lists when vendors split.
const kindConfirmed: {
  thing: string;
  sorted_as: string;
  vendors: string[];
}[] = [];
const kindContradicted: {
  thing: string;
  sorted_as: string;
  band_sorted_as: string;
  request_named: boolean;
  shared_reference: boolean;
  decided_by: string;
  vendor_kinds: Record<string, string[]>;
}[] = [];
for (const t of [...classified].filter((x) => x.inModel).sort(byName)) {
  const agreeing: string[] = [];
  const disagreeing: Record<string, string[]> = {};
  for (const v of vendors) {
    const kinds = [...(t.vendorKinds.get(v) ?? [])].filter(
      (k) => k !== "detail",
    );
    if (kinds.length === 0) continue;
    const expectedKind = t.sharedReference ? "entity" : t.bandSortedAs;
    if (kinds.every((k) => k === expectedKind)) agreeing.push(v);
    else disagreeing[v] = kinds.sort();
  }
  if (agreeing.length > 0)
    kindConfirmed.push({
      thing: t.name,
      sorted_as: t.sharedReference ? "entity" : t.bandSortedAs,
      vendors: agreeing,
    });
  if (Object.keys(disagreeing).length > 0)
    kindContradicted.push({
      thing: t.name,
      sorted_as: t.sortedAs,
      band_sorted_as: t.bandSortedAs,
      request_named: t.requestNamed,
      shared_reference: t.sharedReference,
      // Contradiction is noted only; the rule decides. Shared
      // identity decides shared things, the request decides
      // request-named things, bands and feature decide the rest.
      decided_by: t.sharedReference
        ? "shared_reference_rule"
        : t.requestNamed
          ? "request"
          : "band_and_feature_rule",
      vendor_kinds: disagreeing,
    });
}

const featureOut = (f: FeatureInfo) => ({
  name: f.name,
  optional: f.optional,
  ...(f.subsetScope ? { subset_scope: f.subsetScope } : {}),
  ...(f.expansionGroup ? { expansion_group: f.expansionGroup } : {}),
  core_feature: !f.optional,
  job: f.job,
  leave_out: f.leaveOut,
  defining_entities: f.definingEntities,
  ...(f.note ? { note: f.note } : {}),
  origin: f.origin,
  ...(f.source ? { source: f.source } : {}),
  ...(f.reason ? { reason: f.reason } : {}),
  recommended: f.recommended,
  recommendation_basis: f.recommendationBasis,
  request_named: f.namedDirectly,
  contains_request_named_thing: f.inside.some((t) => t.requestNamed),
  coverage: round(f.coverage),
  entities: f.entities.map((t) => t.name),
  shared_reference_entities: f.entities
    .filter((t) => t.sharedReference)
    .map((t) => t.name),
  lists: f.lists.map((t) => t.name),
  platform_labels: f.platform.map((t) => t.name),
  modeling_choice_checks: modelingChoiceChecks
    .filter((check) => key(check.feature) === key(f.name))
    .map(modelingChoiceCheckOut),
  modeling_choice_candidates: modelingChoiceCandidates
    .filter((candidate) => key(candidate.feature) === key(f.name))
    .map((candidate) => candidate.id),
  counts: {
    things: f.inside.length,
    entities: f.entities.length,
    shared_reference_entities: f.entities.filter((t) => t.sharedReference)
      .length,
    lists: f.lists.length,
    platform_labels: f.platform.length,
  },
  boundary_decision: boundaryDecisionKeys.has(key(f.name)),
  boundary_intake_question: boundaryIntakeCandidateKeys.has(key(f.name)),
  process_boundary: boundaryFactOut(boundaryFactByKey.get(key(f.name))!),
  packaging: {
    status: featureClaimByKey.get(key(f.name))!.status,
    ...packagingDetail(f.name, "feature"),
  },
});
const bandOut = (t: Classified) => ({
  size: t.bands?.size ?? null,
  fields: t.bands?.fields ?? null,
  common_fields: t.bands?.commonFields ?? null,
  added_by: t.bands?.addedBy ?? null,
});

// Question counts, no cap. One optional features yes or no
// decision when optional features exist, and every open modeling
// choice. No optional entities questions: optional means the
// feature is optional. That count is before any answer; modeling
// choices inside a feature the user does not choose are skipped
// and the count drops. The recommended count is the same
// arithmetic on the recommended path, core plus recommended
// optional features.
const optionalFeaturesDecision = optionalFeatureInfos.length > 0 ? 1 : 0;
const boundaryDecisionCount = boundaryDecisions.length;
const boundaryIntakeQuestionCount = boundaryIntakeQuestion ? 1 : 0;
const modelingWhenRecommended = asked.filter(
  (q) =>
    featureInfoByKey.get(key(q.candidate.feature))?.recommended ?? false,
).length;
const questionCount =
  scopeQuestionCount +
  boundaryIntakeQuestionCount +
  boundaryDecisionCount +
  optionalFeaturesDecision +
  asked.length;
const questionCountWhenRecommended =
  scopeQuestionCount +
  boundaryIntakeQuestionCount +
  boundaryDecisionCount +
  optionalFeaturesDecision +
  modelingWhenRecommended;

// Completeness, the headline. Every candidate job is accounted
// for as a core feature, an optional feature, or a neighboring
// domain. Every final thing is in exactly one feature, and
// every feature holds at least one entity, which validation
// already enforced. Neighboring domains hold no entities here.
// Closure counts come first among the gaps: inputs, vendor
// objects, vendor-only things and flows classified and
// unclassified, boundary checks, additions by source, rejected
// classifications with reasons, neighboring internal
// classifications, and closure contradictions. Complete is
// true only with zero leftovers, the existing accounting, and
// no unexplained closure contradiction. Gaps in checking are
// named: things no vendor read found, choices no vendor
// answered, packaging claims nobody checked, per feature and
// neighboring domain.
const memoryClassified = classified.filter((t) => t.inMemory);
const modelClassified = classified.filter((t) => t.inModel);
const sharedReferenceEntities = modelClassified
  .filter((t) => t.sharedReference)
  .sort(byName)
  .map((t) => ({
    name: t.name,
    feature: t.feature,
    owner_domain: t.ownerDomain,
    also_used_by: t.alsoUsedBy,
    sorted_as: t.sortedAs,
    band_sorted_as: t.bandSortedAs,
  }));
const accounted = modelClassified.filter((t) => t.feature !== null).length;
const memoryAccounted = memoryClassified.filter(
  (t) => t.feature !== null,
).length;
const featuresWithoutEntities = featureInfos
  .filter((f) => f.entities.length === 0)
  .map((f) => f.name);
const closureComplete =
  inputsUnclassified.length === 0 &&
  flowsUnclassified.length === 0 &&
  vendorObjectsUnclassified.length === 0 &&
  vendorOnlyLeftovers.length === 0 &&
  unexplainedContradictions.length === 0;
const isComplete =
  accounted === modelClassified.length &&
  memoryAccounted === memoryClassified.length &&
  featuresWithoutEntities.length === 0 &&
  closureComplete;
const completeness = {
  scenario: scenarioRecord,
  scenario_primary: scenarioPrimary,
  scenario_secondary_flags: scenarioSecondaryFlags,
  scenario_evidence: scenarioEvidence,
  vendor_role: vendorRole,
  scope_question: scopeQuestion ? scopeQuestion.topic : null,
  scope_question_count: scopeQuestionCount,
  subset_scope_answer: subsetScope?.scopeAnswer ?? null,
  subset_expansion_pass: subsetScope?.expansionPass ?? null,
  subset_expansion_required:
    subsetScope?.expansionPass === "required",
  subset_narrow_features: subsetScope
    ? featureInfos
        .filter((f) => f.subsetScope === "narrow")
        .map((f) => f.name)
    : [],
  subset_narrow_feature_count: subsetScope
    ? featureInfos.filter((f) => f.subsetScope === "narrow").length
    : 0,
  subset_expansion_features_modeled: subsetScope
    ? featureInfos
        .filter((f) => f.subsetScope === "expansion")
        .map((f) => f.name)
    : [],
  subset_expansion_groups: subsetScope?.expansionGroups ?? [],
  subset_expansion_group_count:
    subsetScope?.expansionGroups.length ?? 0,
  subset_selected_expansion_groups:
    subsetScope?.selectedExpansionGroups ?? [],
  subset_expansion_groups_modeled: subsetScope
    ? subsetScope.expansionGroups
        .filter((group) =>
          featureInfos.some(
            (f) =>
              f.subsetScope === "expansion" &&
              key(f.expansionGroup ?? "") === key(group.name),
          ),
        )
        .map((group) => group.name)
    : [],
  subset_expansion_groups_unmodeled: subsetScope
    ? subsetScope.expansionGroups
        .filter(
          (group) =>
            !featureInfos.some(
              (f) =>
                f.subsetScope === "expansion" &&
                key(f.expansionGroup ?? "") === key(group.name),
            ),
        )
        .map((group) => group.name)
    : [],
  subset_expansion_recommended:
    scenarioPrimary === "subset_of_saas_domain"
      ? optionalFeatureInfos
          .filter(
            (f) => f.subsetScope === "expansion" && f.recommended,
          )
          .map((f) => f.name)
      : [],
  jtbd_outcome: jtbdScope?.outcome ?? null,
  jtbd_obligations: jtbdScope?.obligations ?? [],
  jtbd_closure_condition: jtbdScope?.closureCondition ?? null,
  adjacent_evidence: jtbdScope?.adjacentEvidence ?? [],
  inputs_total: inputs.length,
  inputs_classified: inputCoverage.size,
  inputs_unclassified: inputsUnclassified.map(
    (input) => `${input.name} (source: ${input.source})`,
  ),
  vendor_objects_total: vendorObjectsFlat.length,
  vendor_objects_classified: vendorObjectsFlat.filter((o) =>
    vendorObjectClassified(o),
  ).length,
  vendor_objects_unclassified: vendorObjectsUnclassified.map(
    (o) => `${o.vendor}: ${o.object}`,
  ),
  vendor_only_total: vendorOnlyByKey.size,
  vendor_only_leftovers: vendorOnlyLeftovers.map((entry) => entry.name),
  vendor_only_classified: vendorOnlyClassified,
  flows_total: flows.length,
  flows_classified: flowCoverage.size,
  flows_unclassified: flowsUnclassified.map((flow) => flow.name),
  boundary_checks: boundaryChecks.map((check) => ({
    kind: check.kind,
    result: check.result,
    reason: check.reason,
    flows: flows
      .filter((flow) => flow.kinds.includes(check.kind))
      .map((flow) => flow.name),
  })),
  additions: {
    features: addedFeatures.length,
    entities: addedEntities.length,
    neighboring_domains: addedNeighbors.length,
    total:
      addedFeatures.length + addedEntities.length + addedNeighbors.length,
  },
  additions_by_source: additionsBySource,
  rejected_count: classifications.filter((c) => c.outcome === "rejected")
    .reduce((sum, c) => sum + c.subjects.length, 0),
  rejected: rejectedClassifications,
  neighboring_internal_count: classifications
    .filter((c) => c.outcome === "neighboring_internal")
    .reduce((sum, c) => sum + c.subjects.length, 0),
  neighboring_internal: neighboringInternalClassifications,
  closure_contradictions: closureContradictions,
  closure_contradictions_unexplained: unexplainedContradictions.length,
  process_source: processSource,
  process_is_assumption: processSource === "typical_assumption",
  ...(processAssumption ? { process_assumption: processAssumption } : {}),
  process_domain: processDomain,
  process_actors: processActors.map((a) => a.name),
  process_steps: processSteps.map((s) => s.name),
  process_lifecycles: [...new Set(processSteps.map((s) => s.lifecycle))],
  process_records_together: processRecordsTogether,
  process_handoffs: processHandoffs.map((h) => ({
    name: h.name,
    from_step: h.fromStep,
    to_step: h.toStep,
    record: h.record,
    boundary: h.boundary,
  })),
  process_boundary_facts_accounted: boundaryFacts.length,
  process_boundary_candidates:
    featureInfos.length + neighboringDomains.length,
  process_unknown_boundary_evidence: boundaryFacts
    .filter((f) => f.evidenceStatus === "unknown")
    .map((f) => f.candidate),
  boundary_decisions: boundaryDecisions.map((d) => d.candidate),
  boundary_decision_count: boundaryDecisions.length,
  boundary_intake_question: boundaryIntakeQuestion
    ? boundaryIntakeQuestion.candidates
    : [],
  boundary_intake_question_count: boundaryIntakeQuestionCount,
  unknown_boundary_not_asked: unknownBoundaryNotAsked,
  candidate_features: featureInfos.length + neighboringDomains.length,
  memory_features: memoryFeatures.length,
  final_features: featureInfos.length,
  added_features: addedFeatures.map((f) => f.name),
  added_neighboring_domains: addedNeighbors.map((d) => d.name),
  core_feature: coreFeature.name,
  optional_features: optionalFeatureInfos.map((f) => f.name),
  neighboring_domains: neighboringDomains.map((d) => d.name),
  neighboring_domains_accounted: neighboringDomains.length,
  request_named_neighboring_domains: neighboringDomains
    .filter((d) => neighboringRequestOrder.has(key(d.name)))
    .map((d) => d.name),
  scope_expansion_required: neighboringDomains.some(
    (d) =>
      neighboringRequestOrder.has(key(d.name)) &&
      !boundaryDecisionKeys.has(key(d.name)) &&
      !boundaryIntakeCandidateKeys.has(key(d.name)),
  ),
  memory_things: memoryClassified.length,
  memory_accounted: memoryAccounted,
  final_things: modelClassified.length,
  added_things: addedEntities.map((e) => e.name),
  accounted,
  shared_reference_entities: sharedReferenceEntities.map((t) => t.name),
  shared_reference_count: sharedReferenceEntities.length,
  features_without_entities: featuresWithoutEntities,
  complete: isComplete,
  vendor_only_candidates: vendorOnlyLeftovers.map((entry) => ({
    name: entry.name,
    vendors_present: entry.vendors,
  })),
  request_only: classified
    .filter((t) => t.requestNamed && !t.inModel)
    .sort(byName)
    .map((t) => t.name),
  request_named_features: featureInfos
    .filter((f) => featureRequestOrder.has(key(f.name)))
    .map((f) => f.name),
  memory_zero_vendor_coverage: memoryClassified
    .filter((t) => t.present.size === 0)
    .sort(byName)
    .map((t) => t.name),
  final_zero_vendor_coverage: modelClassified
    .filter((t) => t.present.size === 0)
    .sort(byName)
    .map((t) => t.name),
  modeling_choice_checks: modelingChoiceSummary,
  modeling_choice_types_found: modelingChoiceSummary.types_found,
  modeling_choice_candidates_total:
    modelingChoiceSummary.candidates_total,
  modeling_choice_candidates_by_type:
    modelingChoiceSummary.candidates_by_type,
  modeling_choice_candidates_by_materiality:
    modelingChoiceSummary.candidates_by_materiality,
  choices_total: questionsAll.length,
  choices_settled: questionsAll.filter((q) => q.settled).length,
  choices_open: asked.length,
  choices_zero_vendor_answers: questionsAll
    .filter((q) => q.checked === 0)
    .map((q) => q.candidate.id)
    .sort(),
  packaging_claims_unchecked: featureClaims
    .filter((c) => c.checked === 0)
    .map((c) => c.feature),
  neighboring_domain_claims_unchecked: neighboringDomainClaims
    .filter((c) => c.checked === 0)
    .map((c) => c.neighboring_domain),
};

// Filter (references/filter.md). The filter writes an optional
// `filter` section after the aggregate. When it is present, it is
// checked here and the filtered result is built from it: every
// feature with its status, every question of a kept feature asked
// or made a note with its default, the model notes, the limits,
// and the entities under those choices.
const FILTER_MAX_FEATURES = 8;
const FILTER_MAX_QUESTIONS = 6;
const FILTER_STATUSES = ["core", "common", "also_available", "cut"];
const FILTER_OUTCOMES = ["asked", "note"];
const FILTER_NOTE_SHARE = 75;
const FILTER_COMMON_SHARE = 75;
const FILTER_CORE_SHARE = 85;
const FILTER_CORE_OUTCOMES = ["core", "moved", "cut"];
const isShare = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100 && v % 10 === 0;
type FilteredCoreEntity = {
  name: string;
  share: number;
  outcome: string;
  moved_to: string | null;
  reason: string;
};
type FilteredFeature = {
  name: string;
  status: string;
  share: number | null;
  reason: string;
  entities?: FilteredCoreEntity[];
};
type FilteredQuestion = {
  candidate: string;
  topic: string;
  feature: string;
  outcome: string;
  default: string;
  shares: Record<string, number>;
  reason: string;
};
let filtered: null | {
  features: FilteredFeature[];
  questions: FilteredQuestion[];
  notes: { text: string; reason: string }[];
  limits: string[];
  entities: string[];
} = null;
if (data.filter !== undefined) {
  const section = data.filter;
  if (!isObj(section)) {
    err('filter: must be an object (references/filter.md, section 4).');
  } else {
    const featureByKey = new Map(featureInfos.map((fi) => [key(fi.name), fi]));
    const questionById = new Map(questionsAll.map((q) => [q.candidate.id, q]));
    const features: FilteredFeature[] = [];
    const seenFeatures = new Set<string>();
    // Entities an answer creates follow their question, not a share.
    const answerCreated = new Set(
      modelingChoiceCandidates.flatMap((c) =>
        c.answers.flatMap((a) => a.conditionalEntities.map((n) => key(n))),
      ),
    );
    for (const [i, raw] of arrFrom(section.features, "filter.features").entries()) {
      const at = `filter.features[${i}]`;
      const name = str(raw, "name", at);
      const status = str(raw, "status", at);
      const reason = str(raw, "reason", at);
      const info = featureByKey.get(key(name));
      if (!info) {
        err(`${at}: unknown feature "${name}". It is not in the aggregate result.`);
        continue;
      }
      if (seenFeatures.has(key(name))) err(`${at}: feature "${name}" appears twice.`);
      seenFeatures.add(key(name));
      if (!FILTER_STATUSES.includes(status))
        err(`${at}: status must be one of ${FILTER_STATUSES.join(", ")}.`);
      if (!info.optional && status !== "core")
        err(`${at}: "${info.name}" is the core feature, so its status is core.`);
      if (info.optional && status === "core")
        err(`${at}: "${info.name}" is optional; only the core feature is core.`);
      const share = info.optional ? raw.share : null;
      if (info.optional && !isShare(share))
        err(`${at}: share must be 0 to 100 in steps of 10.`);
      if (isShare(share) && status === "common" && share < FILTER_COMMON_SHARE)
        err(`${at}: a common feature has a share of ${FILTER_COMMON_SHARE} or more.`);
      if (isShare(share) && status === "also_available" && share >= FILTER_COMMON_SHARE)
        err(`${at}: a feature with a share of ${FILTER_COMMON_SHARE} or more is common.`);
      const feature: FilteredFeature = { name: info.name, status, share: isShare(share) ? share : null, reason };
      if (!info.optional) {
        const coreEntities = info.entities.filter((e) => !answerCreated.has(key(e.name)));
        const coreByKey = new Map(coreEntities.map((e) => [key(e.name), e]));
        const seenCore = new Set<string>();
        feature.entities = [];
        for (const [j, rawEntity] of arrFrom(raw.entities ?? [], `${at}.entities`).entries()) {
          const eAt = `${at}.entities[${j}]`;
          const eName = str(rawEntity, "name", eAt);
          const eOutcome = str(rawEntity, "outcome", eAt);
          const eReason = str(rawEntity, "reason", eAt);
          const eShare = rawEntity.share;
          const entity = coreByKey.get(key(eName));
          if (!entity) {
            err(`${eAt}: "${eName}" is not an entity of the core that no answer creates.`);
            continue;
          }
          if (seenCore.has(key(eName))) err(`${eAt}: "${eName}" appears twice.`);
          seenCore.add(key(eName));
          if (!isShare(eShare)) err(`${eAt}: share must be 0 to 100 in steps of 10.`);
          if (!FILTER_CORE_OUTCOMES.includes(eOutcome))
            err(`${eAt}: outcome must be one of ${FILTER_CORE_OUTCOMES.join(", ")}.`);
          if (isShare(eShare) && eOutcome === "core" && eShare < FILTER_CORE_SHARE)
            err(`${eAt}: an entity stays in the core only with a share of ${FILTER_CORE_SHARE} or more.`);
          if (isShare(eShare) && eOutcome !== "core" && eShare >= FILTER_CORE_SHARE)
            err(`${eAt}: an entity with a share of ${FILTER_CORE_SHARE} or more stays in the core.`);
          let movedTo: string | null = null;
          if (eOutcome === "moved") {
            const target = featureByKey.get(key(str(rawEntity, "moved_to", eAt)));
            if (!target || !target.optional)
              err(`${eAt}: moved_to must name an optional feature of the aggregate result.`);
            else movedTo = target.name;
          }
          feature.entities.push({
            name: entity.name,
            share: isShare(eShare) ? eShare : 0,
            outcome: eOutcome,
            moved_to: movedTo,
            reason: eReason,
          });
        }
        for (const e of coreEntities)
          if (!seenCore.has(key(e.name)))
            err(`${at}.entities: "${e.name}" has no share. Every entity of the core that no answer creates gets one.`);
      }
      features.push(feature);
    }
    for (const info of featureInfos)
      if (!seenFeatures.has(key(info.name)))
        err(`filter.features: "${info.name}" has no decision. Every feature is kept or cut, with a reason.`);
    const kept = features.filter((x) => x.status !== "cut");
    if (kept.length > FILTER_MAX_FEATURES)
      err(`filter.features: ${kept.length} kept features exceeds the maximum of ${FILTER_MAX_FEATURES} including the core.`);
    const keptKeys = new Set(kept.map((x) => key(x.name)));
    const questions: FilteredQuestion[] = [];
    const seenQuestions = new Set<string>();
    for (const [i, raw] of arrFrom(section.questions, "filter.questions").entries()) {
      const at = `filter.questions[${i}]`;
      const id = str(raw, "candidate", at);
      const outcome = str(raw, "outcome", at);
      const reason = str(raw, "reason", at);
      const chosen = str(raw, "default", at);
      const question = questionById.get(id);
      if (!question) {
        err(`${at}: unknown candidate "${id}". It is not in the aggregate result.`);
        continue;
      }
      if (seenQuestions.has(id)) err(`${at}: candidate "${id}" appears twice.`);
      seenQuestions.add(id);
      if (!FILTER_OUTCOMES.includes(outcome))
        err(`${at}: outcome must be one of ${FILTER_OUTCOMES.join(", ")}.`);
      if (!question.candidate.answers.some((a) => a.is === chosen))
        err(`${at}: default "${chosen}" is not an answer of "${id}" (${question.candidate.answers.map((a) => a.is).join(", ")}).`);
      if (!keptKeys.has(key(question.candidate.feature)))
        err(`${at}: "${id}" belongs to "${question.candidate.feature}", which is not kept.`);
      const shares: Record<string, number> = {};
      const sharesRaw = isObj(raw.shares) ? raw.shares : {};
      for (const a of question.candidate.answers) {
        const v = sharesRaw[a.is];
        if (!isShare(v)) err(`${at}: shares needs "${a.is}" as 0 to 100 in steps of 10.`);
        else shares[a.is] = v;
      }
      const top = Math.max(0, ...Object.values(shares));
      if (chosen in shares && shares[chosen] < top)
        err(`${at}: default "${chosen}" does not have the highest share.`);
      if (outcome === "asked" && chosen in shares && shares[chosen] >= FILTER_NOTE_SHARE)
        err(`${at}: a default with a share of ${FILTER_NOTE_SHARE} or more is a model note, not asked.`);
      questions.push({
        candidate: id,
        topic: question.candidate.topic,
        feature: question.candidate.feature,
        outcome,
        default: chosen,
        shares,
        reason,
      });
    }
    for (const question of questionsAll)
      if (keptKeys.has(key(question.candidate.feature)) && !seenQuestions.has(question.candidate.id))
        err(`filter.questions: "${question.candidate.id}" has no decision. Every question of a kept feature is asked or made a note.`);
    const asked = questions.filter((x) => x.outcome === "asked");
    if (asked.length > FILTER_MAX_QUESTIONS)
      err(`filter.questions: ${asked.length} asked questions exceeds the maximum of ${FILTER_MAX_QUESTIONS}.`);
    const notes = arrFrom(section.notes ?? [], "filter.notes").map((raw, i) => ({
      text: str(raw, "text", `filter.notes[${i}]`),
      reason: str(raw, "reason", `filter.notes[${i}]`),
    }));
    const limits =
      section.limits === undefined ? [] : stringList(section.limits, "filter.limits");
    const scope = new Set<string>();
    const coreDecisions = new Map(
      (features.find((x) => x.status === "core")?.entities ?? []).map((e) => [key(e.name), e]),
    );
    for (const info of featureInfos)
      if (keptKeys.has(key(info.name)))
        for (const e of info.entities) {
          const decision = info.optional ? undefined : coreDecisions.get(key(e.name));
          if (!decision || decision.outcome === "core") scope.add(e.name);
        }
    for (const e of coreDecisions.values())
      if (e.outcome === "moved" && e.moved_to && keptKeys.has(key(e.moved_to))) scope.add(e.name);
    for (const q of questions) {
      const candidate = questionById.get(q.candidate)?.candidate;
      const picked = candidate?.answers.find((a) => a.is === q.default);
      if (!candidate || !picked) continue;
      for (const a of candidate.answers)
        if (a !== picked) for (const c of a.conditionalEntities) scope.delete(c);
      for (const c of picked.conditionalEntities) scope.add(c);
    }
    filtered = { features, questions, notes, limits, entities: [...scope].sort() };
  }
}
if (errors.length > 0)
  fail(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);

const featuresOut = [...featureInfos]
  .sort((a, b) => Number(a.optional) - Number(b.optional))
  .map(featureOut);
const optionalFeaturesOut = [...optionalFeatureInfos]
  .sort(
    (a, b) =>
      Number(b.recommended) - Number(a.recommended) ||
      b.coverage - a.coverage ||
      a.name.localeCompare(b.name),
  )
  .map(featureOut);
console.log(
  JSON.stringify(
    {
      status: isComplete ? "done" : "not_clean",
      request: requestText,
      scenario: scenarioRecord,
      ...(mainName ? { main: thingByKey.get(key(mainName))!.name } : {}),
      vendors,
      vendor_role: vendorRole,
      adjacent_evidence: jtbdScope?.adjacentEvidence ?? [],
      scope_question: scopeQuestion,
      completeness,
      closure: {
        inputs_total: completeness.inputs_total,
        inputs_classified: completeness.inputs_classified,
        inputs_unclassified: completeness.inputs_unclassified,
        vendor_objects_total: completeness.vendor_objects_total,
        vendor_objects_classified: completeness.vendor_objects_classified,
        vendor_objects_unclassified:
          completeness.vendor_objects_unclassified,
        vendor_only_leftovers: completeness.vendor_only_leftovers,
        vendor_only_classified: completeness.vendor_only_classified,
        flows_total: completeness.flows_total,
        flows_classified: completeness.flows_classified,
        flows_unclassified: completeness.flows_unclassified,
        boundary_checks: completeness.boundary_checks,
        additions: completeness.additions,
        additions_by_source: completeness.additions_by_source,
        rejected_count: completeness.rejected_count,
        rejected: completeness.rejected,
        neighboring_internal_count:
          completeness.neighboring_internal_count,
        neighboring_internal: completeness.neighboring_internal,
        closure_contradictions: completeness.closure_contradictions,
        complete: isComplete,
      },
      inputs: inputs.map((input, index) => ({
        name: input.name,
        source: input.source,
        classification: inputCoverage.has(index)
          ? classificationOut(inputCoverage.get(index)!)
          : null,
      })),
      flows: flows.map((flow, index) => ({
        name: flow.name,
        phase: flow.phase,
        kinds: flow.kinds,
        from: flow.from,
        to: flow.to,
        ...(flow.record ? { record: flow.record } : {}),
        ...(flow.actor ? { actor: flow.actor } : {}),
        classification: flowCoverage.has(index)
          ? classificationOut(flowCoverage.get(index)!)
          : null,
      })),
      boundary_checks: completeness.boundary_checks,
      reconciliation: {
        additions: {
          features: addedFeatures.map((f) => ({
            name: f.name,
            optional: f.optional,
            ...(f.subsetScope ? { subset_scope: f.subsetScope } : {}),
            ...(f.expansionGroup
              ? { expansion_group: f.expansionGroup }
              : {}),
            job: f.job,
            leave_out: f.leaveOut,
            defining_entities: f.definingEntities,
            origin: f.origin,
            source: f.source,
            reason: f.reason,
          })),
          entities: addedEntities.map((e) => ({
            name: e.name,
            feature: e.feature,
            size: e.bands.size,
            fields: e.bands.fields,
            common_fields: e.bands.commonFields,
            added_by: e.bands.addedBy,
            shared_reference: e.sharedReference,
            owner_domain: e.ownerDomain,
            also_used_by: e.alsoUsedBy,
            modeling_choice_candidates: modelingChoiceCandidates
              .filter((candidate) =>
                candidate.entities.some(
                  (name) => key(name) === key(e.name),
                ),
              )
              .map((candidate) => candidate.id),
            origin: e.origin,
            source: e.source,
            reason: e.reason,
          })),
          neighboring_domains: addedNeighbors.map((d) => ({
            name: d.name,
            job: d.job,
            boundary: d.boundary,
            handoff: d.handoff,
            origin: d.origin,
            source: d.source,
            reason: d.reason,
          })),
        },
        additions_by_source: additionsBySource,
        classifications: classifications.map(classificationOut),
      },
      process: {
        source: processRecord.source,
        ...(processRecord.assumption
          ? { assumption: processRecord.assumption }
          : {}),
        domain: processRecord.domain,
        actors: processRecord.actors,
        steps: processRecord.steps,
        records_together: processRecord.recordsTogether,
        handoffs: processRecord.handoffs.map((h) => ({
          name: h.name,
          from_step: h.fromStep,
          to_step: h.toStep,
          record: h.record,
          boundary: h.boundary,
        })),
        boundary_facts: boundaryFacts.map(boundaryFactOut),
      },
      boundary_intake_question: boundaryIntakeQuestion,
      boundary_decisions: boundaryDecisions,
      features: featuresOut,
      neighboring_domains: neighboringDomainsOut,
      shared_reference_entities: sharedReferenceEntities,
      question_count: questionCount,
      question_count_when_recommended: questionCountWhenRecommended,
      question_breakdown: {
        scope_question: scopeQuestionCount,
        boundary_intake_question: boundaryIntakeQuestionCount,
        boundary_decisions: boundaryDecisionCount,
        optional_features: optionalFeaturesDecision,
        neighboring_domains: 0,
        modeling: asked.length,
        modeling_when_recommended: modelingWhenRecommended,
      },
      boundary_decision_count: boundaryDecisionCount,
      modeling_question_count: asked.length,
      entities_when_recommended: entitiesWhenRecommended,
      lists_when_recommended: listsWhenRecommended,
      platform_labels_when_recommended: platformWhenRecommended,
      features_when_recommended: recommendedFeatures.map((f) => f.name),
      optional_features: optionalFeaturesOut,
      modeling_choice_checks: modelingChoiceChecks.map(
        modelingChoiceCheckOut,
      ),
      modeling_choices: questionsAll.map(questionOut),
      questions: asked.map(questionOut),
      settled_facts: questionsAll
        .filter((q) => q.settled)
        .map((q) => ({
          candidate: q.candidate.id,
          about: q.candidate.topic,
          topic: q.candidate.topic,
          type: q.candidate.type,
          feature: q.candidate.feature,
          entities: q.candidate.entities,
          materiality: q.candidate.materiality,
          fact: q.best.label,
          is: q.settledWay,
          changes: q.best.changes,
          relationships: q.best.relationships,
          conditional_entities: q.best.conditionalEntities,
          vendors_checked: q.checked,
          vendors: q.votes.get(q.settledWay!)!,
        })),
      dropped_singletons: droppedSingletons.map((t) => ({
        name: t.name,
        coverage: round(t.coverage),
        vendors_present: vendors.filter((v) => t.present.has(v)),
      })),
      things: [...classified].sort(byName).map((t) => ({
        name: t.name,
        kind: t.kind,
        sorted_as: t.sortedAs,
        band_sorted_as: t.bandSortedAs,
        ...bandOut(t),
        shared_reference: t.sharedReference,
        owner_domain: t.ownerDomain,
        also_used_by: t.alsoUsedBy,
        modeling_choice_candidates: modelingChoiceCandidates
          .filter((candidate) =>
            candidate.entities.some((name) => key(name) === key(t.name)),
          )
          .map((candidate) => candidate.id),
        in_memory: t.inMemory,
        in_model: t.inModel,
        origin: t.origin,
        ...(t.source ? { source: t.source } : {}),
        ...(t.reason ? { reason: t.reason } : {}),
        ...(classificationByVendorThingKey.has(key(t.name))
          ? {
              vendor_only_classification:
                classificationByVendorThingKey.get(key(t.name)),
            }
          : {}),
        feature: t.feature,
        feature_optional: t.featureOptional,
        request_named: t.requestNamed,
        vendors_present: vendors.filter((v) => t.present.has(v)),
        vendors_absent: vendors.filter((v) => !t.present.has(v)),
        coverage: round(t.coverage),
        object_names: Object.fromEntries(
          vendors
            .filter((v) => t.objectNames.has(v))
            .map((v) => [v, t.objectNames.get(v)!]),
        ),
      })),
      variance: {
        contradiction_rule:
          "Scenario classification decides what product evidence may prove. " +
          "The user's process decides domain boundaries. Feature membership, " +
          "defining entities, the shared reference rule and the band rule decide " +
          "the rest; vendor packaging contradiction becomes a boundary decision " +
          "when assumed process evidence crosses a product boundary or process " +
          "evidence conflicts, and is otherwise noted. Known user process " +
          "evidence settles a crossing. Unknown named work gets one bundled " +
          "intake question; unknown unnamed work is a named limit. " +
          "When the request names the thing, the request wins over the band sort.",
        scenario: scenarioRecord,
        scope_question: scopeQuestion,
        process_source: processSource,
        ...(processAssumption
          ? { process_assumption: processAssumption }
          : {}),
        boundary_intake_question: boundaryIntakeQuestion,
        boundary_decisions: boundaryDecisions,
        unknown_boundary_not_asked: unknownBoundaryNotAsked,
        memory_only: classified
          .filter((t) => t.inMemory && t.present.size === 0)
          .sort(byName)
          .map((t) => t.name),
        vendor_only: vendorOnlyLeftovers.map((entry) => ({
          name: entry.name,
          vendors_present: entry.vendors,
        })),
        vendor_only_classified: vendorOnlyClassified,
        neighboring_internal: neighboringInternalClassifications,
        rejected: rejectedClassifications,
        closure_contradictions: closureContradictions,
        feature_claims: featureClaims,
        feature_confirmed: featureConfirmed,
        feature_contradicted: featureContradicted,
        neighboring_domain_claims: neighboringDomainClaims,
        neighboring_domain_confirmed: neighboringConfirmed,
        neighboring_domain_contradicted: neighboringContradicted,
        vendors_dropped_by_verification: droppedVendors,
        kind_confirmed: kindConfirmed,
        kind_contradicted: kindContradicted,
        mixed_kinds: classified
          .filter((t) => t.kinds.size > 1)
          .sort(byName)
          .map((t) => t.name),
      },
      filter_applied: filtered !== null,
      filtered,
      warnings,
    },
    null,
    2,
  ),
);
