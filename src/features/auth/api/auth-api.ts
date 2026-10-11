import { ApiError } from '@/infrastructure/api/errors/api-error';
import { simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { mockStore } from '@/infrastructure/api/adapters/mock/data/mock-store';
import {
  MOCK_LOGIN_PASSWORD,
  MOCK_OTP_CODE,
  requiresVerificationByDefault,
} from '@/infrastructure/api/adapters/mock/data/auth';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealAuthApi } from '@/infrastructure/api/adapters/real/real-auth-api';
import type { LoginCredentials, LoginResult, VerifyEmailPayload, AuthSession } from '@/entities/auth/model/types';

export interface AuthApi {
  login(credentials: LoginCredentials): Promise<LoginResult>;
  verifyEmail(payload: VerifyEmailPayload): Promise<AuthSession>;
  resendCode(email: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  changePassword(payload: { currentPassword: string; newPassword: string }): Promise<{
    token: string;
    refreshToken?: string;
  }>;
  updateProfile(payload: { name: string; avatarUrl?: string }): Promise<{ name: string; avatarUrl?: string | null }>;
  uploadProfilePhoto(file: File): Promise<{ avatarUrl: string }>;
  acceptInvite(payload: { token: string; password: string }): Promise<AuthSession>;
  logout(): Promise<void>;
}

class MockAuthApi implements AuthApi {
  async login({ email, password }: LoginCredentials): Promise<LoginResult> {
    await simulateLatency(400, 900);

    const account = mockStore.teamMembers.find((m) => m.email.toLowerCase() === email.toLowerCase());

    if (!account || password !== MOCK_LOGIN_PASSWORD) {
      throw ApiError.unauthorized('Incorrect email or password.');
    }
    if (account.status === 'suspended') {
      throw ApiError.unauthorized('This admin account has been suspended.');
    }
    if (account.status === 'invited') {
      throw ApiError.unauthorized('This account has not accepted its invite yet.');
    }

    if (requiresVerificationByDefault) {
      return { requiresVerification: true, email };
    }

    return {
      requiresVerification: false,
      email,
      token: `mock-token-${Date.now()}`,
      name: account.name,
      role: account.role,
      permissions: account.permissions,
    };
  }

  async verifyEmail({ email, code }: VerifyEmailPayload): Promise<AuthSession> {
    await simulateLatency(400, 900);

    if (code !== MOCK_OTP_CODE) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        status: 422,
        message: 'That code is incorrect. Check your email and try again.',
      });
    }

    const account = mockStore.teamMembers.find((m) => m.email.toLowerCase() === email.toLowerCase());

    return {
      token: `mock-token-${Date.now()}`,
      email,
      name: account?.name ?? 'Admin',
      role: account?.role ?? 'admin',
      permissions: account?.permissions ?? [],
    };
  }

  async resendCode(email: string): Promise<void> {
    await simulateLatency(300, 600);
    // Mock: nothing to actually send. A real backend would email `email` a
    // fresh code here — no request body needed beyond the address itself.
    void email;
  }

  async requestPasswordReset(email: string): Promise<void> {
    await simulateLatency(400, 800);
    // Mock: always "succeeds" without revealing whether the email exists,
    // which is standard practice for reset-password flows (prevents
    // account enumeration). A real backend would email an OTP here.
    void email;
  }

  async changePassword(payload: { currentPassword: string; newPassword: string }) {
    await simulateLatency(400, 800);
    void payload;
    return { token: `mock-token-${Date.now()}` };
  }

  async updateProfile(payload: { name: string }) {
    await simulateLatency(300, 600);
    return { name: payload.name };
  }

  async uploadProfilePhoto(file: File) {
    return { avatarUrl: URL.createObjectURL(file) };
  }

  async acceptInvite({ token }: { token: string; password: string }): Promise<AuthSession> {
    await simulateLatency(400, 900);
    void token;
    const account = mockStore.teamMembers[0];
    return {
      token: `mock-token-${Date.now()}`,
      email: account.email,
      name: account.name,
      role: account.role,
      permissions: account.permissions,
    };
  }

  async logout(): Promise<void> {
    // Mock sessions live only in the browser.
  }
}

function createAuthApi(): AuthApi {
  return apiConfig.useMockApi ? new MockAuthApi() : new RealAuthApi();
}

export const authApi = createAuthApi();