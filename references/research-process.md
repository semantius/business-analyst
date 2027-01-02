# Research process: scenario, entities, decisions, notes, products

Classify the request first, before process, features or
product research. Classification is a step with a record, not
a label the agent picks while reading. Do it in this order:

1. Read the request text only, verbatim. Write down what it
   names: a system, a job, a process with a start and an end,
   or an outcome. Do not restate the request in wider words;
   the classification uses the user's words, not the agent's.
2. Name the domain or domains the named work belongs to, from
   domain knowledge. If no known domain covers the work, say
   so; do not force the nearest category.
3. Apply the coverage test. How much of the named domain does
   the request cover: a part of one domain, the whole domain
   or its main process from start to end, substantial parts
   of two or more domains, or no domain at all. Touching
   another category at one end point is a boundary check, not
   coverage of that category.
4. Write the classification record: the primary scenario, the
   domain names, and the quoted words from the request that
   prove the coverage. The aggregate script checks this
   record, and a domain classification with no proof in the
   record fails the run.

One primary scenario controls what product evidence may prove.
Secondary flags record overlap.

- `subset_of_saas_domain`: the request covers part of one known
  domain. Model only the named part. Name wider work as
  unmodeled expansion groups for the guided scope question. Do
  not model the wider domain as features to explain the
  question: the narrow job plus a full wider decomposition is a
  superset, so the narrow request would find more features than
  the full domain request.
- `saas_domain`: the request covers a known SaaS domain: it
  names the system itself, or it names the domain's main
  process from its start to its end. Leading
  products are strong evidence for the features.
- `no_domain`: no known domain covers any of the work. There
  are no vendors: the model comes from the user's answer or a
  labeled assumption. Do not force the work into the nearest
  category.

Default: a request that does not name the full system starts
narrow. Record `scenario.request_names_system` as true only
when the request text itself names the system or the whole
domain: its name, its abbreviation, or words for the whole
system. Record `scenario.request_covers_main_process` as
true only when the request names the domain's main process
from its start to its end. A job or a task inside the domain
is neither, and the agent's restatement of the request is
not evidence. `saas_domain` is accepted only with one of the
two fields true, or with `widened_by_scope_answer` true,
recorded after the subset scope question was answered with
the full domain. The aggregate script fails a `saas_domain`
file with none of the three, so a job-only request cannot be
widened silently.

A domain is the user's end-to-end process, not a product
category. One domain can contain several lifecycles when the
same team works around the same records. People
build internal systems because typical SaaS boundaries do not
fit their process, so product packaging must not define the
domain. Record the process first: actors, work steps, records
that must stay together, and handoffs. Candidate features and
entities then come from domain knowledge, written from memory
before search. Boundary step before entities:
classify each candidate job by the process as a feature inside
this domain or a neighboring domain. Work done by the same team around the same records
stays a feature, even when SaaS products sell it separately and
even when it has its own lifecycle. Neighboring domain means
separate ownership, process, or system of record, or the user
wants it split. Features hold entities and lists. A feature is
the smallest job an organization could leave out or use alone.
Nobody marks a feature as core or optional: every feature gets
an estimate of use, and the estimate alone decides. At 75 or
more of 100 organizations it is built for everyone; below that
it is yes or no, with its entities and lists inside. Neighboring
domains are not features: name the boundary and handoff, and
model no entities inside them. Boundary entities and results
this domain stores belong to the feature that uses them. Every
entity and list belongs to every feature that needs it, at least
one, and is built once. Its features are scope. Ownership is separate:
every memory thing gets a shared-use and ownership check
before search. A shared reference entity keeps the same
identity across domains, such as Department or Location, and
is always an entity. An entity has no optional mark and no
estimate of its own: a feature brings every entity its job
needs, and what the job works without is a feature of its own.
Every entity is in at least one feature, always, and only a
feature is chosen or left out. A feature without entities does
not exist.
The build creates one Semantius module from the chosen
features; inside the domain model, feature is the word, never
the build target's name. Research checks the model against
vendors. It does not discover the model from zero each run.

Closure reconciliation: nothing that entered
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
scored like all others. Run the aggregate again until zero
unclassified remain. Closure catches disappearance. It does
not by itself catch a wrong semantic classification, so
neighboring internal, rejected, synonym, detail and boundary
record classifications carry a structured justification a
reader can judge. In subset research, a wider vendor thing or
object that belongs to unmodeled wider work is classified as
`expansion_group` with the group as target. That accounts for
closure without creating a feature, entity or thing.

The research result is `result.json`, one fixed structure
(section 6). It records what was found and decides nothing:
features with their entities and lists,
neighboring domains,
obligations, products, completeness and variance, each finding
with where it came from. The filter (`references/filter.md`)
decides from it what is core, common or offered, and drafts what
the user sees.

