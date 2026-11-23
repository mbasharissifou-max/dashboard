import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employmentApi } from '../api/employment-api';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { JobListing } from '@/entities/employment/model/types';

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

function useJobReviewMutation<V>(
  fn: (vars: V) => Promise<JobListing>,
  toastFor: (updated: JobListing) => { title: string; description?: string },
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (updated) => {
      queryClient.setQueryData(employmentKeys.job(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: ['jobs', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      const { title, description } = toastFor(updated);
      toast.success(title, description);
    },
  });
}

export function useApproveJob() {
  return useJobReviewMutation<string>(
    (id) => employmentApi.approveJob(id),
    (j) => ({ title: 'Job approved', description: `${j.position} at ${j.company} is now live.` }),
  );
}

export function useRejectJob() {
  return useJobReviewMutation<{ id: string; reason: string }>(
    ({ id, reason }) => employmentApi.rejectJob(id, reason),
    (j) => ({ title: 'Job sent back', description: `${j.position} at ${j.company} was returned to the partner.` }),
  );
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: any) => employmentApi.createJob(dto),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'list'] });
      toast.success('Job posted successfully', `${created.position} at ${created.company} is live.`);
    },
  });
}

export function useCareerEvents() {
  return useQuery({
    queryKey: employmentKeys.careerEvents(),
    queryFn: () => employmentApi.listCareerEvents(),
  });
}