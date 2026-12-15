# @maximus/domain-verification

Prove a user controls a domain before acting on it, without ever holding their
DNS, registrar or hosting credentials. Reference implementation of the DevOS
[Domain Ownership Verification](https://docs.devos.macrotechtitan.com/architecture/domain-verification)
pattern — the spec is the source of truth; this package is the code.

Framework-agnostic TypeScript. No runtime dependencies. DNS and HTTP are
injected, so it runs on Node, Deno, Bun, edge workers or behind whatever
resolver your platform already trusts.

## What's in it

| Export | Does |
| --- | --- |
| `generateToken(bytes = 24)` | Web Crypto random, base64url, ≥128 bits enforced |
| `normalizeDomain(input)` | Lower-case punycode hostname; strips scheme/path/port/trailing dot; rejects IP literals, single-label and internal names (`DomainVerificationError.code`) |
| `buildTxtRecord(platform, token)` | `{ type: 'TXT', host: '@', value: '<platform>-verify=<token>' }` |
| `buildWellKnownPath(platform)` | `/.well-known/<platform>-verify.txt` |
| `detectDnsProvider(nsRecords)` | `{ id, name }` for Cloudflare, GoDaddy, Namecheap, Squarespace, Route 53, Bluehost, IONOS, Porkbun, Hostinger, Vercel, Netlify, DigitalOcean, Wix, or `other` |
| `verifyTxt(domain, expected, resolver \| resolvers[])` | Exact TXT match on the apex; next resolver tried only if the previous one throws |
| `verifyWellKnown(domain, expected, fetcher, { platform })` | HTTPS GET of the fixed well-known path through the SSRF guard |
| `isBlockedAddress(ip)` / `guardedGet(url, fetcher)` | The guard itself, reusable for any fetch to a user-controlled host |
| `domainConnect.discoverSettings(domain, { resolveTxt, fetcher })` | `_domainconnect` TXT → provider settings JSON (guarded) |
| `domainConnect.supportsTemplate(settings, providerId, serviceId, fetcher)` | `true` only if the provider has onboarded the template and has a sync UX |
| `domainConnect.buildSignedApplyUrl({ ..., privateKey, keyHost })` | Signed (RSA-SHA256) synchronous apply URL; key passed in by the caller, never read from env |
| `templates/titanshield-verify.json` | Domain Connect template to submit to DNS providers |

Every check returns `verified | not_found | refused | error`. `error` means
*could not check* (resolver down, timeout) — show that, never "failed".

## SSRF guard

`verifyWellKnown`, `discoverSettings` and `supportsTemplate` fetch URLs a
user (or attacker) controls. The guard:

- allows `https:` on port 443 only, no credentials, no IP-literal hosts;
- resolves the host via your fetcher and refuses if **any** address is private,
  loopback, link-local, CGNAT, multicast, reserved, documentation, or cloud
  metadata (`169.254.169.254`, `fd00:ec2::254`, `100.100.100.200`), including
  IPv4 embedded in IPv6 (mapped, NAT64, 6to4);
- hands your fetcher the vetted `address` to connect to — connect to that
  address (with `hostname` as Host/SNI), not the hostname, or DNS rebinding
  reopens the hole;
- follows redirects only to the same host (max 3) — the fetcher must not follow
  them itself;
- enforces a 10 s overall deadline (aborts `signal`) and a body cap (4 KB for
  the file, 64 KB for Domain Connect JSON).

## Adapters

```ts
import { promises as dns } from 'node:dns';
import type { GuardedFetcher, TxtResolver } from '@maximus/domain-verification';

// Node resolver. In production put a DoH resolver first and this second.
export const nodeTxt: TxtResolver = async (name) => {
  try { return await dns.resolveTxt(name); }
  catch (e: any) { if (e.code === 'ENODATA' || e.code === 'ENOTFOUND') return []; throw e; }
};

// The fetcher must: resolve A+AAAA; connect to req.address with SNI/Host = req.hostname;
// not follow redirects; respect req.signal. (e.g. undici Agent with a pinned `connect.lookup`.)
export declare const fetcher: GuardedFetcher;
```

## Usage

```ts
import {
  normalizeDomain, generateToken, buildTxtRecord, detectDnsProvider,
  verifyTxt, verifyWellKnown, domainConnect,
} from '@maximus/domain-verification';

const domain = normalizeDomain(input);              // throws on IPs / internal names
const token = generateToken();                      // store bound to domain + account, 7-day expiry
const record = buildTxtRecord('titanshield', token);
const provider = detectDnsProvider(await dns.resolveNs(domain));

const r = await verifyTxt(domain, record.value, [dohResolver, nodeTxt]);
const f = await verifyWellKnown(domain, token, fetcher, { platform: 'titanshield' });

const d = await domainConnect.discoverSettings(domain, { resolveTxt: nodeTxt, fetcher });
if (d.ok && await domainConnect.supportsTemplate(d.settings, 'macrotechtitan.com', 'titanshield-verify', fetcher)) {
  const url = await domainConnect.buildSignedApplyUrl({
    settings: d.settings,
    providerId: 'macrotechtitan.com',
    serviceId: 'titanshield-verify',
    params: { token },
    redirectUri: 'https://shield.macrotechtitan.com/domains/verified',
    appOrigin: 'https://shield.macrotechtitan.com',
    privateKey: secrets.domainConnectPrivateKey,     // PKCS#8 PEM or CryptoKey, from YOUR secret store
    keyHost: '_dck1',                                 // TXT _dck1.dckey.macrotechtitan.com holds the public key
  });
}
```

Not in scope here (the app owns them): token storage and expiry, 90-day
re-verification, rate limits, blocklist, audit log, provider help links and
the auto-check loop. See the spec's implementation checklist.

## Develop

```bash
cd packages/domain-verification
npm install
npm test          # vitest
npm run typecheck
npm run build     # -> dist/
```

## License

MIT, same as the rest of the repository.
