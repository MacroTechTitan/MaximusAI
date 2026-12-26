# HOWTO — inference server exposure check

## 1. Probe one host you own

```bash
python3 examples/inference_exposure_probe.py http://203.0.113.10:11434
python3 examples/inference_exposure_probe.py https://llm.example.com --json
```

Exit 0: nothing answered without credentials. Exit 1: findings. Exit 2: unreachable. Run it from outside the host's network; a loopback probe proves nothing about exposure.

## 2. Keep Ollama on loopback and reach it through a tunnel

```bash
# server: leave OLLAMA_HOST unset (127.0.0.1:11434)
ssh -N -L 11434:127.0.0.1:11434 user@gpu-box   # client
```

If it must be shared, put an authenticating reverse proxy in front and allow only `/api/chat`, `/api/generate`, `/api/embed`, and `/api/tags`. Illustrative, not tested here.

## 3. vLLM behind a proxy

Start with `--host 127.0.0.1 --api-key "$VLLM_API_KEY"`, then expose only `/v1/*` through the proxy. The key does not cover routes outside `/v1`, `/v2`, `/inference`, and `/cohere`, so do not publish the raw port. Leave runtime LoRA updating off unless needed. Illustrative.

## 4. Restrict outbound traffic

Block `169.254.169.254`, RFC 1918 ranges, and loopback from the model container, and allow only the model registries you pull from. Re-probe after changes.

## Testing note

`examples/mock_inference_server.py` serves fake Ollama, vLLM, and LiteLLM responses on loopback in `open` or `locked` mode. The probe was run against both modes on 2026-12-09; results are in the reference file.
