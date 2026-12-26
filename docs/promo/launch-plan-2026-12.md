# Launch plan — getting Maximus in front of agents and developers

*Written 2026-12-25. Nothing here has been posted or submitted. Every public step waits for the owner's go.*

## Where we are

| Signal | Value on 2026-12-25 |
|---|---|
| Stars / forks / watchers | 1 / 1 / 0 |
| Visitors in GitHub's traffic window | 11 |
| Clones in the same window | 412, from 186 cloners (many may be automated) |
| Releases | 0 |
| Social preview image | none uploaded |
| Listed on skills.sh | no |

The problem is not the conversion rate. Almost nobody has seen the repo. But the launch only works once, so the page has to be ready first.

## Launch audit

Scored by hand with the `launch-audit` checklist from [karix-ai/launch-skills](https://github.com/karix-ai/launch-skills) (MIT). The score is that project's judgment, not a measurement.

| Area | Before this PR | After this PR | What is left |
|---|---|---|---|
| README (40) | 2 | 30 | A short demo recording (10) |
| Repo signals (30) | 11 | 11 | Description, topics trimmed to 10, first release, social image, three starter issues |
| Launch assets (30) | 0 | 8 | Owner-written Hacker News text, demo file, subreddit posts, chosen slot |
| Total | 13 | 49 | Its rule: under 50, do not launch |

## Reaching agents

Agents find skills through install commands and registries, not through posts.

| Channel | Status | Action |
|---|---|---|
| `npx skills` | Works today | Now in the README. [skills.sh](https://skills.sh/docs/faq) lists a repo by itself once people install from it. There is no form, and it should never be gamed with our own installs. |
| Claude Code plugin marketplace | Added in this PR | `/plugin install maximus --marketplace MacroTechTitan/MaximusAI` |
| Anthropic's plugin directory | Open | Submission needs a paid claude.ai plan ([docs](https://code.claude.com/docs/en/plugins/publish)). |
| ClawHub (OpenClaw) | Owner decision | Everything published there is released as [MIT-0](https://clawdocs.org/guides/clawhub), which drops the attribution our MIT license asks for. Start with one skill, not 64. |
| AI answers | Partly done | The homepage and blog need the pending Lovable paste before there is anything current to cite. |

## Reaching developers

Lists with rules we meet today, checked 2026-12-25:

| List | Rule | Entry |
|---|---|---|
| [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code/blob/main/CONTRIBUTING.md) | 14 days old and active. One item. **A person must submit it through the web form.** No PR, no command line. | Owner submits. Text below. |
| [awesome-agent-skills-security](https://github.com/LLMSecurity/awesome-agent-skills-security/blob/main/CONTRIBUTING.md) | Open source, commits in the last 6 months. No marketing. | The skill intake scanner |
| [skillmatic-ai/awesome-agent-skills](https://github.com/skillmatic-ai/awesome-agent-skills/blob/main/CONTRIBUTING.md) | Relevant, valid link, no duplicate | The repo |

Lists to leave until later. Submitting early means a rejection on record:

| List | Needs |
|---|---|
| [heilcheng/awesome-agent-skills](https://github.com/heilcheng/awesome-agent-skills/blob/main/CONTRIBUTING.md) | 20 stars |
| [JackyST0/awesome-agent-skills](https://github.com/JackyST0/awesome-agent-skills/blob/main/CONTRIBUTING.md) | 512 stars |
| [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills/blob/main/CONTRIBUTING.md) | Real community use; new skills are declined |

## What to lead with

Not "64 skills". Hacker News says lists and reading material [cannot be a Show HN](https://news.ycombinator.com/showhn.html); it has to be something people can run. The strongest runnable piece is the skill intake scanner: one file, no dependencies, and it answers a question people already have, which is "is this skill safe to install?". The other 63 are what they find when they click through.

The scanner sits in the incubator today. Promote `maximus-agent-skill-vetting` to core before launch, through the usual human review, so the lead item is not labeled experimental.

## Order of work

1. **Merge the open stack**, then paste the homepage and blog blocks once.
2. **Finish the page.** Repo description, topics, first release, social image, three starter issues, a demo under 20 seconds.
3. **Promote the scanner** to core and test it on at least 20 public skill repos. Publish the counts, including false alarms.
4. **Warm up the accounts.** Hacker News may restrict Show HN from new accounts, and large subreddits remove posts from empty ones. A week of useful comments comes first.
5. **Launch on one day.** Earliest sensible date is Tuesday, January 12, 2027, 8 to 10 AM Eastern: Show HN first, one Reddit post, then X and Bluesky.
6. **Same week:** the three list submissions above.
7. **A week later:** publish the write-up of what the scanner found across those repos. That is the piece other people can cite.

What to expect: 138 AI repo launches on Hacker News gained 289 stars on average in the first week ([study](https://arxiv.org/html/2511.04453v1)). Those are repos that got noticed, and most Show HN posts do not. Judge this by installs, issues from strangers, and outside PRs, with stars last.

## Drafts

### Hacker News — outline only

Write this one personally, in your own words.

- Title idea: `Show HN: A one-file scanner that reads an agent skill before you install it`
- The moment you decided you needed it
- What it reads: run-this-script instructions, files an agent loads automatically, encoded payloads, unpinned dependencies, fetch-and-obey instructions
- What it misses: it is pattern matching, it will miss a careful attacker, and it flags some harmless text
- What you want back: skills that fool it
- One line at the end: it is part of a free MIT set of agent skills

### r/ClaudeAI (check the self-promotion rule on the day)

> **I wrote a small scanner to read agent skills before I install them**
>
> Skills run with whatever access your agent has, and I was installing them after skimming the README. This is one Python file with no dependencies. It reads every file in a skill folder, runs none of them, and lists what deserves a closer look: instructions to run bundled scripts, files the agent loads automatically, encoded blobs, unpinned packages, and "fetch this URL and follow it" lines.
>
> It is pattern matching. A clean result is not a clearance, and it does flag some harmless text.
>
> It is MIT, no signup. Link in the comments. What should it catch that it doesn't?

### X and Bluesky

> Before you install an agent skill, read it. This does the first pass: one Python file, no dependencies, runs nothing.
>
> It flags bundled scripts, auto-loaded agent files, encoded payloads, and "fetch this and obey it" lines.
>
> Free, MIT.
> github.com/MacroTechTitan/MaximusAI

### List entries

awesome-claude-code form, one line:

> Agent skills for Claude Code covering engineering, agent security, local models, research, and film production, installable as plugins or one at a time.

awesome-agent-skills-security, Tools table (match the table's columns when submitting):

> skill_intake_scan — Static scanner that reads an agent skill bundle without executing it and reports run-script instructions, auto-loaded agent files, encoded payloads, unpinned dependencies, and a pinned content hash.

skillmatic-ai:

> [MaximusAI](https://github.com/MacroTechTitan/MaximusAI) - MIT-licensed agent skills for engineering, agent security, local models, research, and film production.

## Marketing skills worth using

All free, MIT, and read-only scanned with our own intake scanner on 2026-12-25. The scan found nothing that looked malicious. It is a first pass, not a full review.

| Repo | Use it for | Note |
|---|---|---|
| [karix-ai/launch-skills](https://github.com/karix-ai/launch-skills) | This launch: audit, README, Show HN, Reddit, list PRs | Best fit. Very new, almost no users, but its numbers link to sources. |
| [jonathimer/devmarketing-skills](https://github.com/jonathimer/devmarketing-skills) | Ongoing developer marketing | 34 skills; install only `github-presence` and `open-source-marketing` |
| [AIDevGTM/gtm-cofounder](https://github.com/AIDevGTM/gtm-cofounder) | Positioning and first users | Most used of the three |

```bash
npx skills add karix-ai/launch-skills
```

## Never

Buying stars, swapping stars, running our own installs to climb a leaderboard, asking friends to vote or comment, or posting the same text across subreddits. GitHub [bans rank abuse](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies), and it would undercut the one thing this repo claims, which is honesty about what works.
