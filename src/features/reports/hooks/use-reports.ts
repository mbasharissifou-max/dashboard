import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reportApi } from '../api/report-api';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { ReportAction, ReportListFilters } from '@/entities/report/model/types';

export const reportKeys = {
  all: ['reports'] as const,
  lists: () => [...reportKeys.all, 'list'] as const,
  list: (params: object) => [...reportKeys.lists(), params] as const,
  detail: (id: string) => [...reportKeys.all, 'detail', id] as const,
};

export function useReportsList(params: ListQueryParams & ReportListFilters = {}) {
  return useQuery({
    queryKey: reportKeys.list(params),
    queryFn: () => reportApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => reportApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useAddReportNote(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => reportApi.addNote(id, title),
    onSuccess: (report) => {
      queryClient.setQueryData(reportKeys.detail(id), report);
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
  });
}

export function useResolveReport(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => reportApi.resolve(id),
    onSuccess: (report) => {
      queryClient.setQueryData(reportKeys.detail(id), report);
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
  });
}


export function useArchiveReport(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (archived: boolean) => reportApi.setArchived(id, archived),
    onSuccess: (report) => {
      queryClient.setQueryData(reportKeys.detail(id), report);
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
  });
}

export function useReportAction(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ action, note }: { action: ReportAction; note?: string }) => reportApi.takeAction(id, action, note),
    onSuccess: (report) => {
      queryClient.setQueryData(reportKeys.detail(id), report);
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
      // The action may have suspended a user or removed a listing.
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}
