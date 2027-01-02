# Existing research

Many domains are researched already: five runs each, merged and
judged. That is better than one run made now, and it takes seconds
instead of minutes. Use it for every domain it fits, and research the
rest. A wrong domain is worse than a few minutes of research.

Do sections 1 to 3 before you write any part of the intake message.
They send nothing to the user.

## 1. Expect first

Write down the domains you expect for the request before you ask for
any. When the request names one system, that is the list. Otherwise
find them with `references/jobs.md`, section 1. Your list decides which domains there
are. An answer seen first is easily believed.

When the request names a country other than the United States, skip the
rest of this file: laws, words and some features would be wrong.
Research every domain. A city, a currency or a law of another country
names it too, such as "our office in Manchester" or "prices in euros".

## 2. Look up

From this skill's directory, with a new folder for each job:

`bun scripts/find-domain.ts "<the request>" <folder>/found.json`

Send only the words about the work, without the names of people or of
the user's company: every request is logged. Names of products can
stay, they say what is meant.

For each domain you expect that is not in the answer, also not under
another name, ask once more with the usual name of that domain alone,
such as "IT service management" for a request that says help desk. Use
the same file. The same wrong domain can come back: judge it like the
first time.

When it says "nothing found" or "not available", research the domain.
Do not tell the user.

## 3. Judge every domain found

The percent says nothing about the fit: two domains of one request
share it, and a wrong domain can have 100. Judge by what is printed.

**First: the same work, for the same kind of business?** Use the domain
only when both are true. In doubt, research.

| Request | Found | Why not |
|---|---|---|
| hotel front desk | Vacation Rental Management | another kind of business |
| church members and donations | Customer Relationship Management | another kind of work: it follows up sales, and has no donations |
| recruiting for a staffing agency | Applicant Tracking System | an agency places people with its clients, an employer hires for itself |
| run payroll | Human Capital Management | its line "other domains, not in it" names payroll |

The line "other domains, not in it" always wins: work it names is
another domain, also when a feature on request has the same name. An HR
system with payroll is Human Capital Management, and payroll looked up
or researched on its own.

A domain under another name than you expected can be the same: "help
desk for our customers" is Customer Service Management. A domain that
is found but not needed for the request is ignored. When two domains
found do the same work, such as Task Management and Work Management,
use the one that fits better, never both.

A product the request names counts too: "an ATS like Bullhorn" means
staffing agency software, because Bullhorn is made for agencies. When
only the product says so, write in the intake what it is made for, so
the user can correct it.

**Then: is all the named work there?** Find the feature for every part
of the work the request names, in any of the four levels. When no
feature name fits, search the entities in `found.json` for it before you
call it missing.

| The named work is | Do this |
|---|---|
| core, common or also available | use the domain |
| on request, such as boarding in a vet clinic | use the domain; the work becomes core because it is named |
| on request, but it is the main work, and there is software made only for it, such as Deputy for shift scheduling | research it as its own domain |
| missing | look it up on its own, as in section 2, before anything else |

What was missing and then looked up on its own:

- Found, and it fits: use both domains. Take only the features the
  request names from the second one (`--only`, section 5) and combine.
  Tasks in an agency system come from Task Management this way.
- Not found, but there is software for it, such as grant management:
  research it and combine.
- Not found, and no software is made for it, such as who gets a
  thank-you gift for a referral: a short run for this part
  (`references/jobs.md`, section 2).
- It was the main work of the request: then the first domain was the
  wrong one. Research the main work.

Not missing, and no reason for research:

- What only needs a field, a report or an alert: `use-semantius` adds it.
- What exchanges data with another system or runs by itself, such as
  posting jobs to Indeed or a calendar sync. It is an automation and not
  part of the build. It goes into `named.json` as `not_built`, "an
  automation, to set up after the build", and the intake says the same,
  so it does not promise it.

Write the decision down, one line for each expected domain: the domain
found or none, the same work and business or not, the feature for each
part of the named work, and "use" or "research".

## 4. The intake, and after the reply

- No product question for a domain with existing research. The first
  line says what the module is based on: "based on leading products
  such as" and three of the products, with several domains two of
  each.
- A word that can mean two domains, such as grants an organization gets
  or grants it gives, is a question in the intake, labeled Details.
- The scope question for a narrow job stays. The features printed tell
  you what the whole system covers.
- A product the request names that is not in the list, for the same kind
  of business: say in the message that it was not among the products
  checked. When the user wants the module modeled on it, research the
  domain with it.
- When the reply changes the country, names more work or names a
  product, judge again:
  - Another country: research.
  - More work: the second test of section 3.
  - A product that is in the list changes nothing. One that serves
    another kind of business, such as an agency product for an
    employer's request, means another domain: research it with that
    product. Any other product goes into the filter's `limits`: it was
    not checked, unless the user wants the module modeled on it.
- A size the user names changes nothing, except a line in `limits` when
  it is outside 100 to 1,000 employees: the features were rated for
  organizations of that size.

## 5. Extract

One result for each domain that is used:

`bun scripts/find-domain.ts --extract <DOMAIN> <folder>/found.json <folder>/<domain>/result.json`

For a narrow job, and for selected parts of a system, take only the
features the job needs, whatever their level:

`... --only "<Feature A>,<Feature B>" --with "<Entity A>,<Entity B>"`

The script names the core entities this leaves out. Read them: a job
cannot do without the people or things its records are about. Time off
requests need Employees. Run it again and add those with `--with`. What
the user asked for stays in `named.json`, so it is core. Features that
are on request in the whole system are offered when you take them here:
take those that belong to the job.

When the user chooses the whole system later, extract it again without
`--only` and run the filter again. No new research is needed.

With one domain this result goes to the filter. With more, or with a
run for the rest, combine first (`references/jobs.md`, section 5).

The results are long. Do not read them: the lines the scripts print and
`scripts/overview.ts` have what you need. To compare two domains before
combining, run the filter on each and print both overviews.

## 6. What it has and what it does not have

- The features have a `level`, decided by five runs and a judge. They
  are not reviewed again and not listed in `filter.json`. Only what the
  request names changes a level.
- `job` is the text for the user. Where it is null, write it in a few
  words from the name of the feature and its entities.
- `notes` are model notes already, also those the law asks for. They
  go to the build as they are. When an entity has a new name after
  combining, use the new name.
- There are no scores, sources, obligations or completeness, and the
  bands of entities and lists are null. Do not fill them in and do not
  mention them. `use-semantius` decides what the bands would have told
  it.
- `cut` features are on request: not offered, but the overview names a
  few in one line.
