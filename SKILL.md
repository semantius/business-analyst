---
name: business-analyst
description: >-
  Build a free line-of-business (LOB) application as a module on
  Semantius for any domain. Use for requests to build a business application, internal
  tool or department system, in any wording. Finds the business
  domains a request covers, starts from existing research or
  researches the leading products of each one, asks which features to
  include, then builds
  the agent-first system of record: entities, relationships, roles,
  permissions, rules and business logic, from a data model driven by
  metadata.
dependencies:
  - use-semantius
---

# Business Analyst

Build my line-of-business application as a module on the
[Semantius](https://www.semantius.com) application platform.
This skill does the work a business analyst does before a system is
bought: classify whether the request covers several SaaS domains,
mirrors a known SaaS domain, names a job with no known domain, or
names a narrow subset of a wider domain. Then find out what the
right products show, separate what most
organizations use from what only some do, ask the user only which
of the optional features to include, then build.
Whether the module already exists on your
instance is unknown until the module-exists check below. If it
exists, extend it; if not, build it new.


Requirements, checked first in step 1. Nothing is built before
they are met, and anything missing is offered together, not one
surprise at a time: a Semantius instance, the use-semantius skill,
the Semantius CLI, and Bun. npx skills is optional: it keeps both
skills updated and counted. This list is for you, not the user: do
not recite it.
Many domains are researched already and take seconds. A domain that
is not takes minutes, because its products are checked from official
pages. The one progress line below says so, once, when such research
starts.

## Procedure

Never ask a question in this procedure with `AskUserQuestion`: it
repeats the question the message already asked. Where that is your
question tool, ask in plain message text, then end your turn and
wait for the reply. This overrides the use-semantius question
format, which prefers `AskUserQuestion` when it is available. Any
other question tool or picker your agent has is fine to use.

Never ask for a yes or no, or any other single word, when a message
holds more than one question: nobody knows which one it answers. When
several things are to be settled at once, do not ask them. Suggest an
answer for each, one line each, and close with: Reply "go" to do it this
way, or tell me what to change. This holds for the whole run, also for
questions that come from use-semantius. Only the intake can hold two
questions, and then its last line names the answer "go" gives to each:
Reply "go" for just this job, with one team for all of it.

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
   - "ok" or "warn": send nothing yet and go on to step 2.
     "Environment checked." is the first line of the intake message.
     No versions, no per-item results, no warnings, no update
     commands, unless the user asks.
   - "stop": name only what is missing, all of it in one message,
     and offer to install it. Install on yes, rerun the check; only
     stop if the user declines. Exception: a use-semantius "stop"
     only means npx skills does not track it. If you can load the
     use-semantius skill, it is not missing: treat it as "warn".
   Re-read both skills after running it, since the update may have
   changed either. Read a file in `references/` only when a step sends
   you to it. CLI currency per use-semantius docs; outdated
   means warn, never stop; no network, skip silently.
2. **Intake.** Look up first, then write. Do not write any part of
   the intake message before `scripts/find-domain.ts` has printed its
   answer (`references/existing-research.md`, sections 1 to 3). What the
   message says a module is based on comes from that answer, never
   from memory. Only a request that names another country has no
   lookup.
   Then one message that settles what the module must
   do, the process facts that change boundaries, its name and
   slug, and which products to model it on. Ask only what the
   request leaves open. Do not turn intake into a long
   interview, and do not re-ask process facts the request
   already states. When intake holds more than one question,
   label each question on its own line, Scope, Ownership, or Details
   for any other, so the user can answer by label. One question has no
   label:
   - **Scenario first.** Unless the request names one system and
     nothing beyond it, first find its domains with
     `references/jobs.md`. Classify one primary scenario for each
     domain before products: `saas_domain` when the request asks
     for a known domain, or `subset_of_saas_domain` when a narrow
     job sits inside a wider known domain. When no known domain
     covers any of the work, it is `no_domain`. Record secondary flags and
     evidence in research. For a subset, do not assume the
     requester knows the category. Explain the job and the
     whole system in plain work terms, then ask: just this job,
     the whole system, or only parts of it. A narrow job can mean a
     spreadsheet or Airtable replacement, or the whole system. If the
     answer is not settled in intake, name wider work as
     unmodeled expansion groups and ask the aggregate scope
     question first. Model only the narrow job until answered.
     Never model the wider domain as features to explain
     the question. Default: a request that does not name the
     full system starts narrow, as a subset, until the scope
     question widens it. Only the request text naming the
     system itself, or a full-domain scope answer, makes it a
     domain build; the aggregate script fails a domain
     classification with neither. The usual name of a kind of
     software names the system, also when it sounds like a job, such
     as help desk, and so does the main process from its start to its
     end. With several domains ask the scope question once, for the
     whole job, and not when the request names the systems.
   - **Existing research.** The lookup decides for each domain, also
     when the request names one system, whether its existing research
     is used or the domain is researched.
   - **What it must do.** A request that says what to track or
     manage has answered this:
     restate it in one line and do not ask for it again. When the
     request names just a system ("build me a <system>"), do not ask
     the user to describe it: they cannot know what is there anyway.
     Ask only for what is special about their work, and do not list
     features: they have their own questions in step 8. What the user
     answers counts as named by the request; "go", "no" and the like
     name nothing.
   - **Name and slug.** Propose both from the domain (spelled-out
     name, slug its short form), or take the name the request
     gives. For a whole domain with existing research take both from the
     line `module` the lookup printed, so an existing module is found. A narrow
     job is named after the job. Step 3 needs them to check before research starts. A
     reply that does not change them confirms them.
   - **Size and country.** Take the organization's size and
     country from the request when it names them, and say them in
     the intake's first line, after the module: "for your 5,000
     employees in Canada". Otherwise the default counts, a
     mid-sized organization of about 100 to 1,000 employees in the
     United States. The default is silent: no message names it, asks
     about it or offers to change it, not the intake, not the
     overview and not its limits. Research records it as `segment`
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
   - **Products.** Never a question of its own. With existing research
     the first line says which leading products the module is based on.
     For a domain that is researched, the message names two or three
     leading products that will be looked at, and the user can name
     another one; one the request names is among them. Products named
     for a researched domain join its research set in step 4 with their
     scenario role. No product named means this skill picks leading
     products for a SaaS domain, or wider-domain products for a
     subset. With no known domain the message names no product.

   Every message has at most one thing to think about, unless the
   request leaves more open, and its last line says what "go" does.
   "Go" starts the research or leads to the optional features, never to
   the build, so do not say that it starts the build. "No", "yes" and
   "ok" count as "go" when that is what the user means. When the request
   names only the system, leave out "to <what it must do>": never say
   that a hotel system is for running a hotel.

   Shape, with the blank lines, for a system with existing research
   when the request names only the system. The names come from the lines
   the lookup printed: three `products`, and as the example of something
   special one feature `on request` that everybody understands at once:

   ```
   I'll build a **<Module Name>** module (`<module-slug>`), based on
   leading products such as <Product A>, <Product B> and <Product C>.

   Is there anything special it has to do for you, such as <feature on
   request>?

   Reply "go" and we go on to the optional features, or tell me what's
   special. You can also change the name.
   ```

   Shape for a domain that is researched:

   ```
   I'll build a **<Module Name>** module (`<module-slug>`) to <what it
   must do, in the user's words>. First I'll look at how leading
   products such as <Product A>, <Product B> and <Product C> do it,
   which takes a few minutes.

   Is there a product you'd like it modeled on, or anything special it
   has to do?

   Reply "go" and I'll start the research, or tell me. You can also
   change the name.
   ```

   When some domains have existing research and others are researched,
   the first lines say both: "The recruiting part is based on leading
   products such as ... For the payroll part I'll first look at how
   leading products such as ... do it, which takes a few minutes."

   Shape when the scope is open. The first line names the products in
   one of the two ways above:

   ```
   I'll build a **<Module Name>** module (`<module-slug>`) to <what it
   must do, in the user's words>, based on leading products such as
   <Product A>, <Product B> and <Product C>.

   By "<the request's words>" you might mean just this job: <the narrow
   job in plain work terms>, replacing a spreadsheet or Airtable list.
   Or you might mean a whole <system name>: also <the wider work in
   plain work terms>. Should we build just this job, the whole system,
   or only parts of it?

   Reply "go" for just this job, or tell me what you want. You can also
   change the name.
   ```

   When nothing is open, leave the question out and close with: Reply
   "go" and we go on to the optional features (or: and I'll start the
   research), or tell me what's missing. You can also change the name.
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
4. **Research.** First extract the existing research of every domain
   that uses it (`references/existing-research.md`, sections 4 to 6).
   When that is every domain and no part is missing, there is nothing
   to research: go on to step 5 and do not read
   `references/research-process.md`. The rest of this step is for what
   has to be researched.
   Write every finding into the research file as
   it is found. The chat is not a scratchpad: a finding narrated
   to the user is not in the file, does not reach the overview,
   and counts as lost work. The overview in step 6 is built from
   the research file only. Read `references/research-process.md`
   in this skill's directory and follow it in full. Every research
   rule lives there, in one place, and is not repeated here. Unless
   the request names one system and nothing beyond it,
   `references/jobs.md` says which runs there are, in which order
   the work goes, and how two or more results are combined. What
   the intake adds: the size and country from step 2 are the
   segment, products the user named in step 2 are in the research
   set, and the outcome the user named is the goal the model must
   serve. Research ends with `result.json`, which the aggregate
   script writes.
5. **Filter.** Apply `references/filter.md` to `result.json`:
   write the decisions as `filter.json` and run
   `bun scripts/filter.ts`, which checks them and writes the
   filtered result.
   Existing research is decided already and its features are not in
   `filter.json`. When nothing was researched, `filter.json` is
   `{ "features": [], "limits": [] }` with the limits there are, and of
   `references/filter.md` you need nothing: step 6 says what to show,
   and the decisions of step 8 are the two lists of features, after the
   scope question when it is still open.
   What the user names beyond the system itself is core, whatever
   its score; naming the system names no feature. So always pass
   `--named named.json`, with one entry for everything the request
   and the intake answer name, or an empty list when they name only
   the system: `[{ "words": "visa register", "is": "Visas" }]`.
   `is` is the feature it became, or else the entity or list. Work
   named but not built here has `"not_built": "<where it is>"`
   instead. The overview lists every item of the filtered result's
   `named` as built or not built.
   For the rest, the scores decide which features are core,
   common, also available or cut; the filter decides what is the
   same thing, which entities a feature needs, and the model
   notes. The overview, the decisions and the build come from the
   filtered result.
6. **Show the short result.** First run
   `bun scripts/overview.ts result.json filtered.json`. It prints the
   model for this step, for the decisions and for the build: do not
   read the two files for it, they are long. What a run researched
   besides, such as completeness and sources, is in its own files.
   Then send one message with the model the
   filtered result holds, as section 3 of `references/filter.md`
   drafts it: scenario and vendor role in one line, the process
   domain and lifecycles in one line, each feature with its name in
   bold, its entities and lists (core features first), the
   neighboring domains one line each, and the completeness result
   in one line. Name additions, the bundled
   intake question, the subset scope question, and the
   completeness and variance lines the way that section names them,
   one line each when there are any, in plain words. Then products
   with their scenario role. List the
   model notes under "Design details", one
   short line each with its reason. Name what the research could
   not verify plainly, as limits, not as flaws. Offer the full
   table with sources in one line for anyone who wants to check
   the research; do not force it on users who only want to choose.
   When nothing was researched, the message is shorter: one line that
   the model comes from research already done on these products, by
   name; the features, each name in bold, with their entities and
   lists; what the user
   named, built or not built; the other domains in one line, names
   only; the notes under "Design details", where the law in brackets
   is the reason; and the limits when there are any. No scenario,
   completeness, variance or table: there is nothing to show for them.
   For a whole system add one line with up to five features on request
   and the number of the others: "On request I can also add <Feature
   A>, <Feature B> and 12 more." Name first those close to what the
   user named, then the first ones. It is information, not a question.
   One the user then asks for goes into `named.json`, and the filter
   runs again. For a narrow job say in one line instead what of the
   whole system is not built.
   A user who wants to decide a design detail or a limit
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
   `references/filter.md` gives them, unchanged: the scope
   question and the bundled intake question when there are any, each
   in its own message, then the optional features in two short lists.
   Nothing else is asked. Never ask whether a feature belongs in this
   module or in a separate system: it stays in the module, and an
   optional one is accepted or declined in its list, once.
   Every entity is in a feature, so choosing the features decides
   which entities are built.
   The researched entities decide the scope;
   fields, lifecycle states, who takes each step, lists and the
   instance comparison are left to use-semantius. Ask only the
   decisions. Do not present relationships, states,
   cardinalities or roles; they stay with use-semantius. Do not re-present the entity list
   from step 6; use-semantius shows it once more, adjusted by
   the answers, before anything is created. The decisions are
   the scope: after them, no second scope question. In
   particular, never ask all-entities versus core-entities; that
   split re-decides what the answers already decided. First read the initial
   request and the intake answers against the decisions: a
   decision already answered, in either direction, is taken as
   answered and is not asked again. If the request answered all of
   them, ask nothing.

   Ask one decision per message, in order, then wait for the answer
   before the next; each message carries its own context, because
   what was shown earlier is lost by the time the question is read.
   No reply takes the recommended answer. A scope
   decision has this shape: the topic, a hint when one helps, the
   options with the recommended one first, and the question last.
   Nothing in it shows a share, what other organizations do, the
   research or a product:

   ```
   **<The topic, in the user's words>**

   <When to pick which, in the user's terms, when that helps.>

   A. <Yes, in a few words> (recommended)

   B. <No, in a few words>

   <The question about the user's practice>? Reply A or B.
   ```

   The blank lines are required: every option
   starts its own paragraph. Without a blank line before it, chat
   runs the options together into one block nobody can read.
   When a recommended answer holds only unless the request asks
   otherwise, say so in the mark: "(recommended, unless the
   prompt asks for ...)".

   Optional features are yes or no, in two short
   lists, each in its own message: the common features, with the
   advice to include them all, then the ones also available. A list
   with nothing in it is not asked. Each feature names its job and
   the entities it holds, so the user chooses a capability with
   its entities, never a label. Its name is always bold. The core features are built for
   everyone and are not listed. Work the request names is never an
   optional feature: named work is inside the module. The reply
   options are all, none, or a selection. Match the grammar to the
   count: with one feature, ask in the singular.

   ```
   **Common features**

   We recommend including all of these. Do you want them all?

   - **<Feature A>:** <its job>. Holds <Entity X> and <Entity Y>.

   - **<Feature B>:** <its job>. Holds <Entity Z>.

   Reply "all", "none", or the ones you want.
   ```

   Then, after the answer:

   ```
   **Additional features**

   Do you want any of these too?

   - **<Feature C>:** <its job>. Holds <Entity W>.

   Reply "none", "all", or the ones you want.
   ```
