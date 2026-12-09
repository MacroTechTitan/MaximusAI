#!/usr/bin/env python3
"""Local test target: fake Ollama/vLLM/LiteLLM discovery routes on 127.0.0.1.
Usage: python3 mock_inference_server.py PORT open|locked
"""
import json, sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT, MODE = int(sys.argv[1]), sys.argv[2]
BODIES = {
    "/api/version": {"version": "0.30.1"},
    "/api/tags": {"models": [{"name": "demo:1b"}]},
    "/api/ps": {"models": []},
    "/v1/models": {"data": [{"id": "demo"}]},
    "/version": {"version": "0.9.0"},
    "/metrics": "vllm:num_requests_running 0",
    "/health/liveliness": "I'm alive!",
    "/model/info": {"data": []},
}


class H(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in BODIES:
            return self.send_error(404)
        if MODE == "locked" and self.path != "/health/liveliness":
            return self.send_error(401)
        b = BODIES[self.path]
        out = (json.dumps(b) if isinstance(b, dict) else b).encode()
        self.send_response(200)
        self.end_headers()
        self.wfile.write(out)

    def log_message(self, *a):
        pass


HTTPServer(("127.0.0.1", PORT), H).serve_forever()
