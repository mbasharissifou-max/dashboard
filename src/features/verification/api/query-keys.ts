import type { ListVerificationsParams } from './verification-api.contract';

export const verificationKeys = {
  all: ['verifications'] as const,
  lists: () => [...verificationKeys.all, 'list'] as const,
  list: (params: ListVerificationsParams) => [...verificationKeys.lists(), params] as const,
  details: () => [...verificationKeys.all, 'detail'] as const,
  detail: (id: string) => [...verificationKeys.details(), id] as const,
};
