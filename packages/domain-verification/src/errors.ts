export type DomainVerificationErrorCode =
  | 'empty'
  | 'invalid_hostname'
  | 'ip_literal'
  | 'single_label'
  | 'internal_name'
  | 'invalid_platform'
  | 'invalid_token'
  | 'invalid_argument';

export class DomainVerificationError extends Error {
  readonly code: DomainVerificationErrorCode;

  constructor(code: DomainVerificationErrorCode, message: string) {
    super(message);
    this.name = 'DomainVerificationError';
    this.code = code;
  }
}
