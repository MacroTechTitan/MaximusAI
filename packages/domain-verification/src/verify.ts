import { normalizeDomain } from './domain.js';
import { DomainVerificationError } from './errors.js';
import { isBlockedAddress, parseIPv4 } from './ssrf.js';
import { buildWellKnownPath } from './records.js';

/* ------------------------------------------------------------------ */
/* Runtime adapters (supplied by the app)                             */
/* ------------------------------------------------------------------ */

/**
 * Returns the TXT records for a name. Each record may be a string or the raw
 * character-string chunks (as Node's dns.resolveTxt returns them); chunks are
 * joined. Throw on resolver failure; return [] for NXDOMAIN / no records.
 */
export type TxtResolver = (name: string) => Promise<ReadonlyArray<string | readonly string[]>>;

export interface GuardedRequest {
  /** Full https URL being requested. */
  url: string;
  /** Hostname for Host header and TLS SNI. */
  hostname: string;
  /**
   * The vetted IP address the fetcher MUST connect to. Connecting by hostname
   * instead re-resolves DNS and reopens a rebinding hole.
   */
  address: string;
  /** Abort when fired; the module also enforces its own deadline. */
  signal: AbortSignal;
  /** Body bytes the module will read; fetchers may stop early. */
  maxBytes: number;
}

export interface GuardedResponse {
  status: number;
  /** Location header for 3xx; the module validates it, the fetcher must NOT follow redirects. */
  location?: string | null;
  body: string | Uint8Array | AsyncIterable<Uint8Array> | ReadableStream<Uint8Array>;
}

export interface GuardedFetcher {
  /** All A and AAAA addresses for a hostname. */
  resolve(hostname: string): Promise<readonly string[]>;
  /** One HTTPS GET, no redirect following, connected to `address`. */
  get(request: GuardedRequest): Promise<GuardedResponse>;
}

/* ------------------------------------------------------------------ */
/* Results                                                            */
/* ------------------------------------------------------------------ */

/**
 * `verified`   proof found and matches.
 * `not_found`  checked successfully; proof absent or different (`observed` shows what we saw).
 * `refused`    the guard declined to fetch (private address, cross-host redirect, oversize, non-https).
 * `error`      could not check (resolver/network failure, timeout). Show "could not check", never "failed".
 */
export type VerificationStatus = 'verified' | 'not_found' | 'refused' | 'error';

export interface VerificationResult {
  verified: boolean;
  status: VerificationStatus;
  method: 'dns-txt' | 'well-known';
  domain: string;
  reason?: string;
  /** What we actually saw (TXT values, or the first line of the file), for owner-facing diagnostics. */
  observed?: string[];
}

/* ------------------------------------------------------------------ */
/* DNS TXT                                                            */
/* ------------------------------------------------------------------ */

function cleanTxt(record: string | readonly string[]): string {
  const joined = typeof record === 'string' ? record : record.join('');
  return joined.trim().replace(/^"(.*)"$/s, '$1');
}

/**
 * Check for an exact TXT value on the apex. Pass one resolver or an ordered
 * list (e.g. DoH primary, then a fallback); the next is tried only when the
 * previous one throws.
 */
export async function verifyTxt(
  domain: string,
  expected: string,
  resolver: TxtResolver | readonly TxtResolver[],
): Promise<VerificationResult> {
  const host = normalizeDomain(domain);
  if (typeof expected !== 'string' || expected.trim() === '') {
    throw new DomainVerificationError('invalid_argument', 'expected value is empty');
  }
  const resolvers = Array.isArray(resolver) ? resolver : [resolver as TxtResolver];
  if (resolvers.length === 0) {
    throw new DomainVerificationError('invalid_argument', 'at least one resolver is required');
  }

  const failures: string[] = [];
  for (const resolve of resolvers) {
    let records: ReadonlyArray<string | readonly string[]>;
    try {
      records = await resolve(host);
    } catch (err) {
      failures.push(err instanceof Error ? err.message : String(err));
      continue;
    }
    const observed = (records ?? []).map(cleanTxt);
    const want = expected.trim();
    if (observed.includes(want)) {
      return { verified: true, status: 'verified', method: 'dns-txt', domain: host, observed };
    }
    return {
      verified: false,
      status: 'not_found',
      method: 'dns-txt',
      domain: host,
      reason: observed.length ? 'expected TXT value not present' : 'no TXT records on the apex',
      observed,
    };
  }
  return {
    verified: false,
    status: 'error',
    method: 'dns-txt',
    domain: host,
    reason: `could not resolve TXT records: ${failures.join('; ')}`,
  };
}

/* ------------------------------------------------------------------ */
/* Guarded HTTPS GET (shared by the file method and Domain Connect)   */
/* ------------------------------------------------------------------ */

export interface GuardOptions {
  /** Overall deadline including redirects. Default 10 000 ms. */
  timeoutMs?: number;
  /** Body size cap in bytes. Default 4096. */
  maxBytes?: number;
  /** Same-host redirects to follow. Default 3. */
  maxRedirects?: number;
}

export type GuardedGetOutcome =
  | { ok: true; status: number; body: string; finalUrl: string }
  | { ok: false; kind: 'refused' | 'error'; reason: string };

class GuardRefusal extends Error {}
class GuardTimeout extends Error {}

