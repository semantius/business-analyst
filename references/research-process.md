# Research process: entities, decisions, notes, similar products

One process, two uses. It runs live inside the business-analyst
skill for any domain, and it is the process behind the researched
entries of the ready-made playbooks, done in advance, reviewed,
frozen into playbooks.json. Improvements land here once and
benefit both. Do not keep a second copy of this process elsewhere;
link to this file.

The result is always the same shape:

- **Entities**: the module's entity list, the scope when every
  recommended answer is taken.
- **Similar products**: the researched products the model follows,
  named as similar, never as endorsement.
- **Model notes**: modeling facts only.
- **Decisions**: the choices the user makes about what could be
  built, each answer naming the entities it adds or removes,
  recommended answer first.
- **Research notes**: the research file, the other names each
  entity goes by, the neighbors, and what could not be
  confirmed. For whoever checks the research, never for the build.

The research starts from what you know about this kind of work:
the domain, not what vendors sell. The leading products only
confirm it, one small fact at a time. Search adds what you missed
and checks the few facts that decide something. A script does all
the counting, so the same facts always give the same result. A
page that does not load never removes anything.

Everything goes into one file, `research.json`. After every step,
run `bun scripts/research.ts research.json`, the script from the
skill's directory. It refuses a file with errors and names them
all; otherwise its `status` is the next step. The head of the
script explains every field.

## 1. Describe the domain (`domain`)

Start from what you know about this kind of work, before any
search. Describe the domain, not what vendors sell: their products
reach into neighboring systems and into tools that hold no records
of this work.

- **`scope`**: one sentence saying where this work starts and where
  it ends.
- **`features`**: what the work consists of. Exactly one feature is
  the core, marked `"core": true`: the entities without which the
  work in the request cannot be done, in the order of the work.
  The others are optional features of this same work that some
  companies do without. Give each the short name people use for
  it. Every entity belongs to exactly one feature.

An entity is something the people doing this work create records
of and work on. One thing per entry: an order and an invoice are
two entities, also when some products use one word or one entity
for both. Who is responsible for something is an entity, even
though the people are users: the owner of an account, the team on
a project.

Not entities: websites, channels for sending or publishing, tools,
automation and reports hold no records of this work; notes,
comments, tasks, files, user accounts and custom fields, the
platform has them; fields, names of states, and whether old values
are kept, `use-semantius` decides those.

```json
{
  "scope": "From a first contact with a prospect to a won or lost deal.",
  "request": { "track our deals": "Deal", "move them to a close": "Sales stage" },
  "main": "Sales stage",
  "features": [
    {
      "name": "Core", "core": true,
      "entities": [
        { "name": "Account", "values": "many", "fields": "more", "added_by": "users", "same_for_all": "yes", "used_elsewhere": "no" },
        { "name": "Contact", "values": "many", "fields": "more", "added_by": "users", "same_for_all": "yes", "used_elsewhere": "no" },
        { "name": "Deal", "values": "many", "fields": "more", "added_by": "users", "same_for_all": "yes", "used_elsewhere": "no" },
        { "name": "Sales stage", "values": "few", "fields": "name", "added_by": "admin", "same_for_all": "yes", "used_elsewhere": "no", "setup": true, "template_name": "Pipeline", "ways": ["once", "template"] },
        { "name": "Lost reason", "values": "few", "fields": "name", "added_by": "admin", "same_for_all": "yes", "used_elsewhere": "no" },
        { "name": "Territory", "values": "few", "fields": "more", "added_by": "admin", "same_for_all": "yes", "used_elsewhere": "no" },
        { "name": "Product", "values": "many", "fields": "more", "added_by": "admin", "same_for_all": "yes", "used_elsewhere": "yes" }
      ]
    },
    {
      "name": "Quotes", "belongs_to": "here",
      "entities": [
        { "name": "Quote", "values": "many", "fields": "more", "added_by": "users", "same_for_all": "yes", "used_elsewhere": "no" },
        { "name": "Quote line", "values": "many", "fields": "more", "added_by": "users", "same_for_all": "yes", "used_elsewhere": "no" }
      ]
    },
    {
      "name": "Sales targets", "belongs_to": "here",
      "entities": [{ "name": "Sales target", "values": "many", "fields": "more", "added_by": "users", "same_for_all": "yes", "used_elsewhere": "no" }]
    }
  ]
}
```

For every entity, five estimates from what you know. Do not
decide yourself whether it is an entity or a list: the script sorts
it from these.

- `values`: how many of them a company has: `few` (up to about 20)
  or `many`.
- `fields`: `name` when it is only a name, perhaps with an order or
  a short description; `more` when it has fields of its own. A
  department has a manager, a location an address.
- `added_by`: who adds new ones: `nobody` (they are fixed), `admin`
  (whoever maintains the system, now and then) or `users` (people
  during their daily work).
- `same_for_all`: `yes` when everyone uses the same ones, `no` when
  each department, product or team has its own set.
- `used_elsewhere`: `yes` when other domains of the company use it
  too: departments, locations, employees, customers, vendors,
  products.

