# Filter: what most organizations use

The filter is a review by common sense, the way someone who knows
how organizations of the segment work would do it: it judges the
result as a whole and builds from it what most of them use, with a
reason for every decision. The research finds what exists
(`references/research-process.md`); the filter judges what to
build and offer from it.

## 1. Review

- Input: the result (`result.json`, section 6 of
  `references/research-process.md`), nothing else. In live use
  that is the result of the one research run; a merge of runs
  has the same structure. The filter does no research.
- The scores are in the result: `used` says of 100 organizations
  of the segment how many use a feature. Entities have none. The
  filter decides from them. It does not estimate again and cannot
  overrule one: a score that looks wrong goes into the limits.
- A feature with a `level` is from existing research
  (`references/existing-research.md`): five runs scored it and a judge
  reviewed it. It is decided, so it is not in `filter.json`, and its
  entities are changed only for the same thing in another domain. Its
  `cut` is "on request". Everything below is for features with a score.
- Read every run's words: a feature's `descriptions` hold what
  each run said it does. Judge by what most runs say, never by one
  run's wording.
- Features: the score alone sets the level, for every feature the
  same way. No feature is core because it is the main job.
  What the request names beyond the system itself is core whatever
  its score: a named feature, and for a named entity that no core
  feature has, the highest-scoring feature that has it. The caller
  passes the names with `--named`; a request that names only the
  system names nothing.
  - `core`: 75 or more. Built for everyone. There can be one or
    several; core has no limit.
  - `common`: from 45 to 74, about half or more, the eight highest. Built by default.
  - `also_available`: the next eight highest, whatever their score.
    Built only when chosen.
  - `cut`: the rest. Never offered.

  In a merge, a feature only one run found is neither `common` nor
  `also_available`, however high that run rated it.

  In a result combined from several domains each feature has a
  `domain`, and each domain has these two lists of its own.

  When the eighth and the ninth of a list have the same score, a merge
  puts those more runs found first, in `tie_order`: the first of
  them fill the list. Where it has none, or puts two in the same place,
  they are equal and always get the same level: the list ends before
  the first of them. Only when fewer than four would be left are all of
  them in it. The script names the level of each.
- Entities: no entity has a score. Each belongs to every feature
  that needs it, at least one (`features` in the result), and is
  built once, with whichever of them is chosen. A kept feature has
  at least one entity.
  - Walk every kept feature: could an organization that chooses only
    this one and the core do its job with the entities it has? A
    travel budget without the trips booked against it cannot.
    What it lacks and another feature has: move that entity, naming
    both features.
  - An entity stays because the job needs it, however few would name
    it. Never cut one because it sounds rare.
  - An entity is cut only when every one of its features does its
    whole job without it, and the reason says how. When a field on
    another entity holds it, name that entity in `held_by`; it is
    built whenever a feature of the cut one is. A field holds one
    value: what a record can have several of, such as tags, is an
    entity and stays one, also when it has only a name.
  - A list nothing uses anymore is cut too.
- The same thing once: two features with the same job are one
  feature, and two entities that are the same thing are one entity.
  A feature that does a job in a fuller way than another, with an
  entity the other does not have, is not the same thing and stays a
  feature of its own. Merge what is the same, a feature into the one
  with the higher score, and into a core feature only one that
  is core itself, by its score or because of what the request names:
  what fewer use keeps the level of its own score. The one exception adds nothing
  to the core: every entity of the feature is in a core feature
  already, or really one that is (`same_as`), such as a subtask
  when most organizations use a task under a task. A model note then
  says how it is held. An entity that is the same as another is
  replaced by it in all its features. Move an entity whose features
  are wrong to the features that need it, each with a reason.
- A model note says what holds an entity cut with `held_by`.
- An obligation gets no model note, unless it needs an entity or a
  field the result does not have: compare it with the entities and
  their `common_fields`. Then one short sentence says what to
  record, with the law in a few words in brackets, such as "Visit
  records the consent to store health data (privacy law)." Nothing
  more: no paragraphs of the law, no explanation, no retention
  periods. Obligations that need the same share one note. It
  holds for one the research confirmed, or found changed, in its
  current form; an unconfirmed one goes into the limits. In a merge,
  `findings` holds what each run found: read them all. When some
  found a change and others did not, the change counts, however many
  missed it.
- Only features are chosen. There is no question about how the work
  is modeled, and no entity that is there only sometimes: with a
  feature come all its entities.
- Only from the result: never add a feature or entity the research
  did not find.
- Every decision has a one-line reason: each feature, and each entity
  merged, moved or cut.