## Many paths, one file

Research runs as separate paths. Each path writes one section of
one file, `research.json`, and never edits another path's section.
Write every section with `bun scripts/set-section.ts research.json
<section> -`, the script from the skill's directory, with the
section's JSON on standard input. It refuses to rewrite memory
after search; the expansion pass of a subset adds to memory with
`--expansion-pass`. A run
writes no script and no other file of its own: the skill's scripts
are the only tools.
Memory, vendor evidence and judgment stay apart, so when two runs
differ, the section that moved is visible. The last path is
aggregation: deterministic code, no judgment.

Path order:

1. Scenario classified first, then the segment, then inputs and
   process recorded, then domain model from memory, and vendors
   from memory. Before search. Write
   `scenario`, then `segment`, then `inputs`:
   every name that entered the process, with its source, such
   as `request` or `user_named_product`. A named input stays an
   input even when memory drops it. Write `process` before candidate features
   are classified: source, domain job, actors, work steps with
   lifecycle and records, records that must stay together,
   handoffs, process evidence for every boundary candidate, and
   the segment's obligations: the legal and compliance duties of
   its country for this work. Research uses the request or
   intake answers. Research with
   no specific user uses source `typical_assumption` and states
   the assumed typical process; it is never a user fact.
   Feature-first discovery: candidate features from domain
   knowledge first, each a job. Boundary
   step before entities: classify each candidate
   by the process as feature inside this domain or neighboring
   domain. Then the entities and lists
   inside each feature, fixed bands, and the shared-use
   and ownership check for every thing. Neighboring domains get
   boundary and handoff, no entities. Then the side effects of the
   domain. Then `usage`: of 100
   organizations of the segment, how many would use each
   feature and each side effect.
2. Verify the vendors and the obligations with search.
3. For each vendor, build its entities. One vendor at a time,
   isolated: that vendor's pages only.
4. Boundary and handoff walk: write `flows` before, during and
   after the main work, and `boundary_checks`, one each for
   external actors, approvals, money and compliance. Who
   crosses in, who approves, where money facts move, and what
   compliance record comes back.
5. Closure reconciliation. Classify every
   input, flow, vendor-only thing and vendor object that needs
   an explicit classification. Additions found from inputs,
   vendor pages or flows go in `reconciliation` with source
   and reason; memory sections are never rewritten. Every
   feature and side effect added gets its estimate of use in
   `usage_added`.
6. Verify the packaging claims with search, per feature and
   neighboring domain in the final model, added ones included,
   and check every side effect with every vendor.
   Vendor research compares product boundaries and entities
   with the process. Evidence never moves a classification by
   itself. Known user process evidence settles a crossing.
   Assumed evidence crossing a product boundary, or
   conflicting process evidence, creates an explicit boundary
   decision, not a silent neighboring-domain classification.
7. Aggregate with `bun scripts/aggregate.ts research.json
   --result result.json`. Leftovers are errors naming each one.
   Classify them and run it again until zero unclassified
   remain; then it writes the result.
8. Filter the result with `references/filter.md`.

A page that does not load never removes anything. What official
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

- `primary`: `saas_domain`, `no_domain` or
  `subset_of_saas_domain`.
- `secondary_flags`: other scenarios that overlap, never the
  primary again.
- `request_scope`: `full_domain`, `outcome` or `narrow_job`.
- `known_category`: `name`, `match` as `exact`,
  `none` or `subset`, and `categories` crossed or compared.
- `crosses_categories`: true only when the user's process crosses
  known product categories.
- `evidence`: plain facts from the request wording and scope
  that support the classification.

Consistency is enforced.
SaaS domain needs an exact known category and full-domain scope.
`no_domain` needs no known category and outcome scope. Subset
needs a narrow job and the wider known category.

For `subset_of_saas_domain`, also write `subset` with
`narrow_job`, `narrow_scope` in plain work terms,
`full_domain_name`, `full_scope` in plain work terms,
`expansion_groups`, `scope_answer`, `expansion_pass` and
`selected_expansion_groups`.

`expansion_groups` names wider work in plain work terms. Each
group has `name` and `scope`. A group is scope for the guided
question only. It is not a feature, entity, thing or optional
feature choice, and completeness reports
groups separately from modeled features. Never sum them.

`scope_answer` is `unresolved`, `narrow_only`, `full_domain` or
`selected_parts`. `expansion_pass` is `not_started` while
unresolved, `not_needed` for narrow only, and `required` or
`complete` after full domain or selected parts.
`selected_expansion_groups` names chosen groups for selected
parts and is empty otherwise.

