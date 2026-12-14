import { DomainVerificationError } from './errors.js';

/** Minimum entropy the DevOS spec allows for a verification token. */
export const MIN_TOKEN_BYTES = 16; // 128 bits
export const DEFAULT_TOKEN_BYTES = 24; // 192 bits -> 32 base64url chars

function base64url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Cryptographically random, URL- and DNS-safe token ([A-Za-z0-9_-]).
 * Uses Web Crypto, so it runs on Node 18+, Deno, Bun and edge runtimes.
 * Binding to a domain/account, expiry (7 days) and single use are the caller's
 * storage concerns; see the DevOS spec's token rules.
 */
export function generateToken(bytes: number = DEFAULT_TOKEN_BYTES): string {
  if (!Number.isInteger(bytes) || bytes < MIN_TOKEN_BYTES || bytes > 256) {
    throw new DomainVerificationError(
      'invalid_argument',
      `token size must be an integer between ${MIN_TOKEN_BYTES} and 256 bytes`,
    );
  }
  const buf = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(buf);
  return base64url(buf);
}

const TOKEN_RE = /^[A-Za-z0-9_-]{22,}$/;

/** True when a token has the shape generateToken() produces (>=128 bits of base64url). */
export function isWellFormedToken(token: string): boolean {
  return typeof token === 'string' && TOKEN_RE.test(token);
}
