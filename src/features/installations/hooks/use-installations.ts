import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { installationApi } from '../api/installation-api';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type {
  InstallationOffice,
  InstallationResourceInput,
  InstallationUpdate,
} from '@/entities/installation/model/types';

const KEY = ['installations'] as const;

export function useInstallations(params: ListQueryParams = {}) {
  return useQuery({
    queryKey: [...KEY, 'list', params],
    queryFn: () => installationApi.list(params),
    placeholderData: (prev) => prev,
  });
}

/** Every installation across all pages, for dropdowns. */
export function useAllInstallations() {
  return useQuery({
    queryKey: [...KEY, 'all'],
    queryFn: () => installationApi.listAll(),
    staleTime: 60_000,
  });
}

export function useInstallation(id: string) {
  return useQuery({
    queryKey: [...KEY, 'detail', id],
    queryFn: () => installationApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useInstallationDetail(id: string) {
  return useQuery({
    queryKey: [...KEY, 'editable', id],
    queryFn: () => installationApi.getDetail(id),
    enabled: Boolean(id),
  });
}

export function useInstallationResources(id: string) {
  return useQuery({
    queryKey: [...KEY, 'resources', id],
    queryFn: () => installationApi.listResources(id),
    enabled: Boolean(id),
  });
}

export function useCreateInstallation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; city: string; branch: string }) => installationApi.create(input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: KEY });
      toast.success('Installation added', `${created.name} has been added.`);
    },
  });
}

/** Mutations on one installation: refresh everything under the installations key afterwards. */
function useInstallationMutation<V>(fn: (vars: V) => Promise<unknown>, successTitle: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      toast.success(successTitle);
    },
  });
}

export function useUpdateInstallation() {
  return useInstallationMutation(
    ({ id, patch }: { id: string; patch: InstallationUpdate }) => installationApi.update(id, patch),
    'Installation updated',
  );
}

export function useDeleteInstallation() {
  return useInstallationMutation((id: string) => installationApi.remove(id), 'Installation deleted');
}

export function useUpsertOffice() {
  return useInstallationMutation(
    ({ id, office }: { id: string; office: InstallationOffice }) => installationApi.upsertOffice(id, office),
    'Office saved',
  );
}

export function useRemoveOffice() {
  return useInstallationMutation(
    ({ id, officeKey }: { id: string; officeKey: string }) => installationApi.removeOffice(id, officeKey),
    'Office removed',
  );
}

export function useAddBriefing() {
  return useInstallationMutation(
    ({ id, label }: { id: string; label: string }) => installationApi.addBriefing(id, label),
    'Briefing added',
  );
}

export function useRemoveBriefing() {
  return useInstallationMutation(
    ({ id, briefingId }: { id: string; briefingId: string }) => installationApi.removeBriefing(id, briefingId),
    'Briefing removed',
  );
}

export function useSaveResource() {
  return useInstallationMutation(
    ({ id, resourceId, input }: { id: string; resourceId?: string; input: InstallationResourceInput }) =>
      resourceId ? installationApi.updateResource(resourceId, input) : installationApi.createResource(id, input),
    'Resource saved',
  );
}

export function useRemoveResource() {
  return useInstallationMutation((resourceId: string) => installationApi.removeResource(resourceId), 'Resource removed');
}
