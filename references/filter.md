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
- One estimate for every optional feature, every entity of the
  core and every answer: of 100 organizations of the segment, how
  many would use it in this system? Round to 10, and give a
  one-line reason. Judge with common sense, from the result and
  what you know. Do not search. The estimates are the reasons for
  the decisions below.
- Limits: at most 8 features including the core, and at most 6
  modeling questions. The optional-features question is one
  question and is not counted.
- The same thing once: two features with the same job are one
  feature, two entities that are the same thing are one entity,
  and two questions that decide the same thing are one question.
  Merge them, and move an entity that sits in the wrong feature to
  the feature whose job it serves, each with a reason. An entity
  an answer creates moves with its question.
- Features: keep what most organizations use, the highest shares
  first, up to the limit; the rest are cut. A kept feature is
  common at 75 or more, and also available below 75.
- Core: an entity stays in the core only when 85 or more use it.
  One below 85 moves to the optional feature of the result whose
  job it serves, with a reason; when no feature of the result
  serves its job, it is cut. An entity an answer creates follows
  its question, not a share.
- Questions: each default is the answer most organizations use,
  the one with the highest share. A question whose default
  reaches 75 or more becomes a model note with that answer. Ask the
  questions where organizations of the segment really differ and
  a wrong default costs the most; the rest become model notes with
  their default. Never ask two questions about the same thing, and
  never ask one whose answer another default already decides.
- Obligations the research confirmed, or found changed, become
  model notes in their current form, each saying what the build
  must do; a repealed one does not, and an unconfirmed one goes
  into the limits. A note states the duty exactly as the research
  verified it and adds no conclusion of its own: what the filter
  thinks follows from it goes into the limits. Shared reference
  entities become model notes too.
- Only from the result: never add a feature, entity, question or
  answer the research did not find.
- Every decision has a one-line reason: each feature kept, cut,
  merged, common or also available; each entity of the core kept,
  moved or cut; each entity merged or moved; each question asked,
  made a note or merged; and each default.
- Review the whole: build the result, read it as an organization
  of the segment would, and correct the decisions until section 4
  finds nothing.

## 2. The decisions, `filter.json`

The filter writes its decisions as `filter.json`:

- `features`: each feature of the result with `name`, `status` as
  `core`, `common`, `also_available`, `cut` or `merged`, `share`
  (0 to 100, none for the core and a merged feature) and `reason`.
  A merged feature names the kept feature it joins in `merged_into`;
  its entities, lists, platform labels and questions join it. The
  core feature also has
  `entities`: each entity of the core that no answer creates, with
  `name`, `share`, `outcome` as `core`, `moved` or `cut`,
  `moved_to` naming the feature when moved, and `reason`.
- `entities`: each entity outside the core shares that the review
  merges or moves, with `name`, `change` as `same_as` (with
  `target`, the entity it is) or `move` (with `to`, the kept
  feature it belongs to), and `reason`.
- `questions`: every question of a kept feature, with `id`,
  `outcome` as `asked`, `note` or `merged`, `shares` (each
  answer's `is` with its share), `default` (the answer's `is`)
  and `reason`. A merged question names the question it is in
  `merged_into` and needs no shares or default. A question made a
  note carries `note`: the model note in plain words, what the
  build does under its default. A question the review moves names
  the kept feature in `feature`; the entities its answers create
  go with it. An
  asked question also carries the words the user hears: `text`,
  the question; `facts`, its facts line (section 3); and
  `answers`, each answer's `is` with its `text` and `result`.
- `notes`: the model notes, each with `text` and `reason`.
- `limits`: what the review could not judge.

Then run `bun scripts/filter.ts result.json filter.json
filtered.json`, the script from the skill's directory. It checks
the decisions: the limits, that every feature has a decision and
every question of a kept feature is asked, made a note or merged,
that every name, merge target and default exists, that every
decision has a reason,
that every entity of the core has a share, that every asked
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
  `SKILL.md`. Each decision
  carries one short facts line: what most organizations like the
  user's do, named as the user knows them (such as "mid-sized
  organizations", never "the segment"), and why the default is
  what most of them use, so
  the question message carries its own context when asked one
  at a time; without it the asking agent must invent the facts
  or leave them out. It names no product. Each
  answer names the entities it adds or removes, its
  conditional entities, its relationships and the modeling
  facts it sets, from the candidate answer fields. The
  candidate type and materiality stay in the research record;
  the user hears the topic, facts and plain-words answers.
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
- A note never contradicts its decision and never leaves a choice
  open.
- No silently chosen defaults: every default is a recommended
  answer, visible and reversible.
- The result's `variance` and anything its `completeness` names
  as unchecked are in the limits.
- An even split is called one in the facts line.
- Every share answers the question in section 1: how many of
  100 organizations of the segment would use this in this system?
  A share or reason that counts products is wrong.
