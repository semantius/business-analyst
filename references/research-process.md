# Research process: scenario, entities, decisions, notes, products

One process, two uses. It runs live inside the business-analyst
skill for any domain, and it is the process behind the researched
entries of the ready-made playbooks, done in advance, reviewed,
frozen into playbooks.json. Improvements land here once and
benefit both. Do not keep a second copy of this process elsewhere;
link to this file.

On this branch, `scripts/aggregate.ts` replaces
`scripts/rank-decisions.ts`. The old script stays in the repo for
comparison; do not run it.

Classify the request first, before process, features or product
research. One primary scenario controls what product evidence may
prove and what may be recommended. Secondary flags record overlap.

- `cross_domain`: the user's end-to-end process crosses known
  SaaS categories. The process defines the domain. Products are
  comparison evidence and their coverage does not recommend
  unnamed work.
- `saas_domain`: the request asks for a known SaaS domain, such
  as an ATS or APM. Leading products are strong evidence for the
  core and optional features.
- `jtbd`: a job to be done with no known domain. Adjacent
  products, adjacent categories and process guides supply pieces
  only. Do not invent five leading products or force the job into
  the nearest category.
- `subset_of_saas_domain`: the request names a narrow job inside
  a wider known domain, such as track applicants inside an ATS.
  Model only the narrow job. Name wider work as unmodeled
  expansion groups for the guided scope question. Do not model
  the wider domain as optional features to explain the question:
  narrow core plus a full wider decomposition is a superset, so
  the narrow request would find more features than the full
  domain request.

A domain is the user's end-to-end process, not a product
category. One domain can contain several lifecycles: sign-up,
usage and support tickets can live in one customer domain when
the same team works around the same customer records. People
build internal systems because typical SaaS boundaries do not
fit their process, so product packaging must not define the
domain. Record the process first: actors, work steps, records
that must stay together, and handoffs. Candidate features and
entities then come from domain knowledge, written from memory
before search. Boundary step before entities and questions:
classify each candidate job by the process as the core feature,
an optional feature inside this domain, or a neighboring
domain. Work done by the same team around the same records
stays a feature, even when SaaS products sell it separately and
even when it has its own lifecycle. Neighboring domain means
separate ownership, process, or system of record, or the user
wants it split. Features hold entities and lists. Exactly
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

Closure reconciliation before questions: nothing that entered
the process may disappear unclassified. Record every input
with its source, the memory model first, then vendor reading,
then a boundary and handoff walk before, during and after the
main work, checking external actors, approvals, money and
compliance. Then classify every leftover: each input, each
flow, each vendor-only thing, and each vendor object that
needs an explicit classification. Memory sections are never
rewritten to hide a miss. A feature, entity or neighboring
domain found from inputs, vendor pages or flows is added in
reconciliation with its source and reason, and merges into the
final model with that provenance showing. Added features are
always optional. Run the aggregate again until zero
unclassified remain. Closure catches disappearance. It does
not by itself catch a wrong semantic classification, so
neighboring internal, rejected, synonym, detail and boundary
record classifications carry a structured justification a
reader can judge. In subset research, a wider vendor thing or
object that belongs to unmodeled wider work is classified as
`expansion_group` with the group as target. That accounts for
closure without creating a feature, entity or thing.

The result is always the same shape:

- **Completeness**: scenario, secondary flags, scenario evidence
  and vendor role first, then process source and coverage, with a
  typical-process assumption labeled as an assumption when no
  specific user process is known; boundary decisions named;
  every candidate job accounted for as a
  core feature, optional feature, or neighboring domain; every
  final thing in exactly one feature; shared reference
  entities accounted for with owner and other domains; every
  feature holding at least one entity; inputs, vendor objects,
  vendor-only things and flows classified with zero
  unclassified; boundary checks; additions by source; rejected
  and neighboring internal classifications with reasons;
  closure contradictions named; unchecked claims named. The
  headline, before questions.
- **Features**: each feature with its entities, shared
  reference entities, lists and platform labels. Added
  features show their origin, source and reason.
- **Neighboring domains**: each with its job, boundary and
  handoff, and no entities modeled inside it. Added
  neighboring domains show their origin, source and reason.
- **Entities**: the entity list of the chosen features, the
  scope when every recommended answer is taken.
- **Products by scenario role**: leading products for a SaaS
  domain, comparison products for a cross-domain process, wider
  domain products for a subset, and adjacent evidence for a job
  to be done. Named as similar or adjacent, never as endorsement.
- **Model notes**: modeling facts only.
- **Decisions**: the guided subset scope question first when a
  subset answer is unresolved, then one bundled team-and-ownership
  intake question when evidence for request-named work is
  unknown, then boundary decisions when the user's process
  crosses a product boundary or process evidence conflicts,
  then optional features, then modeling choices.
  Each answer names the entities it adds or removes,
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

