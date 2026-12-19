# Research process: entities, decisions, notes, similar products

One process, two uses. It runs live inside the business-analyst
skill for any domain, and it is the process behind the researched
entries of the ready-made playbooks, done in advance, reviewed,
frozen into playbooks.json. Improvements land here once and
benefit both. Do not keep a second copy of this process elsewhere;
link to this file.

On this branch, `scripts/aggregate.ts` replaces
`scripts/rank-decisions.ts`. The old script stays in the repo for
comparison; do not run it.

The domain model is two levels, written from memory before
search: features hold entities and lists. Exactly one feature
is the core feature, the main job. Optional features are
neighboring jobs or optional capabilities, each with its own
entities and lists. A feature without entities does not exist.
The build creates one Semantius module from the chosen
features; inside the domain model, feature is the word, never
the build target's name. Research checks the model against
vendors. It does not discover the model from zero each run.
First get the model complete and stable; questions follow from
it. There is no question cap.

The result is always the same shape:

- **Completeness**: every memory thing in exactly one feature
  and exactly one box, core, optional entities, optional
  feature entities, lists or platform, every feature holding at
  least one entity, with vendor-only candidates and unchecked
  claims named. The headline, before questions.
- **Features**: each feature with its core entities, optional
  entities, lists and platform labels.
- **Entities**: the entity list of the chosen features, the
  scope when every recommended answer is taken.
- **Similar products**: the researched products the model follows,
  named as similar, never as endorsement.
- **Model notes**: modeling facts only.
- **Decisions**: the choices the user makes about what could be
  built, each answer naming the entities it adds or removes,
  recommended answer first.
- **Research notes**: the lists behind the entry, the other names
  each entity goes by, what was settled and why, and what
  could not be confirmed. For whoever checks the research, never
  for the build.

## Many paths, one file

Research runs as separate paths. Each path writes one section of
one file, `research.json`, and never edits another path's section.
Memory, vendor evidence and judgment stay apart, so when two runs
differ, the section that moved is visible. The last path is
aggregation: deterministic code, no judgment.

Path order:

1. Domain model from memory, and vendors from memory. Before
   search. Features first, then the entities, lists and
   platform labels inside each feature, fixed bands, and the
   fixed set of modeling choices.
2. Verify the vendors with search.
3. For each vendor, build its entities. One vendor at a time,
   isolated: that vendor's pages only.
4. Verify the packaging claims from memory with search, per
   feature and per thing.
5. Vendor answers for the choices memory already wrote.
6. Aggregate with `bun scripts/aggregate.ts research.json`.
7. Draft the entry from the aggregate result, completeness first.

A page that does not load never removes a choice. What official
pages do not establish is "not established in the pages checked",
never absence. Read official sources only, not review sites,
comparison blogs or feature summaries, and keep the URL for every
claim. Apart from `llms.txt`, never guess an address: open only
addresses from a search result or from a page you read.

## 1. Domain model from memory, before any search

Write these sections from what you know, before searching
anything. Search later corrects them in its own sections; it
never rewrites these.

**`memory_features`**: the features of the domain, from memory.
Exactly one core feature, `optional` false, the main job the
request asks for. Optional features, `optional` true, are
neighboring jobs or optional capabilities: different work,
sometimes sold apart or another product, or a capability inside
the main job that simple setups leave out. In an ATS the core
feature holds Candidate, Application and Job; Assessment,
Background check, Demographic survey, Sourcing campaign and
New hire onboarding are optional features. Each entry: `name`,
`optional`, and an optional `note` in plain words saying what
the feature does. A feature is not an entity: it exists only
through the entities and lists it holds, and the
aggregate refuses a feature with no entities. Name features
for the reader, in words users ask with.

**`memory_entities`**: walk through the work from its first step
to its last, in the order people do it, and list every thing that
systems of this kind keep a record of. One thing per entry. An
order and an invoice are two things, also when some products use
one word or one record for both: that is a choice, not a reason
to list them as one. Use the name most products use. Add the
parts often sold separately or left out of simple setups, and
everything the request names.

