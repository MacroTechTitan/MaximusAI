#!/usr/bin/env python3
"""Public-surface probe for the platform baseline.

Read-only: GET and HEAD requests to the site and DNS-over-HTTPS lookups.
Checks redirects, security headers, robots/sitemap, security.txt, real 404s,
basic SEO tags, and SPF/DMARC/CAA. Probe sites you own or may test.
Exit 0: no FAIL. Exit 1: at least one FAIL. Exit 2: site unreachable.
Usage: platform_baseline_check.py https://example.com [--json] [--no-dns]
"""
import argparse, datetime, json, re, sys, uuid
import urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "maximus-platform-baseline/1.0", "Accept-Encoding": "identity"}
results = []


def add(level, check, detail=""):
    results.append({"level": level, "check": check, "detail": detail})


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def fetch(url, follow=True, timeout=10, limit=400000):
    opener = urllib.request.build_opener() if follow else urllib.request.build_opener(NoRedirect)
    req = urllib.request.Request(url, headers=UA)
    try:
        r = opener.open(req, timeout=timeout)
        return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(limit).decode("utf-8", "replace"), r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in e.headers.items()}, "", url


def doh(name, rtype):
    q = urllib.parse.urlencode({"name": name, "type": rtype})
    req = urllib.request.Request("https://cloudflare-dns.com/dns-query?" + q, headers={"accept": "application/dns-json"})
    with urllib.request.urlopen(req, timeout=10) as r:
        return [a["data"].strip('"') for a in json.load(r).get("Answer", []) if a.get("type") in (16, 257)]


def meta(html, attr, name):
    m = re.search(r'<meta[^>]+%s=["\']%s["\'][^>]*>' % (attr, re.escape(name)), html, re.I)
    if not m:
        return None
    c = re.search(r'content=["\']([^"\']*)', m.group(0), re.I)
    return c.group(1) if c else ""