The requester may not know the wider category. A narrow job can
mean replacing a spreadsheet or Airtable base, or it can mean
the whole system with all its work. The guided scope question
explains both scopes before asking. While unresolved or narrow
only, model only features inside the narrow job. If the answer
is full domain or selected parts, run a second expansion
research pass before build. That pass models the full domain or
selected groups as features and entities. Aggregate rejects
expansion features before that pass is complete and never
presents an unmodeled group as a modeled feature.

For `no_domain`, also write `no_domain` with the user's
`answer`, or an `assumption` when there is none: what must be
recorded and, if the work ends, what shows it is finished. One
of the two is required. `memory_vendors`, `vendor_verification`,
`vendor_entities` and `optional_verification` are empty lists: no
product and no packaging is searched. The obligations are
checked as always. The result does not list the model as
unconfirmed, because there is no product to confirm it.

A research file without `scenario` fails: the aggregate names
the missing section and the required classification.

**`segment`** next: the organizations the model is for. Record
`size` and `country`, each with `value`, `source` and
`evidence`. Source is `request` when the request names it,
`intake_answer` when intake settled it, or `default`. Evidence
quotes the words that named it, and is empty for a default. The
default size is a mid-sized organization of about 100 to 1,000
employees that buys and sets up software without an
implementation partner. The default country is the United
States. The segment decides which products lead
(`memory_vendors`) and which obligations apply
(`process.obligations`). The filter judges what it uses
(`references/filter.md`).

The country also decides the words and the way of working, from
the first section to the last. For the United States that is
American English and how the work is done there, by default and
unless the request or intake names another country or language. It
holds for every name, job, note and list value. A product from
another country is evidence for the work, never for the words: a
British product's "site induction" is a "safety orientation" in an
American model, and its "snagging list" a "punch list". A practice,
role, document or tax that exists only in another country, such as
VAT in an American model, is not in the model at all. Only
`vendor_entities` keeps a product's own words, as evidence.

**`inputs`** next: every name that entered the process, each
with `name` and `source` as a plain string, such as `request`
or `user_named_product`. The same name from two sources is two
inputs. The same name and source twice is an error. Every
input needs exactly one explicit classification in
reconciliation, later. An input memory dropped is still an
input: a name in the request cannot vanish because the memory
model has no entity for it.

**`process`** next, before candidate features are classified.
A domain is the user's end-to-end process, not a product
category. One domain can contain several lifecycles. Record:

- `source`: `user_request` when the request states the process,
  `intake_answer` when intake settled boundary-changing facts,
  or `typical_assumption` for research with no specific user. A
  typical assumption needs `assumption`
  stating the assumed process in plain words. It is labeled an
  assumption in completeness, boundary decisions and variance,
  never presented as a user fact. User process facts carry no
  `assumption` field.
- `domain`: `name` and `job`, the end-to-end job in the user's
  words where known.
- `actors`: each `name`, with optional `team` and `role`.
- `steps`: the work from first step to last. Each step has
  `name`, `job`, `actor` from `actors`, `lifecycle`, and
  `records` it uses or creates. Several lifecycles may appear
  when the same team works around the same records.
- `records_together`: groups of at least two `records` that
  must stay together, with `reason`.
- `handoffs`: each `name`, `from_step`, `to_step`, `record`,
  and `boundary` as `inside_domain`, `crosses_domain` or
  `unknown`.
- `boundary_facts`: one entry for every final feature and
  neighboring domain, added ones included. Each names
  `candidate`, `classification` as `feature` or
  `neighboring_domain`,
  `process_steps`, and process evidence: `same_team`,
  `same_records`, `separate_ownership`, `separate_process`,
  `separate_system_of_record`, `user_wants_split`,
  `evidence_status` as `known`, `assumed` or `unknown`, and
  `evidence` in plain words. A typical assumption cannot claim
  known evidence.
- `obligations`: the legal and compliance duties of the
  segment's country for this work that change the model: each
  needs an entity, a field or a record kept in this domain. A rule
  for the people using the system, such as what not to ask or not
  to automate, changes no model and is not an obligation. From
  memory; section 2 checks each one. Each has `name`, `duty` in
  plain words, `country`, `applies_to` as `all` or the part of
  the segment it binds, and `records` it needs. Obligations are
  work like steps: features and entities follow from them, so a
  duty no product models is in the model from the start. An empty
  list needs `obligations_reason`. The
  boundary walk's compliance check later looks for the flows
  these duties create.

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
writing entities:

