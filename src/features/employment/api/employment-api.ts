import { ApiError } from '@/infrastructure/api/errors/api-error';
import { applySearch, paginate, simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { mockJobListings, mockCareerEvents } from '@/infrastructure/api/adapters/mock/data/employment';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { CareerEvent, JobListing, JobListingListItem } from '@/entities/employment/model/types';

export interface EmploymentApi {
  listJobs(params?: ListQueryParams): Promise<PaginatedResponse<JobListingListItem>>;
  getJobById(id: string): Promise<JobListing>;
  listCareerEvents(): Promise<CareerEvent[]>;
}

class MockEmploymentApi implements EmploymentApi {
  private jobs = mockJobListings.map((j) => ({ ...j }));
  private events = mockCareerEvents.map((e) => ({ ...e }));

  async listJobs(params: ListQueryParams = {}) {
    await simulateLatency();
    const filtered = applySearch(this.jobs, params.search, (j) => `${j.position} ${j.company}`);
    return paginate(filtered, params);
  }

  async getJobById(id: string) {
    await simulateLatency();
    const found = this.jobs.find((j) => j.id === id);
    if (!found) throw ApiError.notFound('Job listing');
    return found;
  }

  async listCareerEvents() {
    await simulateLatency();
    return this.events;
  }
}

function createEmploymentApi(): EmploymentApi {
  if (apiConfig.useMockApi) return new MockEmploymentApi();
  throw new Error('Real API adapter not yet implemented.');
}

export const employmentApi = createEmploymentApi();
