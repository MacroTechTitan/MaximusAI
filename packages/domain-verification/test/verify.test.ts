import { describe, expect, it } from 'vitest';
import { guardedGet, isBlockedAddress, verifyTxt, verifyWellKnown } from '../src/index.js';
import { fakeFetcher } from './helpers.js';

const TOKEN = 'titanshield-verify=Zm9vYmFyYmF6cXV4MTIzNDU2Nzg5MA';
const URL_OK = 'https://example.com/.well-known/titanshield-verify.txt';

describe('isBlockedAddress', () => {
  it.each([
    '127.0.0.1', '10.0.0.1', '169.254.169.254', '172.16.5.4', '192.168.1.1', '100.64.0.1',
    '100.100.100.200', '0.0.0.0', '224.0.0.1', '255.255.255.255', '198.18.0.1',
    '::1', '::', 'fe80::1', 'fd00:ec2::254', 'fc00::1', 'ff02::1',
    '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:169.254.169.254', '64:ff9b::a00:1', '2002:a00:1::',
    '2001:db8::1', '[::1]', 'fe80::1%eth0', 'not-an-ip', '',
  ])('blocks %s', (ip) => {
    expect(isBlockedAddress(ip)).toBe(true);
  });

  it.each(['93.184.216.34', '1.1.1.1', '8.8.8.8', '2606:4700:4700::1111', '2a00:1450:4001:80b::200e', '::ffff:8.8.8.8'])(
    'allows public %s',
    (ip) => {
      expect(isBlockedAddress(ip)).toBe(false);
    },
  );
});

describe('verifyTxt', () => {
  it('verifies an exact match, joining chunked records', async () => {
    const res = await verifyTxt('Example.com', TOKEN, async (name) => {
      expect(name).toBe('example.com');
      return ['v=spf1 -all', [TOKEN.slice(0, 10), TOKEN.slice(10)]];
    });
    expect(res).toMatchObject({ verified: true, status: 'verified', method: 'dns-txt', domain: 'example.com' });
  });

  it('accepts a quoted record', async () => {
    const res = await verifyTxt('example.com', TOKEN, async () => [`"${TOKEN}"`]);
    expect(res.verified).toBe(true);
  });

  it('is not_found when the value differs, and reports what it saw', async () => {
    const res = await verifyTxt('example.com', TOKEN, async () => [`${TOKEN}x`, 'other']);
    expect(res).toMatchObject({ verified: false, status: 'not_found' });
    expect(res.observed).toEqual([`${TOKEN}x`, 'other']);
  });

  it('is not_found with no records', async () => {
    const res = await verifyTxt('example.com', TOKEN, async () => []);
    expect(res.status).toBe('not_found');
  });

  it('falls back to the next resolver only when one throws', async () => {
    const calls: string[] = [];
    const res = await verifyTxt('example.com', TOKEN, [
      async () => {
        calls.push('primary');
        throw new Error('DoH unreachable');
      },
      async () => {
        calls.push('fallback');
        return [TOKEN];
      },
    ]);
    expect(calls).toEqual(['primary', 'fallback']);
    expect(res.verified).toBe(true);
  });

  it('reports error (could not check), not not_found, when every resolver fails', async () => {
    const res = await verifyTxt('example.com', TOKEN, [async () => { throw new Error('a'); }, async () => { throw new Error('b'); }]);
    expect(res).toMatchObject({ verified: false, status: 'error' });
    expect(res.reason).toMatch(/a; b/);
  });

  it('validates its inputs', async () => {
    await expect(verifyTxt('127.0.0.1', TOKEN, async () => [])).rejects.toThrow(/IP/);
    await expect(verifyTxt('example.com', '  ', async () => [])).rejects.toThrow(/expected/);
    await expect(verifyTxt('example.com', TOKEN, [])).rejects.toThrow(/resolver/);
  });
});

