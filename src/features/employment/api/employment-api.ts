import { RealEmploymentApi } from '@/infrastructure/api/adapters/real/real-employment-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { CareerEvent, JobListing, JobListingListItem } from '@/entities/employment/model/types';

export interface EmploymentApi {
  listJobs(params?: ListQueryParams): Promise<PaginatedResponse<JobListingListItem>>;
  getJobById(id: string): Promise<JobListing>;
  approveJob(id: string): Promise<JobListing>;
  rejectJob(id: string, reason: string): Promise<JobListing>;
  listCareerEvents(): Promise<CareerEvent[]>;
}


export const employmentApi: EmploymentApi = new RealEmploymentApi();