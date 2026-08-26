import type { ListQueryParams } from '@/infrastructure/api/types/pagination';

export const teamKeys = {
  all: ['team'] as const,
  lists: () => [...teamKeys.all, 'list'] as const,
  list: (params: ListQueryParams) => [...teamKeys.lists(), params] as const,
  details: () => [...teamKeys.all, 'detail'] as const,
  detail: (id: string) => [...teamKeys.details(), id] as const,
  activityLog: () => [...teamKeys.all, 'activity-log'] as const,
  activityLogList: (params: ListQueryParams) => [...teamKeys.activityLog(), params] as const,
};