1. Scenario classified first, then inputs and process recorded,
   then domain model from memory, and vendors or adjacent evidence
   from memory. Before search. Write `scenario`, then `inputs`:
   every name that entered the process, with its source, such
   as `request`, `catalog_entity_hint`, `catalog_vendor_hint` or
   `user_named_product`. A catalog hint is an input even when
   memory drops it. Write `process` before candidate features
   are classified: source, domain job, actors, work steps with
   lifecycle and records, records that must stay together,
   handoffs, and process evidence for every boundary candidate.
   Live research uses the request or intake answers. Playbook
   or manual research with no specific user uses source
   `typical_assumption` and states the assumed typical process;
   it is never a user fact. Feature-first discovery: candidate
   features from domain knowledge first, each a job. Boundary
   step before entities and questions: classify each candidate
   by the process as core feature, optional feature inside
   this domain, or neighboring domain. Then the entities, lists and platform
   labels inside each feature, fixed bands, shared-use and
   ownership check for every thing, and the fixed set of
   modeling choices. Neighboring domains get boundary and
   handoff, no entities.
2. Verify the vendors with search.
3. For each vendor, build its entities. One vendor at a time,
   isolated: that vendor's pages only.
4. Boundary and handoff walk: write `flows` before, during and
   after the main work, and `boundary_checks`, one each for
   external actors, approvals, money and compliance. Who
   crosses in, who approves, where money facts move, and what
   compliance record comes back.
5. Closure reconciliation, before questions. Classify every
   input, flow, vendor-only thing and vendor object that needs
   an explicit classification. Additions found from inputs,
   vendor pages or flows go in `reconciliation` with source
   and reason; memory sections are never rewritten.
6. Verify the packaging claims with search, per feature and
   neighboring domain in the final model, added ones included.
   Vendor research compares product boundaries and entities
   with the process. Evidence never moves a classification by
   itself. Known user process evidence settles a crossing.
   Assumed evidence crossing a product boundary, or
   conflicting process evidence, creates an explicit boundary
   decision, not a silent neighboring-domain classification.
7. Vendor answers for the choices the final model already
   wrote, memory choices and choices on added entities alike.
8. Aggregate with `bun scripts/aggregate.ts research.json`.
   Leftovers are errors naming each one. Classify them and run
   it again until zero unclassified remain.
9. Draft the entry from the aggregate result, completeness first.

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

**`scenario`** first, before inputs, process, features or
vendors. Record:

- `primary`: `cross_domain`, `saas_domain`, `jtbd` or
  `subset_of_saas_domain`.
- `secondary_flags`: other scenarios that overlap, never the
  primary again.
- `request_scope`: `end_to_end_process`, `full_domain`,
  `outcome` or `narrow_job`.
- `known_category`: `name`, `match` as `multiple`, `exact`,
  `none` or `subset`, and `categories` crossed or compared.
- `crosses_categories`: true only when the user's process crosses
  known product categories.
- `evidence`: plain facts from the request wording and scope
  that support the classification.

Consistency is enforced. Cross-domain needs crossed categories.
SaaS domain needs an exact known category and full-domain scope.
Job to be done needs no known category and outcome scope. Subset
needs a narrow job and the wider known category.

For `subset_of_saas_domain`, also write `subset` with
`narrow_job`, `narrow_scope` in plain work terms,
`full_domain_name`, `full_scope` in plain work terms,
`expansion_groups`, `scope_answer`, `expansion_pass` and
`selected_expansion_groups`.

`expansion_groups` names wider work in plain work terms. Each
group has `name` and `scope`. A group is scope for the guided
question only. It is not a feature, entity, thing, optional
feature choice or modeling question, and completeness reports
groups separately from modeled features. Never sum them.

`scope_answer` is `unresolved`, `narrow_only`, `full_domain` or
`selected_parts`. `expansion_pass` is `not_started` while
unresolved, `not_needed` for narrow only, and `required` or
`complete` after full domain or selected parts.
`selected_expansion_groups` names chosen groups for selected
parts and is empty otherwise.

The requester may not know the wider category. Track applicants
can mean replacing a spreadsheet or Airtable base, or it can
mean a full ATS with requisition approval, job postings,
sourcing, talent pools, agencies, referrals, hiring approvals,
offers and compliance. The guided scope question explains both
scopes before asking. While unresolved or narrow only, model
only features inside the narrow job. If the answer is full
domain or selected parts, run a second expansion research pass
before build. That pass models the full domain or selected
groups as features and entities. Aggregate rejects expansion
features before that pass is complete and never presents an
unmodeled group as a modeled feature.

