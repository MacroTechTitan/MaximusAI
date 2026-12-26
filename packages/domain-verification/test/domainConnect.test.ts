import { readFileSync } from 'node:fs';
import { describe, expect, it, beforeAll } from 'vitest';
import {
  buildSignedApplyUrl,
  buildTxtRecord,
  discoverSettings,
  domainConnect,
  supportsTemplate,
  type DomainConnectSettings,
} from '../src/index.js';
import { fakeFetcher } from './helpers.js';

const SETTINGS_URL = 'https://api.dnsprovider.test-dc.com/v2/example.com/settings';
const SETTINGS = {
  providerId: 'dnsprovider.com',
  providerName: 'DNSProvider',
  providerDisplayName: 'DNS Provider',
  urlSyncUX: 'https://dc.dnsprovider.test-dc.com/',
  urlAsyncUX: 'https://dc.dnsprovider.test-dc.com/async',
  urlAPI: 'https://api.dnsprovider.test-dc.com/',
  width: 750,
  height: 750,
  nameServers: ['ns1.dnsprovider.com'],
};
const PUBLIC = { 'api.dnsprovider.test-dc.com': ['93.184.216.34'] };
const txt = (value: string | null) => async (name: string) => {
  expect(name).toBe('_domainconnect.example.com');
  return value === null ? [] : [value];
};

describe('discoverSettings', () => {
  it('reads _domainconnect and fetches settings through the guard', async () => {
    const { fetcher, requests } = fakeFetcher(PUBLIC, { [SETTINGS_URL]: { body: JSON.stringify(SETTINGS) } });
    const res = await discoverSettings('Example.com', { resolveTxt: txt('api.dnsprovider.test-dc.com'), fetcher });
    expect(res).toEqual({
      ok: true,
      settings: {
        domain: 'example.com',
        providerId: 'dnsprovider.com',
        providerName: 'DNSProvider',
        providerDisplayName: 'DNS Provider',
        urlSyncUX: 'https://dc.dnsprovider.test-dc.com',
        urlAsyncUX: 'https://dc.dnsprovider.test-dc.com/async',
        urlAPI: 'https://api.dnsprovider.test-dc.com',
        width: 750,
        height: 750,
        nameServers: ['ns1.dnsprovider.com'],
      },
    });
    expect(requests[0]!.maxBytes).toBe(65_536);
  });

  it('accepts a _domainconnect value with a scheme and path', async () => {
    const url = 'https://api.dnsprovider.test-dc.com/client/v4/dns/domainconnect/v2/example.com/settings';
    const { fetcher } = fakeFetcher(PUBLIC, { [url]: { body: JSON.stringify(SETTINGS) } });
    const res = await discoverSettings('example.com', {
      resolveTxt: txt('https://api.dnsprovider.test-dc.com/client/v4/dns/domainconnect/'),
      fetcher,
    });
    expect(res.ok).toBe(true);
  });

  it('is unsupported without a _domainconnect record', async () => {
    const { fetcher } = fakeFetcher(PUBLIC, {});
    expect(await discoverSettings('example.com', { resolveTxt: txt(null), fetcher })).toMatchObject({ ok: false, status: 'unsupported' });
  });

  it('is error when the TXT lookup throws', async () => {
    const { fetcher } = fakeFetcher(PUBLIC, {});
    const res = await discoverSettings('example.com', { resolveTxt: async () => { throw new Error('SERVFAIL'); }, fetcher });
    expect(res).toMatchObject({ ok: false, status: 'error' });
  });

  it('refuses a _domainconnect target that resolves to a private address', async () => {
    const { fetcher, requests } = fakeFetcher({ 'dc.attacker.example.net': ['169.254.169.254'] }, {});
    const res = await discoverSettings('example.com', { resolveTxt: txt('dc.attacker.example.net'), fetcher });
    expect(res).toMatchObject({ ok: false, status: 'refused' });
    expect(requests).toHaveLength(0);
  });

  it('refuses IP-literal and malformed _domainconnect values', async () => {
    const { fetcher } = fakeFetcher({}, {});
    expect(await discoverSettings('example.com', { resolveTxt: txt('127.0.0.1'), fetcher })).toMatchObject({ ok: false, status: 'refused' });
    expect(await discoverSettings('example.com', { resolveTxt: txt('host with spaces'), fetcher })).toMatchObject({ ok: false, status: 'refused' });
  });

  it('rejects settings without providerId or an https urlAPI', async () => {
    for (const body of ['not json', JSON.stringify({ urlAPI: 'https://x.com' }), JSON.stringify({ providerId: 'x', urlAPI: 'http://x.com' })]) {
      const { fetcher } = fakeFetcher(PUBLIC, { [SETTINGS_URL]: { body } });
      const res = await discoverSettings('example.com', { resolveTxt: txt('api.dnsprovider.test-dc.com'), fetcher });
      expect(res).toMatchObject({ ok: false, status: 'error' });
    }
  });

  it('drops non-https UX URLs', async () => {
    const { fetcher } = fakeFetcher(PUBLIC, { [SETTINGS_URL]: { body: JSON.stringify({ ...SETTINGS, urlSyncUX: 'http://dc.dnsprovider.test-dc.com' }) } });
    const res = await discoverSettings('example.com', { resolveTxt: txt('api.dnsprovider.test-dc.com'), fetcher });
    expect(res.ok && res.settings.urlSyncUX).toBeUndefined();
  });
});

