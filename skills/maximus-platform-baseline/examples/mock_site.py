#!/usr/bin/env python3
"""Local test target. Usage: mock_site.py PORT good|bad
good: headers, robots, sitemap, security.txt, real 404, SEO tags.
bad: no headers, SPA fallback (200 for every path), X-Powered-By, no tags.
"""
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT, MODE = int(sys.argv[1]), sys.argv[2]
HOME_GOOD = """<html><head><title>Example Platform</title>
<meta name="description" content="Example platform home.">
<link rel="canonical" href="http://127.0.0.1/">
<meta property="og:title" content="Example"><meta property="og:description" content="d"><meta property="og:image" content="/og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{"@type":"Organization"}</script></head><body>ok</body></html>"""
HOME_BAD = "<html><head></head><body><div id=root></div></body></html>"
GOOD_HEADERS = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=()",
}


class H(BaseHTTPRequestHandler):
    def send(self, code, body, ctype="text/html"):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        for k, v in (GOOD_HEADERS.items() if MODE == "good" else [("X-Powered-By", "Express")]):
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body.encode())

    def do_GET(self):
        p = self.path
        if MODE == "good":
            if p == "/":
                return self.send(200, HOME_GOOD)
            if p == "/robots.txt":
                return self.send(200, "User-agent: *\nAllow: /\n", "text/plain")
            if p == "/sitemap.xml":
                return self.send(200, '<?xml version="1.0"?><urlset></urlset>', "application/xml")
            if p == "/.well-known/security.txt":
                return self.send(200, "Contact: mailto:security@example.com\nExpires: 2099-01-01T00:00:00Z\n", "text/plain")
            return self.send(404, "not found")
        return self.send(200, HOME_BAD)

    def log_message(self, *a):
        pass


HTTPServer(("127.0.0.1", PORT), H).serve_forever()