For `jtbd`, also write `jtbd` with `outcome`, `obligations`,
`closure_condition`, and `adjacent_evidence`. Each adjacent
evidence entry has `name`, `kind` as `adjacent_product`,
`adjacent_category` or `process_guide`, `covers` saying which
piece it informs, and `url` when checked. Product sunset is the
standing example: adjacent evidence can inform contracts,
customer communication, data export, retention and shutdown, but
no adjacent category owns the whole job. Completeness names the
outcome, actors, records, handoffs, obligations and closure
condition. Do not invent five leading products.

Muse-6 research files without `scenario` are not silently
compatible. Aggregate names the missing section and the required
classification.

**`inputs`** next: every name that entered the process, each
with `name` and `source` as a plain string, such as `request`,
`catalog_entity_hint`, `catalog_vendor_hint` or
`user_named_product`. The same name from two sources is two
inputs. The same name and source twice is an error. Every
input needs exactly one explicit classification in
reconciliation, later. A catalog hint memory dropped is still
an input: Job Requisition as a catalog entity hint cannot
vanish because the memory model has no requisition entity.

**`process`** next, before candidate features are classified.
A domain is the user's end-to-end process, not a product
category. One domain can contain several lifecycles. Record:

- `source`: `user_request` when the request states the process,
  `intake_answer` when intake settled boundary-changing facts,
  or `typical_assumption` for playbook and manual research with
  no specific user. A typical assumption needs `assumption`
  stating the assumed process in plain words. It is labeled an
  assumption in completeness, boundary decisions and variance,
  never presented as a user fact. User process facts carry no
  `assumption` field.
- `domain`: `name` and `job`, the end-to-end job in the user's
  words where known.
- `actors`: each `name`, with optional `team` and `role`.
- `steps`: the work from first step to last. Each step has
  `name`, `job`, `actor` from `actors`, `lifecycle`, and
  `records` it uses or creates. Several lifecycles may appear.
  A ticket lifecycle inside a customer domain is normal when
  the same team works around the same customer records.
- `records_together`: groups of at least two `records` that
  must stay together, with `reason`. Customer, sign-up, usage,
  interaction, ticket and email can be one group when the
  customer process needs them together.
- `handoffs`: each `name`, `from_step`, `to_step`, `record`,
  and `boundary` as `inside_domain`, `crosses_domain` or
  `unknown`.
- `boundary_facts`: one entry for every final core feature,
  optional feature and neighboring domain, added ones
  included. Each names `candidate`, `classification` as
  `core_feature`, `optional_feature` or `neighboring_domain`,
  `process_steps`, and process evidence: `same_team`,
  `same_records`, `separate_ownership`, `separate_process`,
  `separate_system_of_record`, `user_wants_split`,
  `evidence_status` as `known`, `assumed` or `unknown`, and
  `evidence` in plain words. A typical assumption cannot claim
  known evidence.

Every request-named job or thing must be accounted for in the
process by step, record, records-together group, handoff, or
boundary candidate. Same team and same records cannot be a
neighboring domain only because products sell the work
separately or because it has its own lifecycle. Neighboring
needs separate ownership, process, or system of record, or the
user wants it split. If the user wants it split, it is not a
feature in this domain. Unknown boundary evidence never
becomes one decision per candidate. Live intake settles team
and ownership for the request-named work together in one
short question. If intake did not settle it, aggregate
creates that one bundled intake question and counts it once.
Unknown evidence for work the request never named creates no
question; completeness names it as a provisional
classification and a limit, with the reason it was not asked.
Under `typical_assumption`, unknown evidence asks no
fictional user. It stays a labeled assumption to review.
Ownership is never invented to fill the gap.

**`flows`** and **`boundary_checks`** come from the boundary
and handoff walk, after vendor reading and before closure.
Each flow: `name`, `phase` as `before`, `during` or `after`,
`kinds` from `handoff`, `external_actor`, `approval`, `money`
and `compliance`, `from`, `to`, and optional `record` and
`actor`. At least one flow in each phase, so the walk cannot
stop at the main job: what happens before it starts, who
crosses in while it runs, and what is handed off after it
ends. `boundary_checks` holds exactly one check each for
`external_actor`, `approval`, `money` and `compliance`, each
with `result` as `flow_recorded` or `none` and a `reason`.
`flow_recorded` needs a flow of that kind. `none` needs the
reason and no flow of that kind. Every flow needs exactly one
explicit classification in reconciliation.

**Candidate features and boundary step**: write candidate
features from domain knowledge, before any entity, after the
process record. Ask what jobs this user's process touches.
Then classify each candidate by process evidence before
writing entities or questions:

