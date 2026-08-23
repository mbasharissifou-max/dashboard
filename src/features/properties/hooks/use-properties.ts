import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../api/property-api';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';

export const propertyKeys = {
  all: ['properties'] as const,
  lists: () => [...propertyKeys.all, 'list'] as const,
  list: (params: object) => [...propertyKeys.lists(), params] as const,
  detail: (id: string) => [...propertyKeys.all, 'detail', id] as const,
};

export function usePropertiesList(params: ListQueryParams = {}) {
  return useQuery({
    queryKey: propertyKeys.list(params),
    queryFn: () => propertyApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: propertyKeys.detail(id),
    queryFn: () => propertyApi.getById(id),
    enabled: Boolean(id),
  });
}

function useUpdateStatusMutation(fn: (id: string) => Promise<import('@/entities/property/model/types').Property>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (updated) => {
      queryClient.setQueryData(propertyKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
    },
  });
}

export function useApproveProperty() {
  return useUpdateStatusMutation((id) => propertyApi.approve(id));
}

export function useRejectProperty() {
  return useUpdateStatusMutation((id) => propertyApi.reject(id));
}

export function useSuspendLandlord() {
  return useUpdateStatusMutation((id) => propertyApi.suspendLandlord(id));
}

export function useRemoveProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertyApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
    },
  });
}
