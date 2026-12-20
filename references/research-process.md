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

Candidate features come from domain knowledge and entities come
from domain knowledge, both written from memory before search.
Boundary step first: classify each candidate job as the core
feature, an optional feature inside this domain, or a
neighboring domain. Features hold entities and lists. Exactly
one feature is the core feature, the main job, always built
with its entities and lists. Optional features are yes or no,
each with its entities and lists inside. Neighboring domains
are not optional features: name the boundary and handoff, and
model no entities inside them. Boundary entities and results
this domain stores belong to the core or optional feature that
uses them. Every entity and list belongs to exactly one
feature. Feature placement is scope. Ownership is separate:
every memory thing gets a shared-use and ownership check
before search. A shared reference entity keeps the same
identity across domains, such as Department or Location, and
is always an entity. There is no optional mark per entity:
optional means the feature is optional. A feature without
entities does not exist.
The build creates one Semantius module from the chosen
features; inside the domain model, feature is the word, never
the build target's name. Research checks the model against
vendors. It does not discover the model from zero each run.
First get the model complete and stable; questions follow from
it. There is no question cap.

The result is always the same shape:

- **Completeness**: every candidate job accounted for as a
  core feature, optional feature, or neighboring domain; every
  memory thing in exactly one feature; shared reference
  entities accounted for with owner and other domains; every
  feature holding at least one entity; vendor-only candidates
  and unchecked claims named. The headline, before questions.
- **Features**: each feature with its entities, shared
  reference entities, lists and platform labels.
- **Neighboring domains**: each with its job, boundary and
  handoff, and no entities modeled inside it.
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
   search. Feature-first discovery: candidate features from
   domain knowledge first, each a job. Boundary step before
   entities and questions: classify each candidate as core
   feature, optional feature inside this domain, or neighboring
   domain. Then the entities, lists and platform labels inside
   each feature, fixed bands, shared-use and ownership check
   for every thing, and the fixed set of modeling choices.
   Neighboring domains get boundary and handoff, no entities.
2. Verify the vendors with search.
3. For each vendor, build its entities. One vendor at a time,
   isolated: that vendor's pages only.
4. Verify the packaging claims from memory with search, per
   feature and neighboring domain. Evidence checks the
   classification and notes contradictions; it never moves a
   classification by itself.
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

**Candidate features and boundary step**: write candidate
features first, from domain knowledge, before any entity. Ask
what jobs this domain touches. Then classify each candidate
before writing entities or questions:

- **Core feature**: the one job the request asks for, always
  built.
- **Optional feature**: a job inside this domain that can be
  left out whole, yes or no.
- **Neighboring domain**: its own job, users, lifecycle,
  vendors or market, and entities, with a clear handoff from
  this domain. Sold separately is evidence, not the verdict.

**`memory_features`** holds the core and optional features.
Each entry: `name`, `optional`, `job` saying in plain words
what work the feature does, `leave_out` saying what
happens when it is left out whole, the leave-out test, and
`defining_entities`, the entities without which the feature
does not exist. Talent pools defines Talent pool. Agency
management defines Agency. Every defining entity must belong
to that feature and sort as an entity. The
core feature is `optional` false. Optional features are
`optional` true. A feature that cannot be left out whole is
not optional. A name with one entity and no own job is not a
feature. Name features for the reader, in words users ask
with. A feature is not an entity: it exists only through the
entities and lists it holds, and the aggregate refuses a
feature with no entities.

**`neighboring_domains`** holds neighboring domains, separate
from `memory_features`. Each entry: `name`, `job`, `boundary`
saying where this domain ends, and `handoff` saying what
crosses the boundary. No entities or lists are modeled inside
a neighboring domain, and it has no `optional` mark, because
it is not an optional feature. Boundary entities and results
this domain stores belong to the core or optional feature
that uses them. In an ATS, applicant tracking is core; talent
pools and agency management can be optional features;
assessment, background check, sourcing campaign, workforce
planning and new hire onboarding are neighboring domains.
Assessment invitation and result and background check result
can sit in core as boundary entities. Onboarding plan and
step do not. If the request names a neighboring domain, scope
expands to a separate domain model for it. Do not silently
absorb it as an optional feature, and count no question for it
in this domain.

