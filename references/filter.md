# Filter: what most organizations use

The filter is a review. It takes the long list of candidates the
research found and cuts it to what most organizations of the
segment use, with a reason for every decision. The research finds
what exists (`references/research-process.md`); the filter judges
what to build and ask from it.

## 1. Review

- Input: the long list, nothing else. In live use that is the
  aggregate result of the one research run.
- One estimate for every optional feature, every entity of the
  core and every answer: of 100 organizations of the segment, how
  many would use it in this system? Round to 10, and give a one-line reason. Judge with
  common sense, from the evidence in the list and what you know.
  Do not search.
- Limits: at most 8 features including the core, and at most 6
  modeling questions. The optional-features question is one
  question and is not counted.
- Features: keep the optional features with the highest share,
  up to the limit; the rest are cut. A kept feature is common at
  75 or more, and also available below 75.
- Core: an entity stays in the core only when 85 or more use it.
  One below 85 moves to the optional feature of the list whose job
  it serves, with a reason; when no feature of the list serves its
  job, it is cut. An entity an answer creates follows its
  question, not a share.
- Questions: each default is the answer with the highest share.
  A question whose default reaches 75 or more becomes a model note
  with that answer. The others are asked, those where
  organizations differ most first, meaning the lowest share for
  the default; beyond 6, the rest become model notes. On equal
  shares, the most flexible answer wins for a where-defined
  question, template before each before once, and the usual
  answer listed first wins otherwise.
- Obligations and shared reference entities in the list become
  model notes, each saying what the build must do.
- Only from the list: never add a feature, entity, question or
  answer the research did not find. Merging features, or moving
  an entity to the feature whose job it serves, needs a reason.
- Every decision has a one-line reason: each feature kept, cut,
  merged, common or also available; each entity of the core kept,
  moved or cut; each question asked or made a note; and each
  default.

## 2. The `filter` section

In live use, the filter writes a `filter` section into
`research.json`:

- `features`: each feature with `name`, `status` as `core`,
  `common`, `also_available` or `cut`, `share` (0 to 100, none for
  the core) and `reason`. The core feature also has `entities`:
  each entity of the core that no answer creates, with `name`,
  `share`, `outcome` as `core`, `moved` or `cut`, `moved_to`
  naming the feature when moved, and `reason`.
- `questions`: every candidate of a kept feature, with
  `candidate` (its id), `outcome` as `asked` or `note`, `shares`
  (each answer's `is` with its share), `default` (the answer's
  `is`) and `reason`.
- `notes`: the model notes, each with `text` and `reason`.
- `limits`: what the review could not judge.

Run the aggregate script again after writing it. It checks the
section: the limits, that every feature has a decision and every
question of a kept feature is asked or made a note, that every
name and default exists, that every decision has a reason, that
every entity of the core has a share, and that statuses,
outcomes, defaults and notes follow the shares.
It builds the filtered result from it, as `filtered`, with
`filter_applied`.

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
  carries one short facts line of evidence, what most
  organizations of the segment do and which products do what,
  so the question message carries its own context when asked one
  at a time; without it the asking agent must invent the facts
  or leave them out. It says why the default is what most
  organizations use. It names only vendors
  in that answer's `vendors` list; when there are none, it says
  what is usual and that no product page confirmed it. Each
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

- A note never contradicts its decision and never leaves a choice
  open.
- No silently chosen defaults: every default is a recommended
  answer, visible and reversible.
- The decisions, their order and their recommended answers are the
  script's, unchanged, and its `warnings` and `variance` are in
  the limits.
- An even split is called one in the facts line.
- Every share answers the question in section 1: how many of
  100 organizations of the segment would use this in this system?
  A share or reason that counts products is wrong.
