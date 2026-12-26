# Platform baseline checklist

Copy this file into each platform repo as `docs/BASELINE.md` and fill in Status (pass, fail, n/a), Evidence (link, command output, or screenshot), and Owner. P0 blocks launch. P1 is due within 30 days of launch. P2 is due within the quarter. Items marked (probe) are checked by `examples/platform_baseline_check.py`.

## 1. Source and agents

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | GitHub repo is the source of truth; the builder (Lovable or another) syncs to it | | | |
| P0 | `main` protected; changes arrive by PR with CI passing | | | |
| P0 | `AGENTS.md` or `CLAUDE.md` states the rules for agents: no secrets, no direct prod edits, PR only | | | |
| P1 | Agents run sandboxed with no production credentials | | | |
| P1 | Stack map in README: builder, hosts, database, edge, email, monitoring | | | |

## 2. Build and hosting

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | Preview deploy per PR (Vercel, Render, or Lovable preview) | | | |
| P0 | `/health` route returns 200 with no secrets | | | |
| P0 | Rollback tested: previous deployment can be promoted in minutes | | | |
| P1 | Long-running servers, workers, and cron on a host built for them (for example Render), not in serverless functions | | | |
| P1 | Build reproducible from a clean clone with documented commands | | | |

## 3. Env vars and secrets

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | No secret in any client-prefixed variable (`VITE_`, `NEXT_PUBLIC_`) or in the built JavaScript | | | |
| P0 | Separate values for Production, Preview, Development | | | |
| P0 | `.env.example` committed with names only; `.env*` gitignored | | | |
| P0 | Secret scanning on the repo | | | |
| P1 | Rotation owner and date per secret; redeploy after every change | | | |
| P1 | Shared config in one place (Vercel shared variables or Render environment groups) with no name collisions | | | |

## 4. Edge, DNS, and TLS

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | HTTP redirects to HTTPS (probe) | | | |
| P0 | One canonical host; the other 301s to it (probe) | | | |
| P0 | Cloudflare SSL/TLS mode Full (strict) | | | |
| P0 | HSTS with max-age of at least one year (probe) | | | |
| P1 | Rate limits on sign-in, sign-up, reset, and paid API routes | | | |
| P1 | Bot challenge (Turnstile or similar) on public forms, validated server-side | | | |
| P1 | WAF managed rules on | | | |
| P2 | DNSSEC on; CAA record limits certificate issuers (probe) | | | |

## 5. Security

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | `Content-Security-Policy` present (probe) | | | |
| P0 | `X-Content-Type-Options: nosniff` (probe) | | | |
| P0 | Framing restricted by `frame-ancestors` or `X-Frame-Options` (probe) | | | |
| P0 | `Referrer-Policy` and `Permissions-Policy` set (probe) | | | |
| P0 | Row-level security on every browser-reachable table, tested as a second user | | | |
| P0 | Builder security scan clean before publish | | | |
| P0 | Webhook signatures verified; admin routes require server-side role checks | | | |
| P1 | `X-Powered-By` and version banners removed (probe) | | | |
| P1 | `/.well-known/security.txt` with Contact and Expires on every host (probe) | | | |
| P1 | Dependency audit in CI; lockfile committed | | | |
| P1 | External self-audit run before launch and after major changes | | | |
| P2 | CSP without `unsafe-eval`, and without `unsafe-inline` for scripts where the framework allows | | | |

## 6. URLs and SEO

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | Unknown paths return 404, not 200 (probe) | | | |
| P0 | Unique `<title>` and meta description per route (probe for home) | | | |
| P0 | `rel=canonical` on every indexable page (probe for home) | | | |
| P0 | `robots.txt` and `sitemap.xml` served (probe) | | | |
| P0 | Lowercase, hyphenated, readable slugs; no fragment routing for content | | | |
| P1 | Open Graph and Twitter card tags with a 1200x630 image (probe) | | | |
| P1 | Public pages prerendered or server-rendered | | | |
| P1 | JSON-LD for Organization and key pages (probe) | | | |
| P1 | One trailing-slash policy; old URLs 301 to new | | | |
| P1 | Search Console and Bing Webmaster verified; sitemap submitted | | | |
| P2 | Core Web Vitals good at p75 on mobile and desktop | | | |

## 7. Notifications

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | Transactional email from your domain with SPF and DKIM; DMARC record present (probe for DMARC and SPF) | | | |
| P0 | Toasts announced via `aria-live`, not color-only; errors stay until dismissed | | | |
| P1 | Notification center for events that matter after the toast | | | |
| P1 | Preference page per channel (email, in-app, push) | | | |
| P1 | Marketing email: `List-Unsubscribe` and `List-Unsubscribe-Post` headers plus a visible link | | | |
| P1 | Templates versioned in the repo; test send in Preview | | | |
| P2 | Digest or batching for noisy events; DMARC moved past `p=none` | | | |

## 8. Footer and legal

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | Privacy policy and Terms linked from every page, including 404 | | | |
| P0 | Contact or support link | | | |
| P1 | Cookie notice and consent before non-essential cookies or trackers load | | | |
| P1 | Security disclosure link (to `security.txt` or a policy page) | | | |
| P1 | Status page link | | | |
| P1 | AI-use disclosure where AI generates user-facing content | | | |
| P2 | Accessibility statement; social links; copyright year rendered dynamically | | | |

## 9. Monitoring and operations

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | Uptime check on home and `/health` alerting a person | | | |
| P0 | Error tracking on frontend and backend | | | |
| P0 | Database backups with one restore actually tested | | | |
| P1 | Structured logs with no secrets or PII | | | |
| P1 | Analytics load only after consent where required | | | |
| P1 | Runbook: how to roll back, rotate a secret, and take the site down | | | |

## 10. UX floor

| Pri | Item | Status | Evidence | Owner |
|---|---|---|---|---|
| P0 | Branded 404 and 500 pages | | | |
| P0 | Keyboard navigation and visible focus | | | |
| P1 | Loading, empty, and error states on every data view | | | |
| P1 | WCAG 2.2 AA contrast | | | |
| P1 | Favicon set and web app manifest; PWA install only if offline behavior is defined | | | |
