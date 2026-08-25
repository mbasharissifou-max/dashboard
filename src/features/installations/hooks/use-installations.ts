import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { installationApi } from '../api/installation-api';
import { toast } from '@/shared/lib/toast';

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

export function useCreateInstallation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; city: string; branch: string }) => installationApi.create(input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['installations', 'list'] });
      toast.success('Installation added', `${created.name} has been added.`);
    },
  });
}