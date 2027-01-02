# Business Analyst

Build a complete line-of-business (LOB) application for any domain, from A like Applicant Tracking (ATS) to Z like Zero-Based Budgeting (ZBB).

Business Analyst is a free skill for Meta Muse, Grok Bot, Claude Code and other AI agents. Tell your agent what your team needs to track or manage. It works out what the application should include, asks which optional features you want, and builds it on [Semantius](https://www.semantius.com), the agent-first application platform. It works with Semantius Cloud and with self-hosted Semantius.

## What you get

A working application, built as a module in Semantius:

- **Entities and fields:** the records you keep and the details of each one
- **Relationships:** how those records belong together
- **Roles and permissions:** who can see and change what
- **Business logic rules:** the checks and conditions your process depends on

For example, an applicant tracking system covers job postings, interviews, scorecards and offers. Background checks and employee referrals are optional features you can add.

## Install

Instruct your agent to install the skill. Give this to your always-on agent (like Meta Muse or Grok Bot), or to one of the [20+ coding agents](https://www.skills.sh/agent) that support skills (like Claude Code):

```
Install the business-analyst skill from github.com/semantius/business-analyst
```

You need a Semantius instance, in the cloud or self-hosted. The skill also uses the use-semantius skill, the Semantius CLI and [Bun](https://bun.sh). Your agent checks for them first and offers to install what is missing.

![](https://um2.us/p/2AtMQ4Ago)

## Then instruct your agent

Say what you need the application to do, and name similar products if you know any. You can ask for a lot or a little:

**A whole domain**

```
We need a system to track every vehicle in our fleet, its maintenance
and its drivers. Build my Fleet Management module with Semantius.
```

**A point solution**, one focused product

```
Build a visitor management module with Semantius, similar to Envoy
Visitors, to sign in the guests at our front desk.
```

**A narrow job**, often a spreadsheet today

```
I want to know which laptop is assigned to which employee. Build it
with Semantius.
```

**A job to be done**, even if no software category exists for it

```
We are retiring a product and need to shut it down properly: notify
customers, end contracts, archive the data. Build it with Semantius.
```

## How it works

1. **It understands the request.** You may need one narrow job, a whole system, or several systems in one. If you ask for something narrow, such as tracking applicants, your agent explains what a whole system would add and builds only the narrow job unless you want more.
2. **It looks at leading products.** Many domains are already researched, so your agent starts from that research in seconds. It researches the others from official product pages, which takes a few minutes. If part of your work fits no known domain, it asks you what has to be recorded.
3. **You choose the features.** It separates what most organizations use from what only some do, and asks which optional features to include.
4. **It builds the application.** You confirm the list of entities first. If your Semantius instance already has a module like this, your agent extends it instead of building a second one.

When your agent researches a domain itself, you can check the full results with their sources before anything is built.

## Use it with people, software and agents

- **People** use the Semantius app, a web app with forms and grids generated from your data model. It is included in Semantius Cloud and in self-hosted Semantius.
- **Other software** uses the REST API, which is compatible with [PostgREST](https://postgrest.org).
- **AI agents** use the [Semantius CLI](https://github.com/semantius/semantius-cli) and skills.

## Cloud or self-hosted

- **Semantius Cloud:** start on the [free tier](https://www.semantius.com/pricing), with no server to run.
- **Self-hosted:** run Semantius [on your own server](https://www.semantius.com/docs/self-hosted) and keep your data there.

No per-seat license and no vendor lock-in: self-hosted Semantius is free and open source, and the records, rules and permissions are yours.

## License

MIT
