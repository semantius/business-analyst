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
  entity goes by, what was left out and why, and what could not be
  confirmed. For whoever checks the research, never for the build.

The research rests on what you know about the leading products,
one small fact at a time. Search adds what you missed and checks
the few facts that decide something. A script does all the
counting, so the same facts always give the same result. A page
that does not load never removes anything.

Everything goes into one file, `research.json`. After every step,
run `bun scripts/research.ts research.json`, the script from the
skill's directory. It refuses a file with errors and names them
all; otherwise its `status` is the next step. The head of the
script explains every field.

## 1. List the entities (`entities`)

Start from what you know, before any search. Walk through the work
from its first step to its last, in the order people do it, and
list every thing that systems of this kind keep. Add the parts
often sold separately or left out of simple setups, and everything
the request names.

One thing per entry. An order and an invoice are two entities,
also when some products use one word or one entity for both: the
vendors' answers show that later. Use the name most products use.

Who is responsible for something is an entity, even though the
people are users: the owner of an account, the team on a project.
Not entities: notes, comments, tasks, files, user accounts,
reports and custom fields, the platform has them; fields, names of
states, and whether old values are kept, `use-semantius` decides
those.

```json
{
  "request": { "track our deals": "Deal", "move them to a close": "Sales stage" },
  "main": "Sales stage",
  "entities": [
    { "name": "Account", "type": "record" },
    { "name": "Contact", "type": "record" },
    { "name": "Deal", "type": "record" },
    { "name": "Sales stage", "type": "record", "setup": true, "template_name": "Pipeline", "ways": ["once", "template"] },
    { "name": "Quote", "type": "record", "part_of": "Deal" },
    { "name": "Lost reason", "type": "list" }
  ]
}
```

- `type`: `record`, or `list` for a short list of values other
  entities pick from: reasons, sources, categories.
- `setup`: true for what is set up first and then used many times:
  stages, scoring criteria, question sets. `template_name` is what
  a reusable set of them is called.
- `part_of`: the entity it makes no sense without.
- `request` covers the request word by word: what is tracked, what
  is known about it, who is involved, and what is decided.
- `main` is the one entity the user's goal turns on: the sales
  stages in a CRM, the approval steps in purchasing.
- `ways`: only for the main entity (at least two) and for what the
  request names: the ways systems of this kind really handle it,
  in the words of step 2. They make sure the user is asked about
  it, whatever the vendors turn out to do.

## 2. Name the vendors and say what each does (`vendors`, `check_vendors`, `from_knowledge`)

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
at a time and answer every entity for it with one word, from what
you know, before any search:

| Word | The vendor has it as |
|---|---|
| `own` | an entity of its own |
| `field` | a value or fields on another entity |
| `same as X` | one entity together with entity X |
| `once` | set up once for everyone |
| `template` | set up in templates that are picked or copied |
| `each` | set up separately each time |
| `addon` | only an add-on, a higher plan or a separate product |
| `no` | nothing: it does not have it |
| `unsure` | you do not know |

Setup entities take `once`, `template`, `each` or `field`; the
others take `own`, `field` or `same as X`. Give your best
knowledge; `unsure` is only for what you really do not know.

```json
{
  "vendors": [
    {
      "name": "Product A",
      "url": "https://...",
      "answers": { "Account": "own", "Contact": "same as Account", "Deal": "own", "Sales stage": "template", "Quote": "addon", "Lost reason": "field" }
    }
  ]
}
```

## 3. Let search add and check (`object_lists`, `verify`)

**`object_lists`.** For at least three vendors, read the page that
lists the product's objects: the index of its API reference, its
data model page, or its list of modules. Try `llms.txt` on the
product's developer site: it lists every page. Ask for every
object name on the page, not for a summary. Enter them in the
vendor's `objects`, each with the entity it belongs to, or
`platform` or `detail`, and the page as `objects_url`. An object
that fits no entity is an entity the list misses: add it to
`entities`, and the script asks what every vendor does with it.
When no such page can be read, say what you tried in
`no_object_list`.

**`verify`.** The script names the few answers that decide
something: the main entity for every vendor, and every vendor that
stands alone against the others. Take them one at a time, each
with its own search: the vendor's name and the words its help page
would use. Read the official page before you answer, and enter the
result in the vendor's `checked`:

```json
"checked": {
  "Sales stage": { "answer": "template", "url": "https://..." },
  "Quote": { "searched": "Product A quotes add-on; pricing page, help page on quotes" }
}
```

- The page shows it: `answer` and `url`, also when it is not what
  you knew. It replaces what you knew.
- No page shows it: `searched`, with what you searched and read.
  What you knew stays.

Read official sources only, not review sites, comparison blogs or
feature summaries. Apart from `llms.txt`, never guess an address:
open only addresses from a search result or from a page you read.

## 4. Take the result (`done`)

The script counts what the vendors do:

- **In the entity list:** what every vendor has as standard, what
  the request names, and the main entity.
- **An optional part:** what some vendors lack or sell separately.
  The user is asked which ones they want, all in one question.
  One is recommended when only a single vendor lacks it.
- **Left out:** what fewer than two vendors have.
- **A question:** where vendors handle an entity in different
  ways. The main entity comes first, then what the request names,
  then the closest splits. The recommended answer is what most
  vendors do. Evenly split, it is the most flexible way for the
  main entity and the one with the fewest entities for the rest.

It returns:

- `question_count`: how many decisions the user is asked, with the
  optional parts counted as one.
- `entities_when_recommended`: the entity list.
- `parts_question`: the optional parts, with the vendors that have
  each.
- `questions`: each with its answers, the entities an answer needs,
  and the vendors that do it that way.
- `kept_as_fields`, `left_out`, `past_the_limit`,
  `parts_not_offered`: for the research notes; the last three are
  named to the user in one line each.

Take the result as it is: never add, drop or reorder a question,
and never change a recommendation. When something looks wrong, an
answer in the file is wrong: correct it, with a page in `checked`,
and run the script again.

Entities are called entities everywhere, never records, in
anything the user reads. Check that a name is a term people
actually use; an invented compound no vendor uses is a naming
failure, however logical it reads.

## 5. Draft the entry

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
- Decisions: the optional parts first, as one decision that lists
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

## 6. Review before approval or asking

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

## 7. Publish or build, then learn

Live path: the short result is shown, the full table offered,
decisions asked, then built. Playbook path: the entry is
approved, generated, pushed, and live files verified
byte-identical to generated output. Either way the result is tested after publishing or
building, and findings that generalize come back into this file
as process rules, not one-file edits.
