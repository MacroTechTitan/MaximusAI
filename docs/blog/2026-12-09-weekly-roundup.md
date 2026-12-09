# Weekly roundup: check what your model server exposes, and find where failed agent runs went wrong

Week of 2026-12-09

Two pull requests merged into main this week. Both add experimental, opt-in skills to the incubator, and the counted suite is unchanged: the README lists 59 skills, 44 core and 15 in opt-in packs. The live homepage still shows 57 because last week's count update has not been pasted into Lovable yet. Incubator skills are not linked by `install.sh`, cost no tokens until you enable one, and are machine-drafted without human review, so read one before relying on it. This week's pair covers self-hosted model servers that answer anyone on the network, and reading failed agent traces to find the step where things actually went wrong.

## Audit Ollama, vLLM, and LiteLLM endpoints from outside

[PR #64](https://github.com/MacroTechTitan/MaximusAI/pull/64) adds `maximus-inference-server-exposure-check`. It starts from a four-week decoy network, published December 5, that saw its first malicious request within five hours; 76.5% of 426,832 requests were reconnaissance such as model lists and version checks. A year of daily scans found 152,137 distinct addresses answering as Ollama on port 11434.

The workflow inventories every listener, including non-default ports, then probes from off the host's network with `examples/inference_exposure_probe.py`. The probe sends GETs only and never generates, pulls, or deletes; `examples/mock_inference_server.py` gives it a local target. From there: bind to loopback unless there is a reason not to, and put auth in a proxy or network policy. The skill notes that vLLM's `--api-key` covers only some route prefixes and that Ollama's docs describe no built-in authentication. It also blocks pull, create, delete, and adapter-loading routes from untrusted clients, denies outbound access to cloud metadata and internal ranges, patches by version, keeps credentials and repo directories off the host, and re-runs the probe on a schedule. Probe only hosts you own or are authorized to test.

## Review failed agent runs by origin, not by the last step

[PR #65](https://github.com/MacroTechTitan/MaximusAI/pull/65) adds `maximus-agent-failure-trace-review`. It draws on four papers from November and December. In 95 failed multi-agent runs, faults entered at a median 0.18 of the way through, and 72% of runs already held evidence against the error. In CLI coding-agent runs, 85% of replayed failures were still solvable when the agent gave up correcting.

For each failed run, the skill first checks the harness, since in one corpus 45% of failures ended in a content-filter crash after which the harness emitted an answer no agent wrote. It then marks three steps: origin, abandonment, and visibility. It lists evidence the agent ignored, measures how much of the context is failed actions and errors, and maps the run to the control that would have reached the origin step. It warns against asking the same model what went wrong and taking the answer, and changes one control at a time before re-running the same tasks. `examples/trace_triage.py` works over JSONL traces, with a sample trace included.

## What's next

- A promotion PR for `maximus-coding-agent-sandbox` and `maximus-local-decision-models` is [open for owner review](https://github.com/MacroTechTitan/MaximusAI/pulls). Both reach the 60-day incubator limit on December 13. The digest asks for `maximus-local-decision-models` to be checked against current decision-model docs before merging.
- This week's incubator digest is open for owner review.
- Next in line for promotion: `maximus-agent-web-identity` and `maximus-agent-dependency-vetting`, with no recorded use yet.

The incubator holds 18 skills, all experimental and opt-in. The full ledger is in [packs/incubator/README.md](https://github.com/MacroTechTitan/MaximusAI/blob/main/packs/incubator/README.md).

---

## Lovable prompt

Paste this into Lovable as one block.

```
Add one new post to the existing /blog page on the MaximusAI site. Match the
existing blog posts exactly: same card layout, typography, date format, and
post-page template. No new design directions.

Do not change the homepage. Do not change the skill count anywhere on the site;
count updates belong to the separate homepage prompt. Do not list or name
incubator skills on the homepage; the existing incubator note stays as it is.

Insert this post at the top of the blog index (newest first), above all
existing posts:

Title: "Weekly roundup: check what your model server exposes, and find where failed agent runs went wrong"
Date: 2026-12-09
Excerpt: "Two experimental, opt-in incubator skills merged this week:
maximus-inference-server-exposure-check probes Ollama, vLLM, and LiteLLM
endpoints read-only and closes what an anonymous client can reach, and
maximus-agent-failure-trace-review finds the step where a failed agent run
first went wrong. The counted suite is unchanged."
Route: /blog/weekly-roundup-2026-12-09
Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/docs/blog/2026-12-09-weekly-roundup.md

Render the post page from the Source file, using only the content above the
"Lovable prompt" heading. Keep all other posts and their order unchanged.
```

---

## Social drafts

### X

Two experimental, opt-in incubator skills merged in MaximusAI this week: a read-only exposure check for Ollama, vLLM, and LiteLLM servers, and a review method that finds where a failed agent run first went wrong. Suite unchanged. https://github.com/MacroTechTitan/MaximusAI

### Bluesky

New in the MaximusAI incubator (experimental, opt-in): a read-only probe and hardening steps for self-hosted Ollama, vLLM, and LiteLLM servers, and a way to review failed agent traces by origin step and ignored evidence. Counted suite unchanged. https://github.com/MacroTechTitan/MaximusAI

### Facebook

Two new experimental skills landed in the MaximusAI incubator this week. Both are opt-in and add nothing to a run until you enable them.

The first, maximus-inference-server-exposure-check, is for anyone running Ollama, vLLM, or LiteLLM. It probes your own server from outside with GET requests only, then covers loopback binding, an auth proxy, blocking pull and delete routes, and limiting outbound reach.

The second, maximus-agent-failure-trace-review, reads failed agent runs and marks where the error started, when the agent stopped correcting it, and what evidence it ignored, then maps each failure to a specific control.

Details: https://github.com/MacroTechTitan/MaximusAI

### LinkedIn

Two incubator skills merged into MaximusAI this week. Both are experimental and opt-in; the counted suite stays at 59 skills in the README.

The first, maximus-inference-server-exposure-check (PR #64), follows a December decoy-network report where the first malicious request arrived within five hours and most traffic was reconnaissance. It probes your own Ollama, vLLM, or LiteLLM endpoints with read-only GETs, then walks through loopback binding, putting auth in a proxy rather than relying on a server flag, closing pull, create, and delete routes, blocking outbound access to metadata and internal ranges, and patching by version.

The second, maximus-agent-failure-trace-review (PR #65), draws on four recent papers showing that agent failures usually start early and that the evidence against the error is often already in the trace. For each failed run it checks the harness, marks the origin, abandonment, and visibility steps, lists ignored evidence, and picks the control that would have reached the origin. Changes are tested one at a time on the same tasks.

Incubator skills are machine-drafted and unreviewed until promoted. Read one before relying on it.

https://github.com/MacroTechTitan/MaximusAI/pull/65
