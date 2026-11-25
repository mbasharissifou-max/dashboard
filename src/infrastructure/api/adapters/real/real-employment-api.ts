import { http } from '../../http/http-client';
import { listQuery, titleCase, toPaginated, type BackendPage } from './shared';
import type {
  CareerEventInput,
  CreateJobDto,
  EmploymentApi,
  JobListFilters,
  UpdateJobDto,
} from '@/features/employment/api/employment-api';
import type { ListQueryParams } from '../../types/pagination';
import type {
  ApplicationStatus,
  CareerEvent,
  ClearanceLevel,
  JobApplicant,
  JobFormValues,
  JobListing,
  JobListingListItem,
  JobStatus,
} from '@/entities/employment/model/types';

interface BackendJob {
  id: string;
  position: string;
  company: string;
  location: string;
  workMode: string;
  employmentType: string;
  industry: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  clearance: string;
  experience: string | null;
  qualification: string | null;
  about: string | null;
  isMilitaryFriendly: boolean;
  hasBeenApproved: boolean;
  status?: JobStatus;
  rejectionReason?: string | null;
  postedAt: string;
  benefits?: { benefit: string }[];
  applyLink?: string | null;
  applicationDeadline?: string | null;
  expiresAt?: string | null;
}

interface BackendCareerEvent {
  id: string;
  name: string;
  eventDate: string;
  location: string;
  attendeeCount: number;
}

const EMPLOYMENT_TYPES: Record<string, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
};

const CLEARANCES: Record<string, ClearanceLevel> = {
  none: 'None',
  secret: 'Secret',
  top_secret: 'Top Secret',
};

function compactMoney(value: number): string {
  return value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`;
}

function salaryRange(min: number | null, max: number | null): string {
  if (min && max) return `${compactMoney(min)}–${compactMoney(max)}`;
  if (min) return `From ${compactMoney(min)}`;
  if (max) return `Up to ${compactMoney(max)}`;
  return 'Not specified';
}

function toListItem(j: BackendJob): JobListingListItem {
  return {
    id: j.id,
    position: j.position,
    company: j.company,
    location: j.location,
    salaryRange: salaryRange(j.salaryMin, j.salaryMax),
    employmentType: EMPLOYMENT_TYPES[j.employmentType] ?? titleCase(j.employmentType),
    clearance: CLEARANCES[j.clearance] ?? 'None',
    postedAt: j.postedAt,
    status: j.status,
  };
}

function toJob(j: BackendJob): JobListing {
  return {
    ...toListItem(j),
    workMode: titleCase(j.workMode),
    industry: j.industry ?? '',
    experience: j.experience ?? '',
    qualification: j.qualification ?? '',
    rating: 0,
    reviewCount: 0,
    verified: j.hasBeenApproved,
    militaryFriendly: j.isMilitaryFriendly,
    remote: j.workMode === 'remote',
    about: j.about ?? '',
    benefits: (j.benefits ?? []).map((b) => b.benefit),
    rejectionReason: j.rejectionReason ?? null,
    form: toFormValues(j),
  };
}

/** Dates come back as ISO timestamps; the edit form wants yyyy-mm-dd. */
const dateOnly = (iso?: string | null) => (iso ? iso.slice(0, 10) : '');

function toFormValues(j: BackendJob): JobFormValues {
  return {
    position: j.position,
    company: j.company,
    location: j.location ?? '',
    workMode: j.workMode as JobFormValues['workMode'],
    employmentType: j.employmentType as JobFormValues['employmentType'],
    salaryMin: j.salaryMin,
    salaryMax: j.salaryMax,
    clearance: (j.clearance as JobFormValues['clearance']) ?? 'none',
    industry: j.industry ?? '',
    experience: j.experience ?? '',
    qualification: j.qualification ?? '',
    about: j.about ?? '',
    isMilitaryFriendly: j.isMilitaryFriendly,
    benefits: (j.benefits ?? []).map((b) => b.benefit),
    applyLink: j.applyLink ?? '',
    applicationDeadline: dateOnly(j.applicationDeadline),
    expiresAt: dateOnly(j.expiresAt),
  };
}

export class RealEmploymentApi implements EmploymentApi {
  async listJobs(params: ListQueryParams & JobListFilters = {}) {
    const res = await http.get<BackendPage<BackendJob>>('/admin/job-listings', {
      query: { ...listQuery(params), status: params.status },
    });
    return toPaginated(res, toListItem);
  }

  async getJobById(id: string) {
    return toJob(await http.get<BackendJob>(`/admin/job-listings/${id}`));
  }

  async createJob(dto: CreateJobDto) {
    const res = await http.post<BackendJob>('/admin/job-listings', dto);
    return toJob(res);
  }

  async updateJob(id: string, dto: UpdateJobDto) {
    await http.patch(`/admin/job-listings/${id}`, dto);
    return this.getJobById(id);
  }

  async deleteJob(id: string) {
    await http.delete(`/admin/job-listings/${id}`);
  }

  async listApplicants(jobId: string, params: ListQueryParams = {}) {
    const res = await http.get<BackendPage<JobApplicant>>(`/admin/job-listings/${jobId}/applications`, {
      query: listQuery(params),
    });
    return toPaginated(res, (a) => a);
  }

  async setApplicationStatus(jobId: string, applicationId: string, status: ApplicationStatus) {
    await http.patch(`/admin/job-listings/${jobId}/applications/${applicationId}/status`, { status });
  }

  async createCareerEvent(input: CareerEventInput) {
    await http.post('/admin/career-events', input);
  }

  async updateCareerEvent(id: string, input: Partial<CareerEventInput>) {
    await http.patch(`/admin/career-events/${id}`, input);
  }

  async deleteCareerEvent(id: string) {
    await http.delete(`/admin/career-events/${id}`);
  }

  async approveJob(id: string) {
    await http.patch(`/admin/job-listings/${id}/approve`);
    return this.getJobById(id);
  }

  async rejectJob(id: string, reason: string) {
    await http.patch(`/admin/job-listings/${id}/reject`, { reason });
    return this.getJobById(id);
  }

  async listCareerEvents(): Promise<CareerEvent[]> {
    const events = await http.get<BackendCareerEvent[]>('/admin/career-events');
    return events.map((e) => ({
      id: e.id,
      name: e.name,
      date: e.eventDate,
      location: e.location,
      attendees: e.attendeeCount,
    }));
  }
}