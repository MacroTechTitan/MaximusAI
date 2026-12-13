---
name: maximus-platform-baseline
description: "Launch baseline for AI-built web platforms (Lovable, Vercel, Render, Cloudflare, agent-managed repos): env vars, edge and TLS, security headers, real 404s, SEO-friendly URLs, notifications and email auth, footer and legal, monitoring. Use for 'new platform checklist', 'launch readiness', 'harden my Lovable app', 'platform baseline'."
metadata: '{"openclaw": {"pillar": "build", "source": "maximus"}}'
---

# Maximus — Platform Baseline

Every new web platform gets the same floor before launch, whatever built it. AI builders ship a working app fast and skip the boring parts: secrets end up in the browser bundle, unknown URLs return 200, there is no `security.txt`, the footer has no legal pages, and email lands in spam. This skill is that floor, as a checklist plus a probe that verifies the public half. The full item list is in `BASELINE.md`, and dated facts and sources are in `references/platform-baseline-2026-12.md`.

## When to use

- Starting a new platform, or taking over one built in Lovable, v0, Bolt, Replit, or by Claude Code or Codex.
- Before the first public launch, before a custom domain goes live, and again each quarter.
- Not for one service's deploy pipeline (maximus-devops-ship), deep SEO work (AI SEO pack), payments (maximus-fintech-payments), or AI feature safety (maximus-ai-safety-governance). This skill points to those.

## Scope boundary

| Need | Use |
|---|---|
| The launch floor across the whole stack | this skill |
| CI/CD, IaC, canaries, SLOs, rollback | maximus-devops-ship |
| Crawlability, schema, Core Web Vitals in depth | maximus-technical-seo (AI SEO pack) |
| Content, titles, internal links | maximus-content-seo (AI SEO pack) |
| Stripe, webhooks, money handling | maximus-fintech-payments |
| PII, prompt injection, AI audit logs | maximus-ai-safety-governance |
| Streaming, citations, AI error states | maximus-ai-ux-patterns |
| Reviewing the code an agent wrote | maximus-code-review |

## Procedure

1. **Pick the stack map and write it down.** One row per layer: source (GitHub repo), builder (Lovable, agent), frontend host (Vercel or Lovable), servers, workers and cron (Render), database and auth, edge and DNS (Cloudflare), email, monitoring. Put it in the repo README. Every later step checks against it.
2. **Make GitHub the source of truth.** Sync the Lovable project to GitHub. Agents (Claude Code, Codex, ChatGPT) work on branches and open PRs. Protect `main`, require CI, and commit an `AGENTS.md` or `CLAUDE.md` with the repo's rules. No direct edits on the host dashboard that never reach git.
3. **Split env vars by environment and exposure.** Keep separate Production, Preview, and Development values. Anything with a client prefix (`VITE_`, `NEXT_PUBLIC_`) is public: it is bundled into the JavaScript. Secrets live only in server code, serverless functions, or edge functions. Commit `.env.example` with names and no values. Vercel applies changes only to new deployments, so redeploy after editing. On Render, a service-level variable overrides a group value, and editing a group redeploys every linked service with autodeploy on.
4. **Set up the edge.** Proxy the site through Cloudflare. Set SSL/TLS to Full (strict), never Flexible, which leaves Cloudflare-to-origin traffic unencrypted. Turn on Always Use HTTPS and HSTS. Pick one canonical host (apex or `www`) and 301 the other. Add rate limits on sign-in, sign-up, password reset, and paid API routes, and a bot challenge such as Turnstile on public forms. Leave mail records unproxied.
5. **Send security headers from one place.** Use `vercel.json`, a Cloudflare rule, or server middleware (`templates/`): HSTS, a CSP without `unsafe-eval` where the framework allows, `frame-ancestors` or `X-Frame-Options`, `nosniff`, `Referrer-Policy`, and a `Permissions-Policy` that denies what you don't use. Remove `X-Powered-By`.
6. **Lock down data and auth.** Turn on row-level security for every table the browser can reach, and test it as another user. Run the builder's security scan before every publish (Lovable runs automatic checks before publishing and can block publishing on critical findings). Verify webhook signatures. Keep admin routes off the public bundle. Scan dependencies in CI. Run an external self-audit before launch and after major changes.
7. **Publish a way to report vulnerabilities.** Serve `/.well-known/security.txt` with `Contact` and `Expires` (template provided). It covers only the exact host it is served from, so every subdomain needs its own.
8. **Make URLs and status codes honest.** Use lowercase, hyphenated, readable slugs with no fragments for content and as few query parameters as possible. Pick one trailing-slash policy. Unknown paths must return a real 404, or the SPA must redirect to a URL that returns 404 or set `noindex`. A SPA that returns 200 for everything creates soft 404s. Give each route a unique title, description, canonical, and Open Graph tags. Prerender or server-render public pages. Serve `robots.txt` and `sitemap.xml`, and add JSON-LD for the organization and key pages.
9. **Build notifications as a system.** Transactional email from your own domain with SPF, DKIM, and DMARC aligned. Marketing email needs one-click unsubscribe headers and a visible unsubscribe link. In the app, announce toasts to screen readers, keep a notification center for anything that matters after the toast fades, and offer a preference page per channel. Batch noisy events into digests. Keep templates in the repo.
10. **Ship the standard footer.** Company name and copyright, Privacy, Terms, cookie notice if you set non-essential cookies, contact or support, security disclosure link, status page, accessibility statement, social links, and an AI-use disclosure if AI generates user-facing content. Same footer on every page, including 404.
11. **Watch it.** Uptime checks on the home page and a `/health` route, error tracking front and back, structured logs without secrets or PII, alerts to a person, and a tested backup restore. Measure Core Web Vitals at the 75th percentile (LCP 2.5 s, INP 200 ms, CLS 0.1).
12. **Verify, then record.** Run `examples/platform_baseline_check.py https://your.domain` and fix every FAIL. Fill in `BASELINE.md` with status per item and link it from the README. Re-run on every domain change and quarterly.

## Gotchas

- **`VITE_SUPABASE_ANON_KEY` is fine, `VITE_OPENAI_API_KEY` is a leak.** Public keys are safe only when RLS or server checks enforce access.
- **Soft 404s from SPA hosting.** The default "rewrite everything to index.html" returns 200 for junk URLs. Test a random path.
- **Flexible SSL looks secure.** The padlock shows, but the origin hop is plaintext.
- **Editing env vars without redeploying.** The old deployment keeps the old value.
- **One `security.txt` for the apex only.** Subdomains are not covered.
- **CSP in report-only mode forever.** Set a date to enforce it.
- **Footer links that 404.** Legal pages generated once and never routed.
- **DMARC at `p=none` forever.** Fine to start, but move to `quarantine` once reports are clean.

## Output

The stack map, a filled `BASELINE.md` (item, status, evidence, owner), the probe output, and a short fix list ordered by launch blockers first.