**`memory_entities`**: then, inside each feature, list the
entities and lists that feature needs, from domain knowledge.
Walk through the work of that feature from its first step to
its last, in the order people do it. One thing per entry. An
order and an invoice are two things, also when some products
use one word or one record for both: that is a choice, not a
reason to list them as one. Use the name most products use.
Add everything the request names, in the feature it belongs
to.

Who is responsible for something is a thing, even though the
people are users: the owner of an account, the team on a
project. Not things: notes, comments, tasks, files, user
accounts, reports and custom fields, the platform has them;
fields, names of states, and whether old values are kept,
`use-semantius` decides those.

Each entry: `name`, `feature`, fixed bands, shared-use and
ownership check, and any `choices`. `feature` names the one
feature the thing belongs to for scope, and the feature must
be listed in `memory_features`.
Naming a neighboring domain there is an error: entities are
not modeled inside neighboring domains.
Every entity and list belongs to exactly one feature,
including lists and platform labels. There is no `optional`
field on an entity, and the aggregate names it as an error:
optional means the feature is optional. Core feature entities
are always built. An optional feature brings all its entities
when chosen and none when not. Talent pool is not an optional
entity inside core applicant tracking; talent pools are a
feature holding pool and membership entities. Agency is not
an optional entity inside core; agency management is a
feature holding agency and submission entities. A feature and
an entity may carry the same name; the fields keep them apart.
There is no `scope` field either; feature membership replaces
it, and the aggregate names the old field as an error.
Packaging evidence in path 4 checks classification claims:
an optional feature or neighboring domain is expected sold
apart or left out, the core feature is expected included.
When vendors contradict the sort or a classification claim,
boundary classification, feature membership, the shared
reference rule and the band rule decide and the contradiction
is only noted, unless the request names the thing: then the
request wins over the band sort, and a list or platform label
is built as an entity in its feature. Otherwise the vendors bring the flipping back
in. A request that names an optional feature answers the
optional features decision for it; it does not turn the
feature into the core feature. A request that names a
neighboring domain expands scope to a separate domain model
for that domain.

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

Shared-use and ownership check, for every memory thing, before
search. Ask three questions: is it used by other domains,
which domain owns it, and is it the same identity across
domains? Shared means same entity identity and same kind
reused across domains. The owner maintains it, and changes
propagate to every domain that links to it.

Guard against claiming too much is shared. Not shared merely
because another domain reads it, receives a handoff, reports
on it, or the same person or thing changes role or lifecycle.
Candidate is recruiting-owned. Employee is an HR-owned
successor linked at handoff, not the same Candidate entity
reused by HR. A shared Person would be a separate identity if
modeled, with Candidate and Employee linked to it. Application,
Job, Offer, Talent pool and Agency are not shared only
because HR or onboarding uses their data. Department and
Location remain shared because every domain links to the same
Department or Location identity and owner changes propagate.

Fields named for the reader:

- `shared_reference`: true when other domains use the same
  identity, false when this domain owns the thing alone.
- `owner_domain`: the domain that owns it when shared, null
  when not shared.
- `also_used_by`: other domain names that use it when shared,
  empty when not shared.

Missing fields are errors. Shared true requires an owner and
at least one other domain. Shared false requires owner null
and an empty list. Department and Location are shared
reference entities: organization or HR data owns Department,
organization or facilities data owns Location, and ATS,
onboarding, workforce planning and other domains link to the
same Department and Location. Employee, Customer, Vendor,
Product and Company get the same check. Source and Rejection
reason stay lists when not shared. Tag stays a platform label
when not shared.

