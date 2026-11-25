import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { utilityProviderApi, type CreateUtilityProviderInput } from '../api/utility-provider-api';
import type { ProviderStatus } from '@/entities/utility-provider/model/types';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';

export const utilityProviderKeys = {
  all: ['utility-providers'] as const,
  lists: () => [...utilityProviderKeys.all, 'list'] as const,
  list: (params: object) => [...utilityProviderKeys.lists(), params] as const,
  detail: (id: string) => [...utilityProviderKeys.all, 'detail', id] as const,
};

export function useUtilityProvidersList(params: ListQueryParams = {}) {
  return useQuery({
    queryKey: utilityProviderKeys.list(params),
    queryFn: () => utilityProviderApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useUtilityProvider(id: string) {
  return useQuery({
    queryKey: utilityProviderKeys.detail(id),
    queryFn: () => utilityProviderApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateUtilityProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateUtilityProviderInput) => utilityProviderApi.create(input),
    onSuccess: (created) => {
      queryClient.setQueryData(utilityProviderKeys.detail(created.id), created);
      queryClient.invalidateQueries({ queryKey: utilityProviderKeys.all });
    },
  });
}

export function useUpdateUtilityProvider() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CreateUtilityProviderInput> & { status?: ProviderStatus } }) =>
      utilityProviderApi.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(utilityProviderKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: utilityProviderKeys.lists() });
      toast.success('Provider updated', `${updated.displayName} was saved.`);
    },
  });
}

export function useDeleteUtilityProvider() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => utilityProviderApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: utilityProviderKeys.all });
      toast.success('Provider deleted');
    },
  });
}
