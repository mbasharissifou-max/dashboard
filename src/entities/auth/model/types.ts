export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResult {
  /** Whether the account still needs OTP email verification before a full session is issued. */
  requiresVerification: boolean;
  email: string;
  /** Present only once verification is complete (or wasn't required). */
  token?: string;
  name?: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface AuthSession {
  token: string;
  email: string;
  name: string;
}