describe('verifyWellKnown', () => {
  const dns = { 'example.com': ['93.184.216.34'] };

  it('verifies a matching file (trimmed, BOM stripped) and connects to the vetted address', async () => {
    const { fetcher, requests } = fakeFetcher(dns, { [URL_OK]: { body: `﻿${TOKEN}\n` } });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res).toMatchObject({ verified: true, status: 'verified', method: 'well-known' });
    expect(requests[0]).toMatchObject({ url: URL_OK, hostname: 'example.com', address: '93.184.216.34', maxBytes: 4096 });
  });

  it('accepts byte bodies, async iterables and web streams', async () => {
    const enc = new TextEncoder().encode(TOKEN);
    async function* gen() { yield enc.slice(0, 5); yield enc.slice(5); }
    const stream = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(enc); c.close(); } });
    for (const body of [enc, gen(), stream]) {
      const { fetcher } = fakeFetcher(dns, { [URL_OK]: { body } });
      expect((await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' })).verified).toBe(true);
    }
  });

  it('is not_found on mismatch or non-200', async () => {
    let f = fakeFetcher(dns, { [URL_OK]: { body: 'wrong' } });
    expect((await verifyWellKnown('example.com', TOKEN, f.fetcher, { platform: 'titanshield' })).status).toBe('not_found');
    f = fakeFetcher(dns, {});
    const res = await verifyWellKnown('example.com', TOKEN, f.fetcher, { platform: 'titanshield' });
    expect(res).toMatchObject({ status: 'not_found', reason: 'HTTP 404' });
  });

  it('follows a same-host redirect', async () => {
    const { fetcher, requests } = fakeFetcher(dns, {
      [URL_OK]: { status: 301, location: '/verify/token.txt' },
      'https://example.com/verify/token.txt': { body: TOKEN },
    });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res.verified).toBe(true);
    expect(requests).toHaveLength(2);
  });

  it.each([
    ['127.0.0.1'],
    ['10.0.0.1'],
    ['169.254.169.254'],
    ['::1'],
  ])('refuses when the domain resolves to %s, without sending a request', async (ip) => {
    const { fetcher, requests } = fakeFetcher({ 'example.com': [ip] }, { [URL_OK]: { body: TOKEN } });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res).toMatchObject({ verified: false, status: 'refused' });
    expect(res.reason).toMatch(/non-public/);
    expect(requests).toHaveLength(0);
  });

  it('refuses if ANY resolved address is private (mixed public/private answer)', async () => {
    const { fetcher, requests } = fakeFetcher({ 'example.com': ['93.184.216.34', '10.0.0.1'] }, { [URL_OK]: { body: TOKEN } });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res.status).toBe('refused');
    expect(requests).toHaveLength(0);
  });

  it('refuses a cross-host redirect and never contacts the other host', async () => {
    const { fetcher, requests, resolved } = fakeFetcher(
      { 'example.com': ['93.184.216.34'], 'evil.example.net': ['93.184.216.35'] },
      {
        [URL_OK]: { status: 302, location: 'https://evil.example.net/.well-known/titanshield-verify.txt' },
        'https://evil.example.net/.well-known/titanshield-verify.txt': { body: TOKEN },
      },
    );
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res).toMatchObject({ verified: false, status: 'refused' });
    expect(res.reason).toMatch(/another host/);
    expect(resolved).toEqual(['example.com']);
    expect(requests).toHaveLength(1);
  });

  it('refuses redirects to www, to IP literals, to http and to other ports', async () => {
    for (const location of [
      'https://www.example.com/x',
      'https://169.254.169.254/latest/meta-data/',
      'http://example.com/x',
      'https://example.com:8443/x',
    ]) {
      const { fetcher } = fakeFetcher(dns, { [URL_OK]: { status: 302, location } });
      const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
      expect(res.status, location).toBe('refused');
    }
  });

  it('refuses redirect loops', async () => {
    const { fetcher } = fakeFetcher(dns, { [URL_OK]: { status: 302, location: URL_OK } });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res).toMatchObject({ status: 'refused', reason: 'too many redirects' });
  });

  it('refuses oversize bodies', async () => {
    const { fetcher } = fakeFetcher(dns, { [URL_OK]: { body: 'x'.repeat(5000) } });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res).toMatchObject({ status: 'refused' });
    expect(res.reason).toMatch(/exceeds 4096/);
  });

  it('times out with status error (could not check) and aborts the request', async () => {
    const { fetcher, requests } = fakeFetcher(dns, { [URL_OK]: { hang: true } });
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield', timeoutMs: 50 });
    expect(res).toMatchObject({ status: 'error' });
    expect(res.reason).toMatch(/timed out/);
    expect(requests[0]!.signal.aborted).toBe(true);
  });

  it('defaults to a 10 s timeout', async () => {
    const { fetcher } = fakeFetcher(dns, { [URL_OK]: { body: TOKEN } });
    let seen = 0;
    const orig = globalThis.setTimeout;
    globalThis.setTimeout = ((fn: () => void, ms?: number) => { seen = ms ?? 0; return orig(fn, ms); }) as typeof setTimeout;
    try {
      await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    } finally {
      globalThis.setTimeout = orig;
    }
    expect(seen).toBe(10_000);
  });

  it('is error when the host does not resolve', async () => {
    const { fetcher } = fakeFetcher({}, {});
    const res = await verifyWellKnown('example.com', TOKEN, fetcher, { platform: 'titanshield' });
    expect(res.status).toBe('error');
  });

  it('only fetches /.well-known/ paths', async () => {
    const { fetcher } = fakeFetcher(dns, {});
    await expect(verifyWellKnown('example.com', TOKEN, fetcher, { path: '/admin' })).rejects.toThrow(/well-known/);
    await expect(verifyWellKnown('example.com', TOKEN, fetcher, { path: '/.well-known/../admin' })).rejects.toThrow(/well-known/);
    await expect(verifyWellKnown('example.com', TOKEN, fetcher, {})).rejects.toThrow(/platform/);
  });
});

describe('guardedGet', () => {
  it('refuses IP-literal URLs before resolving', async () => {
    const { fetcher, resolved } = fakeFetcher({}, {});
    for (const url of ['https://127.0.0.1/', 'https://[::1]/', 'https://169.254.169.254/latest']) {
      const out = await guardedGet(url, fetcher);
      expect(out).toMatchObject({ ok: false, kind: 'refused' });
    }
    expect(resolved).toHaveLength(0);
  });

  it('refuses non-https and URLs with credentials', async () => {
    const { fetcher } = fakeFetcher({ 'example.com': ['93.184.216.34'] }, {});
    expect(await guardedGet('http://example.com/', fetcher)).toMatchObject({ ok: false, kind: 'refused' });
    expect(await guardedGet('https://u:p@example.com/', fetcher)).toMatchObject({ ok: false, kind: 'refused' });
    expect(await guardedGet('not a url', fetcher)).toMatchObject({ ok: false, kind: 'refused' });
  });
});
