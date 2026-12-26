// Aggregates one multi-path research file into a completeness
// report, features with their entities, questions and a variance
// report.
//
// Scenario classification comes first. A SaaS-domain request
// mirrors a known category, so leading products are strong
// evidence. Work with no known domain has no products: its model
// comes from the user's answer or a labeled assumption. A subset
// of a known SaaS domain names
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
// lists. A feature is the smallest job an organization could leave
// out or use alone. Its estimate of use decides whether it is
// built for everyone. Neighboring domains are separate domains with a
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
//   memory_side_effects   what a system of this domain does with an
//                         entity beyond keeping its records, from
//                         memory; no feature and no entity
//   usage                 the estimate of use, before any search: of
//                         100 organizations of the segment, how
//                         many use each feature and side effect; an
//                         entity has no estimate, it is built with
//                         the features that need it
//   usage_added           the same estimate for what was added after
//                         search
//   memory_vendors        vendors from model memory, before search
//   vendor_verification   search check: each vendor still exists?
//   vendor_entities       one entry per vendor, from that vendor's
//                         own object list or data model page
//   optional_verification search check of packaging claims, per
//                         feature or neighboring domain
//   side_effect_verification  whether each vendor includes each side
//                         effect out of the box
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
// job from domain knowledge is a feature inside this domain or
// a neighboring domain. The
// user's process decides. Work done by the same team around the
// same records stays a feature, even when SaaS products sell it
// separately and even when it has its own lifecycle. A
// neighboring domain means separate ownership, process, or
// system of record, or the user wants it split, with a clear
// handoff from this domain. Sold separately is product
// evidence, never the verdict. Neighboring domains are not
// optional features and carry no entities here. Boundary
// entities and results this domain stores belong to the
// feature that uses them. Vendor research compares
// product boundaries and entities with the process. Known
// user process evidence settles a crossing and packaging is
// noted. Assumed evidence crossing a product boundary, or
// conflicting process evidence, creates an explicit boundary
// decision. It never silently classifies work as neighboring. If the request names a neighboring
// domain with separate process evidence, scope expands to a
// separate domain model for it.
//
// No boxes and no optional mark per entity. A feature with an
// estimate of use of 75 or more is always built with its entities
// and lists; every other feature is yes or no, with its entities
// and lists inside. Every entity and list belongs to
// every feature that needs it, at least one, and is built once.
// Closure reconciliation before questions: nothing that entered
// the process may disappear unclassified. An input, a
// vendor object, a flow or a request name that memory missed is
// a leftover until reconciliation classifies it: existing
// feature or thing, synonym, added feature, thing or
// neighboring domain, shared reference, neighboring internal,
// boundary record, detail, list, existing
// vendor, or rejected with a reason. Unclassified leftovers
// are errors naming each one. Added features are
// scored like all others. Added entities carry
// the same bands and shared check as memory entities.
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
//   entity   everything else. Anything users add during work is
//            an entity even when small, never a list. So is a
//            name with more_than_20 values, such as Tag.
// Vendor kinds confirm or contradict the band rule; they never
// sort final things. Feature membership and the band rule
// decide, and a vendor contradiction is only noted, unless the
// request names the thing: then the request wins over the band
// sort and a list is built as an entity in its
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
// entity even when bands sort list. Its features decide
// when it is built; ownership is separate. The
// build reuses the existing entity in the instance when present,
// creates the shared entity when absent, links to it, and never
// copies list values into this module. Feature membership,
// defining entities, bands, shared identity and the request
// decide which entities exist. Nothing else does: every entity
// is in a feature, and only a feature is chosen or left out.
// Work some organizations do in a fuller way, with an entity the
// others do not have, is a feature of its own. Vendor kind
// contradiction is noted; the shared rule decides. Packaging evidence checks classification claims: an
// feature not built for everyone or a neighboring domain is expected
// sold apart or left out, a feature built for everyone included. It never
// moves a thing, a feature, or a neighboring domain.
// Research decides nothing about what to build: memory and the
// verified products are evidence, and the filter
// (references/filter.md) decides what is core, common or offered.
// While a subset is unresolved or narrow only, only narrow
// features are modeled; wider work stays in expansion groups,
// outside the feature, entity, thing and question counts.
// Coverage counts verified vendors only.
//
// Usage: bun scripts/aggregate.ts <research.json> [--result <result.json>] [--report]
// Prints the errors, or one status line when the file is clean.
// --result writes the run's result (research-process.md section
// 7); --report prints the full check report instead of the line.

