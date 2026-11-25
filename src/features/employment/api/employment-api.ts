import { RealEmploymentApi } from '@/infrastructure/api/adapters/real/real-employment-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type {
  ApplicationStatus,
  CareerEvent,
  JobApplicant,
  JobListing,
  JobListingListItem,
  JobStatus,
} from '@/entities/employment/model/types';

export interface CreateJobDto {
  position: string;
  company: string;
  location: string;
  workMode: 'onsite' | 'hybrid' | 'remote';
  employmentType: 'full_time' | 'part_time' | 'contract';
  salaryMin?: number;
  salaryMax?: number;
  clearance?: 'none' | 'secret' | 'top_secret';
  industry?: string;
  experience?: string;
  qualification?: string;
  about?: string;
  benefits?: string[];
  isMilitaryFriendly?: boolean;
  applyLink?: string;
  applicationDeadline?: string | null;
  expiresAt?: string | null;
}

export type UpdateJobDto = Partial<CreateJobDto>;

export interface JobListFilters {
  status?: JobStatus;
}

export interface CareerEventInput {
  name: string;
  /** ISO timestamp */
  eventDate: string;
  location: string;
  attendeeCount?: number;
}

export interface EmploymentApi {
  listJobs(params?: ListQueryParams & JobListFilters): Promise<PaginatedResponse<JobListingListItem>>;
  getJobById(id: string): Promise<JobListing>;
  createJob(dto: CreateJobDto): Promise<JobListing>;
  updateJob(id: string, dto: UpdateJobDto): Promise<JobListing>;
  deleteJob(id: string): Promise<void>;
  approveJob(id: string): Promise<JobListing>;
  rejectJob(id: string, reason: string): Promise<JobListing>;
  listApplicants(jobId: string, params?: ListQueryParams): Promise<PaginatedResponse<JobApplicant>>;
  setApplicationStatus(jobId: string, applicationId: string, status: ApplicationStatus): Promise<void>;
  listCareerEvents(): Promise<CareerEvent[]>;
  createCareerEvent(input: CareerEventInput): Promise<void>;
  updateCareerEvent(id: string, input: Partial<CareerEventInput>): Promise<void>;
  deleteCareerEvent(id: string): Promise<void>;
}

export const employmentApi: EmploymentApi = new RealEmploymentApi();