- **Feature**: a job inside this process. Same team around the
  same records stays a feature, even when SaaS products sell it
  separately and even when it has its own lifecycle. A feature
  is the smallest job an organization could leave out or use
  alone. When some organizations would do one part of a job
  without another part, those are two features: keeping records,
  reviewing them and planning from them are three jobs, not one
  "main" feature. Never collect several jobs in one feature
  because they seem basic.
- **A fuller way is a feature of its own.** Often some
  organizations do a job in a simple way and others in a fuller
  way that needs an entity the simple way does not have. That is
  never a question about the first feature and never an entity
  that is there only sometimes: the fuller way is one more
  feature, with that entity and every other one its job needs. A
  library lends books; some also let readers reserve one that is
  out. Lending and reservations are two features. Walk each
  feature from its first work step to its last and ask:
  - Does what links two things carry facts of its own for some
    organizations, such as dates, a status or a role?
  - Do some split a part off, because it has its own steps, its
    own responsible person or its own permissions?
  - Do some set up once, for everyone or in a template, what
    others enter again each time?

  What adds no entity is no feature: a field, a link, whether a
  link is required and what a delete does are decided by
  `use-semantius`. What nearly everyone with the feature needs is
  part of the feature. Name the fuller way so that it is
  understood alone, in a list without the feature it extends.
- **Never a feature: reports and alerts.** A report, dashboard,
  regular status report, reminder or notification is no feature
  and no entity, whatever products call it and also when they sell
  it separately or keep each one. An agent builds it at any time
  from the records that are there, once someone really needs it.
  What people enter for their work is data and stays, also when a
  report or an alert uses it later: a clinic's visits are data, a
  weekly overview of them is a report.
  What people state about the same record again and again, each
  time for a date, is data too, and a thing of its own when the
  earlier ones are still read next to the latest: the weekly status
  of a project, with its rating and what is in the way. It is no
  report, because nothing else holds what it says. The audit log
  does not replace it: the log keeps who changed which field and
  when, not a statement made for a date, also when nothing
  changed. Where only the latest value counts, such as a phone
  number, it is a field, and the audit log keeps the old ones. A
  remark with no facts of its own is a note.
- **Neighboring domain**: separate ownership, process, or
  system of record, or the user wants it split, with a clear
  handoff from this domain. Its own lifecycle, users, vendors
  or market are evidence to check, not the verdict. Sold
  separately alone never makes work neighboring.

**`memory_features`** holds the features.
In subset research, every feature also carries `subset_scope`:
`narrow` for work inside the requested job, or `expansion` for
wider work modeled in a completed expansion pass. An expansion
feature names its `expansion_group`. While the
subset answer is unresolved or narrow only, and while an
expansion pass is still required, every modeled feature is
narrow. Wider work stays in expansion groups.
Each entry: `name`, `job` saying in plain words what work the
feature does, `leave_out` saying what
happens when it is left out whole, the leave-out test, and
`defining_entities`, the entities without which the feature
does not exist. Every defining entity
must belong to that feature and sort as an entity. There is no core or
optional mark: the feature's estimate in `usage` decides. A name with one entity and no own job is not a
feature. Name features for the reader, in words users ask
with. A feature is not an entity: it exists only through the
entities and lists it holds, and the aggregate refuses a
feature with no entities.

**`neighboring_domains`** holds neighboring domains, separate
from `memory_features`. Each entry: `name`, `job`, `boundary`
saying where this domain ends, and `handoff` saying what
crosses the boundary. No entities or lists are modeled inside
a neighboring domain. Boundary entities and results
this domain stores belong to the feature that
uses them. Work that sits between this domain and a neighboring
one is not decided by its label. It is a feature when
it is work inside this domain that can be left out whole. It is
a neighboring domain of its own when ownership, users, lifecycle
and a separate system of record sit outside this domain and only
its result crosses in. It is only a boundary entity in this
domain when this domain keeps nothing of it but that result.
Classify by the recorded process: same team and records, or
separate ownership, process, or system of record, or the user
wants it split, plus the handoff. Do not file such work as
internal to a neighboring domain to make a leftover go away. If
the request names work classified neighboring with separate
process evidence, scope expands to a separate domain model for
it. If the user's process keeps that work with the same team
around the same records, vendor packaging cannot silently make
it neighboring: aggregate creates a boundary decision.
Neighboring domains themselves count no question; a boundary
decision about one does.

**`memory_entities`**: then, inside each feature, list the
entities and lists that feature needs, from domain knowledge.
Walk through the work of that feature from its first step to
its last, in the order people do it. One thing per entry. Two
things stay two entries, also when some products use one word
or one record for both.
Add everything the request names, in the feature it belongs
to.

Who is responsible for something is a thing, even though the
people are users. Not things: notes, comments, tasks, files, user
accounts, reports and custom fields, the platform has them;
fields, names of states, and whether old values are kept,
`use-semantius` decides those.