- **Core feature**: the main job in the user's process, always
  built.
- **Optional feature**: a job inside this process that can be
  left out whole, yes or no. Same team around the same records
  stays a feature, even when SaaS products sell it separately
  and even when it has its own lifecycle.
- **Neighboring domain**: separate ownership, process, or
  system of record, or the user wants it split, with a clear
  handoff from this domain. Its own lifecycle, users, vendors
  or market are evidence to check, not the verdict. Sold
  separately alone never makes work neighboring.

**`memory_features`** holds the core and optional features.
In subset research, every feature also carries `subset_scope`:
`narrow` for work inside the requested job, or `expansion` for
wider work modeled in a completed expansion pass. An expansion
feature is optional and names its `expansion_group`. While the
subset answer is unresolved or narrow only, and while an
expansion pass is still required, every modeled feature is
narrow. Genuine optional features inside the narrow job may be
asked separately. Wider work stays in expansion groups.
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
Requisitions sit between workforce planning and applicant
tracking, and the label does not decide the classification.
Workforce planning plans and budgets headcount. Requisition
or headcount management authorizes a specific position or
opening. The ATS fills it. Requisitions may be an optional
ATS feature in some products and company shapes, when
requesting and approving an opening is hiring work inside the
ATS and can be left out whole. They may be a neighboring
domain of their own, requisition or headcount management,
when ownership, users, lifecycle and a separate system of
record sit outside the ATS and only an approved opening
crosses in. They may be a boundary Opening only in the ATS.
Classify by the recorded process: same team and records, or
separate ownership, process, or system of record, or the user
wants it split, plus the handoff. Do not file requisitions as
workforce planning internal to make a leftover go away.
Assessment invitation and result and background check result
can sit in core as boundary entities. Onboarding plan and
step do not. If the request names work classified neighboring
with separate process evidence, scope expands to a separate
domain model for it. If the user's process keeps that work
with the same team around the same records, vendor packaging
cannot silently make it neighboring: aggregate creates a
boundary decision. Neighboring domains themselves count no
question; a boundary decision about one does.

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
Packaging evidence compares product boundaries with the
process. Sold apart, left out, included and integration are
different facts. When the user's process crosses a product
boundary, aggregate creates a boundary decision. It never
silently moves work across the boundary. When vendors
contradict the sort, feature membership, the shared reference
rule and the band rule decide and the contradiction is noted,
unless the request names the thing: then the request wins
over the band sort, and a list or platform label is built as
an entity in its feature. A request that names an optional
feature answers the optional features decision for it; it does
not turn the feature into the core feature. A request that
names neighboring work with separate process evidence expands
scope to a separate domain model for that domain.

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

The aggregate sorts final things by a fixed rule over these
bands (section 7), so list versus entity is decided once, in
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

**`memory_vendors`** follows the scenario. For `saas_domain`,
five to six leading products for the domain, from the market
segment the request names; when it names none, the leaders of
the mid-market, the products companies of about 100 to 1,000
people buy and set up without an implementation partner. For
`cross_domain`, products from the crossed categories are
comparison evidence. For `subset_of_saas_domain`, wider-domain
products show what the full domain covers and name expansion
groups without setting the recommended scope or entering the
narrow feature model. For `jtbd`, only adjacent products or adjacent
categories named in `scenario.jtbd.adjacent_evidence` may enter
here, and the list may be empty when process guides are the
evidence. Products the user names to model on are always in the
set unless the scenario labels them adjacent. Names only, from
memory.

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
it to null. Do not add it to `memory_entities` and do not
rewrite the memory sections to hide the miss; those sections
are what memory said before search. Closure reconciliation
classifies it instead: an added thing or feature in
`reconciliation` with source and reason when the evidence and
domain knowledge say it belongs, a synonym, detail, list,
shared reference, boundary record or neighboring internal
classification with its justification, or rejected with a
reason. An unclassified vendor-only thing is an aggregate
error naming it. It cannot disappear while completeness says
complete.

For memory things, `kind` is a check, not the sorter. The
band rule sorts them, and shared identity forces entity.
Vendor kinds confirm or contradict that sorting, and the
aggregate reports both, with who decided. A vendor list or
platform kind for a shared reference entity is a noted
contradiction; the shared rule decides.
Record the kind the vendor page shows, even when it
disagrees with the bands. Platform and detail objects are
classified by their kind. Entity and list objects mapped to a
final memory or added thing are classified by that mapping.
Every other entity or list object needs an explicit
classification in reconciliation.

## 4. Boundary walk and closure reconciliation