Shared identity forces entity, even when bands sort list or
platform. Feature placement stays exactly one feature for
scope; ownership is separate and does not move the thing into
the owner domain. The build reuses the existing entity in the
instance when present, creates the shared entity when absent,
links to it, and never copies list values into this module.
Do not write an entity-versus-field choice for a shared
reference entity. Shared identity already settled that it is
an entity. The aggregate names any such choice as not asked
because shared and does not count it. The same consistency
rule covers every entity: feature membership, defining
entities, bands, shared identity and the request already
decide which entities exist. A modeling choice may only
decide shape inside that model. An answer that turns an
entity into a field, a mark, a source value or the same
entity as another thing duplicates the feature yes or no
question in weaker form. Talent pool entity or a mark on
Candidate is not a modeling choice: no talent pools means no
question, talent pools means Talent pool is an entity. Agency
entity or only a source value is the same: no agency
management means source value in core, agency management
means Agency is an entity. The aggregate removes such answers
and names them; vendor answers using them are evidence that
vendor lacks the feature or entity, not votes on shape.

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
knowledge and every answer keeps the entity. Defined once,
in templates or separately each time is the usual shape
choice. The set is fixed here; research only answers it.
A thing with no genuine shape choice carries none.

**`memory_vendors`**: five to six leading products for the
domain, from the market segment the request names; when it names
none, the leaders of the mid-market, the products companies of
about 100 to 1,000 people buy and set up without an implementation
partner. Products the user names to model on are always in the
set. Names only, from memory.

Also write `request`: the request text, and `named`, the
features, neighboring domains and things it names, in the
order it names them. And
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
band rule sorts them, and shared identity forces entity.
Vendor kinds confirm or contradict that sorting, and the
aggregate reports both, with who decided. A vendor list or
platform kind for a shared reference entity is a noted
contradiction; the shared rule decides.
Record the kind the vendor page shows, even when it
disagrees with the bands. Vendor-only things have no
feature and no bands, so their kind still sorts them for the
candidate list, and aggregation names them as candidates
memory missed.

## 4. Verify the packaging claims

Packaging is checked per feature and neighboring domain only.
Optional means the feature is optional, so there is no
packaging claim per thing. For each feature and neighboring
domain, check with search whether vendors sell it apart,
leave it out, reach it by integration, or include it. Write
`optional_verification` entries naming exactly one of
`feature` or `neighboring_domain`, plus `vendor`,
`sold_apart_or_left_out`, and `url` of the official page that
shows it, pricing and packaging pages first. An optional
feature or neighboring domain is expected sold apart or left
out; the core feature is expected included. Check as many
vendors as the pages allow; an unchecked claim stays
unverified and the aggregate says so, per feature and
neighboring domain. This path verifies packaging facts and
checks the boundary classification. Evidence notes
contradictions; it never moves a classification by itself.
Whether this user needs the optional feature is still the
user's decision.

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
  candidate job accounted for as a core feature, optional
  feature, or neighboring domain; every memory thing in
  exactly one feature, accounted count equal to the memory
  total; shared reference entities named and counted; and
  every feature holding at least one entity.
  Neighboring domains hold no entities here. If the request
  named a neighboring domain, completeness names it and says
  scope expansion to a separate domain model is required.
  Plus vendor-only candidates memory missed with coverage,
  memory things with zero vendor coverage, choices with zero
  vendor answers, choices not asked because they sit on a list
  or platform label, choices not asked because the thing is a
  shared reference entity, choices not asked because they
  reopen feature or entity existence, removed choice answers
  with what decided them, and packaging claims nobody checked,
  per feature and neighboring domain. Read this before questions.
  A model that is not complete is not ready to ask about.
- Sorting, memory things, by the band rule: list when size is
  up to 20, fields name only, added by never or admin; platform
  label when more than 20 and name only, the tag case, built as
  a small entity with only a name and never asked about; entity
  otherwise, and anything users add during work is an entity
  even when small. Shared identity forces entity even when
  bands sort list or platform; the band sort is still reported.
  Vendor-only things keep kind sorting. Lists
  and platform labels are separate sections. A thing the
  request names wins over the band sort and is built as an
  entity in its feature; the band sort is still reported.
- No boxes. Core feature entities are always built. Optional
  feature entities are built when that feature is chosen.
  Sorting runs first: a list or platform label is never an
  entity, whatever its coverage, unless the request names it.
  Vendor-only and request-only things belong to no feature:
  candidates named in completeness, dropped singletons below
  20% coverage, named either way.
- `features`: each feature with `optional`, `job`,
  `leave_out`, `defining_entities`, `recommended`, coverage, its entities, its
  shared reference entities, its lists, its platform labels,
  counts, and its packaging status. Feature coverage is the highest coverage among its
  entities. An optional feature is recommended when the
  request names it or a thing in it, or when its coverage is
  at least 40%.