Each entry: `name`, `feature`, fixed bands, and the shared-use
and ownership check. `name` is plural for an entity and singular
for a list (section 6, the naming rules). `feature` names the feature
whose work the thing serves first, and `also_in_features`, a
list, names every other feature that needs it. All of them must
be listed in `memory_features`.
Naming a neighboring domain there is an error: entities are
not modeled inside neighboring domains.

A feature needs an entity when it cannot do its job without it.
A travel budget needs the budget and the trips booked against
it: without trips there is nothing to compare. Walk every
feature once and name everything its job needs, also what
another feature already has. Only the records the whole system
is about, which are always there, are not repeated in every
feature. The entity is built once, with
whichever of its features is chosen, so no choice of features
leaves one of them without a part it needs.
What the job works without does not belong in the feature: it is
a feature of its own, and that feature has the estimate; an entity
never has one. There is no `optional` field on an entity, and the
aggregate names it as an error. No entity depends on an answer or a
setting: it is there whenever one of its features is. A feature and
an entity may carry the same name; the fields keep them apart.
Packaging evidence compares product boundaries with the
process. Sold apart, left out, included and integration are
different facts. When the user's process crosses a product
boundary, aggregate creates a boundary decision. It never
silently moves work across the boundary. When vendors
contradict the sort, feature membership, the shared reference
rule and the band rule decide and the contradiction is noted,
unless the request names the thing: then the request wins
over the band sort, and a list is built as
an entity in its feature. A request that names a feature not
built for everyone answers the optional features decision for
it; it does not change its estimate. A request that
names neighboring work with separate process evidence expands
scope to a separate domain model for that domain.

Fixed bands say what kind of thing it is, judged for a
mid-sized organization, before any search. Bands, not free
estimates, so a weak model does not wobble on "few" and "many":

- `size`: `up_to_20` or `more_than_20` different values.
- `fields`: `name_only`, or `own_fields` with `common_fields`
  naming the common fields each value carries beyond a name.
  Location has own fields, address and city.
- `added_by`: who adds values. `never`, `admin` now and then,
  or `users` during daily work. Who adds values matters more
  than how often: a list becomes fixed choices on a field, and
  only someone who changes the model can add to those. Anything
  users add during work has to be an entity, even if it is
  small.

The aggregate sorts final things by a fixed rule over these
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
An entity that another domain's entity succeeds at a handoff
is not the same entity reused: the successor is its own
entity, linked at the handoff. A shared person would be a
separate identity if modeled, with both linked to it. An
entity is not shared only because another domain uses its
data. Department and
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
organization or facilities data owns Location, and every
domain that uses them links to the same Department and
Location. Employee, Customer, Vendor, Product and Company get
the same check. A list stays a list when not shared.

Shared identity forces entity, even when bands sort list.
Its features decide when it is built; ownership is
separate and does not move the thing into the owner domain. The build reuses the existing entity in the
instance when present, creates the shared entity when absent,
links to it, and never copies list values into this module.
Shared identity, feature membership, defining entities, bands and
the request decide which entities exist; nothing is left open.

**`memory_side_effects`**: after the entities, before `usage`.
A side effect is what a system of this domain does with an entity
beyond keeping its records. It exchanges data with another system,
runs by itself on a schedule, or needs a tool the platform does not
have. A library sends loan reminders to its text message service, or
takes new books from a publisher's catalog. List them once for the
domain, each with `name`, `what` in one sentence, and `entities`, the
entities it works with. It is no feature: nobody chooses it, and it
adds no entity.

Never a side effect: a report, an alert, or what follows inside the
system when someone saves a record, such as copying a template or
asking the next approver.

```json
[{ "name": "Loan reminders by text message", "what": "Send the reader a text message before a loan is due.", "entities": ["Loans", "Readers"] }]
```

An empty list says that there is none.

**`usage`**: after the features, entities and side effects, before
`memory_vendors` and any search. One question for every feature: of
100 organizations of the `segment`, how many would use this in
this system? The segment is the one recorded above, whatever its
size and country: never assume the default when the request or
the intake named another. Estimate from how such organizations
work, never from what products offer: a feature every product
has can still be used by few. Round to 10 and give a one-line
reason. Use the whole range; not everything a system can have is
used by most.

- `features`: every feature, the main work too, each with
  `name`, `used` and `reason`. No feature gets 100 because it
  is basic.
- `side_effects`: every side effect gets the same estimate as a
  feature, with the same three fields: of 100 organizations of the
  `segment` that keep this entity, how many would use it?