describe('supportsTemplate', () => {
  const settings: DomainConnectSettings = {
    domain: 'example.com',
    providerId: 'dnsprovider.com',
    urlSyncUX: 'https://dc.dnsprovider.test-dc.com',
    urlAPI: 'https://api.dnsprovider.test-dc.com',
  };
  const TEMPLATE_URL = 'https://api.dnsprovider.test-dc.com/v2/domainTemplates/providers/macrotechtitan.com/services/titanshield-verify';

  it('is true when the provider returns 200 for the template', async () => {
    const { fetcher } = fakeFetcher(PUBLIC, { [TEMPLATE_URL]: { body: '{}' } });
    expect(await supportsTemplate(settings, 'macrotechtitan.com', 'titanshield-verify', fetcher)).toBe(true);
  });

  it('is false on 404, on guard refusal, and without a sync UX', async () => {
    let f = fakeFetcher(PUBLIC, {});
    expect(await supportsTemplate(settings, 'macrotechtitan.com', 'titanshield-verify', f.fetcher)).toBe(false);
    f = fakeFetcher({ 'api.dnsprovider.test-dc.com': ['10.0.0.1'] }, { [TEMPLATE_URL]: { body: '{}' } });
    expect(await supportsTemplate(settings, 'macrotechtitan.com', 'titanshield-verify', f.fetcher)).toBe(false);
    f = fakeFetcher(PUBLIC, { [TEMPLATE_URL]: { body: '{}' } });
    const { urlSyncUX: _drop, ...noSync } = settings;
    expect(await supportsTemplate(noSync, 'macrotechtitan.com', 'titanshield-verify', f.fetcher)).toBe(false);
  });

  it('rejects malformed ids', async () => {
    const { fetcher } = fakeFetcher(PUBLIC, {});
    await expect(supportsTemplate(settings, 'Bad Id', 'titanshield-verify', fetcher)).rejects.toThrow(/providerId/);
    await expect(supportsTemplate(settings, 'macrotechtitan.com', '../x', fetcher)).rejects.toThrow(/serviceId/);
  });
});

