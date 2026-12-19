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

The result is always the same shape:

- **Entities**: the module's entity list, the scope when every
  recommended answer is taken.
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

1. Entities from memory, and vendors from memory. Before search.
2. Verify the vendors with search.
3. For each vendor, build its entities. One vendor at a time,
   isolated: that vendor's pages only.
4. Verify the optional and scope claims from memory with search.
5. Ways and vendor answers for the modeling choices.
6. Aggregate with `bun scripts/aggregate.ts research.json`.
7. Draft the entry from the aggregate result.

A page that does not load never removes a choice. What official
pages do not establish is "not established in the pages checked",
never absence. Read official sources only, not review sites,
comparison blogs or feature summaries, and keep the URL for every
claim. Apart from `llms.txt`, never guess an address: open only
addresses from a search result or from a page you read.

## 1. Memory paths, before any search

Write both sections from what you know, before searching anything.
Search later corrects them in its own sections; it never rewrites
these.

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

Each entry: `name`, `optional`, `scope`, and three estimates.
`optional` is true when you believe some systems leave it out or
sell it apart, false otherwise. That belief is a claim. Path 4
verifies it, and the aggregate reports whether it held.

`scope` is the discovery claim: which job the thing belongs to,
judged from memory before search:

- `module`: the same job as the module being built. Candidate,
  Application and Job in an ATS.
- `feature`: an optional capability inside the module, same
  users and same work, include it or not. Talent pool and Agency
  in an ATS.
- `neighbor`: a neighboring job, different work, sometimes sold
  apart or another product. Sourcing campaign, Background check
  as an external service, Demographic survey as compliance work,
  and Onboarding next to an ATS.

Scope module with `optional` true is a conflict: the aggregate
treats it as a feature and names the conflict. Feature and
neighbor things normally carry `optional` true. Packaging
evidence in path 4 checks the scope claim, a neighbor expected
sold apart or left out, a feature expected included, and the
aggregate reports confirmation or contradiction. Evidence never
moves a thing between boxes; scope decides the box, and a
contradiction is reported for the reader to judge. A request
that names a neighbor answers its optional-feature decision; it
does not turn the neighbor into core.

The estimates say what kind of thing it is, judged for a
mid-sized organization, before any search:

- `size`: how many different values exist. `few`, `tens`,
  `hundreds` or `thousands`. Source: few. Department: tens.
  Tag: hundreds. Candidate: thousands.
- `fields`: the common fields each value carries beyond a name,
  empty when none. Location carries address and city. Source
  carries nothing. Candidate carries email and phone.
- `change`: how often new values appear. `rarely`, `monthly`,
  `daily` or `constantly`. Source changes rarely, Tag daily,
  Application constantly.

The aggregate sorts memory things by a fixed rule over these
estimates (section 6), so list versus entity is an estimate made
once, in the path that measured stable, not a judgment remade
per vendor page. Estimates are defaults the user sees, not
silent facts: a specific company can differ, and the build
hands them over as size, common fields and change frequency,
which tell use-semantius sample volume, first fields, and who
may add values.

**`memory_vendors`**: five to six leading products for the
domain, from the market segment the request names; when it names
none, the leaders of the mid-market, the products companies of
about 100 to 1,000 people buy and set up without an implementation
partner. Products the user names to model on are always in the
set. Names only, from memory.

Also write `request`: the request text, and `named`, the things
it names, in the order it names them. And `main`: the one thing
the user's goal turns on, the sales stages in a CRM, the approval
steps in purchasing.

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
its data model page, or its list of modules. Try `llms.txt` on
the product's developer site: it lists every page. Ask for every
object name on the page, not for a summary.

Write one `vendor_entities` entry per vendor: `vendor`, `url`,
and `objects`. Each object: `object` as the vendor names it,
`thing` the canonical thing it belongs to, or null when it fits
none, and `kind`:

- `entity`: the vendor keeps a record of it.
- `list`: a short list of values other records pick from, such
  as sources or rejection reasons.
- `platform`: user accounts, webhooks, custom fields, notes,
  files, tasks. The platform has them.
- `detail`: a field, a setting or an action.

An object that fits no memory thing is a vendor-only thing. Map
it to null and let aggregation name it. Do not add it to
`memory_entities`; that section is what memory said before
search, and rewriting it hides the disagreement.

For memory things, `kind` is a check, not the sorter. The
estimate rule sorts them; vendor kinds confirm or contradict
that sorting, and the aggregate reports both. Record the kind
the vendor page shows, even when it disagrees with the
estimates. Vendor-only things have no estimates, so their kind
still sorts them.

## 4. Verify the optional and scope claims

For each thing memory called optional, check with search whether
vendors sell it apart or leave it out. Write
`optional_verification` entries: `thing`, `vendor`,
`sold_apart_or_left_out`, `url` of the official page that shows
it, pricing and packaging pages first. The same entries check
scope: a neighbor is expected sold apart, left out, or reached
by integration; a feature is expected included in the product.
Check as many vendors as the pages allow; an unchecked claim
stays unverified and the aggregate says so. This path verifies
packaging facts. Whether this user needs the optional entity or
optional feature is still the user's decision.

