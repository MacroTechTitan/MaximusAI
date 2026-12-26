import { normalizeDomain } from './domain.js';
import { DomainVerificationError } from './errors.js';
import { guardedGet, type GuardOptions, type GuardedFetcher, type TxtResolver } from './verify.js';

/**
 * Domain Connect (synchronous, signed flow).
 * Spec: https://github.com/Domain-Connect/spec
 *
 * The module never reads keys from the environment and never talks to a DNS
 * provider API on the owner's behalf: it discovers what the provider supports
 * and builds a signed URL the owner opens in their provider's own UI.
 */

export interface DomainConnectSettings {
  /** The domain the settings were discovered for. */
  domain: string;
  providerId: string;
  providerName?: string;
  providerDisplayName?: string;
  /** Base URL for the synchronous apply UX. Required for the sync flow. */
  urlSyncUX?: string;
  urlAsyncUX?: string;
  /** Base URL of the provider's Domain Connect API (template support checks). */
  urlAPI: string;
  width?: number;
  height?: number;
  urlControlPanel?: string;
  nameServers?: string[];
}

export type DiscoveryResult =
  | { ok: true; settings: DomainConnectSettings }
  | { ok: false; status: 'unsupported' | 'refused' | 'error'; reason: string };

export interface DiscoveryDeps {
  resolveTxt: TxtResolver;
  fetcher: GuardedFetcher;
  options?: GuardOptions;
}

const PROVIDER_ID_RE = /^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?$/;
const SERVICE_ID_RE = /^[a-z0-9](?:[a-z0-9_-]{0,62}[a-z0-9])?$/i;
const PARAM_NAME_RE = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;
const KEY_HOST_RE = /^[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,62})$/;
const RESERVED_PARAMS = new Set(['domain', 'host', 'redirect_uri', 'state', 'sig', 'key', 'groupId', 'providerName', 'serviceName', 'force']);

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function trimSlash(s: string): string {
  return s.replace(/\/+$/, '');
}

/**
 * Discover a domain's Domain Connect settings:
 * TXT `_domainconnect.<domain>` -> `https://<value>/v2/<domain>/settings`.
 * The settings fetch goes through the same SSRF guard as the file method,
 * because the URL comes from DNS the domain owner (or an attacker) controls.
 */