9. **Build** per use-semantius, as the module name and slug
   confirmed in step 2, exactly that name and slug. Hand over the
   decided scope from the filtered result, adjusted by the
   answers: the chosen features with their entities and lists,
   the shared reference entities, the model notes, each
   entity's bands and the products line, as the filtered result
   holds them. Entities of a
   feature the user did not choose are not built.
   First settle what exists on the instance already. The name check of
   use-semantius finds it, and its table says what to recommend. Instead
   of one question for each match, send all of them in one message, also
   when there is only one: reuse or create new, and why in a few words.
   For an existing one say that the module's users can view it and not
   edit it. When it may be the wrong one, because its module looks like
   sample data or its people may be the Semantius users, say why and name
   the other possibilities. For a new one say what the existing one is
   instead:

   ```
   **Reuse or create new?**

   <Module Name> needs these entities, and your system already has the
   same or similar ones. I suggest:

   - **<Entity X>:** reuse the existing one from <Other Module>. <Module
     Name> users can view it but not edit it.

   - **<Entity Y>:** reuse the existing one from <Other Module>. <Module
     Name> users can view it but not edit it. It may be the wrong one:
     <why>. You could also <the other possibilities>.

   - **<Entity Z>:** create new, as <Name in Full>. The existing
     <Entity Z> in <Other Module> are <what its records are>.

   Reply "go" to do it this way, or tell me what to change.
   ```

   "Go" to this message is the user's answer to every line, as if each
   had been asked. Nothing else decides about reuse. After a reply about
   something else, send the message again with the lines still open, and
   take no "go" to another message as the answer to it. Until the user
   has answered, no other message shows the entity as reused.
   Rename an existing entity only when the user asks for it. Nothing is
   sent when nothing matches.
   Then confirm the list with the user: Reply "go" to build it, or tell
   me what to add, drop or rename. Never ask all-entities versus
   core-entities; that re-decides scope the answers already settled.
   The list is the only recap. Do not repeat the decision answers,
   neither after the last one ("Locked in: ...") nor above the
   list, and never say which of them were or were not the
   recommended ones: the user just chose them, and "not
   recommended" second-guesses the choice. They are also not a
   difference from the products to point out. Before sending the
   list, check it against every answer: the entities of every chosen
   feature are in it, and nothing else is.
   Verify: module verification ends "Nothing created or changed".
10. **Report the counts first.** The final response opens with the
   verification run's `first line:` unchanged: entities, fields,
   rules and relationships created. These numbers are the headline
   result and must always be shown; never omit, paraphrase or
   partially restate them, and never skip the verification run
   that produces them.