## 5. Ways and answers

Modeling choices live in `ways`, one entry per thing where
systems genuinely model the same thing differently in a way that
changes the entity list. A difference in fields or names only is
not a choice. Two answers giving the same entities,
relationships and facts under different names are a naming
choice, not a decision.

Each entry: `thing`, `ways` with the usual way first, and
`answers` per vendor. A way: `is`, `label` in plain words, and
`with` naming the other thing when `is` is `with`. The `is`
vocabulary:

- `own`: a record of its own.
- `field`: a value on another record.
- `with`: the same record as another thing.
- `once`: defined once for everyone.
- `template`: defined in a template, picked or copied.
- `each`: defined separately each time.

`once`, `template` and `each` are for what is set up first and
then used many times, such as stages or scoring criteria.

An answer: `way`, the `is` of the way that vendor uses, or
`none` when the vendor has no such thing, and `url`, the official
page that shows it. Only page-confirmed answers count. What you
believe without a page does not enter this section; search for
the page, once for the way you expect and once for the other
way, and read it before answering. A vendor with no answer is
simply absent, and the aggregate counts only confirmed votes.

## 6. Aggregate

Run `bun scripts/aggregate.ts research.json`, the script from the
skill's directory. It validates every section, lists all errors
and refuses a broken file. Then it aggregates by fixed rules:

- Vendors: verified existing only, current names applied.
  Dropped vendors contribute nothing and are named.
- Things: the union of memory, vendor paths and the request.
  Coverage is the share of verified vendors that keep the thing
  as an entity or a list.
- Sorting, memory things, by the estimate rule: list when size
  is few or tens, fields empty, change rarely or monthly;
  platform when size is hundreds or thousands and fields empty,
  the tag case, a label or platform feature, not a domain
  entity and not a list; entity otherwise. Vendor-only things
  keep kind sorting. Lists and platform things are separate
  sections and never count as entities.
- Core: scope module and not optional, request-named, or a
  vendor-only thing with coverage at least 60%. A neighbor never
  counts as core, even at full coverage or when the request
  names it; it is offered as an optional feature, recommended
  when coverage is at least 40% or the request names it. A
  feature is an optional entity however high its coverage.
  Recommended optional entity or feature: coverage at least
  40%. Dropped: no vendor has it and neither memory nor the
  request named it, or a vendor-only singleton under 20%.
  Sorting runs first: a list or platform thing is never core
  or part, whatever its coverage.
- Every thing in the result carries `scope`, `effective_scope`,
  `size`, `fields`, `change` and `sorted_as`, null scope and
  estimates for vendor-only things. This is the handoff to the
  build: which job it belongs to, sample volume, first fields,
  permission shape.
- `entities_when_recommended`: core entities plus recommended
  optional entities and optional features, request order first,
  then coverage, then name.
- `optional_entities`: scope feature parts, with recommended
  marks and coverage. Vendor-only parts have no scope claim and
  stay here, marked scope null.
- `optional_features`: scope neighbor parts, with recommended
  marks and coverage.
- `questions`: from `ways`, main thing first, then coverage.
  Recommended is what most vendors do, by confirmed votes. Even
  split: the most flexible way for the main thing, the fewest
  entities for the rest. At most 8 decisions including the two
  parts questions, optional entities first and optional
  features second, each counting as one when non-empty; the
  rest are `past_the_limit`, with their votes.
- `settled_facts`: every vendor answered on a page and all do
  the same. Not asked, shown in the overview as settled.
- `variance`: where the sources disagree. Memory-only things,
  vendor-only things, optional claims confirmed, contradicted,
  mixed or unverified, `scope_claims` with `scope_confirmed`
  and `scope_contradicted` from packaging evidence,
  `scope_conflicts` such as scope module with optional true,
  vendors dropped by verification, mixed kinds, and
  `kind_confirmed` / `kind_contradicted`: vendor kinds against
  the estimate rule, per memory thing. Read this before
  drafting. It is the research telling you where it does not
  agree with itself.

Take the result as it is: never add, drop or reorder a question,
and never change a recommendation. When something looks wrong, a
section entry is wrong: correct that section and run the script
again.

Entities are called entities everywhere, never records, in
anything the user reads. Check that a name is a term people
actually use; an invented compound no vendor uses is a naming
failure, however logical it reads.

## 7. Draft the entry

- Entities: `entities_when_recommended`, the scope under
  recommended answers. The recommended answer of each decision
  defines this list; an entity a recommended answer removes is not
  in it, an entity it adds is. Lists and platform things are
  named as what they are, with their estimates, never padded
  into the entity list.
- Similar products: the verified vendors, five is fine. The
  line fixes which products every run follows, the ones the notes
  and decisions were researched against. Trademark names are
  nominative only: similar, never followed, copied or endorsed,
  no logos, and never in marketing bait copy.
- Model notes: facts the build applies, nothing else. A note
  never leaves a choice open, never states what a decision answer
  switches on or off, and holds under every answer. Background is
  not a note.
- Decisions: optional entities first as one decision, optional
  features second as one decision, then `questions` in the
  script's order. Numbered questions, lettered answers a, b, c,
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