After vendor reading, walk the boundary and handoffs before,
during and after the main work. Write `flows` and
`boundary_checks` as section 1 describes: external actors who
cross in, approvals, money facts, and compliance records.
Then close the process before any question is asked.

Write `reconciliation` with `additions` and `classifications`.
Additions preserve provenance and never rewrite memory
sections:

- `additions.features`: same fields as `memory_features`,
  plus `source` and `reason`. An added feature must be
  `optional` true, with defining entities. The core feature
  comes from memory only.
- `additions.entities`: same fields as `memory_entities`,
  plus `source` and `reason`, including fixed bands, the
  shared-use and ownership check, and any `choices`. The
  `feature` may be a memory feature or an added feature.
- `additions.neighboring_domains`: same fields as
  `neighboring_domains`, plus `source` and `reason`, and still
  no entities modeled inside.

Additions merge into the final model. The aggregate reports
origin, source and reason on added features, things and
neighboring domains, and additions by source. Packaging
verification may check an added feature or neighboring
domain. Vendor answers may answer choices on an added entity.
The request may name an added feature, thing or neighboring
domain, and a request input classified as a synonym counts
its target as request named.

`classifications` gives every leftover exactly one outcome.
Each entry: `subject_type` as `input`, `vendor_thing`,
`vendor_object` or `flow`; `subject`, or a grouped `subjects`
array; for one vendor object, `vendor` and `object`, or
subjects as vendor and object pairs; `outcome`; `target` and
`feature` when the outcome needs them; and `reason`, always.
Grouping subjects is allowed. Duplicate classification of a
subject is an error, and duplicate explicit and automatic
vendor object coverage is an error.

Outcomes: `existing_feature`, `existing_thing`, `synonym`,
`added_feature`, `added_thing`, `added_neighboring_domain`,
`expansion_group`, `shared_reference`, `neighboring_internal`,
`boundary_record`, `detail`, `platform_label`, `list`,
`existing_vendor`, `rejected`. In subset research before a
completed expansion pass, wider vendor things and objects use
`expansion_group` with the unmodeled group as target. They do
not become added features or entities, and they create no
optional-feature or modeling question. After a completed full
or selected expansion pass, chosen groups are classified
against modeled expansion features and entities instead. Targets are checked against the final model: an
added feature target must be an added feature, an added
neighboring domain target must be an added neighboring
domain, a shared reference target must be a shared reference
thing, a list target must sort as a list, a boundary record
target is a final thing and its `feature` field equals that
thing's feature, a neighboring internal target is a final
neighboring domain, an existing vendor target is a memory or
verified vendor, and rejected takes no target. An unknown
target is an error naming it. A neighboring domain discovered
from inputs, vendor objects or flows is added the same way as
a feature or entity: job, boundary, handoff, source and
reason in additions, then an `added_neighboring_domain`
classification pointing at it. Packaging verification and
request-named scope expansion work for added neighboring
domains the same as memory ones.

Vendor closure: every vendor object is classified. Platform
and detail objects are classified by kind. Entity and list
objects mapped to a final memory or added thing are
classified by that mapping. An entity or list object with
`thing` null, a thing outside the final model, or a distinct
vendor-only thing needs an explicit classification. A
`vendor_thing` classification covers every object mapped to
that thing. A distinct vendor-only thing needs a
`vendor_thing` classification, or a `vendor_object`
classification for every one of its objects. No vendor-only
leftovers remain in a complete result.

Neighboring internal is not a dumping ground. Closure alone
catches disappearance, not a wrong semantic classification.
`neighboring_internal`, `rejected`, `synonym`, `detail` and
`boundary_record` classifications carry a structured
`justification`, not only a free reason. The plain exceptions
are a synonym for a vendor and a rejected vendor hint, which
could not be a thing or feature. Justification fields:
`why_not_feature_or_entity` in plain words, `ownership` as
`inside_this_domain`, `outside_this_domain` or `shared`,
`separate_vendors_or_system_of_record` named or `none`, and
`feature_test` with `own_job`, `users`, `lifecycle`,
`can_leave_out_whole` and `defining_entity_candidate`, each
named or `none`. Neighboring internal and rejected also need
`why_not_neighboring_domain`: why the subject is neither a
feature in this domain nor a neighboring domain of its own.
Neighboring internal also needs `neighboring_domain`,
`boundary_record` naming the final thing this domain keeps,
`handoff` saying what crosses, and ownership outside this
domain. Boundary record also needs `boundary_record` equal
to its target and `handoff`.

