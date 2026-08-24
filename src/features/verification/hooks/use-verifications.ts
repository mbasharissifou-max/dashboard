import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { verificationApi } from '../api/verification-api';
import { verificationKeys } from '../api/query-keys';
import { toast } from '@/shared/lib/toast';
import type { ListVerificationsParams } from '../api/verification-api.contract';

export function useVerificationsList(params: ListVerificationsParams = {}) {
  return useQuery({
    queryKey: verificationKeys.list(params),
    queryFn: () => verificationApi.list(params),
    placeholderData: (prev) => prev, // keep previous page visible while refetching
  });
}

export function useVerification(id: string) {
  return useQuery({
    queryKey: verificationKeys.detail(id),
    queryFn: () => verificationApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useApproveVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => verificationApi.approve(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(verificationKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: verificationKeys.lists() });
      toast.success('Verification approved', `${updated.applicantName} is now approved.`);
    },
  });
}

export function useRejectVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      verificationApi.reject(id, reason),
    onSuccess: (updated) => {
      queryClient.setQueryData(verificationKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: verificationKeys.lists() });
      toast.success('Verification rejected', `${updated.applicantName} has been rejected.`);
    },
  });
}