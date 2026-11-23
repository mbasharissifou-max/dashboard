import { RealEmploymentApi } from '@/infrastructure/api/adapters/real/real-employment-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { CareerEvent, JobListing, JobListingListItem } from '@/entities/employment/model/types';

export interface CreateJobDto {
  position: string;
  company: string;
  location: string;
  workMode: 'onsite' | 'hybrid' | 'remote';
  employmentType: 'full_time' | 'part_time' | 'contract';
  salaryMin?: number;
  salaryMax?: number;
  clearance?: 'none' | 'secret' | 'top_secret';
  about?: string;
  benefits?: string[];
  isMilitaryFriendly?: boolean;
}

export interface EmploymentApi {
  listJobs(params?: ListQueryParams): Promise<PaginatedResponse<JobListingListItem>>;
  getJobById(id: string): Promise<JobListing>;
  createJob(dto: CreateJobDto): Promise<JobListing>;
  approveJob(id: string): Promise<JobListing>;
  rejectJob(id: string, reason: string): Promise<JobListing>;
  listCareerEvents(): Promise<CareerEvent[]>;
}


export const employmentApi: EmploymentApi = new RealEmploymentApi();