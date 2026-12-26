# HOWTO — platform baseline

## 1. Probe a live site

```bash
python3 examples/platform_baseline_check.py https://app.example.com
python3 examples/platform_baseline_check.py https://app.example.com --json > baseline.json
```

FAIL items are launch blockers; WARN items go on the 30-day list. Exit 1 means at least one FAIL. Add `--no-dns` when testing locally. Run it once per host, because `security.txt`, headers, and 404 behavior can differ per subdomain.

## 2. Fix soft 404s on a Vite or React SPA

On Vercel, list real routes as rewrites to `index.html` instead of a catch-all, and let everything else hit a `404.html`. If you need a catch-all, render the not-found route with `<meta name="robots" content="noindex">`, or redirect to `/not-found` served with status 404. Re-run the probe; "Real 404" must pass. Illustrative; adapt to your router.

## 3. Add headers in one place

Copy `templates/vercel.json` (Vercel) or `templates/_headers` (Cloudflare Pages and similar), or set the same headers in Cloudflare Transform Rules or server middleware. Start the CSP strict, load the app, and add only the origins the console reports as blocked. For Express, also call `app.disable('x-powered-by')`.

## 4. Find secrets in the client bundle

```bash
npm run build && grep -rEo '(sk-[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]+|AKIA[0-9A-Z]{16}|service_role)' dist/ || echo clean
```

Any hit is a leaked secret: rotate it, then move the call behind a server or edge function. Illustrative pattern list; extend it for your providers.

## 5. Publish security.txt on every host

Copy `templates/security.txt`, set a real Contact and an Expires under a year out, and serve it at `/.well-known/security.txt` as `text/plain` on each host and subdomain. Put a calendar reminder before Expires.

## Testing note

`examples/mock_site.py` serves a `good` and a `bad` site on loopback. The probe was run against both on 2026-12-12; results are in the reference file. Recipes 2 to 4 are illustrative and were not run here.