Who is responsible for something is a thing, even though the
people are users: the owner of an account, the team on a project.
Not things: notes, comments, tasks, files, user accounts, reports
and custom fields, the platform has them; fields, names of states,
and whether old values are kept, `use-semantius` decides those.

Each entry: `name`, `feature`, `optional`, fixed bands, and any
`choices`. `feature` names the feature the thing belongs to,
exactly one feature per thing, and the feature must be listed
in `memory_features`. Every entity and list belongs to a
feature, including lists and platform labels. An optional
feature holds its own entities: Assessment holds Assessment,
Assessment Invitation and Assessment Result, not one entity
wearing the feature's name. A feature and an entity may carry
the same name; the fields keep them apart.
`optional` is true when the thing is optional inside its
feature, false when the feature needs it. Talent pool and
Agency are optional entities inside the core ATS feature.
That belief is a claim. Path 4 verifies packaging, and the
aggregate reports whether it held.
There is no `scope` field. It said which job a thing belonged
to while treating neighboring jobs as single entities; feature
membership replaces it, and the aggregate names the old field
as an error.
Packaging evidence in path 4 checks feature claims: an
optional feature is expected sold apart or left out, the core
feature is expected included. When vendors contradict the
sort or a feature claim, feature membership and the band rule
decide the box and the contradiction is only noted, unless the
request names the thing: then the request wins over the band
sort, and a list or platform label is built as an entity in
its feature. Otherwise the vendors bring the flipping back
in. A request that names an optional feature answers the
optional features decision for it; it does not turn the
feature into the core feature.

Fixed bands say what kind of thing it is, judged for a
mid-sized organization, before any search. Bands, not free
estimates, so a weak model does not wobble on "few" and "many":

- `size`: `up_to_20` or `more_than_20` different values. Source:
  up to 20. Candidate: more than 20.
- `fields`: `name_only`, or `own_fields` with `common_fields`
  naming the common fields each value carries beyond a name.
  Source is name only. Location has own fields, address and
  city. Candidate has own fields, email and phone.
- `added_by`: who adds values. `never`, `admin` now and then,
  or `users` during daily work. Who adds values matters more
  than how often: a list becomes fixed choices on a field, and
  only someone who changes the model can add to those. Anything
  users add during work has to be an entity, even if it is
  small.

The aggregate sorts memory things by a fixed rule over these
bands (section 6), so list versus entity is decided once, in
the path that measured stable, not remade per vendor page.
Bands are defaults the user sees, not silent facts: a specific
company can differ, and the build hands them over as size,
common fields and who adds values, which tell use-semantius
sample volume, first fields, and who may add values.

Each entry may also carry `choices`: the fixed set of modeling
choices for that thing, from domain knowledge, usual way
first, where systems genuinely model the same thing differently
in a way that changes the entity list. A difference in fields or
names only is not a choice. Two answers giving the same
entities, relationships and facts under different names are a
naming choice, not a decision. A choice: `is`, `label` in plain
words, and `with` naming the other thing when `is` is `with`.
The `is` vocabulary:

- `own`: an entity of its own.
- `field`: a value on another entity.
- `with`: the same entity as another thing.
- `once`: defined once for everyone.
- `template`: defined in a template, picked or copied.
- `each`: defined separately each time.

`once`, `template` and `each` are for what is set up first and
then used many times, such as stages or scoring criteria.
Write choices for every thing where the choice is real domain
knowledge. The set is fixed here; research only answers it.
A thing with no genuine choice carries none.

**`memory_vendors`**: five to six leading products for the
domain, from the market segment the request names; when it names
none, the leaders of the mid-market, the products companies of
about 100 to 1,000 people buy and set up without an implementation
partner. Products the user names to model on are always in the
set. Names only, from memory.

Also write `request`: the request text, and `named`, the
features and things it names, in the order it names them. And
`main`: the one thing the user's goal turns on, the sales
stages in a CRM, the approval steps in purchasing.

