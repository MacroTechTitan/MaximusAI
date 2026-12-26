export type DnsProviderId =
  | 'cloudflare'
  | 'godaddy'
  | 'namecheap'
  | 'squarespace'
  | 'route53'
  | 'bluehost'
  | 'ionos'
  | 'porkbun'
  | 'hostinger'
  | 'vercel'
  | 'netlify'
  | 'digitalocean'
  | 'wix'
  | 'other';

export interface DnsProvider {
  id: DnsProviderId;
  name: string;
}

interface ProviderRule extends DnsProvider {
  /** Matches a lower-case NS hostname without the trailing dot. */
  match: (ns: string) => boolean;
}

const suffix = (...domains: string[]) => (ns: string) =>
  domains.some((d) => ns === d || ns.endsWith(`.${d}`));

/**
 * Nameserver patterns per provider. Order matters only for display ties.
 * Netlify DNS runs on NS1 under `dnsN.pNN.nsone.net`; other NS1 customers use
 * different hostnames, so only that shape maps to Netlify.
 */
const RULES: ProviderRule[] = [
  { id: 'cloudflare', name: 'Cloudflare', match: suffix('ns.cloudflare.com') },
  { id: 'godaddy', name: 'GoDaddy', match: suffix('domaincontrol.com') },
  { id: 'namecheap', name: 'Namecheap', match: suffix('registrar-servers.com') },
  { id: 'squarespace', name: 'Squarespace', match: suffix('squarespacedns.com', 'googledomains.com') },
  { id: 'route53', name: 'Amazon Route 53', match: (ns) => /(^|\.)awsdns-\d+\.(com|net|org|co\.uk)$/.test(ns) },
  { id: 'bluehost', name: 'Bluehost', match: suffix('bluehost.com') },
  { id: 'ionos', name: 'IONOS', match: suffix('ui-dns.com', 'ui-dns.de', 'ui-dns.org', 'ui-dns.biz') },
  { id: 'porkbun', name: 'Porkbun', match: suffix('porkbun.com') },
  { id: 'hostinger', name: 'Hostinger', match: suffix('dns-parking.com', 'hostinger.com') },
  { id: 'vercel', name: 'Vercel', match: suffix('vercel-dns.com') },
  { id: 'netlify', name: 'Netlify', match: (ns) => /^dns\d+\.p\d+\.nsone\.net$/.test(ns) },
  { id: 'digitalocean', name: 'DigitalOcean', match: suffix('digitalocean.com') },
  { id: 'wix', name: 'Wix', match: suffix('wixdns.net') },
];

export const OTHER_PROVIDER: DnsProvider = { id: 'other', name: 'Other' };

/** Every provider this module can detect, including `other`. */
export const DNS_PROVIDERS: readonly DnsProvider[] = [
  ...RULES.map(({ id, name }) => ({ id, name })),
  OTHER_PROVIDER,
];

/**
 * Map a domain's NS records to a DNS provider. The provider matching the most
 * nameservers wins (split delegations are rare but real); no match is `other`.
 */
export function detectDnsProvider(nsRecords: readonly string[]): DnsProvider {
  const counts = new Map<DnsProviderId, number>();
  for (const raw of nsRecords ?? []) {
    if (typeof raw !== 'string') continue;
    const ns = raw.trim().toLowerCase().replace(/\.+$/, '');
    if (!ns) continue;
    const rule = RULES.find((r) => r.match(ns));
    if (rule) counts.set(rule.id, (counts.get(rule.id) ?? 0) + 1);
  }
  let best: DnsProvider = OTHER_PROVIDER;
  let bestCount = 0;
  for (const rule of RULES) {
    const c = counts.get(rule.id) ?? 0;
    if (c > bestCount) {
      best = { id: rule.id, name: rule.name };
      bestCount = c;
    }
  }
  return best;
}
