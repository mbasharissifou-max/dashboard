import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teamApi } from '../api/team-api';
import { teamKeys } from '../api/query-keys';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { InviteAdminPayload, Permission } from '@/entities/team-member/model/types';

export function useTeamList(params: ListQueryParams = {}) {
  return useQuery({
    queryKey: teamKeys.list(params),
    queryFn: () => teamApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useTeamMember(id: string) {
  return useQuery({
    queryKey: teamKeys.detail(id),
    queryFn: () => teamApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useInviteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: InviteAdminPayload) => teamApi.invite(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
      toast.success('Invite sent', `${created.name} has been invited as an admin.`);
    },
  });
}

export function useUpdateAdminPermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permissions }: { id: string; permissions: Permission[] }) =>
      teamApi.updatePermissions(id, { permissions }),
    onSuccess: (updated) => {
      queryClient.setQueryData(teamKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
      toast.success('Permissions updated', `${updated.name}'s access has been updated.`);
    },
  });
}

export function useSuspendAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teamApi.suspend(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(teamKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
      toast.success('Admin suspended', `${updated.name} has been suspended and signed out everywhere.`);
    },
  });
}

export function useReactivateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teamApi.reactivate(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(teamKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
      toast.success('Admin reactivated', `${updated.name} can sign in again.`);
    },
  });
}

export function useRemoveAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => teamApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
      toast.success('Admin removed', 'Their access has been revoked immediately.');
    },
  });
}

export function useActivityLog(params: ListQueryParams = {}) {
  return useQuery({
    queryKey: teamKeys.activityLogList(params),
    queryFn: () => teamApi.listActivityLog(params),
    placeholderData: (prev) => prev,
  });
}
