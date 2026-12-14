export { DomainVerificationError, type DomainVerificationErrorCode } from './errors.js';
export { generateToken, isWellFormedToken, MIN_TOKEN_BYTES, DEFAULT_TOKEN_BYTES } from './token.js';
export { normalizeDomain } from './domain.js';
export { buildTxtRecord, buildWellKnownPath, type TxtRecord } from './records.js';
export { detectDnsProvider, DNS_PROVIDERS, OTHER_PROVIDER, type DnsProvider, type DnsProviderId } from './providers.js';
export { isBlockedAddress } from './ssrf.js';
export {
  verifyTxt,
  verifyWellKnown,
  guardedGet,
  type TxtResolver,
  type GuardedFetcher,
  type GuardedRequest,
  type GuardedResponse,
  type GuardOptions,
  type GuardedGetOutcome,
  type WellKnownOptions,
  type VerificationResult,
  type VerificationStatus,
} from './verify.js';

import { discoverSettings, supportsTemplate, buildSignedApplyUrl } from './domainConnect.js';
export type { DomainConnectSettings, DiscoveryResult, DiscoveryDeps, SignedApplyUrlInput } from './domainConnect.js';

/** Domain Connect helpers, grouped as in the DevOS spec. */
export const domainConnect = { discoverSettings, supportsTemplate, buildSignedApplyUrl } as const;
export { discoverSettings, supportsTemplate, buildSignedApplyUrl };
