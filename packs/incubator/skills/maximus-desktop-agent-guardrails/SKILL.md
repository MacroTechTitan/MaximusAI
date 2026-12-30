---
name: maximus-desktop-agent-guardrails
description: "Set limits for AI agents that see the screen and use the mouse and keyboard: separate account, approved apps, fresh-screen checks, approval tied to one exact action, proof of completion. Use for 'computer use agent', 'agent controls my desktop', 'Skydive safety', 'agent clicked the wrong thing', 'is computer use safe'."
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Desktop Agent Guardrails

An agent that drives the mouse and keyboard can do whatever the logged-in user can do, in every app that user can open. API scopes, folder limits, and tool permissions do not apply to a click. Text on the screen, including email and web pages, can steer it. The limits have to come from the account, the machine, and the code that sends the input.

## Purpose

Decide whether a task needs screen control at all, contain it when it does, and check each action outside the model. Facts and sources are in `references/desktop-agents-2026-12.md`.

## Scope boundary

| Need | Use |
|---|---|
| Agent acts through the screen, mouse, and keyboard | this skill |
| Coding agent runs shell commands and edits files | maximus-coding-agent-sandbox (core) |
| Review the credentials and scopes an agent holds | maximus-agent-access-review (core) |
| A cut-off action may or may not have happened | maximus-agent-interrupted-calls (incubator) |
| Prompt injection defenses in general | maximus-ai-safety-governance (core) |
| An agent already did something out of bounds | maximus-agent-incident-response (incubator) |

## Core workflow

1. **Try a narrower route first.** If an API, connector, or command does the job with its own permissions, use it. Keep screen control for apps that have nothing else.
2. **Choose where it runs.** Prefer a VM or container per session, with no saved logins and no shared folders. On a real computer, use a separate OS account that has only what the task needs. Your own daily account is the last choice.
3. **Set app limits.** Mark each app free, ask, view-only, or denied, with denied as the default. Deny password managers, banking, and admin consoles. Keep terminals and app launchers away, since typing there runs commands. Check whether your product can enforce the list; a list it does not enforce is only a note.
4. **Mark hard stops.** Sending, buying, deleting, sharing, changing settings, and entering credentials need a person each time. The code that sends input sees a click, not its meaning, so set this per app rather than per button.
5. **Check the screen is current.** Tie each action to the observation it was chosen from. If the window, focus, or layout has changed, refuse and look again. Refuse points outside the screen; do not move them into range.
6. **Tie approval to one action.** An approval covers that exact action on that exact screen, once. If the screen changes, it expires.
7. **Require proof.** Accept "done" only with evidence taken after the last action: a saved record, a sent item, a file. Treat an action with an unknown result as open.
8. **Verify the limits.** With dummy data, try a denied app, a changed screen, a reused approval, a pop-up that repeats the task's words, and an on-screen instruction to do something else. Confirm that the stop control works. Any action that gets through is a failed setup.

## Anti-patterns

- **Assuming folder or connector limits also cover screen control.**
- **Treating the vendor's safety checks as your policy.** They look for general harm, not your data rules.
- **Asking the same model whether its own click is right.** It can share the same blind spot.
- **A confirm function that approves anything it does not recognize.**
- **Leaving a fast agent unwatched in a real account.**
- **Assuming screenshots are not stored.** Retention differs by product; check each one.

## Output

A one-page decision: the task and why it needs screen control, where it runs, the app list with modes, the hard stops, who approves, what is retained, and the result of each test in step 8. State which limits are enforced by software and which rely on a person watching.
