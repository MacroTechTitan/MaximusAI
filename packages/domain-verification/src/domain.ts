import { DomainVerificationError } from './errors.js';

/** TLDs and suffixes that never resolve publicly (RFC 2606, RFC 6761, RFC 8375, common private use). */
const INTERNAL_SUFFIXES = [
  'localhost',
  'local',
  'internal',
  'intranet',
  'lan',
  'home',
  'corp',
  'private',
  'home.arpa',
  'test',
  'example',
  'invalid',
  'onion',
  'arpa',
];

const LABEL_RE = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;
const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * Normalize user input to a bare, lower-case, punycode hostname.
 *
 * Accepts `Example.COM`, `https://example.com/path`, `example.com:443`,
 * `example.com.` and IDNs. Rejects IP literals, single-label names and
 * internal-only names. Subdomains are kept as given: `www.example.com` is a
 * different verification subject from `example.com`.
 *
 * Throws DomainVerificationError with a stable `code`.
 */
export function normalizeDomain(input: string): string {
  if (typeof input !== 'string' || input.trim() === '') {
    throw new DomainVerificationError('empty', 'domain is empty');
  }
  let raw = input.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = `http://${raw}`;

  let host: string;
  try {
    const url = new URL(raw);
    if (url.username || url.password) {
      throw new DomainVerificationError('invalid_hostname', 'domain must not contain credentials');
    }
    host = url.hostname;
  } catch (err) {
    if (err instanceof DomainVerificationError) throw err;
    throw new DomainVerificationError('invalid_hostname', `not a valid domain: ${input}`);
  }

  host = host.toLowerCase().replace(/\.+$/, '');

  if (host.startsWith('[') || host.includes(':') || IPV4_RE.test(host)) {
    throw new DomainVerificationError('ip_literal', 'IP addresses cannot be verified; use a domain name');
  }
  if (host.length === 0 || host.length > 253) {
    throw new DomainVerificationError('invalid_hostname', `not a valid domain: ${input}`);
  }

  const labels = host.split('.');
  if (labels.length < 2) {
    throw new DomainVerificationError('single_label', 'domain must have at least two labels');
  }
  for (const label of labels) {
    if (!LABEL_RE.test(label)) {
      throw new DomainVerificationError('invalid_hostname', `invalid label "${label}" in ${host}`);
    }
  }
  if (/^\d+$/.test(labels[labels.length - 1]!)) {
    throw new DomainVerificationError('invalid_hostname', 'top-level label cannot be numeric');
  }
  for (const suffix of INTERNAL_SUFFIXES) {
    if (host === suffix || host.endsWith(`.${suffix}`)) {
      throw new DomainVerificationError('internal_name', `${host} is not a public domain`);
    }
  }
  return host;
}
