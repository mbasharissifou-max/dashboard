import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth-api';
import { setSession } from '@/shared/lib/session';
import { toast } from '@/shared/lib/toast';
import type { LoginCredentials, VerifyEmailPayload } from '@/entities/auth/model/types';

export function useLogin() {
  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (result) => {
      if (!result.requiresVerification && result.token && result.name) {
        setSession({ token: result.token, email: result.email, name: result.name });
        toast.success('Welcome back', `Signed in as ${result.name}.`);
      }
    },
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VerifyEmailPayload) => authApi.verifyEmail(payload),
    onSuccess: (session) => {
      setSession(session);
      // Fresh session — make sure no stale cached data from a previous
      // user leaks into the newly authenticated app shell.
      queryClient.clear();
      toast.success('Email verified', `Welcome, ${session.name}.`);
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