## 2. Verify the vendors

Search each memory vendor. Products get acquired, renamed and
shut down; a dead or renamed product poisons the model, and a
stale vendor list is a finding, not a source. When two products
share one owner, keep both only when their models genuinely
differ; shared ownership costs ownership variety, not modeling
variety.

Write `vendor_verification`, one entry per memory vendor:
`name` as memory wrote it, `exists`, `current_name` when it was
renamed, `url` of the official page that shows it, `note` when
there is something to say. A vendor search finds that memory
never named does not enter here. It is a finding for the research
notes; adding it would rewrite the memory path after the fact.

## 3. Entities per vendor

For each verified vendor, isolated from the others, read the page
that lists the product's objects: the index of its API reference,
its data model page, or its list of product areas. Try `llms.txt` on
the product's developer site: it lists every page. Ask for every
object name on the page, not for a summary.

Write one `vendor_entities` entry per vendor: `vendor`, `url`,
and `objects`. Each object: `object` as the vendor names it,
`thing` the canonical thing it belongs to, or null when it fits
none, and `kind`:

- `entity`: the vendor keeps an entity of it.
- `list`: a short list of values other entities pick from, such
  as sources or rejection reasons.
- `platform`: user accounts, webhooks, custom fields, notes,
  files, tasks. The platform has them.
- `detail`: a field, a setting or an action.

An object that fits no memory thing is a vendor-only thing. Map
it to null and let aggregation name it as a candidate memory
missed. Do not add it to `memory_entities` or invent a feature
for it; those sections are what memory said before search, and
rewriting them hides the disagreement. A candidate reaches the
build only after a later memory path assigns it a feature.

For memory things, `kind` is a check, not the sorter. The
band rule sorts them; vendor kinds confirm or contradict that
sorting, and the aggregate reports both, with who decided the
box. Record the kind the vendor page shows, even when it
disagrees with the bands. Vendor-only things have no
feature and no bands, so their kind still sorts them for the
candidate list, and aggregation names them as candidates
memory missed.

## 4. Verify the packaging claims

Packaging is checked per feature and per thing. For each
feature, check with search whether vendors sell it apart, leave
it out, reach it by integration, or include it. For each thing
memory called optional inside its feature, check the same.
Write `optional_verification` entries naming exactly one of
`feature` or `thing`, plus `vendor`, `sold_apart_or_left_out`,
and `url` of the official page that shows it, pricing and
packaging pages first. Naming exactly one target keeps a
feature and an entity with the same name apart. An optional
feature is expected sold apart or left out; the core feature
is expected included. Check as many vendors as the pages
allow; an unchecked claim stays unverified and the aggregate
says so, per feature and per thing. This path verifies
packaging facts. Whether this user needs the optional feature
or optional entity is still the user's decision.

## 5. Vendor answers for the choices

The `ways` section holds vendor answers only. The choices live
in `memory_entities`, written before search. One entry per
thing that carries choices: `thing`, and `answers` per vendor.
An answer: `way`, the `is` of the choice that vendor uses, or
`none` when the vendor has no such thing, and `url`, the
official page that shows it. Only page-confirmed answers count.
What you believe without a page does not enter this section;
search for the page, once for the way you expect and once for
the other way, and read it before answering. A vendor with no
answer is simply absent, and the aggregate counts only
confirmed votes. An answer naming a choice memory never wrote
is an error: research checks the model, it does not extend the
choice set here. A choice nobody checked stays a question, and
completeness names it as unchecked.

## 6. Aggregate

Run `bun scripts/aggregate.ts research.json`, the script from the
skill's directory. It validates every section, lists all errors
and refuses a broken file. Then it aggregates by fixed rules:

- Vendors: verified existing only, current names applied.
  Dropped vendors contribute nothing and are named.
- Things: the union of memory, vendor paths and the request.
  Coverage is the share of verified vendors that keep the thing
  as an entity or a list.