- `neighboring_domains`: each with `job`, `boundary`,
  `handoff`, whether the request named it, whether a separate
  domain model is required, empty entity and list lists, and
  packaging status. Overview names neighboring domains and
  handoffs. No question is counted for them.
- `shared_reference_entities`: each shared entity with its
  feature for scope, `owner_domain`, `also_used_by`,
  `sorted_as` and `band_sorted_as`. Build instruction: reuse
  the existing entity in the instance when present, create the
  shared entity when absent, link to it, and never copy list
  values into this module.
- Every thing in the result carries `feature`,
  `feature_optional`, `size`, `fields`, `common_fields`,
  `added_by`, `shared_reference`, `owner_domain`,
  `also_used_by`, `choices`, `sorted_as` and
  `band_sorted_as`, null feature and bands for vendor-only
  things. This is the handoff to the build: which feature it
  belongs to, who owns it, sample volume, first fields, who
  may add values.
- `entities_when_recommended`: every entity in the core
  feature and in recommended optional features, request order
  first, then coverage, then name.
  `lists_when_recommended` and
  `platform_labels_when_recommended` are built beside this
  list, platform labels as small name-only entities, never
  asked about.
- `optional_features`: the optional features for the yes or no
  decision, each with the entities and lists it holds.
- `questions`: every genuine shape choice from the fixed
  memory set that is not settled, after the consistency step
  removes answers that reopen feature or entity existence.
  No cap, nothing past a limit. Ranking is
  presentation order only: main thing first, then disagreement,
  then coverage. Recommended is what most checked vendors do,
  by confirmed shape votes. Vendors without the entity are
  named as evidence, never recommended as no such thing.
  Even split: the most flexible choice for the main
  thing, the fewest entities for the rest. A choice with zero
  vendor answers is still asked, usual choice recommended, and
- Decisions and counts: one optional features yes or no
  decision when optional features exist, then every open
  modeling choice. Neighboring domains count no question. No
  optional entities questions. No entity-versus-field question
  for a defining entity, a shared reference entity, or any
  entity the bands, feature or request already decided; such
  choices are named in `choices_not_asked_feature_existence`,
  `choices_not_asked_shared_reference` or
  `choices_not_asked_entity_existence` and not counted.
  `question_count` is that count before any answer; modeling
  choices inside a feature the user does not choose are
  skipped and the count drops.
  `question_count_when_recommended` is the same
  arithmetic on the recommended path, and `question_breakdown`
  shows both. Counts are reported, never capped.
- `settled_facts`: at least three vendors checked on shape
  and every checked vendor agrees. Vendors without the entity
  do not settle shape. Not asked, shown in the overview as settled.
- `variance`: where the sources disagree, with the contradiction
  rule stated: boundary classification, feature membership,
  defining entities, the shared reference rule and the band rule decide, vendor
  contradiction is noted only, unless the request names the
  thing. Memory-only things,
  vendor-only things, `feature_claims` with `feature_confirmed`
  and `feature_contradicted`, and `neighboring_domain_claims`
  with confirmed and contradicted lists, from packaging
  evidence, vendors
  dropped by verification, mixed kinds, and `kind_confirmed` /
  `kind_contradicted`: vendor kinds against the band rule, per
  memory thing, each contradicted entry naming who decided.
  Read this before drafting. It is the research telling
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

- Features, neighboring domains and entities:
  `features_when_recommended`, `neighboring_domains` with
  boundary and handoff, `shared_reference_entities` with owner
  and other domains, and `entities_when_recommended`, the scope
  under recommended answers, with each entity under its feature.
  Shared reference entities are reused when present in the
  instance, created when absent, and linked, never copied as
  list values. The recommended answer of each decision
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
- Decisions: optional features first as one yes or no
  decision, which features go into the Semantius module, then
  all `questions` in the script's order, uncapped.
  Neighboring domains are named in the overview with their
  handoffs and count no question. If the request named one,
  scope expands to a separate domain model for it. No optional
  entities decisions. Completeness gaps are named in the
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
