# Maximus grows to 62 — a launch floor for AI-built platforms

*2026-12-12 · Macro Tech Titan*

An AI builder will get you a working app in an afternoon. Lovable writes the React, Claude Code wires the API, Vercel or Render hosts it, and Cloudflare sits in front. What none of them does by default is the floor under the app: the parts nobody demos, that decide whether the site is secure, findable, and fit to launch.

`maximus-platform-baseline` is that floor. It joins core under Build & Ship, which now has 11 skills. Suite total: 62.

## What it covers

One procedure across the whole stack, in the order you would hit it:

- **Source and agents.** GitHub is the source of truth, the builder syncs to it, and agents work through PRs against a protected `main`.
- **Env vars.** Separate values per environment. Anything prefixed `VITE_` or `NEXT_PUBLIC_` ends up in the browser bundle ([Vite docs](https://vite.dev/guide/env-and-mode)). Vercel applies changes only to new deployments ([Vercel docs](https://vercel.com/docs/environment-variables)).
- **Edge and TLS.** Cloudflare at Full (strict), not Flexible, which leaves the hop to your origin unencrypted ([Cloudflare docs](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/)).
- **Security.** Headers set in one place, row-level security tested as a second user, the builder's security scan run before every publish ([Lovable docs](https://docs.lovable.dev/features/security)), and a `security.txt` on every host, because it covers only the host it is served from ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116)).
- **URLs and SEO.** Lowercase, hyphenated slugs and no fragment routing ([Google](https://developers.google.com/search/docs/crawling-indexing/url-structure)). Unknown paths must return a real 404, not a 200 from the SPA fallback ([Google](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)).
- **Notifications.** Domain email with SPF, DKIM, and DMARC, and one-click unsubscribe for marketing mail ([Gmail sender guidelines](https://support.google.com/a/answer/81126)). In the app: accessible toasts, a notification center, and per-channel preferences.
- **Footer and legal.** Privacy, Terms, contact, security disclosure, status, and an AI-use note where it applies, on every page including the 404.
- **Monitoring.** Uptime checks, error tracking, logs without secrets, and a backup you have actually restored.

It ships with `BASELINE.md`, a P0/P1/P2 checklist you copy into each repo, templates for `vercel.json`, `_headers`, and `security.txt`, and a read-only probe that checks the public half of the list.

## We ran it on ourselves first

Before publishing, we pointed the probe at five of our own production sites. None served a `security.txt`. Three answered 200 for a URL that does not exist. Three sent no Content-Security-Policy. All five had DMARC at `p=none` or missing. Every one of those is a ten-minute fix that nobody does until a checklist says so. That is the point of a baseline.

## Try it

```bash
python3 skills/maximus-platform-baseline/examples/platform_baseline_check.py https://your.domain
```

FAIL means launch blocker. WARN means the 30-day list. The skill is in [`skills/maximus-platform-baseline`](https://github.com/MacroTechTitan/MaximusAI/tree/main/skills/maximus-platform-baseline).
