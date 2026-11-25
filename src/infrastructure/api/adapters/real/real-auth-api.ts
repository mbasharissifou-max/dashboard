import { http } from '../../http/http-client';
import type { AuthApi } from '@/features/auth/api/auth-api';
import type { AuthSession, LoginCredentials, LoginResult, VerifyEmailPayload } from '@/entities/auth/model/types';
import type { Permission, TeamMemberRole } from '@/entities/team-member/model/types';

interface BackendAdmin {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  avatarUrl?: string | null;
  permissions: (string | { permission: string })[];
}

interface BackendAuthResult {
  admin: BackendAdmin;
  accessToken: string;
  refreshToken: string;
}

export function normalizePermissions(raw: BackendAdmin['permissions'] | undefined): Permission[] {
  return (raw ?? []).map((p) => (typeof p === 'string' ? p : p.permission) as Permission);
}

function toSession(result: BackendAuthResult): AuthSession {
  return {
    token: result.accessToken,
    refreshToken: result.refreshToken,
    email: result.admin.email,
    name: result.admin.name,
    avatarUrl: result.admin.avatarUrl ?? undefined,
    role: result.admin.role,
    permissions: normalizePermissions(result.admin.permissions),
  };
}

export class RealAuthApi implements AuthApi {
  async login({ email, password }: LoginCredentials): Promise<LoginResult> {
    const result = await http.post<BackendAuthResult>('/admin/auth/login', { email, password }, { auth: false });
    const session = toSession(result);
    return {
      requiresVerification: false,
      email: session.email,
      token: session.token,
      refreshToken: session.refreshToken,
      name: session.name,
      avatarUrl: session.avatarUrl,
      role: session.role,
      permissions: session.permissions,
    };
  }

  /** The 6-digit code emailed by "Forgot password" — returns a token to set a new password. */
  async verifyEmail({ email, code }: VerifyEmailPayload): Promise<{ resetToken: string }> {
    return http.post<{ resetToken: string }>('/admin/auth/verify-reset-otp', { email, otp: code }, { auth: false });
  }

  async resetPassword(payload: { resetToken: string; newPassword: string }): Promise<AuthSession> {
    const result = await http.post<BackendAuthResult>('/admin/auth/reset-password', payload, { auth: false });
    return toSession(result);
  }

  async resendCode(email: string): Promise<void> {
    await http.post('/admin/auth/forgot-password', { email }, { auth: false });
  }

  async requestPasswordReset(email: string): Promise<void> {
    await http.post('/admin/auth/forgot-password', { email }, { auth: false });
  }

  async changePassword(payload: { currentPassword: string; newPassword: string }): Promise<{
    token: string;
    refreshToken: string;
  }> {
    const tokens = await http.post<{ accessToken: string; refreshToken: string }>(
      '/admin/auth/change-password',
      payload,
    );
    return { token: tokens.accessToken, refreshToken: tokens.refreshToken };
  }

  async updateProfile(payload: { name: string; avatarUrl?: string }): Promise<{ name: string; avatarUrl?: string | null }> {
    return http.patch<{ name: string }>('/admin/auth/profile', payload);
  }

  async uploadProfilePhoto(file: File) {
    const form = new FormData();
    form.append('file', file, file.name);
    return http.post<{ avatarUrl: string }>('/admin/auth/profile/avatar', form);
  }

  async acceptInvite(payload: { token: string; password: string }): Promise<AuthSession> {
    const result = await http.post<BackendAuthResult>('/admin/auth/accept-invite', payload, { auth: false });
    return toSession(result);
  }

  async logout(): Promise<void> {
    // Best effort: the local session is cleared by the caller either way.
    try {
      await http.post('/admin/auth/logout');
    } catch {
      /* already signed out or offline */
    }
  }
}
