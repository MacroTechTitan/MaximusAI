import { describe, expect, it } from 'vitest';
import {
  buildTxtRecord,
  buildWellKnownPath,
  detectDnsProvider,
  DNS_PROVIDERS,
  DomainVerificationError,
  generateToken,
  isWellFormedToken,
  normalizeDomain,
} from '../src/index.js';

describe('generateToken', () => {
  it('returns base64url with at least 128 bits by default', () => {
    const t = generateToken();
    expect(t).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(t.length).toBe(32); // 24 bytes
    expect(isWellFormedToken(t)).toBe(true);
  });

  it('is unique across calls', () => {
    const set = new Set(Array.from({ length: 1000 }, () => generateToken()));
    expect(set.size).toBe(1000);
  });

  it('honours a custom size and refuses <128 bits', () => {
    expect(generateToken(16)).toHaveLength(22);
    expect(() => generateToken(15)).toThrow(DomainVerificationError);
    expect(() => generateToken(1.5)).toThrow(DomainVerificationError);
  });

  it('isWellFormedToken rejects short or non-base64url values', () => {
    expect(isWellFormedToken('abc')).toBe(false);
    expect(isWellFormedToken('a'.repeat(21) + '=')).toBe(false);
  });
});

describe('normalizeDomain', () => {
  it.each([
    ['Example.COM', 'example.com'],
    ['  example.com.  ', 'example.com'],
    ['https://example.com/path?q=1', 'example.com'],
    ['example.com:8443', 'example.com'],
    ['www.Example.com', 'www.example.com'],
    ['bücher.de', 'xn--bcher-kva.de'],
  ])('%s -> %s', (input, out) => {
    expect(normalizeDomain(input)).toBe(out);
  });

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['127.0.0.1', 'ip_literal'],
    ['http://10.0.0.1/', 'ip_literal'],
    ['0x7f.1', 'ip_literal'],
    ['[::1]', 'ip_literal'],
    ['localhost', 'single_label'],
    ['intranet', 'single_label'],
    ['printer.local', 'internal_name'],
    ['db.internal', 'internal_name'],
    ['router.home.arpa', 'internal_name'],
    ['foo.localhost', 'internal_name'],
    ['user:pw@example.com', 'invalid_hostname'],
    ['exa_mple.com', 'invalid_hostname'],
    ['-bad.com', 'invalid_hostname'],
  ])('rejects %j (%s)', (input, code) => {
    try {
      normalizeDomain(input);
      throw new Error('expected to throw');
    } catch (err) {
      expect(err).toBeInstanceOf(DomainVerificationError);
      expect((err as DomainVerificationError).code).toBe(code);
    }
  });
});

describe('buildTxtRecord / buildWellKnownPath', () => {
  it('builds the apex TXT record', () => {
    expect(buildTxtRecord('titanshield', 'abc_DEF-123')).toEqual({
      type: 'TXT',
      host: '@',
      value: 'titanshield-verify=abc_DEF-123',
    });
  });

  it('builds the well-known path', () => {
    expect(buildWellKnownPath('titanshield')).toBe('/.well-known/titanshield-verify.txt');
  });

  it('rejects bad platform slugs and tokens', () => {
    expect(() => buildTxtRecord('Titan Shield', 'abc')).toThrow(/platform/);
    expect(() => buildWellKnownPath('../etc')).toThrow(/platform/);
    expect(() => buildTxtRecord('titanshield', 'a b')).toThrow(/token/);
    expect(() => buildTxtRecord('titanshield', 'x"; other=1')).toThrow(/token/);
  });
});

describe('detectDnsProvider', () => {
  it.each([
    [['ada.ns.cloudflare.com', 'bob.ns.cloudflare.com'], 'cloudflare', 'Cloudflare'],
    [['ns01.domaincontrol.com.', 'NS02.DOMAINCONTROL.COM'], 'godaddy', 'GoDaddy'],
    [['dns1.registrar-servers.com'], 'namecheap', 'Namecheap'],
    [['ns-cloud-a1.googledomains.com'], 'squarespace', 'Squarespace'],
    [['ns-123.awsdns-15.com', 'ns-900.awsdns-40.net', 'ns-1500.awsdns-60.org', 'ns-2000.awsdns-10.co.uk'], 'route53', 'Amazon Route 53'],
    [['ns1.bluehost.com'], 'bluehost', 'Bluehost'],
    [['ns1045.ui-dns.com', 'ns1045.ui-dns.de'], 'ionos', 'IONOS'],
    [['curitiba.ns.porkbun.com'], 'porkbun', 'Porkbun'],
    [['ns1.dns-parking.com'], 'hostinger', 'Hostinger'],
    [['ns1.vercel-dns.com'], 'vercel', 'Vercel'],
    [['dns1.p05.nsone.net'], 'netlify', 'Netlify'],
    [['ns1.digitalocean.com'], 'digitalocean', 'DigitalOcean'],
    [['ns2.wixdns.net'], 'wix', 'Wix'],
    [['ns1.example-dns.net'], 'other', 'Other'],
    [[], 'other', 'Other'],
  ])('%j -> %s', (ns, id, name) => {
    expect(detectDnsProvider(ns)).toEqual({ id, name });
  });

  it('does not treat lookalike hosts as the provider', () => {
    expect(detectDnsProvider(['ns.cloudflare.com.evil.net']).id).toBe('other');
    expect(detectDnsProvider(['notdomaincontrol.com']).id).toBe('other');
    expect(detectDnsProvider(['ns1.customer.nsone.net']).id).toBe('other');
  });

  it('picks the provider with the most nameservers on a split delegation', () => {
    expect(detectDnsProvider(['a.ns.cloudflare.com', 'ns1.digitalocean.com', 'ns2.digitalocean.com']).id).toBe('digitalocean');
  });

  it('lists every supported provider plus other', () => {
    expect(DNS_PROVIDERS.map((p) => p.id)).toEqual([
      'cloudflare', 'godaddy', 'namecheap', 'squarespace', 'route53', 'bluehost', 'ionos',
      'porkbun', 'hostinger', 'vercel', 'netlify', 'digitalocean', 'wix', 'other',
    ]);
  });
});
