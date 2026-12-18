# Business Analyst

Free line-of-business (LOB) system skill: give it to Meta Muse, Grok Bot or Claude Code and your agent researches the leading products, asks you the decisions where they diverge, and builds your system for you.

Need a system for your department, but no ready-made template covers it? Your agent does the business analyst work first: it checks five to six leading products from their official pages, separates what they agree on from where they diverge, and asks you only the diverging decisions. Then it builds the system as a module on [Semantius](https://www.semantius.com), the agent-first operational data platform (free tier, or self-host it and keep your data). No per-seat license, no vendor lock-in: the records, rules and permissions are yours.

## What you get

A working module modeled on how the leading products in your domain actually work, not on a guessed shape. Where implementations diverge, your agent asks you to decide; if a module like this already exists on your instance, it extends it instead of rebuilding. The full research table with sources is yours to check before anything is built.

For domains with a ready-made playbook (for example [ATS](https://github.com/semantius/ats-playbook), [APM](https://github.com/semantius/apm-playbook), [SMP](https://github.com/semantius/smp-playbook)), your agent hands over to the playbook instead of researching again.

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

Your agent asks what you need and whether you know similar products, researches the leading products, shows you the entities and the decisions, then builds it. Research takes minutes, not seconds. You need a Semantius instance; the free tier is enough to start.

## License

MIT
