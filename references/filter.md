# Filter: what most organizations use

The filter is a review by common sense, the way someone who knows
how organizations of the segment work would do it: it judges the
result as a whole and builds from it what most of them use, with a
reason for every decision. The research finds what exists
(`references/research-process.md`); the filter judges what to
build and ask from it.

## 1. Review

- Input: the result (`result.json`, section 7 of
  `references/research-process.md`), nothing else. In live use
  that is the result of the one research run; a merge of runs
  has the same structure. The filter does no research.
- The shares are in the result: `used` says of 100 organizations
  of the segment how many would use an optional feature, an
  entity or an answer, one run's estimate or the mean of several
  runs. The filter does not estimate again: it decides from them.
  Read them with common sense. When one is plainly wrong,
  overrule it with a share of your own, rounded to 10, and an
  `overrule` that says what the runs got wrong; a different
  feeling is not a reason. Where `used` is null, estimate it by
  the same question. Do not search.
- Read every run's words: a feature's `descriptions` hold what
  each run said it does. Judge by what most runs say, never by one
  run's wording.
- Limits: at most 8 features including the core, and at most 6
  modeling questions. The optional-features question is one
  question and is not counted.
- The same thing once: two features with the same job are one
  feature, two entities that are the same thing are one entity,
  and two questions that decide the same thing are one question.
  Merge them, and move an entity that sits in the wrong feature to
  the feature whose job it serves, each with a reason. An entity
  an answer creates moves with its question. A feature merged into
  the core is built for everyone, so it needs a share of 85 or
  more, or an `overrule` saying why it is the same thing.
- Features: the seven optional features with the highest shares
  are kept, the rest are cut. A kept feature is common at 55 or
  more, so more than half use it, but only the four highest are;
  every other kept feature is also available. The same share
  always gets the same status: when the fourth and the fifth have
  the same share, none of that share is common if the third is
  higher, and all of it is if the third has that share too. The
  limit of seven works the same way with the seventh and the
  eighth, so a tie can keep fewer or more. The script names the
  common and the kept ones.
- Core: the core is built for everyone. An entity 85 or more use
  stays in it. One from 55 to 84 stays too, with two exceptions:
  it has no use without a kept optional feature, so it moves
  there, or a field on an entity that stays in the core holds it
  as well, so it is cut and `held_by` names that entity. One
  below 55 moves to the optional feature whose job it serves; when
  no feature serves its job, it is cut. Each with a reason. An
  entity an answer creates follows its question, not a share.
- Entities of a kept optional feature: `used` counts the
  organizations that use the feature. One below 55 is cut, merged
  or moved, or kept with the reason the feature needs it, such as
  a confirmed obligation. One at 55 or more is cut only when
  a field on another entity holds it, named in `held_by`. A list
  nothing uses anymore is cut too.
- A model note says what holds an entity cut with `held_by`. A
  question that decides about a cut entity is cut with it.
- Questions: each default is the answer most organizations use,
  the one with the highest share. A question whose default
  reaches 75 or more becomes a model note with that answer. Ask the
  questions where organizations of the segment really differ and
  a wrong default costs the most; the rest become model notes with
  their default. When one answer supports the other practices at
  little cost, such as a template that one shared set or a copy
  per job can use, it becomes the model note and the question is
  not asked. That answer is then the default even when another has
  the highest share, and `supports_others` says how it serves the
  other practices and what it costs. Never ask two questions about the same thing, and
  never ask one whose answer another default already decides.
- Obligations the research confirmed, or found changed, become
  model notes in their current form, each saying what the build
  must do; a repealed one does not, and an unconfirmed one goes
  into the limits. In a merge, `findings` holds what each run
  found: read them all. When some found a change and others did
  not, the change counts, however many missed it. A note states
  the duty exactly as the research
  verified it and adds no conclusion of its own: what the filter
  thinks follows from it goes into the limits. Shared reference
  entities become model notes too.
- Only from the result: never add a feature, entity, question or
  answer the research did not find.
- Every decision has a one-line reason: each feature kept, cut,
  merged, common or also available; each entity of the core kept,
  moved or cut; each other entity merged, moved, cut or kept below
  55; each question asked, made a note, merged or cut; and each
  default.
- Review the whole: build the result, read it as an organization
  of the segment would, and correct the decisions until section 4
  finds nothing.

## 2. The decisions, `filter.json`

The filter writes its decisions as `filter.json`:

- `features`: each feature of the result with `name`, `status` as
  `core`, `common`, `also_available`, `cut` or `merged`, and
  `reason`. `share` (0 to 100) is left out where the result has
  `used`, and given with `overrule` to correct it; the same holds
  for the entities and the `shares` of a question below.
  A merged feature names the kept feature it joins in `merged_into`;
  its entities, lists, platform labels and questions join it. The
  core feature also has
  `entities`: each entity of the core that no answer creates, with
  `name`, `share`, `outcome` as `core`, `moved` or `cut`,
  `moved_to` naming the feature when moved, `held_by` naming the
  core entity whose field holds it when cut at 55 or more, and
  `reason`.
- `entities`: each entity, list or platform label the review
  changes, with `name`, `change` and `reason`. `change` is
  `same_as` (with `target`, the entity it is), `move` (with
  `to`, the kept feature it belongs to), `cut` (with `held_by`
  at 55 or more) or `keep`. Every entity of a kept optional
  feature below 55 is here. Entities of the core are cut in the
  core's own `entities`, not here. An entity of the core that is
  the same as another is here as `same_as`, and has its outcome
  there too.