```json
{
  "features": [
    { "name": "Feature A", "used": 60, "reason": "Teams with several sites need it; one-site teams do not." }
  ],
  "side_effects": [
    { "name": "Side effect A", "used": 30, "reason": "Most enter these few records by hand." }
  ]
}
```

Entities get no estimate. A feature is built with everything its
job needs, however few organizations would name one part of it. An
entity you would call rare is a sign that the job works without
it: then it is a feature of its own, and that has
the estimate. A feature at 75 or more is built for everyone. At
least one feature reaches 75: the domain's main work.

The section cannot change once a search section exists, so
`set-section.ts` checks it when it is written and names what is
missing: an estimate, or a feature with no entity.
What search adds later gets the same estimate, by the
same question, in `usage_added`, with the same parts.

**`memory_vendors`** follows the scenario. For `saas_domain`,
five to six leading products for the domain, for the
`segment`: the products organizations of its size buy and set
up without an implementation partner, which for the default
segment are the leaders of the mid-market. For
`subset_of_saas_domain`, wider-domain
products show what the full domain covers and name expansion
groups without entering the narrow feature model. For `no_domain`,
the list is empty. Products the user names to model on are always in the
set unless the scenario is `no_domain`. Each entry is an
object with `name` and nothing else, such as
`[{ "name": "Product A" }, { "name": "Product B" }]`, from
memory. Plain strings fail the aggregate, and the section cannot
change once a search section exists.

Also write `request`: the request text, and `named`, the
features, neighboring domains and things it names, in the
order it names them. And
`main`: the one thing the user's goal turns on, as the exact
`name` of one entry in `memory_entities`, such as
`"Entity X"`. It is a name, never a sentence about the goal;
`set-section.ts` refuses anything else.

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

Laws change, so memory is never the source for one. Search each
obligation in `process.obligations` on an official source: the
statute, the regulation, or the page of the regulator or agency
that enforces it. Write `obligation_verification`, one entry per
obligation: `name` as the process wrote it, `status` as
`confirmed`, `changed` (it applies in another form today),
`repealed` or `unconfirmed` (no official page could confirm or
refute it), `url` of the official page except when unconfirmed,
`effective` (the date the current form applies from, when the
page gives one), `current_duty` in plain words when changed, and
`note` when there is something to say. An obligation is never
dropped for lack of a page; it stays unconfirmed.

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
- `list`: a short list of values other entities pick from.
- `platform`: user accounts, webhooks, custom fields, notes,
  files, tasks, reports and alerts. The platform has them.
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
Then close the process.

Write `reconciliation` with `additions` and `classifications`.
Additions preserve provenance and never rewrite memory
sections:

- `additions.features`: same fields as `memory_features`,
  plus `source` and `reason`. The source is where it was
  found: `input`, `vendor_page` or `flow`; the detail goes in
  the reason. An added feature has
  defining entities, and its estimate in `usage_added`.
- `additions.entities`: same fields as `memory_entities`,
  plus `source` and `reason`, including fixed bands and the
  shared-use and ownership check. `feature` and
  `also_in_features` may name memory and added features.
- `additions.neighboring_domains`: same fields as
  `neighboring_domains`, plus `source` and `reason`, and still
  no entities modeled inside.
- `additions.side_effects`: same fields as
  `memory_side_effects`, plus `source` and `reason`, for what the
  products include and memory missed (section 5), with its estimate
  in `usage_added`. `entities` name entities of the final model.

Additions merge into the final model. The aggregate reports
origin, source and reason on added features, things and
neighboring domains, and additions by source. Packaging
verification may check an added feature or neighboring
domain.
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
`boundary_record`, `detail`, `list`,
`existing_vendor`, `rejected`. In subset research before a
completed expansion pass, wider vendor things and objects use
`expansion_group` with the unmodeled group as target. They do
not become added features or entities, and they create no
optional-feature question. After a completed full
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
candidate, classify it as a candidate feature first,
even when products sell it separately. If ownership, process,
or system of record is separate, or the user wants it split,
with a clear handoff in, classify it as an added neighboring
domain.
Neighboring internal fits only when the work, users,
lifecycle and ownership are inside another named neighboring
domain and this domain keeps only a boundary or handoff
record. Work that sits between this domain and a neighboring
one is the standing case, and no single answer is forced: the
options are a feature, an added neighboring domain,
a boundary entity only in this domain, neighboring internal,
or rejected. The test decides, not the label. An input or
vendor object for such work cannot vanish. Calling it
internal to a neighboring domain must name the boundary
record, the handoff, and why it is neither a feature here nor
a neighboring domain of its own, in the open.

An input or vendor thing present as an entity or object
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
unclassified remain.

## 5. Verify the packaging claims

