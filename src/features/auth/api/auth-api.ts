import { RealAuthApi } from '@/infrastructure/api/adapters/real/real-auth-api';
import type { LoginCredentials, LoginResult, VerifyEmailPayload, AuthSession } from '@/entities/auth/model/types';

export interface AuthApi {
  login(credentials: LoginCredentials): Promise<LoginResult>;
  /** Verifies the emailed reset code; returns a one-time token for resetPassword. */
  verifyEmail(payload: VerifyEmailPayload): Promise<{ resetToken: string }>;
  resetPassword(payload: { resetToken: string; newPassword: string }): Promise<AuthSession>;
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


export const authApi: AuthApi = new RealAuthApi();