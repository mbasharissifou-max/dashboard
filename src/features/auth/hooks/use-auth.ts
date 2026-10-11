import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth-api';
import { getSession, setSession } from '@/shared/lib/session';
import { toast } from '@/shared/lib/toast';
import type { LoginCredentials, VerifyEmailPayload } from '@/entities/auth/model/types';

export function useLogin() {
  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (result) => {
      if (!result.requiresVerification && result.token && result.name && result.role) {
        setSession({
          token: result.token,
          refreshToken: result.refreshToken,
          email: result.email,
          name: result.name,
          avatarUrl: result.avatarUrl,
          role: result.role,
          permissions: result.permissions ?? [],
        });
        toast.success('Welcome back', `Signed in as ${result.name}.`);
      }
    },
  });
}

export function useVerifyEmail(mode: 'signup' | 'reset' = 'signup') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VerifyEmailPayload) => authApi.verifyEmail(payload),
    onSuccess: (session) => {
      setSession(session);
      // Fresh session — make sure no stale cached data from a previous
      // user leaks into the newly authenticated app shell.
      queryClient.clear();
      if (mode === 'reset') {
        toast.success('Identity verified', 'You can now sign in with your account.');
      } else {
        toast.success('Email verified', `Welcome, ${session.name}.`);
      }
    },
  });
}

export function useResendCode() {
  return useMutation({
    mutationFn: (email: string) => authApi.resendCode(email),
    onSuccess: () => {
      toast.success('Code sent', 'Check your email for the new code.');
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) => authApi.requestPasswordReset(email),
    onSuccess: () => {
      toast.success('Code sent', "If that email exists, we've sent a 6-digit code.");
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) => authApi.changePassword(payload),
    onSuccess: (tokens) => {
      // Changing the password signs out every other device; this one gets fresh tokens.
      const current = getSession();
      if (current && tokens) {
        setSession({ ...current, token: tokens.token, refreshToken: tokens.refreshToken ?? current.refreshToken });
      }
      toast.success('Password updated', 'Use your new password next time you sign in.');
    },
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (payload: { name: string; avatarUrl?: string }) => authApi.updateProfile(payload),
    onSuccess: (result) => {
      const current = getSession();
      if (current) setSession({ ...current, name: result.name, avatarUrl: result.avatarUrl ?? current.avatarUrl });
      toast.success('Profile updated', 'Your changes have been saved.');
    },
  });
}

export function useUploadProfilePhoto() {
  return useMutation({
    mutationFn: (file: File) => authApi.uploadProfilePhoto(file),
    onSuccess: (result) => {
      const current = getSession();
      if (current) setSession({ ...current, avatarUrl: result.avatarUrl });
      toast.success('Profile photo updated', 'Your new photo is now visible across the dashboard.');
    },
  });
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { token: string; password: string }) => authApi.acceptInvite(payload),
    onSuccess: (session) => {
      setSession(session);
      queryClient.clear();
      toast.success('Welcome aboard', `Signed in as ${session.name}.`);
    },
  });
}