import { readFileSync, writeFileSync } from "node:fs";

const CANDIDATE_COVERAGE = 0.2;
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
  "feature",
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
  "saas_domain",
  "no_domain",
  "subset_of_saas_domain",
];
const REQUEST_SCOPES = [
  "full_domain",
  "outcome",
  "narrow_job",
];
const CATEGORY_MATCHES = ["exact", "none", "subset"];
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

const argv = process.argv.slice(2);
const wantReport = argv.includes("--report");
const resultAt = argv.indexOf("--result");
const resultPath = resultAt >= 0 ? argv[resultAt + 1] : undefined;
const positional = argv.filter(
  (a, i) =>
    a !== "--report" && a !== "--result" && (resultAt < 0 || i !== resultAt + 1),
);
const file = positional[0];
if (!file || positional.length > 1 || (resultAt >= 0 && !resultPath))
  fail("Usage: bun scripts/aggregate.ts <research.json> [--result <result.json>] [--report]");
let data: Obj;
try {
  data = JSON.parse(readFileSync(file, "utf8")) as Obj;
} catch (e) {
  fail(`Cannot read ${file} as JSON: ${(e as Error).message}`);
}

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);

// Sections. optional_verification may be empty or absent;
// every other section must be present, so a path that never ran is
// an error, not a silent gap.
if (!("scenario" in data))
  err(
    `Missing section "scenario": classify the request first as ` +
      `${SCENARIOS.join(", ")} and add the scenario evidence.`,
  );