Judge the feature-versus-neighboring-domain test by the
recorded process: same team and same records, or separate
ownership, process, or system of record, or the user wants it
split, plus the handoff. Its own lifecycle does not split a
domain. If a subject is worked by the same team around the
same records, can be left out whole, and has a defining entity
candidate, classify it as a candidate optional feature first,
even when products sell it separately. If ownership, process,
or system of record is separate, or the user wants it split,
with a clear handoff in, classify it as an added neighboring
domain.
Neighboring internal fits only when the work, users,
lifecycle and ownership are inside another named neighboring
domain and this domain keeps only a boundary or handoff
record. Requisitions are the standing example, and no single
answer is forced: workforce planning plans and budgets
headcount; requisition or headcount management authorizes a
specific position or opening; the ATS fills it. The options
are an optional ATS feature, an added neighboring domain for
requisition or headcount management, a boundary Opening only
in the ATS, neighboring internal, or rejected. The test
decides, not the label. A catalog hint or vendor object for
requisitions cannot vanish. Calling requisitions workforce
planning internal must name the boundary record, the
handoff, and why they are neither an ATS feature nor a
neighboring domain of their own, in the open.

A catalog hint or vendor thing present as an entity or object
in checked products and classified neighboring internal or
rejected is a closure contradiction in the aggregate result.
It is explained only when a boundary record and handoff are
named. Unexplained, completeness is false and the status is
not clean. Explained contradictions stay listed, with the
neighboring internal and rejected classifications, for a
reader to judge. The script enforces the shape
deterministically and names every leftover. The agent makes
the semantic classification. The script cannot prove it true.

Run the aggregate. Unclassified inputs, flows, vendor objects
and vendor-only things, invalid targets, duplicate
classifications, rejected without a reason, an added feature
without defining entities, and an added thing without a
feature, bands or shared check are errors naming each one.
Classify, add with provenance, and run it again until zero
unclassified remain. Questions come after closure, never
before.

## 5. Verify the packaging claims

Packaging is checked per feature and neighboring domain only,
in the final model after closure, added features and added
neighboring domains included. Optional means the feature is
optional, so there is no packaging claim per thing. For each
feature and neighboring domain, check with search whether
vendors sell it apart,
leave it out, reach it by integration, or include it. Write
`optional_verification` entries naming exactly one of
`feature` or `neighboring_domain`, plus `vendor`,
`packaging` as `included`, `sold_apart`, `left_out` or
`integration`, `sold_apart_or_left_out` matching that fact, and
`url` of the official page that shows it, pricing and
packaging pages first. Sold apart and left out are different
product-boundary facts. Check as many vendors as the pages
allow; an unchecked claim stays unverified and the aggregate
says so, per feature and neighboring domain. Vendor research
compares product boundaries and entities with the user's
process. Evidence never moves a classification by itself.
Known user process evidence settles a crossing and packaging
is noted. Assumed evidence crossing a product boundary, or
conflicting process evidence, creates a boundary decision.
Whether this user needs the optional
feature is still the user's decision.

## 6. Vendor answers for the choices

The `ways` section holds vendor answers only. The choices live
in `memory_entities`, written before search, or on an entity
added in reconciliation. One entry per thing that carries
choices: `thing`, and `answers` per vendor.
An answer: `way`, the `is` of the choice that vendor uses, or
`none` when the vendor has no such thing, and `url`, the
official page that shows it. Only page-confirmed answers count.
What you believe without a page does not enter this section;
search for the page, once for the way you expect and once for
the other way, and read it before answering. A vendor with no
answer is simply absent, and the aggregate counts only
confirmed votes. An answer naming a choice the final model
never wrote is an error: research checks the model, it does
not extend the choice set here. A choice nobody checked stays a question, and
completeness names it as unchecked.

## 7. Aggregate

Run `bun scripts/aggregate.ts research.json`, the script from the
skill's directory. It validates every section, lists all errors
and refuses a broken file. Then it aggregates by fixed rules:

- Scenario: primary, secondary flags, evidence and vendor role.
  A missing scenario is a named muse-6 incompatibility error.
- Vendors: verified existing only, current names applied.
  Dropped vendors contribute nothing and are named. Their role is
  leading, comparison, wider-domain or adjacent by scenario.
- Things: the union of the final model, vendor paths and the
  request. The final model is memory plus reconciliation
  additions, with origin, source and reason on every addition.
  Coverage is the share of verified vendors that keep the thing
  as an entity or a list. A vendor-only thing classified as an
  added or existing thing, a synonym, a shared reference, a
  list or a boundary record counts its vendors as present for
  the target thing.
