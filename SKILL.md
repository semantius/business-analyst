---
name: business-analyst
description: >-
  Build a free line-of-business (LOB) system module on Semantius for any
  domain. Use for requests to build a business application, internal
  tool or department system, in any wording. Researches five to six
  leading products, asks the decisions where they diverge, then builds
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
bought: find out what the leading products do, separate what they
agree on from where they diverge, ask the user only the diverging
decisions, then build. Whether the module already exists on your
instance is unknown until the module-exists check below. If it
exists, extend it; if not, build it new.


Requirements, checked first in step 1. Nothing is built before
they are met, and anything missing is offered together, not one
surprise at a time: a Semantius instance, the use-semantius skill,
the Semantius CLI, and Bun. npx skills is optional: it keeps both
skills updated and counted. This list is for you, not the user: do
not recite it.
Research takes time: five to six products checked from their
official pages takes minutes, not seconds. Say so once, right
before research starts.

## Procedure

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
2. **Intake.** Two questions, unless the request already answers
   them: what do you need it to do, in your words? And do you know
   similar products, or one you want it modeled on? Named products
   join the research set in step 4. No answer on products means
   this skill picks the leading products itself. The outcome the
   user names is the goal every later step serves; a model that
   does not serve it is wrong however standard it looks. Propose
   the module name and slug from the domain here (spelled-out
   name, slug its short form) and let the user confirm or correct
   them; no catalog fixes them, and step 3 needs them to check
   before research starts.
3. **Module check, before research.** Research takes minutes; do
   not spend them when the module already exists. Run the exact
   module check with the confirmed name and slug,
   `bun scripts/check-module.ts "<Module Name>" <module-slug> ""`
   from this skill's directory. Exact hit: extend that module,
   never rebuild, and skip research unless the user wants the
   model revisited. No hit: continue to research; the overlap
   check runs again in step 6 with the researched entities.
4. **Research.** Read `references/research-process.md` in this
   skill's directory and follow it in full: five to six leading
   products, entity table, common core, fake entities, genuine
   divergences, draft and review rules all live there, in one
   place. Intake specifics the reference does not carry: products
   the user named in step 2 are in the research set, and the
   outcome the user named is the goal the model must serve.
5. **Show the short result.** Entities and similar products in
   one message, plus the decision count and their topics only,
   never the questions or their facts: those come one at a time
   in step 7, each with its own context. Offer the full table
   with sources in one line for anyone who wants to check the
   research; do not force it on users who only want the
   decisions. Name what the research could not verify, plainly,
   as limits, not as flaws.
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
7. **Decisions.** The researched entities decide the scope;
   fields, lifecycle states, who takes each step, lists and the
   instance comparison are left to use-semantius. Ask only the
   decisions. Do not present relationships, states,
   cardinalities or roles, and do not re-present the entity list
   from step 5; use-semantius shows it once more, adjusted by
   the answers, before anything is created. The decisions are
   the scope: after them, no second scope question. In
   particular, never ask all-entities versus core-entities; that
   split re-decides what the answers already decided. First read the initial
   request and the intake answers against the decisions: a
   decision already answered, in either direction, is taken as
   answered and is not asked again. Then ask upfront, counting
   only the decisions still open and naming the ones taken from
   the request: "There are N decisions where implementations
   diverge. Take the recommended options, or decide each yourself?
   We recommend deciding: the tailored model fits better." If the
   request answered all of them, ask nothing. A reply that takes
   the recommended options, or no reply at all, applies every
   recommended answer to the open decisions. Deciding = one
   decision per message, in order: the question, the facts behind
   it (which products do what), and its lettered options in the
   same message, then wait for the answer before the next. Never
   present all decisions at once and never ask for reply codes
   like 1a 2b; each question carries its own context, because
   facts shown earlier are lost by the time the question is read.
   Form, recommended answer first and marked in line:
   1. Vendor as its own entity, or a name on the application?
      Facts: Provider or Vendor is an entity in SAP LeanIX, Ardoq
         and Bizzdesign Alfabet; ServiceNow keeps vendor on cost
         lines.
      a. Vendor entity (recommended) → Vendor stays in the entity
         list
      b. Name only → removes Vendor; vendor name fields on the
         entities that named it
   When a recommended answer holds only unless the request asks
   otherwise, say so in the mark: "(recommended, unless the
   prompt asks for ...)".
8. **Build** per use-semantius, as the module name and slug
   confirmed in step 2, exactly that name and slug, with the
   entity list adjusted by the decision answers, the model notes
   and the similar products line handed over as the decided
   scope. Confirm that list with the user as yes, or add, drop
   or rename. Never ask all-entities versus core-entities; that
   re-decides scope the answers already settled. Verify: module
   verification ends "Nothing created or changed".
9. **Report the counts first.** The final response opens with the
   verification run's `first line:` unchanged: entities, fields,
   rules and relationships created. These numbers are the headline
   result and must always be shown; never omit, paraphrase or
   partially restate them, and never skip the verification run
   that produces them.
