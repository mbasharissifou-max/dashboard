import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../api/property-api';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { Property } from '@/entities/property/model/types';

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

function useUpdateStatusMutation<V = string>(
  fn: (vars: V) => Promise<Property>,
  toastFor: (updated: Property) => { title: string; description?: string },
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (updated) => {
      queryClient.setQueryData(propertyKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
      const { title, description } = toastFor(updated);
      toast.success(title, description);
    },
  });
}

export function useApproveProperty() {
  return useUpdateStatusMutation(
    (id) => propertyApi.approve(id),
    (p) => ({ title: 'Property approved', description: `${p.title} is now live.` }),
  );
}

export function useRejectProperty() {
  return useUpdateStatusMutation<{ id: string; reason?: string }>(
    ({ id, reason }) => propertyApi.reject(id, reason),
    (p) => ({ title: 'Property rejected', description: `${p.title} has been rejected.` }),
  );
}

export function useSuspendLandlord() {
  return useUpdateStatusMutation(
    (id) => propertyApi.suspendLandlord(id),
    (p) => ({ title: 'Landlord suspended', description: `${p.landlord.name} has been suspended.` }),
  );
}

export function useRemoveProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertyApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
      toast.success('Listing removed', 'The property has been permanently removed.');
    },
  });
}