- `completeness`, first in the result and the headline, with
  `closure` beside it: scenario and evidence, vendor role, subset
  scope answer, expansion pass, narrow modeled features and
  unmodeled expansion groups reported separately, scope question
  count, job-to-be-done outcome,
  obligations, closure condition and adjacent evidence, process
  source, assumption when typical,
  actors, steps, lifecycles, records together, handoffs,
  boundary facts accounted, unknown boundary evidence, the
  candidates the one bundled intake question covers, unknown
  candidates not asked with reasons, and boundary decisions;
  inputs total, classified and
  unclassified; vendor objects total, classified and
  unclassified; vendor-only leftovers and vendor-only things
  classified with outcome, target and reason; flows total,
  classified and unclassified; boundary checks; additions
  counts and additions by source; rejected count and rejected
  list with reasons; neighboring internal count and list;
  closure contradictions, explained and unexplained. Then
  every candidate job accounted for as a core feature,
  optional feature, or neighboring domain; every final thing
  in exactly one feature, accounted count equal to the final
  total, memory accounted beside it; shared reference entities
  named and counted; and every feature holding at least one
  entity. Neighboring domains hold no entities here. If the
  request named neighboring work with separate process
  evidence and no boundary decision or bundled intake
  question, completeness names it and
  says scope expansion to a separate domain model is required.
  Plus things with zero vendor coverage, choices
  with zero vendor answers, choices not asked because they
  sit on a list or platform label, choices not asked because
  the thing is a shared reference entity, choices not asked
  because they reopen feature or entity existence, removed
  choice answers with what decided them, and packaging claims
  nobody checked, per feature and neighboring domain. Read
  this before questions. Complete is true only with zero
  leftovers, the existing accounting, and no unexplained
  closure contradiction. A model that is not complete is not
  ready to ask about, and a not clean status says so.
- Sorting, final things, by the band rule: list when size is
  up to 20, fields name only, added by never or admin; platform
  label when more than 20 and name only, the tag case, built as
  a small entity with only a name and never asked about; entity
  otherwise, and anything users add during work is an entity
  even when small. Shared identity forces entity even when
  bands sort list or platform; the band sort is still reported.
  Classified vendor-only things keep kind sorting in the thing
  list, with their classification showing. Lists
  and platform labels are separate sections. A thing the
  request names wins over the band sort and is built as an
  entity in its feature; the band sort is still reported. A
  request input classified as a synonym names its target the
  same way.
- No boxes. Core feature entities are always built. Optional
  feature entities are built when that feature is chosen,
  added optional features the same as memory ones. Sorting
  runs first: a list or platform label is never an entity,
  whatever its coverage, unless the request names it.
  Vendor-only leftovers and unclassified request-only names
  are errors, not candidates. There is no coverage threshold
  that drops a leftover silently.
- `features`: each feature with `optional`, `job`,
  `leave_out`, `defining_entities`, `origin` and, for added
  features, `source` and `reason`, `recommended`, coverage,
  its entities, its shared reference entities, its lists, its
  platform labels, counts, process boundary evidence, whether
  a boundary decision is open, and packaging detail. Feature
  coverage is the highest coverage among its entities, and
  `recommendation_basis` says why it is or is not recommended.
  Coverage at least 40% recommends only in a SaaS domain, or in a
  subset after a completed full-domain expansion pass.
  Cross-domain comparison coverage and job-to-be-done adjacent
  coverage never recommend unnamed work. An unresolved or narrow
  subset models narrow features only; wider work is unmodeled
  expansion scope. Selected parts recommends only modeled
  features from selected expansion groups after the expansion
  pass.
- `neighboring_domains`: each with `job`, `boundary`,
  `handoff`, `origin` and, for added neighboring domains,
  `source` and `reason`, whether the request named it,
  whether a separate domain model is required, process
  boundary evidence, whether a boundary decision is open,
  empty entity and list lists, and packaging detail. Overview
  names neighboring domains and handoffs. Neighboring domains
  count no question; boundary decisions about them do.
- `inputs`, `flows`, `boundary_checks` and `reconciliation`:
  every input and flow with its classification, the boundary
  checks with their flows, and additions and classifications
  with provenance, so a reader can see what entered, where it
  went, and what was rejected or filed as neighboring
  internal.
- `shared_reference_entities`: each shared entity with its
  feature for scope, `owner_domain`, `also_used_by`,
  `sorted_as` and `band_sorted_as`. Build instruction: reuse
  the existing entity in the instance when present, create the
  shared entity when absent, link to it, and never copy list
  values into this module.
- Every thing in the result carries `feature`,
  `feature_optional`, `size`, `fields`, `common_fields`,
  `added_by`, `shared_reference`, `owner_domain`,
  `also_used_by`, `choices`, `sorted_as`, `band_sorted_as`,
  `in_memory`, `in_model`, `origin` and, for added things,
  `source` and `reason`. A classified vendor-only thing
  carries its classification. This is the handoff to the
  build: which feature it belongs to, who owns it, sample
  volume, first fields, who may add values.
