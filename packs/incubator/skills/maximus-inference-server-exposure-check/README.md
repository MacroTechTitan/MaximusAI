# maximus-inference-server-exposure-check (incubator)

Exposure audit for self-hosted model servers: probe Ollama, vLLM, and LiteLLM endpoints read-only as an anonymous client, close management routes, put auth in front, restrict outbound reach, and patch by version.

**Triggers:** "is my Ollama exposed", "secure vLLM endpoint", "LiteLLM proxy exposed", "inference server audit", "LLMjacking".

**Files:** `SKILL.md` (workflow), `HOWTO.md` (4 recipes), `references/inference-exposure-2026-12.md` (honeypot and scan figures, vLLM key scope, Ollama defaults), `examples/inference_exposure_probe.py` (read-only GET probe), `examples/mock_inference_server.py` (local test target).

**Siblings:** maximus-ollama-ops, maximus-slm-local-stack, maximus-k3-self-hosting, maximus-mcp-server-exposure-check, maximus-coding-agent-sandbox.

Drafted by the skill scout on 2026-12-09. Unreviewed until promoted.
