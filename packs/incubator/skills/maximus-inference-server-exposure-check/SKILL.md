---
name: maximus-inference-server-exposure-check
description: "Audit self-hosted model servers (Ollama, vLLM, LiteLLM) the way an internet scanner sees them: what answers without a key, which admin and model routes are open, whether the version is patched, and what the server can reach. Triggers: 'is my Ollama exposed', 'secure vLLM endpoint', 'LiteLLM proxy exposed', 'inference server audit', 'LLMjacking'."
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Inference Server Exposure Check

A four-week decoy network published on 5 December 2026 saw its first malicious request within five hours, and 76.5% of 426,832 requests were reconnaissance such as model lists and version checks. A year of daily scans found 152,137 distinct IPv4 addresses answering as Ollama on port 11434, with the daily count up 53.3%. Figures and URLs are in `references/inference-exposure-2026-12.md`.

## Purpose

Give the person who runs a local or self-hosted model server a repeatable check: what an anonymous client on the network can call, which routes change the server (pull, create, delete, load adapters), and whether the version, bind address, and outbound reach are safe.

## Scope boundary

| Need | Use |
|---|---|
| Exposure audit of Ollama, vLLM, LiteLLM or similar HTTP model servers | this skill |
| Installing, pulling, and tuning Ollama models | maximus-ollama-ops (core) |
| Building an offline local stack | maximus-slm-local-stack (core) |
| Sizing and deploying Kimi K3 | maximus-k3-self-hosting (core) |
| MCP servers you publish | maximus-mcp-server-exposure-check (incubator) |
| Sandboxing coding agents | maximus-coding-agent-sandbox (incubator) |

## Core workflow

1. **Inventory every listener.** List hosts, ports, containers, and cloud templates that run a model server, including non-default ports. Scans count more than a quarter of Ollama instances on ports other than 11434.
2. **Probe from outside, read-only.** Run `examples/inference_exposure_probe.py` from a machine off the host's network against hosts you own or are authorized to test. It sends GETs only; it never generates, pulls, or deletes.
3. **Bind to loopback unless there is a reason not to.** Ollama binds to `127.0.0.1:11434` by default; changing `OLLAMA_HOST` is the usual cause of exposure. Treat any non-loopback bind as needing an authenticating proxy.
4. **Know what the key does not cover.** vLLM's `--api-key` protects only `/v1`, `/v2`, `/inference`, and `/cohere` routes; other sensitive routes on the same server stay open. Ollama's documentation describes no built-in authentication. Put auth in a reverse proxy or network policy, not only in the server flag.
5. **Close management routes.** Block pull, create, push, copy, delete, and runtime adapter loading from untrusted clients. Decoys saw attempts to create a model from `/etc/shadow` and to use the download route to scan internal networks.
6. **Limit outbound reach.** Pull and redirect paths have carried SSRF. Deny access to cloud metadata and internal ranges from the server; allow only the registries you use.
7. **Patch by version, not by address.** Read `/api/version` or the package version and compare with the fixed releases in the reference file. Exposed hosts rarely get patched in place; replace and re-probe.
8. **Keep secrets off the host.** 7.5% of decoy traffic hunted `.env`, `.git`, backups, and cloud credentials. Do not serve a repo directory or mount credentials into the model container.
9. **Re-run after every change.** Add the probe to a scheduled job against each public address.

## Anti-patterns

- **"It's only a test box."** Short-lived cloud instances are a large share of what scanners find.
- **Setting `--api-key` and stopping.** The vLLM key leaves non-`/v1` routes open.
- **Exposing 11434 to use a remote UI.** Use an SSH tunnel or an authenticating proxy.
- **Probing hosts you do not own.**
- **Judging safety by "nobody used it".** Most traffic is reconnaissance; inference abuse is a small share.

## Output

Per listener: address and port, product and version, routes that answered without credentials, management routes reachable, auth layer in front, outbound restrictions, patch status, decision (close, proxy, or accept with reason), and the job that re-runs the probe.