The sort: few values, only a name, added by nobody or an admin is
a list, built as fixed choices on a field. Many values with only a
name is a label, an entity with just a name. Everything else is an
entity, and so is anything that is not the same for all. In the
example, Lost reason becomes a list and Territory an entity; lost
reasons kept per sales team would be an entity too. What other
domains use too is settled in step 2.

For core entities also:

- `setup`: true for what is set up first and then used many times:
  stages, scoring criteria, question sets. `template_name` is what
  a reusable set of them is called. These are never sorted as a
  list: how the vendors handle them decides.
- `ways`: only for the main entity (at least two) and for what the
  request names: the ways systems of this kind really handle it,
  in the words of step 3. They make sure the user is asked about
  it, whatever the vendors turn out to do.

`request` covers the request word by word: what is tracked, what
is known about it, who is involved, and what is decided. What the
request names belongs in the core feature. `main` is the one core
entity the user's
goal turns on: the sales stages in a CRM, the approval steps in
purchasing.

## 2. Draw the line to the neighbors (`neighbors`, `assign_features`, `shared`)

Vendors' products reach into neighboring systems, and so does a
list of optional features written in one go. So the line is drawn
in a step of its own.

**`neighbors`.** Name the systems this work hands over to or gets
its data from: related work that belongs to another system. Names
only, from what you know.

**`assign_features`.** Then take each optional feature alone and
ask: if a company has one of these neighboring systems, would it
keep these records there? Enter the answer in the feature's
`belongs_to`: the neighbor's name, or `here`.

A feature that belongs to a neighbor is not built and not offered.
The user is told where it went. When this work still needs one
value from it, name that value in `leaves_here`: a background check
runs elsewhere, but its result is wanted on the application.

```json
"neighbors": ["Order processing", "Invoicing", "Customer support"],
"features": [
  { "name": "Quotes", "belongs_to": "here", "entities": ["..."] },
  { "name": "Invoices", "belongs_to": "Invoicing", "leaves_here": "invoiced amount on the deal", "entities": ["..."] }
]
```

A feature added later, from a vendor's object list, gets the same
question before anything else is done with it.

**`shared`.** The script hands back every entity that other
domains use too. Take each one alone and answer two questions:

- `owner`: which domain keeps these records, `here` or one of the
  neighbors. Add the domain to `neighbors` when it is missing.
- `same_thing`: `yes` when it is the same thing in that domain, `no`
  when only the word is shared.

```json
{ "name": "Product", "values": "many", "fields": "more", "added_by": "admin", "same_for_all": "yes", "used_elsewhere": "yes", "owner": "Order processing", "same_thing": "yes" }
```

What other domains use as the same thing is a shared entity, never
a list: as list values in this module, every other module would
keep its own copy and they would drift apart. When a neighbor owns
it, this module links to it and does not build it again; the build
reuses the one the instance already has. It is not asked about,
unless the request names it.

## 3. Let the vendors confirm it (`vendors`, `check_vendors`, `from_knowledge`)

Name five to six leading products for the domain in `vendors`,
from what you know: from the market segment the request names;
when it names none, the leaders of the mid-market, the products
companies of about 100 to 1,000 people buy and set up without an
implementation partner. Products the user names to model on are
always in the set.

Then confirm each by search (`check_vendors`) and enter its
official page as `url`. Products get acquired, renamed and shut
down; a dead or renamed product poisons the model. Use the current
name, and replace a product that is gone. When two products share
one owner, keep both only when their models genuinely differ.

Then say what each vendor does (`from_knowledge`). Take one vendor
at a time, from what you know, before any search.

In its `answers`, one word for every core entity the script lists.
It leaves out lists and labels: those are settled by the sort.

| Word | The vendor has it as |
|---|---|
| `own` | an entity of its own |
| `field` | a value or fields on another entity |
| `same as X` | one entity together with core entity X |
| `once` | set up once for everyone |
| `template` | set up in templates that are picked or copied |
| `each` | set up separately each time |
| `no` | nothing: it does not have it |
| `unsure` | you do not know |

Setup entities take `once`, `template`, `each` or `field`; the
others take `own`, `field` or `same as X`.

In its `features`, for every optional feature that belongs here:
`included` (in the basic product), `addon` (an add-on, a higher
plan or a separate product), `no` or `unsure`.

Give your best knowledge; `unsure` is only for what you really do
not know.

```json
{
  "vendors": [
    {
      "name": "Product A",
      "url": "https://...",
      "answers": { "Account": "own", "Contact": "same as Account", "Deal": "own", "Sales stage": "template", "Territory": "own" },
      "features": { "Quotes": "addon", "Sales targets": "included" }
    }
  ]
}
```

## 4. Let search add and check (`object_lists`, `review_details`, `verify`)

**`object_lists`.** For at least three vendors, read the page that
lists the product's objects: the index of its API reference, its
data model page, or its list of modules. Try `llms.txt` on the
product's developer site: it lists every page. Ask for every
object name on the page, not for a summary. Enter them in the
vendor's `objects`, and the page as `objects_url`. Each object is
one of:

