# Maximus grows to 61 — sandboxes and decision models join core

*2026-12-03 · Macro Tech Titan*

Two more scout-drafted skills passed the incubator's promotion gate, ten days
before their 60-day retirement date. Both were drafted on 2026-10-14. Both go to
core under AI engineering, which now has 25 skills. Suite total: 61.

## What was checked

Every reference URL in both skills was re-opened on 2026-12-03 and compared
against the claim that cites it.

- **maximus-coding-agent-sandbox** rests on Claude Code's sandbox
  documentation. Every setting the skill depends on still matched: the sandbox
  is off by default, sandboxed commands can read credential files such as
  `~/.ssh` unless you deny them, the network allowlist starts empty, and
  built-in file tools, hooks, and local MCP servers run outside the sandbox
  ([Claude Code docs](https://code.claude.com/docs/en/sandboxing)). Running with
  `--dangerously-skip-permissions` still belongs inside a container, VM, or the
  sandbox runtime, as a non-root user
  ([Claude Code docs](https://code.claude.com/docs/en/sandbox-environments)).
- **maximus-local-decision-models** rests on the `/v1/systemone` decision API
  in Ollama and llama.cpp. The question types, the warning that a high
  confidence does not mean a correct answer
  ([Ollama docs](https://docs.ollama.com/capabilities/decision)), and the two
  practical tips (describe every option, and set the confidence cutoff per
  model) all matched
  ([llama.cpp blog](https://huggingface.co/blog/ggml-org/decision-models-in-llamacpp)).

## What changed on the way in

The review found five errors. None changed what either skill tells you to do.

- Two dates in the sandbox references were wrong. Anthropic's containment post
  is from May 25, 2026, not October 2
  ([Anthropic](https://www.anthropic.com/engineering/how-we-contain-claude)).
  The Lasso sandbox-exfiltration write-up is from April 23, 2026, not October
  12 ([Lasso](https://www.lasso.security/blog/sandboxed-ai-agents-attack-surface)),
  so it is no longer counted as a recent signal.
- One isolation recommendation was worded more strongly than the docs. The page
  calls a dedicated VM the strongest separation; it does not say "untrusted
  repo, use a VM" in those words. The reference now quotes what the page says.
- The decision-model limits had changed. Ollama cloud models now serve the same
  endpoint (v0.40.5 or later, on a paid plan), and the 32 MiB cap covers the
  whole local request, not just images
  ([Ollama API docs](https://docs.ollama.com/api/systemone)). The skill now
  mentions the cloud option and keeps local as the default when privacy or
  per-call cost is why you chose a decision model.
- The vLLM Semantic Router model page does not support the 0.8B to 27B size
  range the draft quoted ([Hugging Face](https://huggingface.co/vllm-sr/d3)).
  The reference now describes the one model the page documents.

Both descriptions were shortened to under 300 characters. The example scripts
were re-run: the settings linter reports no findings on the sample config, and
the threshold calibrator still picks a 0.60 cutoff on the sample data. The probe
script and the routing client stay labelled illustrative.

## Why core

Sandboxing is a standing control. Every coding agent you run unattended needs
a boundary, and it pairs with maximus-agent-access-review, promoted last week.
Decision models sit next to the local-model skills already in core
(maximus-ollama-ops, maximus-slm-local-stack, maximus-slm-eval), and the API now
has three runtimes behind it.

## Counts

61 skills: 46 core, 15 in opt-in packs. The incubator keeps 14 drafts, none of
them counted.

[Browse the suite](https://maximus.macrotechtitan.com)