Packaging is checked per feature and neighboring domain only,
in the final model after closure, added features and added
neighboring domains included. There is no packaging claim per
thing. For each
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
Whether this user needs a feature
not built for everyone is still the user's decision.

For every side effect, record whether the product includes it out of
the box. Write `side_effect_verification`, one entry for each side
effect of the final model and each verified vendor: `side_effect`,
`vendor`, `included` as `yes`, `no` or `not_established`, and `url`
of the official page that shows it, except when not established. Out
of the box means that the customer only turns it on or connects the
other system: a general API or a general automation tool the customer
builds it with is `no`. Add what the products include and memory
missed to `additions.side_effects`, with the same estimate, and check
it with every vendor too.

## 6. Aggregate and the result

Run `bun scripts/aggregate.ts research.json --result result.json`,
the script from the skill's directory. It checks every section,
lists all errors and refuses a broken file. When the file is
clean it prints one status line and writes the result.
`--report` prints the full check report instead of the line:
completeness and closure, every classification, the packaging
claims and the variance, for whoever checks a run.

The checks and the fixed rules:

- Usage: every feature and every side effect has one estimate, in
  `usage` or `usage_added`, an entity none, and at least one
  feature reaches 75.
- Side effects: each names entities of the final model, and has one
  check for every verified vendor.
- Scenario, segment and obligations: a missing `scenario` or
  `segment` section is an error
  naming it; no obligations need `obligations_reason`; every
  obligation has exactly one `obligation_verification` entry.
- Vendors: verified existing only, current names applied.
  Dropped vendors contribute nothing and are named.
- Things: the union of the final model, vendor paths and the
  request. The final model is memory plus reconciliation
  additions, with origin, source and reason on every addition.
  A vendor-only thing classified as an added or existing thing,
  a synonym, a shared reference, a list or a boundary record
  counts its vendors as present for the target thing.
- Sorting, final things, by the band rule: list when size is up
  to 20, fields name only, added by never or admin; entity
  otherwise. More than 20 values make an entity also when they
  have only a name, such as tags, and anything users add during
  work is an entity even when small. Shared identity forces
  entity even when bands sort list. A thing the request names is
  built as an entity in its feature. A request input classified
  as a synonym names its target the same way.
- No boxes. A feature's entities are built when the feature is.
  Vendor-only leftovers and unclassified request-only names are
  errors. No threshold drops anything.
- Completeness: every candidate job accounted for as a
  feature or neighboring domain; every final
  thing in at least one feature; every feature holding at least
  one entity; inputs, vendor objects, vendor-only things and flows
  classified with zero unclassified; no unexplained closure
  contradiction. A result that is not complete is not ready to
  filter.
- Questions only a live user answers: the subset scope question and
  the bundled intake question, in the report, each with its process
  default. Boundary decisions are in the report and the result with
  their process default too, as a record for whoever checks the run:
  the default counts, and no user is asked.

The result, `result.json`, has one fixed structure, the same for
one run and for a merge of runs:

- `runs`, `request`, `scenario`, `segment` (size and
  country), and `products`, each with `runs`.
- `features`: each with `name`, `job`, `leave_out`,
  `defining_entities`, `subset_scope`, `expansion_group`,
  `request_named`, `descriptions`, `used`, `used_each`,
  `provided`, `runs`, `memory`, `products`, and the names
  of its `entities` and `lists`.
- `entities` and `lists`: each with `name`,
  `features` (every feature that needs it), the bands, the
  shared-reference fields, `request_named`, `provided`, `runs`,
  and `memory` and `products` each split into `entity` and
  `list`.
- `side_effects`: each with `name`, `what`, `entities`, `used`,
  `used_each`, `provided`, `runs`, `memory` and `products`, the
  products that include it out of the box.
- `neighboring_domains`: each with `job`, `boundary`,
  `handoff`, `runs` and `memory`.
- `obligations`: each with `name`, `duty` (the current duty when
  changed), `country`, `applies_to`, `records`, `status`, `url`,
  `effective` and `runs`.
- `boundary_decisions`: each with `candidate`, `topic`,
  `classification` and `runs`.
- `completeness`: whether it is complete, the unclassified
  counts, unexplained closure contradictions, and features whose
  packaging nobody checked.
- `variance`: things only memory had, kinds products contradict,
  packaging contradicting a feature or neighboring domain,
  products dropped at verification, and closure contradictions,
  each with `runs`.

Two percentages, kept apart because they answer different
questions:

- `used`: of 100 organizations of the segment, how many would use
  it, from `usage` and `usage_added`. Entities and lists have
  none: they are built with the features that need them. The
  filter decides from it. Side effects are not built and no
  question: the filter leaves them as they are.