- `completeness`, first in the result and the headline: every
  memory thing in exactly one feature and exactly one box,
  `core`, `optional_entities`, `optional_feature_entities`,
  `lists` or `platform`, box counts summing to the memory
  total, and every feature holding at least one entity. Plus
  vendor-only candidates memory missed with coverage, memory
  things with zero vendor coverage, choices with zero vendor
  answers, choices not asked because they sit on a list or
  platform label, and packaging claims nobody checked, per
  feature and per thing. Read this before questions. A model
  that is not complete is not ready to ask about.
- Sorting, memory things, by the band rule: list when size is
  up to 20, fields name only, added by never or admin; platform
  label when more than 20 and name only, the tag case, built as
  a small entity with only a name and never asked about; entity
  otherwise, and anything users add during work is an entity
  even when small. Vendor-only things keep kind sorting. Lists
  and platform labels are separate sections. A thing the
  request names wins over the band sort and is built as an
  entity in its feature; the band sort is still reported.
- Boxes: `core` is an entity in the core feature, not
  optional. `optional_entity` is an entity marked optional, in
  any feature. `optional_feature_entity` is an entity in an
  optional feature, not optional: built when that feature is
  chosen. Sorting runs first: a list or platform label is
  never an entity box, whatever its coverage, unless the
  request names it. Vendor-only and request-only things belong
  to no feature, so they get no box: candidates at coverage at
  least 20% or when the request names them, dropped singletons
  below that, named in completeness either way.
- `features`: each feature with `optional`, `recommended`,
  coverage, its entities split core and optional with
  recommended marks, its lists, its platform labels, counts,
  and its packaging status. Feature coverage is the highest
  coverage among its entities. An optional feature is
  recommended when the request names it or a thing in it, or
  when its coverage is at least 40%. An optional entity is
  recommended at coverage at least 40%, or when the request
  names it.
- Every thing in the result carries `feature`,
  `feature_optional`, `size`, `fields`, `common_fields`,
  `added_by`, `choices`, `sorted_as`, `band_sorted_as` and
  `box`, null feature and bands for vendor-only things. This
  is the handoff to the build: which feature it belongs to,
  sample volume, first fields, who may add values.
- `entities_when_recommended`: core feature entities, the core
  entities of recommended optional features, and recommended
  optional entities inside the core or a recommended optional
  feature, request order first, then coverage, then name.
  `lists_when_recommended` and
  `platform_labels_when_recommended` are built beside this
  list, platform labels as small name-only entities, never
  asked about.
- `optional_features`: the optional features for the first
  decision, each with the entities and lists it holds.
- `optional_entities`: optional entities grouped by feature,
  core feature first, because the decision is asked per chosen
  feature, not as one flat list.
- `questions`: every choice from the fixed memory set that is
  not settled, no cap, nothing past a limit. Ranking is
  presentation order only: main thing first, then disagreement,
  then coverage. Recommended is what most checked vendors do,
  by confirmed votes, including most vendors having no such
  thing. Even split: the most flexible choice for the main
  thing, the fewest entities for the rest. A choice with zero
  vendor answers is still asked, usual choice recommended, and
- Decisions and counts: one optional features decision when
  optional features exist, one optional entities decision per
  feature holding optional entities, then every open modeling
  choice. `question_count` is that count before any answer;
  optional entity decisions and modeling choices inside a
  feature the user does not choose are skipped and the count
  drops. `question_count_when_recommended` is the same
  arithmetic on the recommended path, and `question_breakdown`
  shows both. Counts are reported, never capped.
- `settled_facts`: at least three vendors checked and every
  checked vendor agrees, including agreeing the thing does not
  exist. Not asked, shown in the overview as settled.
