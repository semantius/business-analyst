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
- **Decisions**: the places where implementations genuinely
  diverge, each answer naming the entities it adds or removes,
  recommended answer first.

## 1. Research the leading products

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

Read official product and documentation pages only, not review
sites, comparison blogs or feature summaries. Keep the source URL
for every claim. What official pages do not establish is "not
established in the pages checked", never absence.

## 2. Build the entity table

Candidate entities as rows, products as columns. Each cell: what
that product actually has, under its own name for it, with
inference marked as inference. Include the catalog or request
entity hints as rows to be judged, not trusted: hints regularly
contain status-as-entity, report views, domain prefixes and
invented entities.

Read the table three ways:

- **Common core**: entities most products keep, whatever each
  calls them. These become the entity list. One product's extra
  is not core; the mechanism the user's goal turns on is kept
  even when only one product has it.
- **Fake entities**: statuses, report views, computed totals and
  configuration dressed up as entities. A status is a field, a
  map or score is a view or a computed value, a total is
  computed, never entered, version history is not a peer entity.
- **Genuine divergences**: places where products model the same
  thing differently in a way that changes the entity list. These
  become the decisions, nothing else does. A divergence in fields
  or names only is not a decision.

Entities are called entities everywhere, never records. Check that
a name is a term people actually use; an invented compound no
vendor uses is a naming failure, however logical it reads.

## 3. Draft the entry

- Entities: the common core, the scope under recommended answers.
  The recommended answer of each decision defines this list; an
  entity a recommended answer removes is not in it, an entity it
  adds is.
- Similar products: the researched products, five is fine. The
  line fixes which products every run follows, the ones the notes
  and decisions were researched against. Trademark names are
  nominative only: similar, never followed, copied or endorsed,
  no logos, and never in marketing bait copy.
- Model notes: facts the build applies, nothing else. A note
  never leaves a choice open, never states what a decision answer
  switches on or off, and holds under every answer. Background is
  not a note.
- Decisions: numbered questions, lettered answers a, b, c,
  recommended answer first and marked in line. Each decision
  carries one short facts line of research evidence, which
  products do what, so the question message carries its own
  context when asked one at a time; without it the asking agent
  must invent the facts or leave them out. Each answer names
  the entities it adds or removes and the modeling facts it sets.
  When a recommended answer holds only unless the request asks
  otherwise, say so in the mark: "(recommended, unless the prompt
  asks for ...)". A decision the request already answers, in
  either direction, is taken as answered and not asked again; the
  upfront question counts only open decisions. Prompt variations
  and intake answers must answer decisions cleanly or leave them
  open, never half-answer them.

## 4. Review before approval or asking

- A note never contradicts its decision and never leaves a choice
  open.
- An answer never adds an entity duplicating one already listed;
  it says what the new entity replaces or how it relates.
- Two answers giving the same entities, relationships and facts
  under different names are a naming choice, not a decision.
  Check answers against each other, not only against the list.
- No silently chosen defaults: every default is a recommended
  answer, visible and reversible.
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

## 5. Publish or build, then learn

Live path: the short result is shown, the full table offered,
decisions asked, then built. Playbook path: the entry is
approved, generated, pushed, and live files verified
byte-identical to generated output. Either way the result is tested after publishing or
building, and findings that generalize come back into this file
as process rules, not one-file edits.