- `entities_when_recommended`: every entity in the core
  feature and in recommended optional features, request order
  first, then coverage, then name.
  `lists_when_recommended` and
  `platform_labels_when_recommended` are built beside this
  list, platform labels as small name-only entities, never
  asked about.
- `scope_question`: for an unresolved subset only, one guided
  question explaining the narrow job, expansion groups and full
  domain in plain work terms, with narrow only, full domain and
  selected parts answers. It counts once, distinctly in
  `question_breakdown`. Its answers claim no modeled entities
  added or removed for unmodeled groups.
- `process`, `boundary_intake_question` and
  `boundary_decisions`: the recorded process, labeled as an
  assumption when typical, at most one bundled intake
  question covering every request-named candidate with
  unknown team-and-ownership evidence, and every explicit
  boundary decision where the process crosses a product
  boundary or process evidence conflicts. Keeping the process
  boundary is recommended. Moving across it names entities
  removed from this module, or says entities must be modeled
  when neighboring work is brought inside.
- `optional_features`: the optional features for the yes or no
  decision, each with the entities and lists it holds.
- `questions`: every genuine shape choice from the fixed set
  on final things, memory and added alike, that is not
  settled, after the consistency step removes answers that
  reopen feature or entity existence.
  No cap, nothing past a limit. Ranking is
  presentation order only: main thing first, then disagreement,
  then coverage. Recommended is what most checked vendors do,
  by confirmed shape votes. Vendors without the entity are
  named as evidence, never recommended as no such thing.
  Even split: the most flexible choice for the main
  thing, the fewest entities for the rest. A choice with zero
  vendor answers is still asked, usual choice recommended, and
- Decisions and counts: the subset scope question first when
  unresolved, counted once, then the bundled intake question when
  present, counted once, then boundary decisions, then
  one optional features yes or no decision when optional features
  exist, then every open modeling choice. Neighboring domains
  count no question. No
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
  rule stated: scenario classification decides what product
  evidence may prove; the user's process decides domain boundaries;
  feature membership, defining entities, the shared reference
  rule and the band rule decide the rest; vendor packaging
  contradiction becomes a boundary decision when assumed
  process evidence crosses a product boundary or process
  evidence conflicts, and is otherwise noted, unless
  the request names the thing. Process source, assumption when
  typical, and boundary decisions are named. Memory-only things, vendor-only leftovers beside
  vendor-only things classified, neighboring internal and
  rejected classifications, closure contradictions,
  `feature_claims` with `feature_confirmed` and
  `feature_contradicted`, and `neighboring_domain_claims`
  with confirmed and contradicted lists, from packaging
  evidence, vendors dropped by verification, mixed kinds, and
  `kind_confirmed` / `kind_contradicted`: vendor kinds
  against the band rule, per final thing, each contradicted
  entry naming who decided.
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

## 8. Draft the entry

- Features, neighboring domains and entities:
  `features_when_recommended`, `neighboring_domains` with
  boundary and handoff, `shared_reference_entities` with owner
  and other domains, and `entities_when_recommended`, the scope
  under recommended answers, with each entity under its feature.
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
  list values. The recommended answer of each decision
  defines this list; an entity a recommended answer removes is not
  in it, an entity it adds is. Lists are named as lists with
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
  ones, then all `questions` in the script's order, uncapped.
  Neighboring domains are named in the overview with their
  handoffs and count no question. If the request named
  neighboring work with separate process evidence and no
  boundary decision or bundled intake question, scope
  expands to a separate domain model
  for it. No optional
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

## 9. Review before approval or asking

- Closure is zero unclassified, or the draft is not ready.
  Read the scenario first: primary, evidence, vendor role, subset
  answer or job-to-be-done adjacent evidence. Then read the
  process record. A typical process is labeled
  an assumption, never a user fact. Read every neighboring
  internal and rejected classification against its process
  test: same team and same records, or separate ownership,
  process, or system of record, or the user wants it split,
  plus handoff. Same team around the same records, able to be
  left out whole, with a defining entity candidate, is a
  candidate optional feature even when products sell it
  separately and it has its own lifecycle. Separate ownership,
  process, or system of record, or a user split request, is a
  neighboring domain of its own. Neither is a dumping ground
  outcome. Read every closure contradiction, explained ones
  included, and judge whether the named boundary record and
  handoff really explain it.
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

## 10. Publish or build, then learn

Live path: the short result is shown, the full table offered,
decisions asked, then built. Playbook path: the entry is
approved, generated, pushed, and live files verified
byte-identical to generated output. Either way the result is tested after publishing or
building, and findings that generalize come back into this file
as process rules, not one-file edits.
