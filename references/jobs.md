# Jobs: from a request to its domains

This file is not used when the request names one system and
nothing beyond it, such as "build me an ATS": that is one domain, with
existing research (`references/existing-research.md`) or researched
with `references/research-process.md` alone. "Build me an ATS with
payroll" uses this file.

## 1. Find the domains

1. List the parts of the job, in the user's words.
2. A part belongs to the domain whose leading products mostly
   include it. A smaller task of the same team on the same records
   stays with its main domain. In doubt, fewer domains.
3. Two domains get their own runs only when their work has its own
   records and process; the same team may do both. The same team on
   the same records is one domain.
4. Work that only needs a reference to a record kept elsewhere, such
   as which contract to end, is a neighboring domain and gets no
   research.
5. A part is uncovered when you know no category for it. Do not
   search for one at this point.

The main domain is the one the outcome of the request belongs to.
There is one module for the whole job. When a module for the job, or
for one of its domains, exists already, it is extended.

| Domains | Uncovered part | Research | Combine |
|---|---|---|---|
| 1 | no | one run | no |
| 1 | yes | one run; the part is added as features from the user's answer | no |
| 2 or more | no | one run per domain, vendor research one after the other | yes |
| 2 or more | yes | the same; the part goes into the main domain's run | yes |
| 0 | all of it | one run without vendors, scenario `no_domain` | no |

Then look for existing research, domain by domain
(`references/existing-research.md`). A domain that uses it has no run:
its extracted result takes the place of the run's result. Only the
others are researched, and as soon as there are two results or more,
they are combined.

## 2. A part no domain covers

Ask one question about it in the intake message, and only when the
request leaves it open: what must be recorded, and, if the work
ends, what shows it is finished? Its label is Details, when the
message asks something else too.

Do not ask about everyday work such as tasks. You know what is
recorded: who does it, until when and whether it is done. Say that in
the message, so the user can correct it.

- The answer counts as named by the user: it goes into `named.json`
  for the filter.
- Write the part with `memory_features` and `memory_entities`, before
  any vendor search. In a subset run its features have `subset_scope`
  `narrow`.
- When the main domain uses existing research, there is no run to put
  the part in. It gets a short run of its own with the scenario
  `no_domain`, and both results are combined. The same holds for work
  the existing research of a domain does not have, when looking it up on
  its own found nothing and no software is made for it.
- Without an answer, mark it as assumed: its `boundary_facts` have
  `evidence_status` `assumed`, a `no_domain` run has the
  `assumption`, and a line in the filter's `limits` says so, for the
  overview.
- It gets no vendor and no packaging search. Its legal duties are
  checked like all others.

## 3. The order of the work

Your own knowledge comes before any vendor research, for the whole
job, so the vendor pages of one domain do not color the model of the
next:

1. Find the domains, and which of them use existing research. What
   that research has is not copied into the memory of a run.
2. Write the memory sections of every run, `scenario` to
   `memory_vendors`, each run in a `research.json` of its own.
3. Only then do the vendor research and the rest of each run, one
   domain after the other.
4. Last, do one search for each uncovered part: does it really have
   no category? When there is one, the overview says so, through the
   filter's `limits`. Do not change the model for it.

## 4. A run for one of several domains

Each run follows `references/research-process.md`, with these points:

- `request.text` is the complete request. `request.named` and
  `inputs` hold only the names that belong to this domain.
- `segment` is copied word for word into every run. Beside existing
  research its country is written "United States".
- A domain the request covers only in part is a
  `subset_of_saas_domain` with `scope_answer` `narrow_only`: the scope
  question is asked once, for the whole job, in the intake.
- The other domains of the job are in `neighboring_domains`, under
  exactly the name they have as `domain` in `combine.json`, and their
  `boundary_facts` have `separate_process` true.

## 5. Combine

With two or more domains, put the results together before the filter.
This needs no research. Write `combine.json` and run
`bun scripts/combine.ts combine.json result.json` from the skill's
directory:

```json
{
  "runs": [
    { "domain": "Recruiting", "path": "recruiting/result.json" },
    { "domain": "Payroll", "path": "payroll/result.json" }
  ],
  "same": [
    { "what": "entity", "name": "Employee", "in": { "Recruiting": "Hired Person", "Payroll": "Employee" } }
  ],
  "different": [
    { "what": "entity", "name": "Document", "becomes": { "Recruiting": "Applicant Document", "Payroll": "Pay Document" } }
  ],
  "links": [
    { "from": "Applicant", "to": "Employee", "how": "A hired applicant becomes an employee." }
  ]
}
```

Before you write it, read the features and entities of all results
side by side, those of every level except `cut`. For existing research
`bun scripts/overview.ts` prints them, after the filter ran on that
result alone. Enter in `same` every
pair that is one thing under two names, such as Accounts and Customers
or Assets and Hardware Assets, and the features that do the same job.
The script finds only equal names, so what is missed here is built
twice.

- `runs`: the main domain first. A `path` starts at the folder of
  `combine.json`.
- `same`: one thing several domains have, with its `name` in the
  combined result and, in `in`, the name each domain has for it.
  `what` is `feature` or `entity`; a list is an `entity` here.
- `different`: one name for different things, with the new name in
  each domain that changes it.
- `links`: how an entity or list in one domain leads to one in
  another, under the names in the combined result.

The script stops when a run is incomplete, has no verified vendor
(except a `no_domain` run beside existing research) or is for another
segment (existing research only for another country), when two runs use the same name and
`combine.json` does not say `same` or `different`, and when a link
names something the combined result does not have. A shared reference
entity both runs have marked is joined without an entry. The other
domains of the job are no longer neighbors, and no boundary question
is asked about them. Existing research can name one of them otherwise,
such as Customer Support for Customer Service Management: leave it out
of the overview yourself.

The combined `result.json` goes to the filter like the result of one
run. Each domain has its own common and also available features; the
user still gets one message for each of the two lists, with the
features of all domains. In `named.json`, `is` is the name after
combining. Show the `links` of the result in the overview, one short
line each, and hand them to the build.
