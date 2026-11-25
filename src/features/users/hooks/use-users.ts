import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/user-api';
import { userKeys } from '../api/query-keys';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { UserListFilters } from '../api/user-api.contract';

export function useUsersList(params: ListQueryParams & UserListFilters = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useSuspendUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userApi.suspend(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(userKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      toast.success('User suspended', `${updated.name} has been suspended.`);
    },
  });
}

export function useReactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userApi.reactivate(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(userKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      toast.success('User reactivated', `${updated.name} is active again.`);
    },
  });
}