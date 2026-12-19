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
- **Research notes**: the lists behind the entry, the other names
  each entity goes by, what was settled and why, and what
  could not be confirmed. For whoever checks the research, never
  for the build.

The research answers one question: what could be done? Which
product does what decides what is recommended, and settles what
they all do the same. A page that does not load never removes a
choice. A thing no page and no object list shows anywhere, and
the request does not name, is dropped at the end and named in
`dropped_no_evidence`: recall alone is not evidence.

## 1. List what could be done

Start from what you know, before any search. Walk through the work
from its first step to its last, in the order people do it, and
list every thing that systems of this kind keep a record of. Add
the parts often sold separately or left out of simple setups, and
everything the request names.

One thing per entry. An order and an invoice are two things, also
when some products use one word or one record for both: that is a
choice, not a reason to list them as one. Use the name most
products use.

Who is responsible for something is a thing, even though the
people are users: the owner of an account, the team on a project.
Not things: notes, comments, tasks, files, user accounts, reports
and custom fields, the platform has them; fields, names of states,
and whether old values are kept, `use-semantius` decides those.

Answer the checklist for every thing, one by one. It asks about
systems of this kind in general, not about one product. "Differs"
needs only some systems that do it another way:

1. **Is it its own record?** Or a value on another record, or the
   same record as another thing? An amount can be a field on the
   order, or entries of their own.
2. **Where is it defined?** Only for what is set up first and then
   used many times, such as stages or scoring criteria: once for
   everyone, in a template that is picked or copied, or separately
   each time? For the work items themselves, such as an order, the
   answer is always "same".

There is no third question. How common a thing is, whether some
systems leave it out, and whether it is core or an optional part
are not judged: the script derives them from evidence. A product
counts for a thing when its object list contains the thing, or a
page confirms the product has it. What most products have is
core. The rest are optional parts, recommended when a fair share
of products have them or they belong to a core thing.

Write everything to one file, `list.json`. The head of
`scripts/rank-decisions.ts` explains every field:

```json
{
  "products": ["Product A", "Product B"],
  "main": "Sales stage",
  "request": { "track our deals": "Deal", "move them to a close": "Sales stage" },
  "things": [
    {
      "name": "Deal", "type": "record",
      "own_record": "same", "defined": "same"
    },
    {
      "name": "Sales stage", "type": "record",
      "own_record": "differs", "defined": "differs",
      "ways": [
        { "is": "once", "label": "one set for everyone", "entities": ["Sales stage"] },
        { "is": "template", "label": "pipelines that a deal picks", "entities": ["Pipeline", "Sales stage"] },
        { "is": "field", "label": "a fixed list", "entities": [] }
      ]
    },
    {
      "name": "Account", "type": "record",
      "own_record": "differs", "defined": "same",
      "ways": [
        { "is": "own", "label": "an account, apart from its contacts", "entities": ["Account"] },
        { "is": "with", "with": "Contact", "label": "one record for account and contact", "entities": [] }
      ]
    },
    {
      "name": "Quote", "type": "record", "part_of": "Deal",
      "own_record": "same", "defined": "same"
    },
    {
      "name": "Contact", "type": "record",
      "own_record": "same", "defined": "same"
    }
  ],
  "object_lists": [
    {
      "product": "Product A",
      "url": "https://...",
      "objects": { "Deal": "Deal", "Deal Stage": "Sales stage", "Webhook": "platform", "Deal Currency": "detail" }
    }
  ],
  "answers": {
    "Sales stage": {
      "Product A": { "known": "once", "way": "template", "url": "https://..." },
      "Product B": { "known": "once", "searched": "Product B sales stages one set or per pipeline; help center, page on stages" }
    }
  }
}
```

- `main` is the one thing the user's goal turns on: the sales
  stages in a CRM, the approval steps in purchasing.
- `request` covers the request word by word: what is tracked, what
  is known about it, who is involved, and what is decided.
- `ways` holds every way that is really used, the usual one first.
  `entities` in a way is optional: left out, the script works it
  out from the way and the thing's name. Name it only when the way
  needs more than that, as the template way above needs both the
  pipeline and the stage.
- `object_lists` is filled in step 2, `answers` as described next.

Pick the products now (step 2 says which) and, before any search,
run `bun scripts/rank-decisions.ts list.json`, the script from the
skill's directory. It refuses a list with errors and names them
all. Then it returns `from_knowledge`: one question for each
product and thing the user may be asked about. Answer all of them
from what you know and enter it in `known`. Give your best
knowledge; `unsure` is only for what you really do not know. Search
corrects it later, so it does not have to be certain.