for (const section of ["modeling_choice_checks", "ways"])
  if (section in data)
    err(
      `"${section}" is no section: there are no modeling questions. What some ` +
        `organizations do in a fuller way, with an entity the others do not ` +
        `have, is a feature of its own.`,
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
  "memory_side_effects",
  "usage",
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
// Where an addition was found. The detail goes in its reason.
const ADDITION_SOURCES = ["input", "vendor_page", "flow"];
const additionSource = (o: Obj, at: string): string => {
  const v = low(o.source);
  if (!ADDITION_SOURCES.includes(v))
    err(
      `${at}: "source" must be one of ${ADDITION_SOURCES.join(", ")}; ` +
        `the detail goes in "reason".`,
    );
  return v;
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
      `scenario: "saas_domain" cannot also cross categories. ` +
        `One run covers one domain.`,
    );
}
if (scenarioPrimary === "no_domain") {
  if (knownCategoryMatch !== "none" || knownCategoryName !== null)
    err(
      `scenario: "no_domain" requires known_category.match "none" and ` +
        `known_category.name null.`,
    );
  if (scenarioRequestScope !== "outcome")
    err(`scenario: "no_domain" requires request_scope "outcome".`);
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
// No product shows what work without a known domain needs. The user
// says it, or the run labels what it assumes.
type NoDomain = { answer?: string; assumption?: string };
let noDomain: NoDomain | null = null;
if (scenarioPrimary === "no_domain") {
  const raw = isObj(scenarioRaw.no_domain) ? scenarioRaw.no_domain : {};
  noDomain = {
    answer: str(raw, "answer", "scenario no_domain", false) || undefined,
    assumption: str(raw, "assumption", "scenario no_domain", false) || undefined,
  };
  if (!noDomain.answer && !noDomain.assumption)
    err(
      `scenario: "no_domain" must be an object with the user's "answer" ` +
        `or a labeled "assumption": what must be recorded and, if the ` +
        `work ends, what shows it is finished.`,
    );
} else if ("no_domain" in scenarioRaw) {
  err(`scenario: "no_domain" belongs only to primary scenario "no_domain".`);
}
const vendorRole =
  scenarioPrimary === "saas_domain"
    ? "leading_products"
    : scenarioPrimary === "no_domain"
      ? "no_products"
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
  ...(noDomain ? { no_domain: noDomain } : {}),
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
      `feature and neighboring domain.`,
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

// Segment: the organizations the model is for. It decides which
// products lead and which obligations apply; the filter judges
// for it.
const SEGMENT_SOURCES = ["request", "intake_answer", "default"];
if (!isObj(data.segment))
  err(
    `Missing section "segment": record "size" and "country", each ` +
      `with value, source and evidence.`,
  );
const segmentRaw = isObj(data.segment) ? data.segment : {};
const segmentPart = (name: "size" | "country") => {
  const at = `segment ${name}`;
  const part = isObj(segmentRaw[name]) ? (segmentRaw[name] as Obj) : {};
  const source = low(part.source);
  if (!SEGMENT_SOURCES.includes(source))
    err(`${at}: "source" must be one of ${SEGMENT_SOURCES.join(", ")}.`);
  return {
    value: str(part, "value", at),
    source,
    evidence: str(part, "evidence", at, false),
  };
};
const segment = { size: segmentPart("size"), country: segmentPart("country") };

// Obligations: the legal and compliance duties of the segment's
// country for this work. Features and entities follow from them.
const obligations = arrFrom(
  processRaw.obligations ?? [],
  "process obligations",
).map((o, i) => {
  const at = `process obligations entry ${i + 1}`;
  return {
    name: str(o, "name", at),
    duty: str(o, "duty", at),
    country: str(o, "country", at),
    applies_to: str(o, "applies_to", at),
    records: stringList(o.records, `${at} "records"`),
  };
});
if (
  obligations.length === 0 &&
  !str(processRaw, "obligations_reason", "process", false)
)
  err(
    `process: "obligations" lists no duty; record the duties of the ` +
      `segment's country for this work, or "obligations_reason" when ` +
      `there are none.`,
  );
// Every obligation is checked on an official source, because laws
// change and memory is never the source for one.
const OBLIGATION_STATUSES = ["confirmed", "changed", "repealed", "unconfirmed"];
const verificationByName = new Map<string, Obj>();
for (const [i, o] of arrFrom(data.obligation_verification ?? [], "obligation_verification").entries()) {
  const at = `obligation_verification entry ${i + 1}`;
  const name = str(o, "name", at);
  const status = low(o.status);
  if (!OBLIGATION_STATUSES.includes(status))
    err(`${at} ("${name}"): "status" must be one of ${OBLIGATION_STATUSES.join(", ")}.`);
  if (status !== "unconfirmed") str(o, "url", `${at} ("${name}")`);
  if (status === "changed") str(o, "current_duty", `${at} ("${name}")`);
  if (!obligations.some((x) => key(x.name) === key(name)))
    err(`${at}: "${name}" is not an obligation of the process.`);
  if (verificationByName.has(key(name))) err(`${at}: "${name}" is checked twice.`);
  verificationByName.set(key(name), { ...o, status });
}
for (const o of obligations)
  if (!verificationByName.has(key(o.name)))
    err(
      `process obligation "${o.name}" has no obligation_verification entry: ` +
        `check it on an official source, or record it as unconfirmed.`,
    );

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
// written from domain knowledge before search. Research checks
// it later.
type FeatureDef = {
  name: string;
  // From the feature's estimate of use, never written by hand: below
  // CORE_SHARE it is optional.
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
// Every feature is scored the same way. The score alone says what is
// built for everyone, so no feature is marked core or optional.
const CORE_SHARE = 75;
const featureScore = (name: string): number | undefined => {
  for (const section of ["usage", "usage_added"]) {
    const usage = data[section];
    const entries = isObj(usage) && Array.isArray(usage.features) ? usage.features : [];
    const found = entries.find((e: unknown) => isObj(e) && key(String(e.name ?? "")) === key(name)) as Obj | undefined;
    if (typeof found?.used === "number") return found.used;
  }
  return undefined;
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
  if ("optional" in o || "core" in o)
    err(
      `${namedAt}: a feature has no "optional" or "core" mark. Its ` +
        `estimate in "usage" decides what is built for everyone.`,
    );
  const optional = (featureScore(name) ?? 0) < CORE_SHARE;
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
    if (featureSubsetScope === "expansion") {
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
            `enter memory_features, entities or things yet.`,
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
          source: additionSource(o, namedAt),
          reason: str(o, "reason", namedAt),
        }
      : {}),
  };
};
const memoryFeatures = arr("memory_features").map((o, i) =>
  parseFeature(o, `memory_features entry ${i + 1}`, "memory"),
);
if (memoryFeatures.length === 0) err(`"memory_features" is empty.`);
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
        `feature that uses them.`,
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
          source: additionSource(o, namedAt),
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
  // Every feature that needs it: "feature" and the ones in "also_in_features".
  features: string[];
  bands: Bands;
  sharedReference: boolean;
  ownerDomain: string | null;
  alsoUsedBy: string[];
  origin: string;
  source?: string;
  reason?: string;
};
const inFeature = (entity: EntityDef | undefined, feature: string): boolean =>
  (entity?.features ?? []).some((f) => key(f) === key(feature));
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
      `${namedAt}: "optional" is not a field of an entity. What only ` +
        `some organizations use is a feature of its own.`,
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
        `feature that uses it.`,
    );
  else if (featureRaw && !feature)
    err(
      `${namedAt}: "feature" names "${featureRaw}", which no ` +
        `feature in the final model lists. An added entity names ` +
        `a memory feature or an added feature.`,
    );
  const needing = feature ? [feature.name] : [];
  if (o.also_in_features !== undefined) {
    if (!Array.isArray(o.also_in_features)) err(`${namedAt}: "also_in_features" must be an array of feature names.`);
    else
      for (const other of o.also_in_features) {
        const found = featureLookup.get(key(String(other ?? "")));
        if (!found) err(`${namedAt}: "also_in_features" names "${other}", which no feature in the final model lists.`);
        else if (needing.includes(found.name)) err(`${namedAt}: "also_in_features" names "${found.name}" twice; "feature" is the first of them.`);
        else needing.push(found.name);
      }
  }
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
  // Nothing about an entity is left open: it is in its features.
  if ("choices" in o)
    err(
      `${namedAt}: "choices" is not a field of an entity. What some ` +
        `organizations do in a fuller way, with an entity the others do ` +
        `not have, is a feature of its own.`,
    );
  return {
    name,
    feature: feature?.name ?? featureRaw,
    features: needing.length ? needing : [featureRaw],
    bands: { size, fields: fieldsKind, commonFields, addedBy } as Bands,
    sharedReference,
    ownerDomain,
    alsoUsedBy,
    origin,
    ...(origin === "reconciliation"
      ? {
          source: additionSource(o, namedAt),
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
// added feature.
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
// What a system of this domain does with an entity beyond keeping its
// records. It is no feature: it adds no entity and asks no question.
type SideEffect = {
  name: string;
  what: string;
  entities: string[];
  origin: string;
  source?: string;
  reason?: string;
};
const parseSideEffect = (o: Obj, section: string, origin: string): SideEffect => {
  const name = str(o, "name", section);
  const at = name ? `${section} ("${name}")` : section;
  const entities: string[] = [];
  if (!Array.isArray(o.entities) || o.entities.length === 0)
    err(`${at}: "entities" must name at least one entity it works with.`);
  else
    for (const entity of o.entities) {
      const known = allEntities.find((e) => key(e.name) === key(String(entity)));
      if (!known) err(`${at}: "entities" names "${entity}", which the final model does not list.`);
      else if (entities.includes(known.name)) err(`${at}: "entities" lists "${entity}" twice.`);
      else entities.push(known.name);
    }
  return {
    name,
    what: str(o, "what", at),
    entities,
    origin,
    ...(origin === "reconciliation" ? { source: additionSource(o, at), reason: str(o, "reason", at) } : {}),
  };
};
const addedSideEffects = arrFrom(
  additionsRaw.side_effects ?? [],
  "reconciliation additions side_effects",
).map((o, i) => parseSideEffect(o, `reconciliation additions side_effects entry ${i + 1}`, "reconciliation"));
const sideEffects: SideEffect[] = [
  ...arr("memory_side_effects").map((o, i) => parseSideEffect(o, `memory_side_effects entry ${i + 1}`, "memory")),
  ...addedSideEffects,
];
for (const [i, x] of sideEffects.entries())
  if (sideEffects.findIndex((y) => key(y.name) === key(x.name)) !== i) err(`Side effect "${x.name}" is there twice.`);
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
      classification: "feature",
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
      const feature = entity.features.map((name) => featureByKey.get(key(name))).find((f) => f?.subsetScope === "narrow");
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
if (allFeatures.length > 0 && allFeatures.every((f) => f.optional && featureScore(f.name) !== undefined))
  err(
    `no feature has an estimate of use of ${CORE_SHARE} or more. The ` +
      `domain's main work is missing, or an estimate is wrong.`,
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
    else if (!inFeature(entity, f.name))
      err(
        `feature ("${f.name}"): defining entity "${defining}" ` +
          `belongs to feature "${entity.features.join('", "')}", not this feature.`,
      );
  }
}
// A feature without entities does not exist. Lists
// inside it do not save it: at least one thing must sort
// as an entity by the band rule, be a shared reference entity,
// or be named by the request, which wins over the band sort.
const sortedAsForEntity = (
  e: EntityDef,
  requestNamedThingKeys: Set<string>,
): "entity" | "list" => {
  if (e.sharedReference) return "entity";
  if (requestNamedThingKeys.has(key(e.name))) return "entity";
  if (e.bands.fields === "own_fields") return "entity";
  if (e.bands.size === "more_than_20") return "entity";
  if (e.bands.addedBy === "users") return "entity";
  return "list";
};
const validateFeatureEntities = (requestNamedThingKeys: Set<string>) => {
  for (const f of allFeatures) {
    const inside = allEntities.filter(
      (e) => inFeature(e, f.name),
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
        inFeature(entity, f.name) &&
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
if (memoryVendors.length === 0 && scenarioPrimary !== "no_domain")
  err(`"memory_vendors" is empty.`);
if (memoryVendors.length > 0 && scenarioPrimary === "no_domain")
  err(
    `"memory_vendors" must be empty for "no_domain": no product covers ` +
      `work without a known domain.`,
  );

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
if (vendors.length === 0 && scenarioPrimary !== "no_domain")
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
        else if (!inFeature(entity, classification.featureRaw))
          err(
            `${at} (${subjectsLabel}): "feature" names ` +
              `"${classification.featureRaw}" but boundary record ` +
              `"${entity.name}" belongs to feature "${entity.feature}".`,
          );
      }
      break;
    }
    case "detail": {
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
      if (entity && !inFeature(entity, feature.name))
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
// internal, rejected and detail classifications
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
// features not built for everyone and neighboring domains are
// expected sold apart or left out, features built for everyone
// are expected included.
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

// Whether a product includes a side effect out of the box: one check for
// every side effect and every verified vendor.
const INCLUDED = ["yes", "no", "not_established"];
const sideEffectChecks: { name: string; vendor: string; included: string; url: string }[] = [];
for (const [i, o] of arr("side_effect_verification").entries()) {
  const at = `side_effect_verification entry ${i + 1}`;
  const name = str(o, "side_effect", at);
  const rawVendor = str(o, "vendor", at);
  const included = low(o.included);
  if (!INCLUDED.includes(included)) err(`${at}: "included" must be one of ${INCLUDED.join(", ")}.`);
  const url = str(o, "url", at, INCLUDED.includes(included) && included !== "not_established");
  const found = sideEffects.find((x) => key(x.name) === key(name));
  if (name && !found) err(`${at}: "${name}" is no side effect of the final model.`);
  const vendor = resolveVendor(rawVendor);
  if (!vendor) {
    if (isDroppedVendor(rawVendor)) warnings.push(`side_effect_verification for "${name}" by "${rawVendor}" ignored: vendor dropped.`);
    else err(`${at}: vendor "${rawVendor}" is not a verified vendor.`);
    continue;
  }
  if (!found) continue;
  if (sideEffectChecks.some((x) => x.name === found.name && x.vendor === vendor)) err(`${at}: two entries for "${found.name}" by "${vendor}".`);
  sideEffectChecks.push({ name: found.name, vendor, included, url });
}
for (const x of sideEffects) {
  const open = vendors.filter((v) => !sideEffectChecks.some((c) => c.name === x.name && c.vendor === v));
  if (open.length)
    err(
      `Side effect "${x.name}" is not checked for ${open.join(", ")}. Add an entry for each to ` +
        `"side_effect_verification"; what no official page shows is "not_established".`,
    );
}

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
  features: string[];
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
      features: [],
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
  t.features = e.features;
  t.featureOptional = e.features.every((f) => featureByKey.get(key(f))?.optional ?? true);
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
const bandSortedAsOf = (t: Thing): "entity" | "list" => {
  const b = t.bands;
  if (!b) return kindOf(t) === "list" ? "list" : "entity";
  if (b.fields === "own_fields") return "entity";
  // name_only from here. Users adding values during work can
  // never be a fixed list, and neither can more than 20 values,
  // such as tags: both are entities.
  if (b.size === "more_than_20") return "entity";
  if (b.addedBy === "users") return "entity";
  return "list";
};
// Shared identity and request both win over the sort. A shared
// reference thing is an entity even when bands sort it as a
// list, because other domains link to the
// same identity. A thing the request names is built as an
// entity in its feature. The band sort is still reported.
const sortedAsOf = (t: Thing): "entity" | "list" =>
  t.sharedReference || t.requestNamed ? "entity" : bandSortedAsOf(t);
type Classified = Thing & {
  kind: string;
  sortedAs: "entity" | "list";
  bandSortedAs: "entity" | "list";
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
// entities.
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
  inside: Classified[];
  entities: Classified[];
  job: string;
  leaveOut: string;
  definingEntities: string[];
  lists: Classified[];
  packagingChecked: number;
  packagingSoldApart: number;
};
const featureInfos: FeatureInfo[] = allFeatures.map((f) => {
  const inside = classified
    .filter((t) => t.inModel && t.features.some((x) => key(x) === key(f.name)))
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
    inside,
    entities,
    job: f.job,
    leaveOut: f.leaveOut,
    definingEntities: f.definingEntities,
    lists: inside.filter((t) => t.sortedAs === "list"),
    packagingChecked: checks.length,
    packagingSoldApart: checks.filter((v) => v.soldApart).length,
  };
});
const featureInfoByKey = new Map(featureInfos.map((f) => [key(f.name), f]));
const optionalFeatureInfos = featureInfos.filter((f) => f.optional);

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


const thingByKey = new Map(classified.map((t) => [key(t.name), t]));


// Variance: disagreement per source, named, never blended away.
// Classification check: packaging evidence against memory
// features and neighboring domains. A feature not built for
// everyone or a neighboring domain is expected sold apart or left
// out. A feature built for everyone is expected included. Majority decides confirmed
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
      classification: "feature",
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
  used: usageFeatures.get(key(f.name)) ?? null,
  job: f.job,
  leave_out: f.leaveOut,
  defining_entities: f.definingEntities,
  ...(f.note ? { note: f.note } : {}),
  origin: f.origin,
  ...(f.source ? { source: f.source } : {}),
  ...(f.reason ? { reason: f.reason } : {}),
  request_named: f.namedDirectly,
  contains_request_named_thing: f.inside.some((t) => t.requestNamed),
  coverage: round(f.coverage),
  entities: f.entities.map((t) => t.name),
  shared_reference_entities: f.entities
    .filter((t) => t.sharedReference)
    .map((t) => t.name),
  lists: f.lists.map((t) => t.name),
  counts: {
    things: f.inside.length,
    entities: f.entities.length,
    shared_reference_entities: f.entities.filter((t) => t.sharedReference)
      .length,
    lists: f.lists.length,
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

// Question counts. One yes or no decision about the optional
// features when there are any. No optional entities questions:
// optional means the feature is optional.
const optionalFeaturesDecision = optionalFeatureInfos.length > 0 ? 1 : 0;
const boundaryDecisionCount = boundaryDecisions.length;
const boundaryIntakeQuestionCount = boundaryIntakeQuestion ? 1 : 0;
const questionCount =
  scopeQuestionCount +
  boundaryIntakeQuestionCount +
  boundaryDecisionCount +
  optionalFeaturesDecision;

// Completeness, the headline. Every candidate job is accounted
// for as a feature or a neighboring domain. Every final thing is in at least one feature, and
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
    features: t.features,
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
    side_effects: addedSideEffects.length,
    total:
      addedFeatures.length + addedEntities.length + addedNeighbors.length + addedSideEffects.length,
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
  features_for_everyone: featureInfos.filter((f) => !f.optional).map((f) => f.name),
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
  packaging_claims_unchecked: featureClaims
    .filter((c) => c.checked === 0)
    .map((c) => c.feature),
  neighboring_domain_claims_unchecked: neighboringDomainClaims
    .filter((c) => c.checked === 0)
    .map((c) => c.neighboring_domain),
};

// Usage: of 100 organizations of the segment, how many use it, for every
// feature and every side effect. The
// estimate is written before any search, so no product page moves
// it; usage_added holds the same for what was added after search,
// and never repeats or replaces an estimate written before.
const usageFeatures = new Map<string, number>();
const usageSideEffects = new Map<string, number>();
const isUsage = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100 && v % 10 === 0;
for (const section of ["usage", "usage_added"]) {
  if (!(section in data)) continue;
  const usage = data[section];
  if (!isObj(usage)) {
    err(`"${section}" must be an object with "features" and "side_effects".`);
    continue;
  }
  for (const part of Object.keys(usage))
    if (part !== "features" && part !== "side_effects")
      err(`${section}: "${part}" is not a part of it. Only features and side effects have an estimate; an entity is built with the features that need it.`);
  const entries = (part: string): Obj[] => {
    const v = usage[part] ?? [];
    if (Array.isArray(v) && v.every(isObj)) return v as Obj[];
    err(`${section} ${part} must be an array of objects.`);
    return [];
  };
  for (const [part, estimates] of [["features", usageFeatures], ["side_effects", usageSideEffects]] as const)
    for (const [i, entry] of entries(part).entries()) {
      const at = `${section} ${part} entry ${i + 1}`;
      const name = str(entry, "name", at);
      str(entry, "reason", at);
      if (!isUsage(entry.used)) err(`${at}: "used" must be 0 to 100 in steps of 10.`);
      else if (estimates.has(key(name))) err(`${at}: "${name}" already has an estimate.`);
      else estimates.set(key(name), entry.used);
    }
}
const missingUsage = (what: string) =>
  err(`${what} has no estimate of use. Add it to "usage_added", or to "usage" before any search.`);
for (const f of featureInfos)
  if (!usageFeatures.has(key(f.name))) missingUsage(`Feature "${f.name}"`);
for (const x of sideEffects)
  if (!usageSideEffects.has(key(x.name))) missingUsage(`Side effect "${x.name}"`);

if (errors.length > 0)
  fail(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);

const featuresOut = [...featureInfos]
  .sort((a, b) => Number(a.optional) - Number(b.optional))
  .map(featureOut);
const optionalFeaturesOut = [...optionalFeatureInfos]
  .sort((a, b) => b.coverage - a.coverage || a.name.localeCompare(b.name))
  .map(featureOut);
const report = {
      status: isComplete ? "done" : "not_clean",
      request: requestText,
      scenario: scenarioRecord,
      ...(mainName ? { main: thingByKey.get(key(mainName))!.name } : {}),
      vendors,
      vendor_role: vendorRole,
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
            features: e.features,
            size: e.bands.size,
            fields: e.bands.fields,
            common_fields: e.bands.commonFields,
            added_by: e.bands.addedBy,
            shared_reference: e.sharedReference,
            owner_domain: e.ownerDomain,
            also_used_by: e.alsoUsedBy,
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
      question_breakdown: {
        scope_question: scopeQuestionCount,
        boundary_intake_question: boundaryIntakeQuestionCount,
        boundary_decisions: boundaryDecisionCount,
        optional_features: optionalFeaturesDecision,
        neighboring_domains: 0,
      },
      boundary_decision_count: boundaryDecisionCount,
      optional_features: optionalFeaturesOut,
      side_effects: sideEffects.map((x) => ({
        ...x,
        used: usageSideEffects.get(key(x.name)) ?? null,
        checks: sideEffectChecks.filter((c) => c.name === x.name).map(({ vendor, included, url }) => ({ vendor, included, ...(url ? { url } : {}) })),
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
        features: t.features,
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
      warnings,
};

// The run's result (references/research-process.md, section 6):
// one fixed structure, the same for one run and for a merge of
// runs. used and provided are the two percentages of an item: used
// is the estimate of use, provided the share of the checked
// products that have it. runs counts the runs that found an item. memory and
// products say where it came from: memory is 1 when this run's
// memory had it, products names the verified products that keep it,
// each with the runs that found it there (1 in a single run). The
// result decides nothing.
const productNames = (names: string[]) =>
  [...new Set(names)].sort().map((name) => ({ name, runs: 1 }));
const memoryKind = (t: Classified): string | null =>
  !t.inMemory ? null : t.sharedReference ? "entity" : t.bandSortedAs;
const thingResult = (t: Classified) => {
  const kindsOf = (v: string) => t.vendorKinds.get(v) ?? new Set<string>();
  return {
    name: t.name,
    features: t.features,
    size: t.bands?.size ?? null,
    fields: t.bands?.fields ?? null,
    common_fields: t.bands?.commonFields ?? [],
    added_by: t.bands?.addedBy ?? null,
    shared_reference: t.sharedReference,
    owner_domain: t.ownerDomain,
    also_used_by: t.alsoUsedBy,
    request_named: t.requestNamed,
    provided: percent(t.present.size, vendors.length),
    runs: 1,
    memory: {
      entity: memoryKind(t) === "entity" ? 1 : 0,
      list: memoryKind(t) === "list" ? 1 : 0,
    },
    products: {
      entity: productNames(vendors.filter((v) => kindsOf(v).has("entity"))),
      list: productNames(
        vendors.filter((v) => kindsOf(v).has("list") && !kindsOf(v).has("entity")),
      ),
    },
  };
};
const inModelSorted = (kind: string) =>
  classified
    .filter((t) => t.inModel && t.sortedAs === kind)
    .sort(byName)
    .map(thingResult);
const withRuns = (name: string) => ({ name, runs: 1 });
const percent = (part: number, whole: number) =>
  whole === 0 ? null : Math.round((part / whole) * 100);
// A feature's products keep at least one of its defining entities.
const featureProducts = (f: FeatureInfo) =>
  productNames(
    f.definingEntities.flatMap((name) => [
      ...(thingByKey.get(key(name))?.present ?? []),
    ]).filter((v) => vendors.includes(v)),
  );
const result = {
  runs: 1,
  request: requestText,
  scenario: scenarioPrimary,
  segment: { size: segment.size.value, country: segment.country.value },
  products: vendors.map(withRuns),
  features: [...featureInfos]
    .sort((a, b) => (usageFeatures.get(key(b.name)) ?? 0) - (usageFeatures.get(key(a.name)) ?? 0) || a.name.localeCompare(b.name))
    .map((f) => ({
      name: f.name,
      job: f.job,
      leave_out: f.leaveOut,
      defining_entities: f.definingEntities,
      subset_scope: f.subsetScope ?? null,
      expansion_group: f.expansionGroup ?? null,
      request_named: f.namedDirectly,
      descriptions: [{ name: f.name, job: f.job, runs: 1 }],
      used: usageFeatures.get(key(f.name)) ?? null,
      used_each: [usageFeatures.get(key(f.name)) ?? null],
      provided: percent(featureProducts(f).length, vendors.length),
      runs: 1,
      memory: f.origin === "memory" ? 1 : 0,
      products: featureProducts(f),
      entities: f.entities.map((t) => t.name),
      lists: f.lists.map((t) => t.name),
    })),
  entities: inModelSorted("entity"),
  lists: inModelSorted("list"),
  side_effects: [...sideEffects]
    .sort((a, b) => (usageSideEffects.get(key(b.name)) ?? 0) - (usageSideEffects.get(key(a.name)) ?? 0) || a.name.localeCompare(b.name))
    .map((x) => {
      const included = sideEffectChecks.filter((c) => c.name === x.name && c.included === "yes").map((c) => c.vendor);
      return {
        name: x.name,
        what: x.what,
        entities: x.entities,
        used: usageSideEffects.get(key(x.name)) ?? null,
        used_each: [usageSideEffects.get(key(x.name)) ?? null],
        provided: percent(included.length, vendors.length),
        runs: 1,
        memory: x.origin === "memory" ? 1 : 0,
        products: productNames(included),
      };
    }),
  neighboring_domains: neighboringDomains.map((d) => ({
    name: d.name,
    job: d.job,
    boundary: d.boundary,
    handoff: d.handoff,
    runs: 1,
    memory: d.origin === "memory" ? 1 : 0,
  })),
  obligations: obligations.map((o) => {
    const v = verificationByName.get(key(o.name)) ?? {};
    return {
      ...o,
      duty: v.status === "changed" ? String(v.current_duty) : o.duty,
      status: v.status ?? "unconfirmed",
      url: typeof v.url === "string" ? v.url : null,
      effective: typeof v.effective === "string" ? v.effective : null,
      runs: 1,
    };
  }),
  boundary_decisions: boundaryDecisions.map((d) => ({
    candidate: d.candidate,
    topic: d.topic,
    classification: d.classification,
    runs: 1,
  })),
  completeness: {
    complete: isComplete,
    inputs_unclassified: completeness.inputs_unclassified,
    vendor_objects_unclassified: completeness.vendor_objects_unclassified,
    flows_unclassified: completeness.flows_unclassified,
    closure_contradictions_unexplained: closureContradictions.filter(
      (c) => !c.explained,
    ).length,
    // With no domain there is no product to check anything against, so
    // the whole model is not listed as unconfirmed here and below.
    packaging_unchecked: featureClaims
      .filter((c) => c.checked === 0 && !noDomain)
      .map((c) => c.feature),
  },
  variance: {
    memory_only: classified
      .filter((t) => t.inModel && t.inMemory && t.present.size === 0 && !noDomain)
      .sort(byName)
      .map((t) => withRuns(t.name)),
    kind_contradicted: kindContradicted.map((k) => withRuns(k.thing)),
    feature_contradicted: featureContradicted.map((c) => withRuns(c.feature)),
    neighboring_domain_contradicted: neighboringContradicted.map((c) =>
      withRuns(c.neighboring_domain),
    ),
    products_dropped: droppedVendors.map((v) => withRuns(v.name)),
    closure_contradictions: closureContradictions.map((c) => withRuns(c.subject)),
  },
};
if (resultPath) writeFileSync(resultPath, JSON.stringify(result, null, 2) + "\n");
if (wantReport) console.log(JSON.stringify(report, null, 2));
else
  console.log(
    `${isComplete ? "done" : "not_clean"}: ${featureInfos.length} features, ` +
      `${classified.filter((t) => t.inModel).length} things, ` +
      `${obligations.length} obligations` +
      (isComplete ? "" : "; completeness is not clean, run with --report") +
      (resultPath ? `; result in ${resultPath}` : ""),
  );
