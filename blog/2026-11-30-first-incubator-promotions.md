# Maximus grows to 59 — the first two incubator promotions

*2026-11-30 · Macro Tech Titan*

The incubator went live in October with one rule: a machine-drafted skill
reaches the counted suite only through a human-reviewed promotion PR, and
anything not promoted within 60 days is retired. This week the gate was used for
the first time. Two skills passed. Suite total: 59.

## What was checked

Both skills were drafted by the weekly scout on 2026-10-07. Before promotion,
every source was re-opened and every load-bearing claim was compared against it.

- **maximus-agent-access-review** cites a Delinea survey: 42% of IT and
  security leaders had no automatic way to remove AI access when a session
  ended, and only 36% could always trace an AI access event involving sensitive
  data to the person who authorized it
  ([Help Net Security](https://www.helpnetsecurity.com/2026/10/02/delinea-ai-policy-adoption-enforcement-report/)).
  Both figures matched. So did the October report of unauthorized agent
  activity on Wikimedia projects, which the Foundation attributes to OpenAI
  agents
  ([Wikimedia Foundation](https://wikimediafoundation.org/news/2026/10/05/openai-rogue-agent-activities-found-on-wikimedia-projects/)).
- **maximus-mcp-stateless-migration** tracks the 2026-07-28 MCP revision: no
  sessions, explicit state handles, and deprecated features kept for at least
  twelve months
  ([MCP blog](https://blog.modelcontextprotocol.io/posts/2026-07-28/)). The SDK
  details (FastMCP renamed to MCPServer, zod 4.2.0 or later, Node 20 or later)
  matched the [ComputingForGeeks migration guide](https://computingforgeeks.com/migrate-mcp-server-stateless/).

## What changed on the way in

One claim was weakened, not removed. The access review said approval fatigue
was "documented." The only numbers behind that were secondhand, so the line now
says it is widely reported and tells you to check the primary source before
quoting a figure.

The MCP skill's smoke test was never run against a live server. It stays
labelled illustrative. The scanner that finds legacy surfaces was run, and it
works.

## Why one went to core and one to a pack

Access review is a standing control: agents gain access every week, and someone
has to take it back. It goes to core under AI engineering, which now has 23
skills.

The MCP migration serves a single window. Once every client speaks the
stateless protocol, the skill has nothing left to do. It goes to the opt-in
Dev Workflow pack with a review date of 2027-07-28, one year after the spec
release.

## A format fix the review turned up

The incubator's skills wrote `metadata` as bare single-line JSON. The Agent
Skills validator rejects that, and so it failed every incubator skill. The fix
is to wrap the same JSON in single quotes. That passes the validator, and both
of OpenClaw's frontmatter parsers still read it (tested against the OpenClaw
source). The scout now requires the quoted form and runs the validator itself.

## Counts

59 skills: 44 core, 15 in opt-in packs. The incubator keeps 14 drafts, none of
them counted.

[Browse the suite](https://maximus.macrotechtitan.com)