async function readCapped(body: GuardedResponse['body'], maxBytes: number): Promise<string> {
  const decoder = new TextDecoder('utf-8', { fatal: false });
  if (typeof body === 'string') {
    if (new TextEncoder().encode(body).byteLength > maxBytes) throw new GuardRefusal(`response exceeds ${maxBytes} bytes`);
    return body;
  }
  if (body instanceof Uint8Array) {
    if (body.byteLength > maxBytes) throw new GuardRefusal(`response exceeds ${maxBytes} bytes`);
    return decoder.decode(body);
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  const push = (chunk: Uint8Array) => {
    total += chunk.byteLength;
    if (total > maxBytes) throw new GuardRefusal(`response exceeds ${maxBytes} bytes`);
    chunks.push(chunk);
  };
  if (typeof (body as ReadableStream<Uint8Array>).getReader === 'function') {
    const reader = (body as ReadableStream<Uint8Array>).getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) push(value);
      }
    } finally {
      reader.cancel().catch(() => undefined);
    }
  } else {
    for await (const chunk of body as AsyncIterable<Uint8Array>) push(chunk);
  }
  const all = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    all.set(c, off);
    off += c.byteLength;
  }
  return decoder.decode(all);
}

/**
 * HTTPS GET to a user-influenced URL with SSRF protections: https only, port
 * 443 only, every resolved address must be public, redirects only to the same
 * host, overall timeout, body size cap.
 */
export async function guardedGet(
  url: string,
  fetcher: GuardedFetcher,
  options: GuardOptions = {},
): Promise<GuardedGetOutcome> {
  const timeoutMs = options.timeoutMs ?? 10_000;
  const maxBytes = options.maxBytes ?? 4096;
  const maxRedirects = options.maxRedirects ?? 3;

  let current: URL;
  try {
    current = new URL(url);
  } catch {
    return { ok: false, kind: 'refused', reason: 'invalid URL' };
  }
  const originHost = current.hostname.toLowerCase();

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new GuardTimeout(`timed out after ${timeoutMs} ms`));
    }, timeoutMs);
  });

  const run = async (): Promise<GuardedGetOutcome> => {
    for (let hop = 0; ; hop++) {
      if (current.protocol !== 'https:') throw new GuardRefusal('only https is allowed');
      if (current.port !== '' && current.port !== '443') throw new GuardRefusal('only port 443 is allowed');
      if (current.username || current.password) throw new GuardRefusal('credentials in URL are not allowed');
      const hostname = current.hostname.toLowerCase();
      if (hostname !== originHost) throw new GuardRefusal(`redirect to another host (${hostname}) refused`);
      if (hostname.startsWith('[') || hostname.includes(':') || parseIPv4(hostname) !== null) {
        throw new GuardRefusal('IP literal hosts are not allowed');
      }

      const addresses = await fetcher.resolve(hostname);
      if (!addresses || addresses.length === 0) throw new Error(`${hostname} has no A/AAAA records`);
      const blocked = addresses.find((a) => isBlockedAddress(a));
      if (blocked) throw new GuardRefusal(`${hostname} resolves to a non-public address (${blocked})`);

      const res = await fetcher.get({
        url: current.toString(),
        hostname,
        address: addresses[0]!,
        signal: controller.signal,
        maxBytes,
      });

      if (res.status >= 300 && res.status < 400) {
        if (!res.location) throw new Error(`HTTP ${res.status} without Location`);
        if (hop >= maxRedirects) throw new GuardRefusal('too many redirects');
        let next: URL;
        try {
          next = new URL(res.location, current);
        } catch {
          throw new GuardRefusal('invalid redirect location');
        }
        current = next;
        continue;
      }
      const body = await readCapped(res.body, maxBytes);
      return { ok: true, status: res.status, body, finalUrl: current.toString() };
    }
  };

  try {
    return await Promise.race([run(), deadline]);
  } catch (err) {
    if (err instanceof GuardRefusal) return { ok: false, kind: 'refused', reason: err.message };
    const reason = err instanceof Error ? err.message : String(err);
    return { ok: false, kind: 'error', reason };
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* Well-known file                                                    */
/* ------------------------------------------------------------------ */

export interface WellKnownOptions extends GuardOptions {
  /** Platform slug; the path becomes buildWellKnownPath(platform). */
  platform?: string;
  /** Explicit `/.well-known/...` path; overrides `platform`. */
  path?: string;
}

/**
 * Fetch `https://<domain><path>` through the SSRF guard and compare the
 * trimmed body to `expected` (exact match).
 */
export async function verifyWellKnown(
  domain: string,
  expected: string,
  fetcher: GuardedFetcher,
  options: WellKnownOptions,
): Promise<VerificationResult> {
  const host = normalizeDomain(domain);
  if (typeof expected !== 'string' || expected.trim() === '') {
    throw new DomainVerificationError('invalid_argument', 'expected value is empty');
  }
  const path = options.path ?? (options.platform ? buildWellKnownPath(options.platform) : undefined);
  if (typeof path !== 'string' || !/^\/\.well-known\/[A-Za-z0-9._-]+$/.test(path)) {
    throw new DomainVerificationError('invalid_argument', 'pass options.platform or a /.well-known/<file> path');
  }

  const outcome = await guardedGet(`https://${host}${path}`, fetcher, options);
  const base = { method: 'well-known' as const, domain: host };
  if (!outcome.ok) {
    return { ...base, verified: false, status: outcome.kind, reason: outcome.reason };
  }
  if (outcome.status !== 200) {
    return { ...base, verified: false, status: 'not_found', reason: `HTTP ${outcome.status}` };
  }
  const body = outcome.body.replace(/^﻿/, '').trim();
  if (body === expected.trim()) {
    return { ...base, verified: true, status: 'verified', observed: [body] };
  }
  return {
    ...base,
    verified: false,
    status: 'not_found',
    reason: 'file content does not match',
    observed: [body.split(/\r?\n/, 1)[0]!.slice(0, 200)],
  };
}
