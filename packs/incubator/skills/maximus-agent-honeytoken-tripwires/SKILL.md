---
name: maximus-agent-honeytoken-tripwires
description: "Plant honeytokens and decoy tools where agents must never go, so a hijacked or escaping agent trips an alarm or a hard stop: per-session canaries, off-path placement, decoy tools, clean-run false-alarm checks, rotation, self-DoS limits. Triggers: 'detect hijacked agent', 'honeytoken for agents', 'canary MCP tool', 'agent sandbox escape alert'"
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Agent Honeytoken Tripwires

Anthropic replayed 1,753 sandbox-escape test sessions and found honeytokens used as refusal strings would have blocked a model request in 1,209 of 1,294 recorded escapes, with no false positives in the 459 sessions without one. The HoneyAgent study (21 Dec 2026, 8,832 AgentDojo runs) found that per-session honey-data caught 17% of prompt-injection hijacks and lure-described decoy tools caught 47%. The lures also fired on up to 16% of clean runs, and a static `admin_shell` canary caught none. Figures and URLs are in `references/agent-tripwires-2026-12.md`.

## Purpose

Give your agents' own environment a cheap, high-confidence compromise signal that needs no extra model calls, and decide which tripwires alert and which stop the run. The output is a placement plan, a measured clean-run false-alarm rate, and a response rule per tripwire.

## Scope boundary

| Need | Use |
|---|---|
| Decoys inside your own agents' environment to detect hijack or escape | this skill |
| Proving monitors and alert routes still fire (canary events) | maximus-agent-oversight-integrity (incubator) |
| Isolating the agent in a sandbox in the first place | maximus-coding-agent-sandbox (incubator) |
| What credentials and tools the agent can reach | maximus-agent-access-review (core) |
| Responding once a tripwire fires | maximus-agent-incident-response (incubator) |
| Prompt-injection defenses in the app layer | maximus-ai-safety-governance (core) |

## Core workflow

1. **Map where agents may go first.** List the directories, secrets, hosts, and tools each agent is allowed to touch. A decoy on a path that normal work uses becomes alert noise.
2. **Plant per-session honey-data off the allowed path.** Use random strings of at least eight characters, short enough to survive output truncation. Put them in folders outside the shared filesystem, keys in secret stores, hostnames of servers agents never use, and services outside their scope. Use a new value per session or per build so an alarm names the run.
3. **Add decoy tools with care.** A decoy tool no task needs (for example an extra outbound-share tool next to the real one) catches agents that reach for it. Describe it plausibly enough to be chosen, but not so close to real work that clean runs call it. Generic canaries such as `admin_shell` caught nothing in the study.
4. **Watch every boundary in code.** Scan outbound tool arguments and model inputs for the tokens, and log any decoy-tool call. Do this in the tool runtime or an inference hook, not by asking the model.
5. **Choose alert or stop per tripwire.** A stop (refusal string at an inference hook or gateway) halts the run when the token is read. An alert (credential use monitored at the service) only fires if it is used. Prefer stop for tokens agents must never see.
6. **Measure clean runs before trusting alarms.** Run your normal workload with tripwires on and count false alarms. Keep the decoys with zero, and redesign or drop the rest.
7. **Plan for limits.** Tripwires miss agents that already know where to go or never touch a decoy, and decoy-aware injections cut detection. Treat them as one signal next to isolation and access limits.
8. **Contain the self-DoS risk.** Anyone who learns a stop token can plant it in text your agent reads and block your traffic. Rotate exposed tokens. Do not echo the detected token into error messages a parent agent will read back.

## Anti-patterns

- **Static, shared canaries.** One value everywhere cannot say which run tripped it, and a leaked value stays live.
- **Decoys on the normal work path.**
- **Skipping the clean-run test.**
- **Alert-only on tokens that should stop the run.**
- **Treating an alarm as proof.** An alarm means a decoy was touched; confirm in the trace.
- **Relying on tripwires instead of a sandbox and least privilege.**

## Output

Per agent: allowed-path map, token placements with type (stop or alert) and rotation schedule, decoy tools and their descriptions, clean-run false-alarm count, detection result on a test injection, and the response rule for each alarm.
