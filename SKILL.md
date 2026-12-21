---
name: business-analyst
description: >-
  Build a free line-of-business (LOB) system module on Semantius for any
  domain. Use for requests to build a business application, internal
  tool or department system, in any wording. Classifies cross-domain,
  SaaS-domain, job-to-be-done and subset requests, researches the
  right product evidence, asks the decisions where they diverge, then builds
  the agent-first system of record: entities, relationships, roles,
  permissions, rules and business logic, from a data model driven by
  metadata.
dependencies:
  - use-semantius
---

# Business Analyst

Build my line-of-business system as a module on the
[Semantius](https://www.semantius.com) operational data platform.
This skill does the work a business analyst does before a system is
bought: classify whether the request crosses SaaS domains, mirrors
a known SaaS domain, names a job with no known domain, or names a
narrow subset of a wider domain. Then find out what the right
products or adjacent evidence show, separate agreement from
divergence, ask the user only the diverging decisions, then build.
Whether the module already exists on your
instance is unknown until the module-exists check below. If it
exists, extend it; if not, build it new.


Requirements, checked first in step 1. Nothing is built before
they are met, and anything missing is offered together, not one
surprise at a time: a Semantius instance, the use-semantius skill,
the Semantius CLI, and Bun. npx skills is optional: it keeps both
skills updated and counted. This list is for you, not the user: do
not recite it.
Research takes time: products or adjacent evidence checked from
official pages takes minutes, not seconds. Say so once, right
before research starts.

## Procedure

Never ask a question in this procedure with `AskUserQuestion`: it
repeats the question the message already asked. Where that is your
question tool, ask in plain message text, then end your turn and
wait for the reply. This overrides the use-semantius question
format, which prefers `AskUserQuestion` when it is available. Any
other question tool or picker your agent has is fine to use.

Write to the user in plain work words. Internal process terms
never appear in a message to the user: no settled, no scope
answer, no unmodeled expansion scope, no scenario names, no
decision scope. Say what is built and what is not built, in the
user's words for the work.

A run sends only these messages to the user: the install check
line and its result, the intake, the overview and the decisions,
the build report, and answers to the user's own questions.
Every other step sends nothing. No message announces a step
starting, and the module check and the research are silent.
When research runs long, one progress line is allowed:
"Researching the products, this takes a few minutes." Nothing
else is sent before the overview. Test runs are checked
against `tests/transcript-check.md`.

1. **Install check.** Tell the user only "Checking environment and
   updating skills...". This can take ten seconds or so. Bun runs
   the check script, so if Bun itself is missing, offer to install
   it first (https://bun.sh); the script cannot report its own
   missing runtime. Then, from this skill's directory, run
   `bun scripts/check-install.ts`. It updates use-semantius and
   this skill via `npx skills` when available (so this run uses
   the latest versions), then verifies install provenance,
   Semantius CLI and Bun. The verdicts are for you:
   - "ok" or "warn": tell the user only "Environment checked." and
     go on to step 2 in the same message. No versions, no per-item
     results, no warnings, no update commands, unless the user asks.
   - "stop": name only what is missing, all of it in one message,
     and offer to install it. Install on yes, rerun the check; only
     stop if the user declines. Exception: a use-semantius "stop"
     only means npx skills does not track it. If you can load the
     use-semantius skill, it is not missing: treat it as "warn".
   Re-read both skills after running it, since the update may have
   changed either. CLI currency per use-semantius docs; outdated
   means warn, never stop; no network, skip silently.
2. **Intake.** One message that settles what the module must
   do, the process facts that change boundaries, its name and
   slug, and which products to model it on. Ask only what the
   request leaves open. Do not turn intake into a long
   interview, and do not re-ask process facts the request
   already states. When intake holds more than one question,
   label each question on its own line, Scope, Products, or
   Ownership, so the user can answer by label. Never run two
   questions together unlabeled:
   - **Scenario first.** Classify one primary scenario before
     products: `cross_domain` when the user's process crosses
     known SaaS categories, `saas_domain` when the request asks
     for a known domain, `jtbd` when the outcome has no known
     domain, or `subset_of_saas_domain` when a narrow job sits
     inside a wider known domain. Record secondary flags and
     evidence in research. For a subset, do not assume the
     requester knows the category. Explain the job and the
     whole system in plain work terms, then ask: just this job,
     the whole system, or only parts of it. Track applicants can mean a
     spreadsheet or Airtable replacement, or a full ATS. If the
     answer is not settled in intake, name wider work as
     unmodeled expansion groups and ask the aggregate scope
     question first. Model only the narrow job until answered.
     Never model the wider domain as optional features to explain
     the question. Default: a request that does not name the
     full system starts narrow, as a subset, until the scope
     question widens it. Only the request text naming the
     system itself, or a full-domain scope answer, makes it a
     domain build; the aggregate script fails a domain
     classification with neither.
   - **What it must do.** A request that says what to track or
     manage has answered this ("track job postings and applicants"):
     restate it in one line and do not ask for it again. Ask "What
     do you need it to do, in your words?" only when the request
     names just a system ("build me a CRM").
   - **Name and slug.** Propose both from the domain (spelled-out
     name, slug its short form), or take the name the request
     gives. No catalog fixes them, and step 3 needs them to check
     before research starts. A reply that does not change them
     confirms them.
   - **Process boundary facts.** A domain is the user's
     end-to-end process, not a product category, and one domain
     can contain several lifecycles. When the request names work
     products often sell separately, such as support tickets
     beside customer sign-up and usage, settle team and
     ownership for the named work together in one short
     question, never one question per candidate: same team
     around the same records, or a separate team owning part
     of it in its own process or system of record, and if
     separate, which part and should it stay in this module or
     split out. Do not ask about work the request never named.
     Same team around the same records stays inside the domain
     even when SaaS sells it separately. Plain message only,
     never `AskUserQuestion`.
   - **Products.** Ask whether to model it on a product the user
     knows, with two or three examples, unless the request names
     one or the scenario is a job to be done with no known domain.
     Named products join the research set in step 4 with their
     scenario role. No product named means this skill picks leading
     products for a SaaS domain, comparison products for a
     cross-domain process, wider-domain products for a subset, or
     adjacent evidence for a job to be done.

   Shape, with the blank lines, when only the products are open:

   ```
   I'll build a **Recruitment** module (`recruitment`) to track job
   postings and applicants, and to move each applicant through the
   hiring process.

   Should it be modeled on a product you know, such as Greenhouse,
   Lever or Workable? If not, I'll pick the leading ones.

   Reply with product names, or "go" to start. You can also change
   the name or add anything that's missing.
   ```

   Shape, when scope and products are both open:

   ```
   I'll build a **Recruitment** module (`recruitment`) to track job
   applicants and plan interviews.

   Scope: by "track applicants and plan interviews" you might mean
   just this job: keep applicants for your jobs, where they came
   from, their stage, and interview plans, replacing a spreadsheet
   or Airtable list. Or you might mean a whole applicant tracking
   system: also job postings, sourcing, screening, offers, and
   reporting. Should we build just this job, the whole system, or
   only parts of it?

   Products: should it be modeled on a product you know, such as
   Greenhouse, Lever or Workable? If not, I'll pick the leading
   ones.

   Reply with scope and product names, or "go" for just this job
   with leading products. You can also change the name or add
   anything that's missing.
   ```

   When nothing is open, drop the question and close with: Reply
   "go" to start, or change the name or add anything that's missing.
   The outcome the user names is the goal every later step serves; a
   model that does not serve it is wrong however standard it looks.
3. **Module check, before research.** Research takes minutes; do
   not spend them when the module already exists. Run the exact
   module check with the confirmed name and slug,
   `bun scripts/check-module.ts "<Module Name>" <module-slug> ""`
   from this skill's directory. Exact hit: extend that module,
   never rebuild, and skip research unless the user wants the
   model revisited. No hit: continue to research; the overlap
   check runs again in step 6 with the researched entities.
4. **Research.** Write every finding into the research file as
   it is found. The chat is not a scratchpad: a finding narrated
   to the user is not in the file, does not reach the overview,
   and counts as lost work. The overview in step 5 is built from
   the research file only. Read `references/research-process.md`
   in this skill's directory and follow it in full: classify the scenario
   first with evidence and secondary flags, record every input
   that entered the process with its source, then record the
   user's end-to-end process before candidate features are
   classified: actors, work steps, records that must stay
   together, handoffs, and process evidence for every boundary
   candidate. A domain is that process, not a product category,
   and one domain can contain several lifecycles. Candidate
   features come from domain knowledge, each a job. Boundary
   step before entities and questions: classify each candidate
   by the process as core feature, optional feature inside
   this domain, or neighboring domain. Same team around the
   same records stays a feature, even when SaaS products sell
   it separately and it has its own lifecycle. Neighboring
   domain means separate ownership, process, or system of
   record, or the user wants it split. Then entities from domain knowledge
   inside each feature. Exactly one core feature, always
   built. Optional features are yes or no, each with its
   entities, lists and platform labels inside. Neighboring
   domains are not optional features: name boundary and
   handoff, model no entities inside them, and count no
   question for them. Boundary entities belong to the feature
   that uses them. If the request names neighboring work with
   separate process evidence, scope expands to a separate
   domain model for it. Known user process evidence settles
   a product-boundary crossing. Assumed evidence crossing a
   product boundary, or conflicting process evidence, creates
   a boundary decision, not a silent neighboring-domain
   classification. Unknown
   team and ownership for request-named work collapses into
   one bundled intake question. Unknown work the request
   never named creates no question pile and is named in
   completeness as a limit. No
   optional mark per entity: optional means the feature is
   optional. Each feature names its defining entities, the
   entities without which it does not exist. Fixed bands and
   the shared-use and ownership check for every thing. Then,
   before vendor answers, modeling-choice checks for every
   feature: direct or through another entity, one entity or
   split across several, child entity or separate entity, and
   defined where (once, template or each). Each type is
   candidate found with entities, plain-words answers, what
   each answer changes and materiality 1 to 3, or explicitly
   none with a reason. Shared
   means same entity identity and same kind reused across
   domains, owner maintains it, changes propagate. Not shared
   merely because another domain reads it, receives a handoff,
   or the same person changes role: Candidate is
   recruiting-owned, Employee is an HR-owned successor linked
   at handoff. Department and Location are shared reference
   entities. A feature without entities does not exist. Then
   research checks it: vendor verification, entities per
   vendor, a boundary and handoff walk before, during and
   after the main work checking external actors, approvals,
   money and compliance, then closure reconciliation before
   questions. Nothing that entered the process may disappear
   unclassified: classify every input, flow, vendor-only thing
   and vendor object that needs it, and add what was found
   from inputs, vendor pages or flows with its source and
   reason showing, never by rewriting the memory model.
   Neighboring internal is not a dumping ground: work done by
   the same team around the same records that can be left out
   whole is a candidate optional feature first, even when
   products sell it separately; work with separate ownership,
   process, or system of record, or that the user wants split,
   may be an added neighboring domain;
   neighboring internal needs the boundary record, the
   handoff, and why it is neither a feature nor a neighboring
   domain of its own. An added feature records the same four
   modeling-choice checks, and a candidate involving an added
   entity carries reconciliation origin. Then packaging
   verification per feature and neighboring domain, comparing
   product boundaries and entities with the process, vendor
   answers for every modeling-choice candidate by type, and
   `scripts/aggregate.ts` combines them by fixed rules, with
   completeness first and no question cap. Run it again until
   zero unclassified remain. Its consistency step does not
   delete a candidate of any of the four types. It refuses an
   answer that reopens feature or entity existence: Talent
   pool or a mark and Agency or a source value duplicate the
   feature yes or no question and are never written as a
   candidate. Draft and review
   rules live there, in one place. Intake specifics the
   reference does not carry: products the user named in step 2 are
   in the research set, and the outcome the user named is the goal
   the model must serve.
5. **Show the short result.** The complete model first, in one
   message: scenario and vendor role in one line, the process
   domain and lifecycles in one line, then
   each feature from the aggregate result's `features`,
   core feature first, with its entities, shared reference
   entities, lists and platform labels, so every thing the
   model holds is accounted for under the feature it belongs
   to. Name shared reference entities with owner domain and
   other domains that use them. Name additions found from
   inputs, vendor pages or flows in the same lists, with where
   each came from and why it was added, so provenance is
   visible in the overview. Then neighboring domains
   from `neighboring_domains`, one line each with boundary and
   handoff, and no entities inside them, added ones with their
   source and reason. If the request named neighboring work
   with separate process evidence and no boundary decision
   or bundled intake question, say scope expands to a separate domain model for it. Name
   boundary decisions as decisions, with process evidence and
   product packaging kept apart. Name the one bundled
   team-and-ownership intake question and the named work it
   covers when aggregate creates it, and name unknown
   boundary evidence that was not asked, with its reason, as
   a limit. Name the guided subset scope question and unmodeled
   expansion groups separately from modeled narrow features when
   present, or the job-to-be-done outcome, obligations, closure condition
   and adjacent evidence. Name the completeness result in one
   line: scenario evidence, process coverage, every
   candidate job accounted for as a feature or neighboring
   domain, every thing in exactly one feature, shared
   reference entities accounted for, every final feature
   checked for all four modeling-choice types with the types
   found and candidates by type and materiality, and closure
   with zero unclassified inputs, flows, vendor objects and
   vendor-only things, or what is missing and not clean. Then
   products with
   their scenario role, the decision count and their topics only, never
   the questions or their facts: those come one at a time in step 7,
   each with its own context. Offer the full table with sources
   in one line for anyone who wants to check the research; do
   not force it on users who only want the decisions. List the
   settled facts under "Settled, because all products checked do
   the same", one short line each. Then the completeness and
   variance lines, in plain words, one line each when there are
   any: rejected leftovers with count and reasons in summary,
   neighboring internal and rejected classifications that need
   judgment, closure contradictions explained or not, things
   only products have that memory never named and where each
   was classified, things only memory named and no product read
   found, modeling-choice candidates no product page checked,
   modeling-choice types with no candidate found and the none
   reasons in summary, packaging claims nobody checked per
   feature and neighboring
   domain, classification claims the check contradicted, and
   things products keep differently from the bands, lists or
   labels where the band rule or shared rule said entity, or
   the reverse, with the rule deciding unless the request named
   the thing.
   Then name in one line each, when there are any: what else was
   settled without asking, and what the research could not
   verify, plainly, as limits, not as flaws. A user who wants to
   decide one of these gets it as a decision.
6. **Module-exists check.** Tell the user "Checking your instance
   for an existing module…". Then, from this skill's directory,
   run `bun scripts/check-module.ts "<Module Name>" <module-slug>
   "<Entity One,Entity Two,...>"` with the confirmed name, slug
   and researched entities. Exact hit: extend that module, never
   rebuild. Overlap: judge it yourself; generic entities prove
   nothing, domain entities suggest this domain under another
   name: extend that module instead of building a twin. Inspect
   existing entities (users, departments, people) and reuse via
   use-semantius deduplication.
7. **Decisions.** The decisions are the aggregate result's
   `scope_question` when present, then
   `boundary_intake_question` when present, then
   `boundary_decisions`, then `optional_features`, then
   `questions`, in that order, unchanged, all of them: there is
   no question cap and no choice is decided silently past a
   limit. The subset scope question explains the job, the
   wider parts and the whole system in plain work terms and
   counts once. Narrow only keeps the narrow model. Full domain
   or selected parts requires a second expansion research pass
   that models the chosen wider work as features and entities
   before optional features are decided or anything is built.
   Expansion groups are not optional features. The
   bundled intake question settles team and
   ownership for all request-named work with unknown evidence
   together. It counts once. Boundary decisions ask whether
   to keep the process
   boundary, recommended, or move work across it. Optional features
   are one yes or no decision, which features go into the
   Semantius module. Added optional features and entities are
   decided the same as memory ones; their provenance was named
   in the overview, not hidden. Neighboring domains count no
   question, added neighboring domains included; they were
   named in the overview with their handoffs. A request naming
   neighboring work with separate process evidence and no
   boundary decision or bundled intake question expands
   scope to a separate domain model. No
   optional entities questions: optional means the feature is
   optional, and core feature entities are always built. No
   entity-versus-field question for a defining entity, a
   shared reference entity, or any entity already decided by
   feature, bands or request. Then every open modeling-choice
   candidate: direct or through another entity, one or split,
   child or separate, and defined where. The candidate type
   and materiality stay in the research record; the user hears
   the topic, facts and plain-words answers, with what each
   answer changes. The
   aggregate `question_count` is the count before any answer, with
   `question_breakdown` beside it. The optional-features
   question is asked first and is not counted or numbered.
   Once it is answered, count the decisions that remain open,
   with decisions inside features the user did not choose
   already out, and number those in the order they are asked:
   Decision 1 of N, Decision 2 of N, up to Decision N of N.
   The total N is fixed from that point and numbers are never
   reused.
   The researched entities decide the scope;
   fields, lifecycle states, who takes each step, lists and the
   instance comparison are left to use-semantius. Ask only the
   decisions. Do not present relationships, states,
   cardinalities or roles, except where a decision is about them
   (one set of stages for all jobs, or stages per job); state
   names stay with use-semantius. Do not re-present the entity list
   from step 5; use-semantius shows it once more, adjusted by
   the answers, before anything is created. The decisions are
   the scope: after them, no second scope question. In
   particular, never ask all-entities versus core-entities; that
   split re-decides what the answers already decided. First read the initial
   request and the intake answers against the decisions: a
   decision already answered, in either direction, is taken as
   answered and is not asked again. If the request answered all of
   them, ask nothing. Otherwise ask upfront, counting only the
   decisions still open and naming the ones taken from the
   request, in this shape:

   ```
   There are 5 decisions where implementations diverge: <topics>.

   A. Decide each one yourself, one question at a time. We
   recommend this: the tailored model fits better.

   B. Take the recommended answer for all 5.

   How do you want to proceed? Reply A or B.
   ```

   A reply of B, or no reply at all, applies every recommended
   answer to the open decisions. On A, ask one decision per
   message, in order, then wait for the answer before the next.
   Never present all decisions at once and never ask for reply
   codes like 1a 2b; each message carries its own context, because
   facts shown earlier are lost by the time the question is read.
   Shape: the topic, the facts behind it (which products do what),
   the options with the recommended one first, and the question
   last:

   ```
   **Decision 1 of 5: Application link**

   <Product A> and <Product B> link Application directly to
   Candidate and Job. <Product C> links through a separate
   entity that carries its own status and history.

   A. Direct link (recommended). Application links directly to
   Candidate and Job. No linking entity is added.

   B. Through a linking entity. Adds Candidate Job Link, which
   carries its own status and history.

   Should Application link directly, or through Candidate Job
   Link? Reply A or B.
   ```

   In both shapes the blank lines are required: every option
   starts its own paragraph. Without a blank line before it, chat
   runs the options together into one block nobody can read.
   When a recommended answer holds only unless the request asks
   otherwise, say so in the mark: "(recommended, unless the
   prompt asks for ...)". When the products are evenly split, the
   facts say so.

   Optional features are one yes or no decision, asked first,
   all in one message. Each feature names its job and the
   entities it holds, so the user chooses a capability with
   its entities, never a label. No feature is marked
   recommended in this question, and there is no recommended
   shortcut in the reply line: the user picks the work they
   need. Work the request names is never an optional feature:
   named work is inside the module. The reply options are
   always all, none, or a selection. Match the grammar to the
   count: with one feature, ask in the singular.

   ```
   **Optional features**

   Which of these features do you need in the module?

   - Talent pools: keep promising people grouped
   for future roles. Holds Talent Pool and Pool Membership.

   - Agency management: work with external recruiting agencies.
   Holds Agency and Agency Submission.

   Reply "all", "none", or the ones you want.
   ```

   With one feature only:

   ```
   **Optional features**

   Do you need this feature in the module?

   - Interview planning: plan interview times, interviewers and
   format for an application. Holds Interview.

   Reply "all" for this feature, "none", or name what you want
   changed.
   ```

   A later modeling decision that belongs to a feature
   the user did not choose is not counted after this answer:
   it is already out when the remaining decisions are counted
   and numbered, so the total does not change later.
8. **Build** per use-semantius, as the module name and slug
   confirmed in step 2, exactly that name and slug, with the
   entity list adjusted by the decision answers, the model notes
   and the products-by-scenario-role line handed over as the decided
   scope. The build creates one Semantius module from the
   chosen features, added features and entities included the
   same as memory ones when chosen. Neighboring domains are
   not built in this module, added neighboring domains
   included; only boundary entities in chosen features are.
   Hand over the chosen features with their entities and
   lists, shared reference entities with owner domain and
   other domains, the chosen and settled modeling-choice
   answers with their relationships and conditional entities,
   and each entity's bands: size band,
   name only or own fields with the common field names, and who
   adds values, from the aggregate result, plus the lists as
   lists and the platform labels as small entities with only a
   name, never asked about. For each shared reference entity,
   reuse the existing entity in the instance when present,
   create the shared entity when absent, link to it, and never
   copy list values into this module. Feature placement is
   scope; ownership stays with the owner domain. Entities of a feature the user did
   not choose are not built. Bands are defaults, not facts: they
   set sample volume, first fields and who may add values, and
   the user's answers override them. Anything users add during
   work is an entity even when small, because fixed choices on a
   field can only be added by someone who changes the model.
   Confirm that list with the user as yes, or add, drop or
   rename. Never ask all-entities versus core-entities; that
   re-decides scope the answers already settled.
   The list is the only recap. Do not repeat the decision answers,
   neither after the last one ("Locked in: ...") nor above the
   list, and never say which of them were or were not the
   recommended ones: the user just chose them, and "not
   recommended" second-guesses the choice. They are also not a
   difference from the products to point out. Before sending the
   list, check it against every answer: what an answer removed or
   merged is not in it, what an answer added is.
   Verify: module verification ends "Nothing created or changed".
9. **Report the counts first.** The final response opens with the
   verification run's `first line:` unchanged: entities, fields,
   rules and relationships created. These numbers are the headline
   result and must always be shown; never omit, paraphrase or
   partially restate them, and never skip the verification run
   that produces them.
