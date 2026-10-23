import { ApiError } from '@/infrastructure/api/errors/api-error';
import { paginate, simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealReportApi } from '@/infrastructure/api/adapters/real/real-report-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { Report, ReportListFilters, ReportListItem } from '@/entities/report/model/types';

export interface ReportApi {
  list(params?: ListQueryParams & ReportListFilters): Promise<PaginatedResponse<ReportListItem>>;
  getById(id: string): Promise<Report>;
  addNote(id: string, title: string): Promise<Report>;
  resolve(id: string): Promise<Report>;
}

const MOCK: Report[] = [
  {
    id: 'mock-report-1',
    reporterName: 'Sample Family',
    reporterEmail: 'family@example.com',
    targetType: 'property',
    targetId: null,
    priority: 'high',
    status: 'pending',
    summary: 'Listing photos do not match the property',
    description: 'Listing photos do not match the property when we visited.',
    createdAt: new Date().toISOString(),
    timeline: [{ id: 't1', title: 'Report submitted', actor: 'Sample Family', occurredAt: new Date().toISOString() }],
  },
];

const toItem = (r: Report): ReportListItem => ({
  id: r.id,
  reporterName: r.reporterName,
  targetType: r.targetType,
  priority: r.priority,
  status: r.status,
  summary: r.summary,
  createdAt: r.createdAt,
});

class MockReportApi implements ReportApi {
  private store = MOCK.map((r) => ({ ...r, timeline: [...r.timeline] }));

  async list(params: ListQueryParams & ReportListFilters = {}) {
    await simulateLatency();
    const filtered = this.store.filter(
      (r) =>
        (!params.status || r.status === params.status) &&
        (!params.priority || r.priority === params.priority) &&
        (!params.targetType || r.targetType === params.targetType),
    );
    return paginate(filtered.map(toItem), params);
  }

  async getById(id: string) {
    await simulateLatency();
    const found = this.store.find((r) => r.id === id);
    if (!found) throw ApiError.notFound('Report');
    return found;
  }

  async addNote(id: string, title: string) {
    const report = await this.getById(id);
    report.timeline.push({ id: `n-${Date.now()}`, title, actor: 'You', occurredAt: new Date().toISOString() });
    return report;
  }

  async resolve(id: string) {
    const report = await this.getById(id);
    report.status = 'resolved';
    report.timeline.push({ id: `r-${Date.now()}`, title: 'Report resolved', actor: 'You', occurredAt: new Date().toISOString() });
    return report;
  }
}

export const reportApi: ReportApi = apiConfig.useMockApi ? new MockReportApi() : new RealReportApi();