- `questions`: every question of a kept feature, with `id`,
  `outcome` as `asked`, `note`, `merged` or `cut`, `shares` (each
  answer's `is` with its share), `default` (the answer's `is`)
  and `reason`. A merged question names the question it is in
  `merged_into` and needs no shares or default. A cut question
  needs only its `reason`. A question made a
  note carries `note`: the model note in plain words, what the
  build does under its default. When that default does not have the
  highest share, it also carries `supports_others` (section 1); an
  asked question never does. A question the review moves names
  the kept feature in `feature`; the entities its answers create
  go with it. An
  asked question also carries the words the user hears (section
  3): `text`, the question; `answers`, each answer's `is` with its
  `text` and `result`; and, when it helps, `hint`.
- `notes`: the model notes, each with `text` and `reason`.
- `limits`: what the review could not judge.

Then run `bun scripts/filter.ts result.json filter.json
filtered.json`, the script from the skill's directory. It checks
the decisions: the limits, that every feature has a decision and
every question of a kept feature is asked, made a note, merged or
cut,
that every name, merge target and default exists, that every
decision has a reason,
that every entity of the core has a share and every entity below
55 a decision, that every asked
question carries its words, and that statuses, outcomes, defaults
and notes follow the shares. It writes the filtered result, with
the entities under those choices.

## 3. Draft the filtered result

- Features, neighboring domains and entities:
  the kept features, `neighboring_domains` with
  boundary and handoff, `shared_reference_entities` with owner
  and other domains, and the entities of the kept features, the
  scope under the default answers, with each entity under its
  feature.
  Added features, entities and neighboring domains are in the
  same lists as memory ones, with their origin, source and
  reason named in the overview: what was found from inputs,
  vendor pages or flows after the memory model, and why it was
  added. Rejected leftovers are named with count and reasons
  in summary. Neighboring internal classifications and closure
  contradictions are named as judgments a reader can check,
  not buried in a count.
  Shared reference entities are reused when present in the
  instance, created when absent, and linked, never copied as
  list values. The default answer of each decision defines this
  list; an entity a default answer removes is not in it, an
  entity it adds is. Lists are named as lists with
  their bands. Platform labels are built as small entities with
  only a name, never asked about, never padded into the entity
  list as domain entities.
- Products by scenario role: verified vendors with their role.
  Five leading products is fine for a SaaS domain. Cross-domain
  products are comparison evidence, subset products show the
  wider domain, and job-to-be-done evidence stays labeled
  adjacent. Trademark names are nominative only: similar or
  adjacent, never followed, copied or endorsed, no logos, and
  never in marketing bait copy.
- Model notes: facts the build applies, nothing else. A note
  never leaves a choice open, never states what a decision answer
  switches on or off, and holds under every answer. Background is
  not a note.
- Decisions: the guided subset scope question first when
  unresolved, then the bundled intake question when present,
  then boundary decisions, then optional features as one yes
  or no decision, which features go into the
  Semantius module, added optional features the same as memory
  ones, then the kept questions, at most 6, in the filter's
  order.
  Neighboring domains are named in the overview with their
  handoffs and count no question. If the request named
  neighboring work with separate process evidence and no
  boundary decision or bundled intake question, scope
  expands to a separate domain model
  for it. No optional
  entities decisions. Completeness gaps are named in the
  draft limits. Numbered questions, lettered answers a, b, c,
  recommended answer first and marked in line. This is the draft's
  form; the message to the user follows the shape in step 8 of
  `SKILL.md`. A question asks about the user's practice in the
  user's words, such as "Do all your jobs go through the same
  hiring steps?", never about how the system defines something.
  With two answers it is a yes-or-no question; with three, the
  answers are short choices. Each answer's text is a few words the
  user picks at a glance. Its result is for the build, not for the
  user: it names the entities the answer adds or removes, its
  conditional entities, its relationships and the modeling facts
  it sets, from the candidate answer fields. Under the question
  goes at most one line, the hint, saying when to pick which in
  the user's terms, and only when that helps. Nothing the user hears shows a share,
  what other organizations do, the research or a product: those
  are the filter's reasons and stay in its decisions. The
  candidate type and materiality stay in the research record; the
  user hears the question, the hint and the answer texts.
  When a recommended answer holds only unless the request asks
  otherwise, say so in the mark: "(recommended, unless the
  prompt asks for ...)". A decision the request already answers, in
  either direction, is taken as answered and not asked again; the
  upfront question counts only open decisions. Intake answers
  must answer decisions cleanly or leave them open, never
  half-answer them.

## 4. Review before asking

- The same thing appears once: no two features with one job, no
  two entities that are one thing, no two questions that decide
  the same thing.
- No asked question overlaps another or contradicts a default or a
  note, and no two defaults conflict.
- Nothing most organizations of the segment use is missing from
  what is offered, and nothing few use is common.
- No question, note or answer names an entity that is cut, except
  the note that says what holds it.
- A note from an obligation says what the research verified and
  nothing more.
- Nothing the user hears shows a share, what other organizations
  do, the research, a product or what an answer builds. Every
  question speaks of the user's practice and is yes or no, or a
  short choice.
- A note never contradicts its decision and never leaves a choice
  open.
- No silently chosen defaults: every default is a recommended
  answer, visible and reversible.
- The result's `variance` and anything its `completeness` names
  as unchecked are in the limits.
- Every share answers one question: how many of 100
  organizations of the segment would use this in this system?
  `provided` counts products and decides nothing. A share or
  reason that counts products is wrong.
