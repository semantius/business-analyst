---
name: business-analyst
description: >-
  Build a free line-of-business (LOB) system module on Semantius for any
  domain. Use for requests to build a free business application, LOB app,
  internal tool or department system, in any wording, when no ready-made
  playbook covers the domain. Researches five to six leading products,
  asks the decisions where they diverge, then builds.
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

If a ready-made playbook exists for the domain, hand over to it
instead of researching again: its research is already reviewed.
Step 3 checks for one before any research starts. Research here
only when no playbook covers the domain, or the user asks for
fresh research.

Requirements, checked first in step 1. Nothing is built before
they are met, and anything missing is offered together, not one
surprise at a time: a Semantius instance, the use-semantius skill,
the Semantius CLI, and Bun. npx skills is optional: it keeps both
skills updated and counted. Tell the user this list up front.
Research also takes time: five to six products checked from their
official pages takes minutes, not seconds. Say so before starting.

## Procedure

1. **Install check.** Tell the user the requirements above, then
   "Checking environment and updating skills...". This can take ten
   seconds or so. Bun runs the check script, so if Bun itself is
   missing, offer to install it first (https://bun.sh); the script
   cannot report its own missing runtime. Then, from this skill's
   directory, run `bun scripts/check-install.ts`. It updates
   use-semantius and this skill via `npx skills` when available
   (so this run uses the latest versions), then verifies install
   provenance, Semantius CLI and Bun. Follow its verdicts together,
   not one at a time: "stop" = offer to install the missing piece,
   install on yes, rerun the check; only stop if the user declines.
   "warn" = proceed, but tell the user the command. Re-read both
   skills after running it, since the update may have changed
   either. CLI currency per use-semantius docs; outdated means
   warn, never stop; no network, skip silently.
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
3. **Playbook and module check, before research.** Research takes
   minutes; do not spend them when the work already exists.
   Check github.com/semantius for a playbook for this domain:
   repositories with the topic `semantius-playbook`, excluding
   this skill itself, which also carries that topic. A playbook
   for the domain exists: offer to install it and hand over;
   research fresh only when the user asks for it. Then run the
   exact module check with the confirmed name and slug,
   `bun scripts/check-module.ts "<Module Name>" <module-slug> ""`
   from this skill's directory. Exact hit: extend that module,
   never rebuild, and skip research unless the user wants the
   model revisited. No hit: continue to research; the overlap
   check runs again in step 6 with the researched entities.
4. **Research.** Read `references/research-process.md` in this
   skill's directory and follow it; it is the same process that
   produces the ready-made playbooks, and it carries the rules
   for the table, the draft and the review. In short: pick five
   to six leading products for the domain,
   from the market segment the request names; when it names none,
   take the leaders of the mid-market. Verify each vendor and
   product still exists under that name; products get acquired,
   renamed and shut down, and a dead or renamed product poisons
   the model. Read official product and documentation pages only,
   not review sites or comparison blogs, and keep the source URL
   for every claim. Build the entity table: candidate entities as
   rows, products as columns, each cell what that product actually
   has, with inference marked as inference and "not established in
   the pages checked" never written as absence. Then read the
   table three ways:
   - Common core: entities most products keep, whatever each calls
     them. These become the entity list.
   - Fake entities: statuses, report views, computed totals and
     configuration that catalogs and marketing pages dress up as
     entities. A status is a field, a map or score is a view or a
     computed value, a total is computed, never entered.
   - Genuine divergences: places where products model the same
     thing differently in a way that changes the entity list.
     These become the decisions in step 7, nothing else does.
   Draft the result in the same shape a playbook carries: entity
   list (the scope when every recommended answer is taken),
   similar products line naming the researched products, model
   notes that are facts only, and decisions. Rules for the draft:
   entities are called entities; a note never states what a
   decision answer switches on or off; an answer never adds an
   entity duplicating one already listed; two answers giving the
   same entities under different names are a naming choice, not a
   decision; each answer names the entities it adds or removes;
   the recommended answer comes first and defines the default
   entity list; trademark names are used only to say the model
   follows similar products, never as endorsement.
5. **Show the short result.** Entities, similar products, and the
   decisions, in one message. Offer the full table with sources
   in one line for anyone who wants to check the research; do not
   force it on users who only want the decisions. Name what the
   research could not verify, plainly, as limits, not as flaws.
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
   decisions. Do not present entities, relationships, states,
   cardinalities or roles; use-semantius shows the entity list
   once, before anything is created. First read the initial
   request and the intake answers against the decisions: a
   decision already answered, in either direction, is taken as
   answered and is not asked again. Then ask upfront, counting
   only the decisions still open and naming the ones taken from
   the request: "There are N decisions where implementations
   diverge. Take the recommended options, or decide each yourself?
   We recommend deciding: the tailored model fits better." If the
   request answered all of them, ask nothing. A reply that takes
   the recommended options, or no reply at all, applies every
   recommended answer to the open decisions. Deciding = walk the
   open decisions, numbered questions, lettered answers a, b, c,
   recommended answer first and marked in line, for example:
   1. Vendor as its own entity, or a name on the application?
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
   and the similar products line handed over as the scope.
   Verify: module verification ends "Nothing created or changed".
9. **Report the counts first.** The final response opens with the
   verification run's `first line:` unchanged: entities, fields,
   rules and relationships created. These numbers are the headline
   result and must always be shown; never omit, paraphrase or
   partially restate them, and never skip the verification run
   that produces them.
