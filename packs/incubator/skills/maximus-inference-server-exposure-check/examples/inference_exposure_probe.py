#!/usr/bin/env python3
"""Read-only exposure probe for self-hosted model servers.

Sends unauthenticated GET requests to well-known discovery routes of Ollama,
vLLM, and LiteLLM. Never generates text, pulls, creates, or deletes models.
Probe only hosts you own or are authorized to test.
Exit codes: 0 no findings, 1 findings, 2 unreachable.
"""
import argparse, json, sys, urllib.error, urllib.request

ROUTES = [
    ("ollama", "/api/version", "version disclosed"),
    ("ollama", "/api/tags", "model list without auth"),
    ("ollama", "/api/ps", "loaded models without auth"),
    ("openai-compatible", "/v1/models", "model list without auth"),
    ("vllm", "/version", "version disclosed"),
    ("vllm", "/metrics", "metrics without auth"),
    ("litellm", "/health/liveliness", "proxy liveness"),
    ("litellm", "/model/info", "model config without auth"),
]
INFO_ONLY = {"/health/liveliness"}


def get(base, path, timeout):
    req = urllib.request.Request(base.rstrip("/") + path, headers={"User-Agent": "maximus-exposure-probe"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read(2000).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("base")
    ap.add_argument("--timeout", type=float, default=5)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    results, reached = [], False
    for product, path, meaning in ROUTES:
        try:
            status, body = get(a.base, path, a.timeout)
        except (urllib.error.URLError, OSError) as e:
            results.append({"path": path, "error": str(getattr(e, "reason", e))})
            continue
        reached = True
        open_ = status == 200 and path not in INFO_ONLY
        item = {"product": product, "path": path, "status": status, "finding": meaning if open_ else None}
        if open_ and path.endswith("version"):
            try:
                item["version"] = json.loads(body).get("version")
            except ValueError:
                pass
        results.append(item)
    findings = [r for r in results if r.get("finding")]
    if a.json:
        print(json.dumps({"base": a.base, "results": results}, indent=2))
    else:
        for r in results:
            if "error" in r:
                print(f"  {r['path']:<20} unreachable ({r['error']})")
            else:
                note = r["finding"] or "ok"
                v = f" version={r['version']}" if r.get("version") else ""
                print(f"  {r['path']:<20} {r['status']}  {note}{v}")
        print(f"{len(findings)} finding(s) on {a.base}")
    if not reached:
        return 2
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
