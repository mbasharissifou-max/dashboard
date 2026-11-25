import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employmentApi } from '../api/employment-api';
import { toast } from '@/shared/lib/toast';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { ApplicationStatus, JobListing } from '@/entities/employment/model/types';
import type { CareerEventInput, CreateJobDto, JobListFilters, UpdateJobDto } from '../api/employment-api';

export const employmentKeys = {
  jobs: (params: object = {}) => ['jobs', 'list', params] as const,
  job: (id: string) => ['jobs', 'detail', id] as const,
  careerEvents: () => ['career-events', 'list'] as const,
};

export function useJobListings(params: ListQueryParams & JobListFilters = {}) {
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
    (j) => ({ title: 'Job sent back', description: `${j.position} at ${j.company} was sent back for changes.` }),
  );
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateJobDto) => employmentApi.createJob(dto),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'list'] });
      toast.success('Job posted successfully', `${created.position} at ${created.company} is live.`);
    },
  });
}

export function useUpdateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateJobDto }) => employmentApi.updateJob(id, dto),
    onSuccess: (updated) => {
      queryClient.setQueryData(employmentKeys.job(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: ['jobs', 'list'] });
      toast.success('Job updated', `${updated.position} at ${updated.company} was saved.`);
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employmentApi.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Job deleted');
    },
  });
}

export function useJobApplicants(jobId: string, params: { page?: number; pageSize?: number } = {}) {
  return useQuery({
    queryKey: ['jobs', 'applicants', jobId, params],
    queryFn: () => employmentApi.listApplicants(jobId, params),
    enabled: Boolean(jobId),
    placeholderData: (prev) => prev,
  });
}

export function useSetApplicationStatus(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, status }: { applicationId: string; status: ApplicationStatus }) =>
      employmentApi.setApplicationStatus(jobId, applicationId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'applicants', jobId] });
      toast.success('Application updated', 'The applicant has been notified.');
    },
  });
}

export function useSaveCareerEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CareerEventInput }) =>
      id ? employmentApi.updateCareerEvent(id, input) : employmentApi.createCareerEvent(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employmentKeys.careerEvents() });
      toast.success('Career event saved');
    },
  });
}

export function useDeleteCareerEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employmentApi.deleteCareerEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employmentKeys.careerEvents() });
      toast.success('Career event deleted');
    },
  });
}

export function useCareerEvents() {
  return useQuery({
    queryKey: employmentKeys.careerEvents(),
    queryFn: () => employmentApi.listCareerEvents(),
  });
}