- an entity of a feature: enter its name;
- an entity the domain misses, because people in this work create
  records of it: add it to the core feature or to an optional one,
  also a new one, and enter its name. The script then asks what
  every vendor does with it;
- `neighbor`: it belongs to a neighboring system;
- `platform`: user accounts, webhooks, custom fields, notes, files,
  tasks;
- `detail`: a field, a setting or an action.

When no such page can be read, say what you tried in
`no_object_list`.

**`review_details`.** The script hands back every object filed as
a detail. Take each one alone and ask: do the people doing this
work create these as records of their own? Enter the answer in
`details_reviewed`: the entity's name, after adding it to a
feature, or `neighbor`, `platform` or `detail`.

**`verify`.** The script names the few answers that decide
something: the main entity for every vendor, and every vendor that
stands alone against the others. Take them one at a time, each
with its own search: the vendor's name and the words its help or
pricing page would use. Read the official page before you answer,
and enter the result in the vendor's `checked`:

```json
"checked": {
  "Sales stage": { "answer": "template", "url": "https://..." },
  "Quotes": { "searched": "Product A quotes add-on; pricing page, help page on quotes" }
}
```

- The page shows it: `answer` and `url`, also when it is not what
  you knew. It replaces what you knew.
- No page shows it: `searched`, with what you searched and read.
  What you knew stays.

Read official sources only, not review sites, comparison blogs or
feature summaries. Apart from `llms.txt`, never guess an address:
open only addresses from a search result or from a page you read.

## 5. Take the result (`done`)

The script puts it together:

- **The entity list:** the core entities, and the entities of the
  optional features that are recommended. Lists are not in it:
  they become fixed choices on a field and are handed over in
  `lists`.
- **The optional features:** every one is offered to the user, all
  in one question, with its entities and the vendors that include
  it, sell it separately or lack it. One is recommended when every
  vendor includes it.
- **A question:** where vendors handle a core entity in different
  ways. The main entity comes first, then what the request names,
  then the closest splits. The recommended answer is what most
  vendors do. Evenly split, it is the most flexible way for the
  main entity and the one with the fewest entities for the rest.
- **The neighbors:** named to the user as not part of this module,
  with the features that were moved to each and what they leave
  here.
- **The shared entities:** `shared_entities` names each with the
  domain that owns it. Those a neighbor owns are in the entity
  list as links.

It returns `question_count` (the optional features count as one),
`entities_when_recommended`, `features_question`, `questions`,
`lists`, `labels`, `neighbors`, `moved_to_neighbors`,
`shared_entities`, and for the research notes `same_word_elsewhere`,
`kept_as_fields`, `past_the_limit` and
`lists_that_vendors_keep_as_objects`: lists that two or more
vendors keep as an object of their own. They are noted, not
changed.

Take the result as it is: never add, drop or reorder a question,
and never change a recommendation. When something looks wrong, an
entry in the file is wrong: correct it, with a page in `checked`
where it is a vendor's answer, and run the script again.

Entities are called entities everywhere, never records, in
anything the user reads. Check that a name is a term people
actually use; an invented compound no vendor uses is a naming
failure, however logical it reads.

## 6. Draft the entry

- Entities: `entities_when_recommended`, the scope under
  recommended answers. The recommended answer of each decision
  defines this list; an entity a recommended answer removes is not
  in it, an entity it adds is.
- Similar products: the researched products, five is fine. The
  line fixes which products every run follows, the ones the notes
  and decisions were researched against. Trademark names are
  nominative only: similar, never followed, copied or endorsed,
  no logos, and never in marketing bait copy.
- Model notes: facts the build applies, nothing else. A note
  never leaves a choice open, never states what a decision answer
  switches on or off, and holds under every answer. Background is
  not a note.
- Decisions: the optional features first, as one decision that lists
  them, then `questions` in the script's order. Numbered
  questions, lettered answers a, b, c,
  recommended answer first and marked in line. This is the draft's
  form; the message to the user follows the shape in step 7 of
  `SKILL.md`. Each decision
  carries one short facts line of research evidence, which
  products do what, so the question message carries its own
  context when asked one at a time; without it the asking agent
  must invent the facts or leave them out. The line names the
  `vendors` of each answer; when none of them is in
  `confirmed_on_a_page`, it says so. Each answer names
  the entities it adds or removes and the modeling facts it sets.
  When a recommended answer holds only unless the request asks
  otherwise, say so in the mark: "(recommended, unless the prompt
  asks for ...)". A decision the request already answers, in
  either direction, is taken as answered and not asked again; the
  upfront question counts only open decisions. Prompt variations
  and intake answers must answer decisions cleanly or leave them
  open, never half-answer them.

## 7. Review before approval or asking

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
  script's, unchanged, and its `warnings` are in the limits.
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

## 8. Publish or build, then learn

Live path: the short result is shown, the full table offered,
decisions asked, then built. Playbook path: the entry is
approved, generated, pushed, and live files verified
byte-identical to generated output. Either way the result is tested after publishing or
building, and findings that generalize come back into this file
as process rules, not one-file edits.
