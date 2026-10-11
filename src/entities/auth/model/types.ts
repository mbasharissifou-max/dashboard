import type { Permission, TeamMemberRole } from '@/entities/team-member/model/types';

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
  refreshToken?: string;
  name?: string;
  avatarUrl?: string;
  /** Present alongside `token` — which team-member account this session belongs to. */
  role?: TeamMemberRole;
  permissions?: Permission[];
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface AuthSession {
  token: string;
  refreshToken?: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: TeamMemberRole;
  permissions: Permission[];
}