export async function discoverSettings(domain: string, deps: DiscoveryDeps): Promise<DiscoveryResult> {
  const host = normalizeDomain(domain);
  if (!deps || typeof deps.resolveTxt !== 'function' || !deps.fetcher) {
    throw new DomainVerificationError('invalid_argument', 'discoverSettings needs { resolveTxt, fetcher }');
  }

  let records: ReadonlyArray<string | readonly string[]>;
  try {
    records = await deps.resolveTxt(`_domainconnect.${host}`);
  } catch (err) {
    return { ok: false, status: 'error', reason: `TXT lookup failed: ${err instanceof Error ? err.message : String(err)}` };
  }
  const value = (records ?? [])
    .map((r) => (typeof r === 'string' ? r : r.join('')).trim().replace(/^"(.*)"$/s, '$1'))
    .find((v) => v.length > 0);
  if (!value) return { ok: false, status: 'unsupported', reason: 'no _domainconnect record' };

  const base = trimSlash(value.replace(/^https?:\/\//i, ''));
  if (!/^[a-z0-9.-]+(?:\/[A-Za-z0-9._~\/-]*)?$/i.test(base)) {
    return { ok: false, status: 'refused', reason: 'malformed _domainconnect record' };
  }

  const outcome = await guardedGet(`https://${base}/v2/${host}/settings`, deps.fetcher, {
    maxBytes: 65_536,
    ...deps.options,
  });
  if (!outcome.ok) return { ok: false, status: outcome.kind, reason: outcome.reason };
  if (outcome.status !== 200) {
    return { ok: false, status: 'unsupported', reason: `settings endpoint returned HTTP ${outcome.status}` };
  }

  let json: Record<string, unknown>;
  try {
    json = JSON.parse(outcome.body) as Record<string, unknown>;
  } catch {
    return { ok: false, status: 'error', reason: 'settings response is not JSON' };
  }
  if (typeof json.providerId !== 'string' || !isHttpsUrl(json.urlAPI)) {
    return { ok: false, status: 'error', reason: 'settings missing providerId or https urlAPI' };
  }

  const settings: DomainConnectSettings = {
    domain: host,
    providerId: json.providerId,
    urlAPI: trimSlash(json.urlAPI),
  };
  if (typeof json.providerName === 'string') settings.providerName = json.providerName;
  if (typeof json.providerDisplayName === 'string') settings.providerDisplayName = json.providerDisplayName;
  if (isHttpsUrl(json.urlSyncUX)) settings.urlSyncUX = trimSlash(json.urlSyncUX);
  if (isHttpsUrl(json.urlAsyncUX)) settings.urlAsyncUX = trimSlash(json.urlAsyncUX);
  if (isHttpsUrl(json.urlControlPanel)) settings.urlControlPanel = json.urlControlPanel;
  if (typeof json.width === 'number') settings.width = json.width;
  if (typeof json.height === 'number') settings.height = json.height;
  if (Array.isArray(json.nameServers)) settings.nameServers = json.nameServers.filter((n): n is string => typeof n === 'string');
  return { ok: true, settings };
}

function assertIds(providerId: string, serviceId: string): void {
  if (typeof providerId !== 'string' || !PROVIDER_ID_RE.test(providerId)) {
    throw new DomainVerificationError('invalid_argument', 'invalid providerId');
  }
  if (typeof serviceId !== 'string' || !SERVICE_ID_RE.test(serviceId)) {
    throw new DomainVerificationError('invalid_argument', 'invalid serviceId');
  }
}

/**
 * True only when the provider exposes a sync UX AND confirms it has onboarded
 * `providerId/serviceId` (HTTP 200 from the template endpoint). Any failure is
 * `false`, so the UI never shows a one-click button that would fail.
 */
export async function supportsTemplate(
  settings: DomainConnectSettings,
  providerId: string,
  serviceId: string,
  fetcher: GuardedFetcher,
  options: GuardOptions = {},
): Promise<boolean> {
  assertIds(providerId, serviceId);
  if (!settings || !isHttpsUrl(settings.urlSyncUX) || !isHttpsUrl(settings.urlAPI)) return false;
  const url = `${trimSlash(settings.urlAPI)}/v2/domainTemplates/providers/${encodeURIComponent(providerId)}/services/${encodeURIComponent(serviceId)}`;
  const outcome = await guardedGet(url, fetcher, { maxBytes: 65_536, ...options });
  return outcome.ok && outcome.status === 200;
}

export interface SignedApplyUrlInput {
  settings: DomainConnectSettings;
  providerId: string;
  serviceId: string;
  /** Template variables, e.g. `{ token }`. */
  params: Record<string, string>;
  /** Optional subdomain the template applies to; omit for the apex. */
  host?: string;
  /** Where the provider sends the owner afterwards. Must be https and on `appOrigin`. */
  redirectUri?: string;
  /** The platform app's origin, e.g. `https://shield.macrotechtitan.com`. Required with redirectUri. */
  appOrigin?: string;
  state?: string;
  groupId?: string;
  /**
   * Signing key, supplied by the caller from its secret store. PKCS#8 PEM
   * (`-----BEGIN PRIVATE KEY-----`) or a Web Crypto RSASSA-PKCS1-v1_5/SHA-256 CryptoKey.
   */
  privateKey: string | CryptoKey;
  /** Host label of the public-key TXT under syncPubKeyDomain, e.g. `_dck1`. */
  keyHost: string;
}

function pemToPkcs8(pem: string): Uint8Array<ArrayBuffer> {
  if (/BEGIN RSA PRIVATE KEY/.test(pem)) {
    throw new DomainVerificationError(
      'invalid_argument',
      'PKCS#1 key given; convert with `openssl pkcs8 -topk8 -nocrypt -in key.pem`',
    );
  }
  const m = pem.match(/-----BEGIN PRIVATE KEY-----([\s\S]+?)-----END PRIVATE KEY-----/);
  if (!m) throw new DomainVerificationError('invalid_argument', 'privateKey must be a PKCS#8 PEM or CryptoKey');
  const bin = atob(m[1]!.replace(/\s+/g, ''));
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function importKey(key: string | CryptoKey): Promise<CryptoKey> {
  if (typeof key !== 'string') return key;
  const der = pemToPkcs8(key);
  return globalThis.crypto.subtle.importKey(
    'pkcs8',
    der,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
}

function bytesToBase64(bytes: ArrayBuffer): string {
  let bin = '';
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin);
}

/**
 * Build the signed synchronous apply URL:
 * `{urlSyncUX}/v2/domainTemplates/providers/{providerId}/services/{serviceId}/apply?<query>&sig=<sig>&key=<keyHost>`
 * where `sig` is base64 RSA-SHA256 over `<query>` exactly as sent.
 */
export async function buildSignedApplyUrl(input: SignedApplyUrlInput): Promise<string> {
  const { settings, providerId, serviceId, params } = input;
  assertIds(providerId, serviceId);
  if (!settings || !isHttpsUrl(settings.urlSyncUX)) {
    throw new DomainVerificationError('invalid_argument', 'settings.urlSyncUX (https) is required for the sync flow');
  }
  if (input.privateKey === undefined || input.privateKey === null || input.privateKey === '') {
    throw new DomainVerificationError('invalid_argument', 'privateKey is required (pass it in; it is never read from env)');
  }
  if (typeof input.keyHost !== 'string' || !KEY_HOST_RE.test(input.keyHost)) {
    throw new DomainVerificationError('invalid_argument', 'keyHost must be a single DNS label like "_dck1"');
  }
  const domain = normalizeDomain(settings.domain);

  const pairs: Array<[string, string]> = [['domain', domain]];
  if (input.host !== undefined) {
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(input.host)) {
      throw new DomainVerificationError('invalid_argument', 'invalid host');
    }
    pairs.push(['host', input.host]);
  }
  for (const [name, value] of Object.entries(params ?? {})) {
    if (!PARAM_NAME_RE.test(name) || RESERVED_PARAMS.has(name)) {
      throw new DomainVerificationError('invalid_argument', `invalid or reserved template parameter "${name}"`);
    }
    if (typeof value !== 'string') {
      throw new DomainVerificationError('invalid_argument', `template parameter "${name}" must be a string`);
    }
    pairs.push([name, value]);
  }
  if (input.redirectUri !== undefined) {
    if (!input.appOrigin) {
      throw new DomainVerificationError('invalid_argument', 'appOrigin is required when redirectUri is set');
    }
    let redirect: URL;
    let origin: URL;
    try {
      redirect = new URL(input.redirectUri);
      origin = new URL(input.appOrigin);
    } catch {
      throw new DomainVerificationError('invalid_argument', 'redirectUri and appOrigin must be absolute URLs');
    }
    if (redirect.protocol !== 'https:' || redirect.origin !== origin.origin) {
      throw new DomainVerificationError('invalid_argument', 'redirectUri must be https and same-origin as appOrigin');
    }
    pairs.push(['redirect_uri', redirect.toString()]);
  }
  if (input.state !== undefined) pairs.push(['state', input.state]);
  if (input.groupId !== undefined) pairs.push(['groupId', input.groupId]);

  const query = pairs.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  const key = await importKey(input.privateKey);
  const signature = await globalThis.crypto.subtle.sign(
    { name: 'RSASSA-PKCS1-v1_5' },
    key,
    new TextEncoder().encode(query),
  );
  const sig = encodeURIComponent(bytesToBase64(signature));

  const base = `${trimSlash(settings.urlSyncUX!)}/v2/domainTemplates/providers/${encodeURIComponent(providerId)}/services/${encodeURIComponent(serviceId)}/apply`;
  return `${base}?${query}&sig=${sig}&key=${encodeURIComponent(input.keyHost)}`;
}