- `provided`: the percentage of the checked products that have it;
  null when none was checked. It is evidence that the thing exists, never a
  reason to build it.

In a merge `used` is the middle of two averages: `with_zeros`, over
all runs, a run without the feature counting 0, and `without_zeros`,
over the runs that found it. 60, 0, 0, 0, 0 is 12 and 60, so 36.
`used_each` lists every run's estimate. `provided` is the mean over the runs that have the
item. `descriptions` holds
every run's `job` for a feature, with the name that run used, so
one run's wording never stands for all.

`runs` counts the runs that found an item: 1 in a single run.
`memory` and `products` say where it came from:

- `memory` is 1 when the run's memory had it, 0 when not: an
  entity or list under the kind memory's bands sort it to. In a
  merge it is the mean
  over all runs, a run without the item counting 0.
- `products` names the verified products that keep it, each with
  `runs`, the runs that found that product keeping it (1 in a
  single run): as an entity or as a list; for a feature, the
  products keeping one of its defining entities.

The result decides nothing: nothing is recommended, settled or
cut.

Take the result as it is. When something looks wrong, a section
entry is wrong: correct that section and run the script again.

Entities are called entities everywhere, never records, in
anything the user reads. Check that a name is a term people
actually use; an invented compound no vendor uses is a naming
failure, however logical it reads.

An entity has a plural name, as in Semantius, where every table and
every navigation entry is plural: "Candidates", "Job Postings",
"Scorecard Criteria", never "Candidate". A word without a plural
stays as it is, such as "Equipment". A list has a singular name,
because it becomes a field that holds one value: "Rejection
Reason". The result says which of the two each thing is. When a
name has the other form, correct it in the section and run the
script again.

A name gets no word to set it apart from other domains: it is
"Bookings" in a hotel system also when accounting has bookings
too. The build compares every name with what the user already has
and settles a clash with the user, and a word added here can hide
that the entity is already there. When people themselves use the
longer term, such as "Purchase Orders", that is the name. Only two
entities of the same result that would be confused with each
other need names that tell them apart, such as "Visit Plans", the
plans for a single visit, and "Care Plan Visits", the visits a care
plan asks for.

A feature with only one entity and that entity use the same words
for the same thing: "Property listings" and "Property Listings",
never "Property adverts" or "Home listings". The words of the
entity decide, because other features use the entity too. They
differ only when the entity is a part or a single entry of what
the feature names, such as "Time tracking" and "Time Entries", or
when the feature only leaves out a word or writes out an
abbreviation.

## 7. Review before filtering

- Every name, job and note uses the words and practices of the
  segment's country, American English for the United States.
- Closure is zero unclassified, or the draft is not ready.
  Read the scenario first: primary, evidence, vendor role, subset
  answer or `no_domain` answer or assumption. Then read the
  process record. A typical process is labeled
  an assumption, never a user fact. Read every neighboring
  internal and rejected classification against its process
  test: same team and same records, or separate ownership,
  process, or system of record, or the user wants it split,
  plus handoff. Same team around the same records, able to be
  left out whole, with a defining entity candidate, is a
  candidate feature even when products sell it
  separately and it has its own lifecycle. Separate ownership,
  process, or system of record, or a user split request, is a
  neighboring domain of its own. Neither is a dumping ground
  outcome. Read every closure contradiction, explained ones
  included, and judge whether the named boundary record and
  handoff really explain it.
- Two features with the same job are one feature.
- Two entities with the same structure and job in two features
  are one entity, listed in both features.
- Walk every feature: could it do its job with only the entities
  listed for it? A part that is missing is added, or the entity
  that has it names this feature too.
- Walk every feature once more for a fuller way some organizations
  need: a link with facts of its own, a part with its own steps,
  a shared set or template. Each one is a feature, with its entity,
  or it is not in the model. No entity is there only sometimes.
- Read every side effect: when it is a report, an alert or
  something that happens inside the system when a record is saved,
  it is none.
- Plain words in anything a user will hear. Jargon that stops a
  reader gets replaced with what actually happens.
- No em dashes in generated or published output; colon, comma,
  period or parentheses instead. Render the markdown and read it
  as its reader; numbering that renders wrong is a defect text
  review does not catch.
- Research write-ups close with sections named by what they need:
  "Needs answer or approval" for actionable items, "Limits of
  this research" for what could not be verified. A section called
  "bad things" holding research limits reads as defects to fix.

## 8. Filter, build, then learn

The result is filtered (`references/filter.md`), the short
result is shown, the full table offered, decisions asked, then
built. The result is tested after building, and
findings that generalize come back into this file as process
rules, not one-file edits.
