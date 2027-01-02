# Business Analyst

Free skill for building line-of-business (LOB) applications: give it to Meta Muse, Grok Bot or Claude Code and your agent classifies the request, researches the right product evidence, asks you which features to include, and builds your application for you.

Need a system for your department? Your agent does the business analyst work first. It finds the business domains your request covers: one, several, only a part of one, or none. Many domains are already researched in depth, so your agent starts from that research in seconds. For the others, and for work the existing research does not cover, it checks the leading products from their official pages. It asks you about work no known domain covers, combines the results into one application, separates what most organizations use from what only some do, and asks you which of those features to include. Then it builds the application as a module on [Semantius](https://www.semantius.com), the agent-first application platform (free tier, or self-host it and keep your data). No per-seat license, no vendor lock-in: the records, rules and permissions are yours.

## What you get

A working business application, built as a module in Semantius and modeled on your process and the right product evidence, not on a guessed shape. A narrow request such as track applicants gets a plain explanation of the wider ATS scope, while only the narrow job is modeled until you choose wider scope. Features not every organization uses are yours to choose; if a module like this already exists on your instance, it extends it instead of rebuilding. When your agent researches a domain itself, the full research table with sources is yours to check before anything is built.

## Install

Instruct your agent to install the skill. Give this to your always-on agent (like Meta Muse or Grok Bot), or to one of the [20+ coding agents](https://www.skills.sh/agent) that support skills (like Claude Code):

```
Install the business-analyst skill from github.com/semantius/business-analyst
```

## Then instruct your agent

After installation, instruct your agent to build the module. Say what you need it to do, and name similar products if you know any:

```
We need a system to track every vehicle in our fleet, its maintenance
and its drivers. Build my Fleet Management module with Semantius.
```

Your agent asks what you need, uses existing research or researches the right evidence for the scenario, shows you the entities, asks which features to include, then builds it. New research takes minutes, existing research seconds. You need a Semantius instance; the free tier is enough to start.

## License

MIT