## 2. Let search add what is missing

Pick five to six leading products for the domain, from the market
segment the request names; when it names none, take the leaders of
the mid-market, the products companies of about 100 to 1,000 people
buy and set up without an implementation partner. Products the
user names to model on are always in the set.

Verify each vendor and product still exists under that name.
Products get acquired, renamed and shut down; a dead or renamed
product poisons the model, and a stale vendor list is a finding,
not a source. When two products share one owner, keep both only
when their models genuinely differ; shared ownership costs
ownership variety, not modeling variety.

For at least three of them, read the page that lists the product's
objects: the index of its API reference, its data model page, or
its list of modules. Try `llms.txt` on the product's developer
site: it lists every page. Ask for every object name on the page,
not for a summary. Enter them in `object_lists` and say which thing
each belongs to. An object that fits none is a thing the list
misses: add it and answer the checklist for it.

Search only adds things and ways. It never removes one, and a page
that cannot be read changes nothing. The one removal is at the
end: a thing with no evidence anywhere, not named in the request
and not the main thing, is dropped and named in
`dropped_no_evidence`.

Read official sources only, not review sites, comparison blogs or
feature summaries, and keep the URL. Apart from `llms.txt`, never
guess an address: open only addresses from a search result or from
a page you read, such as the product's page index.

## 3. Let the script pick the questions

Run the script again after step 2, and after every change:

1. **`from_knowledge`**: again for things search has added. Answer
   them as in step 1.
2. **`look_up`**: the answers no page has confirmed yet, the ones
   that could change a recommendation first. Take them one at a
   time, each with its own search: the product's name and the words
   its help page would use, once for the way you know and once for
   the other way. Read the official page before you answer.
   - The page shows it: enter the `way` it shows, also when it is
     not what you knew, and the page's `url`.
   - No page shows it: say in `searched` what you searched and
     read. What you knew stays and counts as not confirmed.

   An answer without `url` or `searched` stays open, and the script
   asks for it again.
3. **`done`**: the result.
   - `question_count`: how many decisions the user is asked, with
     the optional parts counted as one.
   - `entities_when_recommended`: the entity list.
   - `parts_question`: the optional parts, all in one question.
     Core and part come from evidence, not judgment: what most
     products have is core, the rest are parts. A part is
     recommended when a fair share of products have it, or it
     belongs to a core thing.
   - `questions`: how something should be modeled, most important
     first. The recommended answer is what most products do. Evenly
     split, it is the most flexible way for the main thing and the
     one with the fewest entities for the rest.
   - `settled_facts`: every product is confirmed on a page, and all
     that have it do the same. Not asked, but shown to the user in
     the overview as settled, with the products.
   - `past_the_limit`: choices settled without asking because the
     question cap was reached. Each shows its evidence, which
     products a page confirms for each way and whether the
     products are evenly split, so a settled choice is visible,
     not silent.
   - `parts_not_offered`, `dropped_no_evidence`: named to the user
     in one line each. Dropped things had no evidence anywhere:
     not in an object list, not confirmed on a page, not named in
     the request.

Take the result as it is: never add, drop or reorder a question,
and never change a recommendation. When something looks wrong, an
entry in the list is wrong: correct it and run the script again.

Entities are called entities everywhere, never records, in
anything the user reads. Check that a name is a term people
actually use; an invented compound no vendor uses is a naming
failure, however logical it reads.

## 4. Draft the entry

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
  must invent the facts or leave them out. It names only products
  in `products_confirmed`; when there are none, it says what is
  usual and that no product page confirmed it. Each answer names
  the entities it adds or removes and the modeling facts it sets.
  When a recommended answer holds only unless the request asks
  otherwise, say so in the mark: "(recommended, unless the prompt
  asks for ...)". A decision the request already answers, in
  either direction, is taken as answered and not asked again; the
  upfront question counts only open decisions. Prompt variations
  and intake answers must answer decisions cleanly or leave them
  open, never half-answer them.

## 5. Review before approval or asking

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

## 6. Publish or build, then learn

Live path: the short result is shown, the full table offered,
decisions asked, then built. Playbook path: the entry is
approved, generated, pushed, and live files verified
byte-identical to generated output. Either way the result is tested after publishing or
building, and findings that generalize come back into this file
as process rules, not one-file edits.
