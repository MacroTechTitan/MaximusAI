import { DomainVerificationError } from './errors.js';

const PLATFORM_RE = /^[a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?$/;
const TOKEN_CHARS_RE = /^[A-Za-z0-9_-]+$/;

export interface TxtRecord {
  type: 'TXT';
  /** Host/name field. `@` is the apex; some providers want the bare domain instead. */
  host: '@';
  /** Exact record value, e.g. `titanshield-verify=abc...`. */
  value: string;
}

function assertPlatform(platform: string): void {
  if (typeof platform !== 'string' || !PLATFORM_RE.test(platform)) {
    throw new DomainVerificationError(
      'invalid_platform',
      'platform must be a lower-case slug like "titanshield"',
    );
  }
}

/** The TXT record the owner places on the apex: `<platform>-verify=<token>`. */
export function buildTxtRecord(platform: string, token: string): TxtRecord {
  assertPlatform(platform);
  if (typeof token !== 'string' || !TOKEN_CHARS_RE.test(token)) {
    throw new DomainVerificationError('invalid_token', 'token must be base64url characters only');
  }
  return { type: 'TXT', host: '@', value: `${platform}-verify=${token}` };
}

/** Fixed well-known path for the file method: `/.well-known/<platform>-verify.txt`. */
export function buildWellKnownPath(platform: string): string {
  assertPlatform(platform);
  return `/.well-known/${platform}-verify.txt`;
}
