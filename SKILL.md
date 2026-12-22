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
     the whole system, or only parts of it. A narrow job can mean a
     spreadsheet or Airtable replacement, or the whole system. If the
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
     manage has answered this:
     restate it in one line and do not ask for it again. Ask "What
     do you need it to do, in your words?" only when the request
     names just a system ("build me a <system>").
   - **Name and slug.** Propose both from the domain (spelled-out
     name, slug its short form), or take the name the request
     gives. Step 3 needs them to check before research starts. A
     reply that does not change them confirms them.
   - **Size and country.** Take the organization's size and
     country from the request when it names them. Otherwise say
     the default in the intake's first line, a mid-sized
     organization of about 100 to 1,000 employees in the United
     States, so the user can correct it in the same reply. It is
     not a separate question. Research records it as `segment`
     with its source, and the filter judges for it.
   - **Process boundary facts.** A domain is the user's
     end-to-end process, not a product category, and one domain
     can contain several lifecycles. When the request names work
     products often sell separately, settle team and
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
   I'll build a **<Module Name>** module (`<module-slug>`) for a
   mid-sized organization in the United States (about 100 to 1,000
   employees), to <what it must do, in the user's words>.

   Should it be modeled on a product you know, such as <Product A>,
   <Product B> or <Product C>? If not, I'll pick the leading ones.

   Reply with product names, or "go" to start. You can also change
   the name, the size or country, or add anything that's missing.
   ```

   Shape, when scope and products are both open:

   ```
   I'll build a **<Module Name>** module (`<module-slug>`) for a
   mid-sized organization in the United States (about 100 to 1,000
   employees), to <what it must do, in the user's words>.

   Scope: by "<the request's words>" you might mean just this job:
   <the narrow job in plain work terms>, replacing a spreadsheet
   or Airtable list. Or you might mean a whole <system name>: also
   <the wider work in plain work terms>. Should we build just this
   job, the whole system, or only parts of it?

   Products: should it be modeled on a product you know, such as
   <Product A>, <Product B> or <Product C>? If not, I'll pick the
   leading ones.

   Reply with scope and product names, or "go" for just this job
   with leading products. You can also change the name, the size
   or country, or add anything that's missing.
   ```

   When nothing is open, drop the question and close with: Reply
   "go" to start, or change the name, the size or country, or add
   anything that's missing.
   The outcome the user names is the goal every later step serves; a
   model that does not serve it is wrong however standard it looks.
3. **Module check, before research.** Research takes minutes; do
   not spend them when the module already exists. Run the exact
   module check with the confirmed name and slug,
   `bun scripts/check-module.ts "<Module Name>" <module-slug> ""`
   from this skill's directory. Exact hit: extend that module,
   never rebuild, and skip research unless the user wants the
   model revisited. No hit: continue to research; the overlap
   check runs again in step 7 with the researched entities.
4. **Research.** Write every finding into the research file as
   it is found. The chat is not a scratchpad: a finding narrated
   to the user is not in the file, does not reach the overview,
   and counts as lost work. The overview in step 6 is built from
   the research file only. Read `references/research-process.md`
   in this skill's directory and follow it in full. Every research
   rule lives there, in one place, and is not repeated here. What
   the intake adds: the size and country from step 2 are the
   segment, products the user named in step 2 are in the research
   set, and the outcome the user named is the goal the model must
   serve. Research ends with `result.json`, which the aggregate
   script writes.
5. **Filter.** Apply `references/filter.md` to `result.json`:
   write the decisions as `filter.json` and run
   `bun scripts/filter.ts`, which checks them and writes the
   filtered result.
   It decides which features are kept, common or also available,
   which questions are asked or fixed as model notes, and each
   default, within at most 8 features and 6 questions. The
   overview, the decisions and the build come from the filtered
   result.
6. **Show the short result.** One message with the model the
   filtered result holds, as section 3 of `references/filter.md`
   drafts it: scenario and vendor role in one line, the process
   domain and lifecycles in one line, each feature with its
   entities, lists and platform labels (core feature first), the
   neighboring domains one line each, and the completeness result
   in one line. Name additions, boundary decisions, the bundled
   intake question, the subset scope question, and the
   completeness and variance lines the way section 9 names them,
   one line each when there are any, in plain words. Then products
   with their scenario role, the decision count and the decision
   topics only, never the questions or their facts: those come
   one at a time in step 8, each with its own context. List the
   model notes the filter fixed from questions under "Fixed", one
   short line each with its reason. Name what the research could
   not verify plainly, as limits, not as flaws. Offer the full
   table with sources in one line for anyone who wants to check
   the research; do not force it on users who only want the
   decisions. A user who wants to decide a fixed note or a limit
   gets it as a decision.
7. **Module-exists check.** Tell the user "Checking your instance
   for an existing module…". Then, from this skill's directory,
   run `bun scripts/check-module.ts "<Module Name>" <module-slug>
   "<Entity One,Entity Two,...>"` with the confirmed name, slug
   and researched entities. Exact hit: extend that module, never
   rebuild. Overlap: judge it yourself; generic entities prove
   nothing, domain entities suggest this domain under another
   name: extend that module instead of building a twin. Inspect
   existing entities (users, departments, people) and reuse via
   use-semantius deduplication.
8. **Decisions.** The decisions are the filtered result's
   decisions, in the order and with the meaning
   `references/filter.md` gives them, unchanged. Which questions
   exist at all, and what each one decides, is defined there, not
   here. The candidate type and materiality stay in the research
   record; the user hears the topic, facts and plain-words
   answers, with what each answer changes. The filter's kept
   questions are the count before any answer. The optional-features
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
   cardinalities or roles, except where a decision is about them;
   state names stay with use-semantius. Do not re-present the entity list
   from step 6; use-semantius shows it once more, adjusted by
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
   Shape: the topic, the facts behind it (what organizations like
   the user's need, and which products do what), the options with
   the recommended one first, and the question last:

   ```
   **Decision 1 of 5: <Entity X> to <Entity Y> link**

   <What most organizations like yours do, with its source.>
   <Product A> and <Product B> link <Entity X> directly to
   <Entity Y>. <Product C> links through a separate entity that
   carries its own status and history.

   A. Direct link (recommended). <Entity X> links directly to
   <Entity Y>. No linking entity is added.

   B. Through a linking entity. Adds <Entity X Y Link>, which
   carries its own status and history.

   Should <Entity X> link directly, or through <Entity X Y Link>?
   Reply A or B.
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
   its entities, never a label. A feature the research
   recommends, because most organizations like the user's do
   that work, is marked as common; the user still picks the
   work they need. Work the request names is never an optional
   feature: named work is inside the module. The reply options
   are all, none, common when at least one feature is marked
   common, or a selection. Match the grammar to the count: with
   one feature, ask in the singular.

   ```
   **Optional features**

   Which of these features do you need in the module?

   - <Feature A> (common): <its job>. Holds <Entity X> and
   <Entity Y>.

   - <Feature B>: <its job>. Holds <Entity Z>.

   Reply "all", "none", "common", or the ones you want.
   ```

   Without a common feature, the reply line has no "common".

   With one feature only:

   ```
   **Optional features**

   Do you need this feature in the module?

   - <Feature A>: <its job>. Holds <Entity X>.

   Reply "all" for this feature, "none", or name what you want
   changed.
   ```

   A later modeling decision that belongs to a feature
   the user did not choose is not counted after this answer:
   it is already out when the remaining decisions are counted
   and numbered, so the total does not change later.
9. **Build** per use-semantius, as the module name and slug
   confirmed in step 2, exactly that name and slug. Hand over the
   decided scope from the filtered result, adjusted by the
   answers: the chosen features with their entities, lists and
   platform labels, the shared reference entities, the chosen
   modeling-choice answers, the model notes, each
   entity's bands and the products line, as the filtered result
   holds them. Entities of a
   feature the user did not choose are not built.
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
10. **Report the counts first.** The final response opens with the
   verification run's `first line:` unchanged: entities, fields,
   rules and relationships created. These numbers are the headline
   result and must always be shown; never omit, paraphrase or
   partially restate them, and never skip the verification run
   that produces them.
