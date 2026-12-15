/**
 * Address checks for outbound fetches to user-controlled hostnames.
 * Blocks anything that is not ordinary public unicast: private, loopback,
 * link-local (incl. 169.254.169.254 cloud metadata), CGNAT (incl. Alibaba
 * 100.100.100.200), multicast, reserved and documentation ranges, and IPv6
 * forms that embed an IPv4 address (mapped, compatible, NAT64, 6to4).
 */

type Cidr4 = [number, number]; // [network as uint32, prefix]

const BLOCKED_V4: Cidr4[] = (
  [
    ['0.0.0.0', 8],
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.0.0.0', 24],
    ['192.0.2.0', 24],
    ['192.88.99.0', 24],
    ['192.168.0.0', 16],
    ['198.18.0.0', 15],
    ['198.51.100.0', 24],
    ['203.0.113.0', 24],
    ['224.0.0.0', 4],
    ['240.0.0.0', 4],
  ] as const
).map(([ip, p]) => [parseIPv4(ip)!, p]);

export function parseIPv4(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const v = Number(part);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}

function inCidr4(addr: number, [net, prefix]: Cidr4): boolean {
  if (prefix === 0) return true;
  const mask = (0xffffffff << (32 - prefix)) >>> 0;
  return ((addr & mask) >>> 0) === ((net & mask) >>> 0);
}

function isBlockedV4(addr: number): boolean {
  return BLOCKED_V4.some((c) => inCidr4(addr, c));
}

/** Parse an IPv6 literal to 8 hextets. Handles `::`, embedded IPv4 and zone ids. */
export function parseIPv6(input: string): number[] | null {
  let ip = input.trim().replace(/^\[|\]$/g, '');
  const zone = ip.indexOf('%');
  if (zone !== -1) ip = ip.slice(0, zone);
  if (!ip.includes(':')) return null;

  // Rewrite a trailing dotted IPv4 (e.g. ::ffff:127.0.0.1) as two hextets.
  const lastColon = ip.lastIndexOf(':');
  const lastPart = ip.slice(lastColon + 1);
  if (lastPart.includes('.')) {
    const v4 = parseIPv4(lastPart);
    if (v4 === null) return null;
    ip = `${ip.slice(0, lastColon + 1)}${(v4 >>> 16).toString(16)}:${(v4 & 0xffff).toString(16)}`;
  }

  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const toHextets = (s: string): number[] | null => {
    if (s === '') return [];
    const out: number[] = [];
    for (const h of s.split(':')) {
      if (!/^[0-9a-f]{1,4}$/i.test(h)) return null;
      out.push(parseInt(h, 16));
    }
    return out;
  };
  const head = toHextets(halves[0]!);
  const tail = halves.length === 2 ? toHextets(halves[1]!) : [];
  if (!head || !tail) return null;
  const explicit = head.length + tail.length;
  if (halves.length === 2) {
    if (explicit > 7) return null;
    return [...head, ...new Array<number>(8 - explicit).fill(0), ...tail];
  }
  if (explicit !== 8) return null;
  return head;
}

function isBlockedV6(h: number[]): boolean {
  const [a, b, c, d, e, f, g, i] = h as [number, number, number, number, number, number, number, number];
  const embedded = ((g << 16) | i) >>> 0;
  const allZero = h.every((x) => x === 0);
  if (allZero) return true; // ::
  if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && f === 0 && g === 0 && i === 1) return true; // ::1
  if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && f === 0xffff) return isBlockedV4(embedded); // ::ffff:v4
  if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && f === 0) return true; // ::v4 (deprecated compat)
  if (a === 0x64 && b === 0xff9b) return isBlockedV4(embedded); // NAT64 64:ff9b::/96 and /48 local use
  if (a === 0x2002) return isBlockedV4(((b << 16) | c) >>> 0); // 6to4
  if ((a & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA (incl. fd00:ec2::254 metadata)
  if ((a & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((a & 0xffc0) === 0xfec0) return true; // fec0::/10 site-local (deprecated)
  if ((a & 0xff00) === 0xff00) return true; // multicast
  if (a === 0x2001 && b === 0x0db8) return true; // documentation
  if (a === 0x2001 && b < 0x0200) return true; // 2001::/23 IETF protocol assignments (Teredo etc.)
  if (a === 0x0100 && b === 0 && c === 0 && d === 0) return true; // discard-only 100::/64
  return false;
}

/**
 * True when an address must never be fetched. Unparseable input is blocked.
 */
export function isBlockedAddress(address: string): boolean {
  if (typeof address !== 'string') return true;
  const v4 = parseIPv4(address.trim());
  if (v4 !== null) return isBlockedV4(v4);
  const v6 = parseIPv6(address);
  if (v6 !== null) return isBlockedV6(v6);
  return true;
}