- Review the whole: build the result, read it as an organization
  of the segment would, and correct the decisions until section 4
  finds nothing.

## 2. The decisions, `filter.json`

The filter writes its decisions as `filter.json`:

- `features`: each feature of the result that has a score, with `name`, `status` as
  `core`, `common`, `also_available`, `cut` or `merged`, and
  `reason`. A merged feature names the kept feature it joins in
  `merged_into`; its entities and lists join it.
- `entities`: each entity or list the review
  changes, whatever its feature, with `name`, `change` and
  `reason`. `change` is `same_as` (with `target`, the entity it
  is), `move` (with `to`, a list of every kept feature that needs
  it) or `cut` (its reason says how the features do their job
  without it, with `held_by` when a field on another entity holds
  it). What is not here is built with the features of the result.
- The scores stay in the result: no decision gives a share.
- `notes`: the model notes, each with `text` and `reason`. Those of
  existing research are in the result and are taken over by the script.
- `limits`: what the review could not judge.

Then run `bun scripts/filter.ts result.json filter.json
filtered.json`, the script from the skill's directory, with
`--named named.json` added when the caller gives the names. It checks
the decisions: that every feature has a decision, that every name
and merge target exists, that every decision has a reason, that
every entity belongs to a feature and every kept feature has one,
and that the levels follow the scores. It writes the filtered
result, with the features each entity is built with.

## 3. Draft the filtered result

- Features, neighboring domains and entities:
  the kept features, `neighboring_domains` with
  boundary and handoff, `shared_reference_entities` with owner
  and other domains, and the entities of the kept features, with
  each entity under its features; one that several need is built
  once.
  Added features, entities and neighboring domains are in the
  same lists as memory ones, with their origin, source and
  reason named in the overview: what was found from inputs,
  vendor pages or flows after the memory model, and why it was
  added. Rejected leftovers are named with count and reasons
  in summary. Neighboring internal classifications and closure
  contradictions are named as judgments a reader can check,
  not buried in a count.
  Shared reference entities get no model note: the list above
  names them with their domains, and the build reuses what the
  instance has. Lists are named as lists with
  their bands.
- Products by scenario role: verified vendors with their role.
  Five leading products is fine for a SaaS domain. Subset
  products show the wider domain, and work with no known domain
  has no products. Trademark names are nominative only: similar or
  adjacent, never followed, copied or endorsed, no logos, and
  never in marketing bait copy.
- Model notes: facts the build applies, nothing else. A note
  never leaves a choice open and holds whatever features are
  chosen. Background is not a note.
- Decisions: the guided subset scope question first when
  unresolved, then the bundled intake question when present,
  then the features not built for everyone
  as two lists, the common ones and those also available: which of
  them go into the Semantius module, added ones the same as memory
  ones. There is no other question. The result's
  `boundary_decisions` are none: each keeps the classification it
  has, and nobody is asked. A feature stays in the module, and an
  optional one is accepted or declined in its list.
  Neighboring domains are named in the overview with their
  handoffs and count no question. If the request named
  neighboring work with separate process evidence and no
  bundled intake question, scope
  expands to a separate domain model
  for it. Completeness gaps are named in the
  draft limits. Numbered questions, lettered answers a, b, c,
  recommended answer first and marked in line. This is the draft's
  form; the message to the user follows the shape in step 8 of
  `SKILL.md`. Nothing the user hears shows a share,
  what other organizations do, the research or a product: those
  are the filter's reasons and stay in its decisions.
  When a recommended answer holds only unless the request asks
  otherwise, say so in the mark: "(recommended, unless the
  prompt asks for ...)". A decision the request already answers, in
  either direction, is taken as answered and not asked again; the
  upfront question counts only open decisions. Intake answers
  must answer decisions cleanly or leave them open, never
  half-answer them.

## 4. Review before asking

- Every name and note uses the words and practices of the segment's
  country, American English for the United States.
- The same thing appears once: no two features with one job, no
  two entities that are one thing.
- Nothing most organizations of the segment use is missing from
  what is offered, and no feature few use is core or common, unless
  it is core because of what the request names.
- Every feature can do its job when only it and the core are
  chosen, with the entities it has. Every entity has a job in each
  feature it is in.
- No note names an entity that is cut, except the one that says
  what holds it.
- A note from an obligation names an entity or field the result
  does not have otherwise, in one short sentence.
- Nothing the user hears shows a share, what other organizations
  do, the research or a product.
- A note never leaves a choice open.
- The result's `variance` and anything its `completeness` names
  as unchecked are in the limits.
- `provided` counts products and decides nothing. A reason that
  counts products is wrong.