describe('buildSignedApplyUrl', () => {
  let privatePem: string;
  let publicKey: CryptoKey;
  let privateKey: CryptoKey;

  beforeAll(async () => {
    const pair = await crypto.subtle.generateKey(
      { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
      true,
      ['sign', 'verify'],
    );
    publicKey = pair.publicKey;
    privateKey = pair.privateKey;
    const der = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
    const b64 = Buffer.from(der).toString('base64').replace(/(.{64})/g, '$1\n');
    privatePem = `-----BEGIN PRIVATE KEY-----\n${b64}\n-----END PRIVATE KEY-----\n`;
  });

  const settings: DomainConnectSettings = {
    domain: 'example.com',
    providerId: 'dnsprovider.com',
    urlSyncUX: 'https://dc.dnsprovider.test-dc.com/',
    urlAPI: 'https://api.dnsprovider.test-dc.com',
  };
  const base = {
    settings,
    providerId: 'macrotechtitan.com',
    serviceId: 'titanshield-verify',
    params: { token: 'abc+/= &x' },
    redirectUri: 'https://shield.macrotechtitan.com/domains/42?done=1',
    appOrigin: 'https://shield.macrotechtitan.com',
    state: 's-1',
    keyHost: '_dck1',
  };

  async function verifySig(url: string): Promise<boolean> {
    const u = new URL(url);
    const raw = u.search.slice(1);
    const sigIdx = raw.indexOf('&sig=');
    const signed = raw.slice(0, sigIdx);
    const sig = Buffer.from(u.searchParams.get('sig')!, 'base64');
    return crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, publicKey, sig, new TextEncoder().encode(signed));
  }

  it('builds a correctly signed URL from a PEM key', async () => {
    const url = await buildSignedApplyUrl({ ...base, privateKey: privatePem });
    const u = new URL(url);
    expect(`${u.origin}${u.pathname}`).toBe(
      'https://dc.dnsprovider.test-dc.com/v2/domainTemplates/providers/macrotechtitan.com/services/titanshield-verify/apply',
    );
    expect(u.search.startsWith('?domain=example.com&token=abc%2B%2F%3D%20%26x&redirect_uri=')).toBe(true);
    expect(u.searchParams.get('token')).toBe('abc+/= &x');
    expect(u.searchParams.get('redirect_uri')).toBe(base.redirectUri);
    expect(u.searchParams.get('state')).toBe('s-1');
    expect(u.searchParams.get('key')).toBe('_dck1');
    expect(url.endsWith('&key=_dck1')).toBe(true);
    expect(await verifySig(url)).toBe(true);
  });

  it('accepts a CryptoKey and an optional host', async () => {
    const url = await buildSignedApplyUrl({ ...base, privateKey, host: 'www' });
    expect(new URL(url).searchParams.get('host')).toBe('www');
    expect(await verifySig(url)).toBe(true);
  });

  it('signature breaks if the query is tampered with', async () => {
    const url = await buildSignedApplyUrl({ ...base, privateKey });
    expect(await verifySig(url.replace('token=abc', 'token=abd'))).toBe(false);
  });

  it('requires the key to be passed in and never reads env', async () => {
    process.env.DOMAIN_CONNECT_PRIVATE_KEY = privatePem;
    process.env.DC_PRIVATE_KEY = privatePem;
    try {
      // @ts-expect-error privateKey omitted on purpose
      await expect(buildSignedApplyUrl({ ...base })).rejects.toThrow(/privateKey is required/);
      await expect(buildSignedApplyUrl({ ...base, privateKey: '' })).rejects.toThrow(/privateKey is required/);
    } finally {
      delete process.env.DOMAIN_CONNECT_PRIVATE_KEY;
      delete process.env.DC_PRIVATE_KEY;
    }
    const src = readFileSync(new URL('../src/domainConnect.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/process\.env|Deno\.env|import\.meta\.env/);
  });

  it('rejects PKCS#1 and garbage keys with a clear message', async () => {
    await expect(buildSignedApplyUrl({ ...base, privateKey: '-----BEGIN RSA PRIVATE KEY-----\nAAA\n-----END RSA PRIVATE KEY-----' }))
      .rejects.toThrow(/pkcs8/);
    await expect(buildSignedApplyUrl({ ...base, privateKey: 'nope' })).rejects.toThrow(/PKCS#8/);
  });

  it('enforces a same-origin https redirect_uri', async () => {
    await expect(buildSignedApplyUrl({ ...base, privateKey, redirectUri: 'https://evil.example.net/cb' })).rejects.toThrow(/same-origin/);
    await expect(buildSignedApplyUrl({ ...base, privateKey, redirectUri: 'http://shield.macrotechtitan.com/cb', appOrigin: 'http://shield.macrotechtitan.com' })).rejects.toThrow(/https/);
    const { appOrigin: _a, ...noOrigin } = base;
    await expect(buildSignedApplyUrl({ ...noOrigin, privateKey })).rejects.toThrow(/appOrigin/);
  });

  it('rejects reserved params, bad key hosts and missing sync UX', async () => {
    await expect(buildSignedApplyUrl({ ...base, privateKey, params: { sig: 'x' } })).rejects.toThrow(/reserved/);
    await expect(buildSignedApplyUrl({ ...base, privateKey, keyHost: '_dck1.evil.net' })).rejects.toThrow(/keyHost/);
    const { urlSyncUX: _u, ...noSync } = settings;
    await expect(buildSignedApplyUrl({ ...base, privateKey, settings: noSync })).rejects.toThrow(/urlSyncUX/);
  });

  it('is exposed on the domainConnect namespace', () => {
    expect(domainConnect.buildSignedApplyUrl).toBe(buildSignedApplyUrl);
    expect(domainConnect.discoverSettings).toBe(discoverSettings);
    expect(domainConnect.supportsTemplate).toBe(supportsTemplate);
  });
});

describe('templates/titanshield-verify.json', () => {
  const tpl = JSON.parse(readFileSync(new URL('../templates/titanshield-verify.json', import.meta.url), 'utf8'));

  it('matches the DevOS spec values', () => {
    expect(tpl.providerId).toBe('macrotechtitan.com');
    expect(tpl.serviceId).toBe('titanshield-verify');
    expect(tpl.syncPubKeyDomain).toBe('dckey.macrotechtitan.com');
    expect(tpl.records).toEqual([
      expect.objectContaining({ type: 'TXT', host: '@', data: 'titanshield-verify=%token%' }),
    ]);
  });

  it('produces the same record as buildTxtRecord once %token% is substituted', () => {
    const token = 'Zm9vYmFyYmF6cXV4MTIzNDU2Nzg5MA';
    expect(tpl.records[0].data.replace('%token%', token)).toBe(buildTxtRecord('titanshield', token).value);
  });
});