- `variance`: where the sources disagree, with the contradiction
  rule stated: feature membership and the band rule decide the
  box, vendor contradiction is noted only, unless the request
  names the thing. Memory-only things, vendor-only things,
  optional thing claims confirmed, contradicted, mixed or
  unverified, `feature_claims` with `feature_confirmed` and
  `feature_contradicted` from packaging evidence, vendors
  dropped by verification, mixed kinds, and `kind_confirmed` /
  `kind_contradicted`: vendor kinds against the band rule, per
  memory thing, each contradicted entry naming who decided the
  box. Read this before drafting. It is the research telling
  you where it does not agree with itself.

Take the result as it is: never add, drop or reorder a question,
and never change a recommendation. When something looks wrong, a
section entry is wrong: correct that section and run the script
again.

Entities are called entities everywhere, never records, in
anything the user reads. Check that a name is a term people
actually use; an invented compound no vendor uses is a naming
failure, however logical it reads.

## 7. Draft the entry

- Features and entities: `features_when_recommended` and
  `entities_when_recommended`, the scope under recommended
  answers, with each entity under its feature. The recommended answer of each decision
  defines this list; an entity a recommended answer removes is not
  in it, an entity it adds is. Lists are named as lists with
  their bands. Platform labels are built as small entities with
  only a name, never asked about, never padded into the entity
  list as domain entities.
- Similar products: the verified vendors, five is fine. The
  line fixes which products every run follows, the ones the notes
  and decisions were researched against. Trademark names are
  nominative only: similar, never followed, copied or endorsed,
  no logos, and never in marketing bait copy.
- Model notes: facts the build applies, nothing else. A note
  never leaves a choice open, never states what a decision answer
  switches on or off, and holds under every answer. Background is
  not a note.
- Decisions: optional features first as one decision, which
  features go into the Semantius module, then optional
  entities as one decision per chosen feature, then all
  `questions` in the script's order, uncapped. Completeness gaps are named in the
  draft limits, not hidden by a cap. Numbered questions, lettered answers a, b, c,
  recommended answer first and marked in line. This is the draft's
  form; the message to the user follows the shape in step 7 of
  `SKILL.md`. Each decision
  carries one short facts line of research evidence, which
  products do what, so the question message carries its own
  context when asked one at a time; without it the asking agent
  must invent the facts or leave them out. It names only vendors
  in that answer's `vendors` list; when there are none, it says
  what is usual and that no product page confirmed it. Each
  answer names the entities it adds or removes and the modeling
  facts it sets.
  When a recommended answer holds only unless the request asks
  otherwise, say so in the mark: "(recommended, unless the
  prompt asks for ...)". A decision the request already answers, in
  either direction, is taken as answered and not asked again; the
  upfront question counts only open decisions. Prompt variations
  and intake answers must answer decisions cleanly or leave them
  open, never half-answer them.

## 8. Review before approval or asking

- A note never contradicts its decision and never leaves a choice
  open.
- An answer never adds an entity duplicating one already listed;
  it says what the new entity replaces or how it relates.
- Two answers giving the same entities, relationships and facts
  under different names are a naming choice, not a decision.
  Check answers against each other, not only against the list.
- No silently chosen defaults: every default is a recommended
  answer, visible and reversible.
- The decisions, their order and their recommended answers are the
  script's, unchanged, and its `warnings` and `variance` are in
  the limits.
- An even split is called one in the facts line.
- Plain words in anything a user will hear. Jargon that stops a
  reader ("disposition" is the known example) gets replaced with
  what actually happens.
- No em dashes in generated or published output; colon, comma,
  period or parentheses instead. Render the markdown and read it
  as its reader; numbering that renders wrong is a defect text
  review does not catch.
- Research write-ups close with sections named by what they need:
  "Needs answer or approval" for actionable items, "Limits of
  this research" for what could not be verified. A section called
  "bad things" holding research limits reads as defects to fix.

## 9. Publish or build, then learn

Live path: the short result is shown, the full table offered,
decisions asked, then built. Playbook path: the entry is
approved, generated, pushed, and live files verified
byte-identical to generated output. Either way the result is tested after publishing or
building, and findings that generalize come back into this file
as process rules, not one-file edits.
