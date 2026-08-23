import { useQuery } from '@tanstack/react-query';
import { employmentApi } from '../api/employment-api';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';

export const employmentKeys = {
  jobs: (params: object = {}) => ['jobs', 'list', params] as const,
  job: (id: string) => ['jobs', 'detail', id] as const,
  careerEvents: () => ['career-events', 'list'] as const,
};

export function useJobListings(params: ListQueryParams = {}) {
  return useQuery({
    queryKey: employmentKeys.jobs(params),
    queryFn: () => employmentApi.listJobs(params),
    placeholderData: (prev) => prev,
  });
}

export function useJobListing(id: string) {
  return useQuery({
    queryKey: employmentKeys.job(id),
    queryFn: () => employmentApi.getJobById(id),
    enabled: Boolean(id),
  });
}

export function useCareerEvents() {
  return useQuery({
    queryKey: employmentKeys.careerEvents(),
    queryFn: () => employmentApi.listCareerEvents(),
  });
}