def check_headers(h):
    hsts = h.get("strict-transport-security", "")
    m = re.search(r"max-age=(\d+)", hsts)
    if not m:
        add("FAIL", "HSTS", "missing")
    elif int(m.group(1)) < 31536000:
        add("WARN", "HSTS", f"max-age {m.group(1)} under one year")
    else:
        add("PASS", "HSTS", hsts)
    csp = h.get("content-security-policy", "")
    if not csp:
        add("FAIL", "Content-Security-Policy", "missing" + (" (report-only set)" if h.get("content-security-policy-report-only") else ""))
    else:
        weak = [t for t in ("'unsafe-eval'", "'unsafe-inline'") if t in csp.split("script-src", 1)[-1].split(";")[0]]
        add("WARN" if weak else "PASS", "Content-Security-Policy", ("script-src allows " + ", ".join(weak)) if weak else "set")
    add("PASS" if h.get("x-content-type-options", "").lower() == "nosniff" else "FAIL", "X-Content-Type-Options", h.get("x-content-type-options", "missing"))
    framed = "frame-ancestors" in csp or h.get("x-frame-options")
    add("PASS" if framed else "FAIL", "Framing restricted", "frame-ancestors or X-Frame-Options" if framed else "neither set")
    add("PASS" if h.get("referrer-policy") else "FAIL", "Referrer-Policy", h.get("referrer-policy", "missing"))
    add("PASS" if h.get("permissions-policy") else "FAIL", "Permissions-Policy", "set" if h.get("permissions-policy") else "missing")
    if h.get("x-powered-by"):
        add("WARN", "X-Powered-By", f"discloses {h['x-powered-by']}")
    if re.search(r"\d", h.get("server", "")):
        add("WARN", "Server banner", f"version in Server header: {h['server']}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--no-dns", action="store_true")
    a = ap.parse_args()
    base = a.url.rstrip("/")
    if not base.startswith("http"):
        base = "https://" + base
    host = urllib.parse.urlparse(base).hostname
    try:
        status, h, html, final = fetch(base + "/")
    except (urllib.error.URLError, OSError) as e:
        print(f"unreachable: {getattr(e, 'reason', e)}", file=sys.stderr)
        return 2
    add("PASS" if status == 200 else "FAIL", "Home page", f"HTTP {status} at {final}")
    if base.startswith("https://"):
        try:
            s, hh, _, _ = fetch("http://" + host + "/", follow=False)
            loc = hh.get("location", "")
            ok = s in (301, 308) and loc.startswith("https://")
            add("PASS" if ok else ("WARN" if s in (302, 307) and loc.startswith("https://") else "FAIL"), "HTTP to HTTPS redirect", f"{s} {loc}")
        except (urllib.error.URLError, OSError) as e:
            add("WARN", "HTTP to HTTPS redirect", f"port 80 not reachable ({getattr(e, 'reason', e)})")
        alt = host[4:] if host.startswith("www.") else "www." + host
        try:
            s, hh, _, _ = fetch("https://" + alt + "/", follow=False, timeout=6)
            loc = hh.get("location", "")
            if s in (301, 308) and host in loc:
                add("PASS", "Canonical host", f"{alt} -> {loc}")
            elif s == 200:
                add("WARN", "Canonical host", f"{alt} serves 200 instead of redirecting")
            else:
                add("WARN", "Canonical host", f"{alt} returned {s} {loc}")
        except (urllib.error.URLError, OSError):
            add("INFO", "Canonical host", f"{alt} does not resolve or answer")
    check_headers(h)
    s, hh, body, _ = fetch(base + "/robots.txt")
    add("PASS" if s == 200 and "text/plain" in hh.get("content-type", "") else "FAIL", "robots.txt", f"HTTP {s} {hh.get('content-type', '')}")
    sm = re.findall(r"(?im)^sitemap:\s*(\S+)", body) if s == 200 else []
    s2, hh2, b2, _ = fetch(sm[0] if sm else base + "/sitemap.xml")
    ok = s2 == 200 and ("xml" in hh2.get("content-type", "") or b2.lstrip().startswith("<?xml"))
    add("PASS" if ok else "FAIL", "sitemap", f"{sm[0] if sm else '/sitemap.xml'} HTTP {s2} {hh2.get('content-type', '')}")
    s, hh, body, _ = fetch(base + "/.well-known/security.txt")
    if s == 200 and "text/plain" in hh.get("content-type", "") and re.search(r"(?im)^contact:", body):
        exp = re.search(r"(?im)^expires:\s*(\S+)", body)
        try:
            d = datetime.datetime.fromisoformat(exp.group(1).replace("Z", "+00:00")) if exp else None
        except ValueError:
            d = None
        if not d:
            add("WARN", "security.txt", "Expires missing or unparseable")
        elif d < datetime.datetime.now(datetime.timezone.utc):
            add("WARN", "security.txt", f"expired {exp.group(1)}")
        else:
            add("PASS", "security.txt", f"Contact present, expires {exp.group(1)}")
    else:
        add("WARN", "security.txt", f"not served at /.well-known/security.txt (HTTP {s} {hh.get('content-type', '')})")
    s, _, _, _ = fetch(f"{base}/baseline-probe-{uuid.uuid4().hex[:10]}")
    add("PASS" if s in (404, 410) else "FAIL", "Real 404 for unknown path", f"HTTP {s}" + ("" if s in (404, 410) else ": soft 404"))
    t = re.search(r"<title[^>]*>([^<]*)</title>", html, re.I)
    add("PASS" if t and t.group(1).strip() else "FAIL", "Title", (t.group(1).strip()[:70] if t else "missing"))
    d = meta(html, "name", "description")
    add("PASS" if d else "FAIL", "Meta description", (d or "missing")[:70])
    can = re.search(r'<link[^>]+rel=["\']canonical["\'][^>]*>', html, re.I)
    add("PASS" if can else "FAIL", "Canonical link", "present" if can else "missing on home page")
    og = [n for n in ("og:title", "og:description", "og:image") if not meta(html, "property", n)]
    add("WARN" if og else "PASS", "Open Graph", ("missing " + ", ".join(og)) if og else "title, description, image")
    add("PASS" if meta(html, "name", "twitter:card") else "WARN", "Twitter card", meta(html, "name", "twitter:card") or "missing")
    add("PASS" if "application/ld+json" in html else "WARN", "JSON-LD", "present" if "application/ld+json" in html else "missing")
    if not a.no_dns:
        apex = ".".join(host.split(".")[-2:])
        try:
            spf = [r for r in doh(apex, "TXT") if r.lower().startswith("v=spf1")]
            add("PASS" if len(spf) == 1 else ("FAIL" if len(spf) > 1 else "WARN"), "SPF", spf[0] if len(spf) == 1 else f"{len(spf)} SPF records on {apex}")
            dm = [r for r in doh("_dmarc." + apex, "TXT") if r.lower().startswith("v=dmarc1")]
            if not dm:
                add("FAIL", "DMARC", f"no record at _dmarc.{apex}")
            else:
                p = re.search(r"p=(\w+)", dm[0])
                add("WARN" if p and p.group(1) == "none" else "PASS", "DMARC", dm[0][:80])
            caa = doh(apex, "CAA")
            add("PASS" if caa else "WARN", "CAA", ", ".join(caa)[:80] if caa else f"no CAA record on {apex}")
        except (urllib.error.URLError, OSError, ValueError) as e:
            add("INFO", "DNS", f"lookup failed: {e}")
    fails = sum(r["level"] == "FAIL" for r in results)
    warns = sum(r["level"] == "WARN" for r in results)
    if a.json:
        print(json.dumps({"url": base, "fails": fails, "warns": warns, "results": results}, indent=2))
    else:
        for r in results:
            print(f"{r['level']:<5} {r['check']:<28} {r['detail']}")
        print(f"\n{fails} FAIL, {warns} WARN for {base}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
