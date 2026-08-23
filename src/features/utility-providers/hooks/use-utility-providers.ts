import { useQuery } from '@tanstack/react-query';
import { utilityProviderApi } from '../api/utility-provider-api';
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
