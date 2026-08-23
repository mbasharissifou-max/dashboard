import { useQuery } from '@tanstack/react-query';
import { installationApi } from '../api/installation-api';

export function useInstallations() {
  return useQuery({ queryKey: ['installations', 'list'], queryFn: () => installationApi.list() });
}

export function useInstallation(id: string) {
  return useQuery({
    queryKey: ['installations', 'detail', id],
    queryFn: () => installationApi.getById(id),
    enabled: Boolean(id),
  });
}
