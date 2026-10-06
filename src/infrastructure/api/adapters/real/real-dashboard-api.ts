import { http } from '../../http/http-client';
import type { DashboardApi, DashboardSummary } from '@/features/dashboard/api/dashboard-api';

export class RealDashboardApi implements DashboardApi {
  getSummary(): Promise<DashboardSummary> {
    return http.get<DashboardSummary>('/admin/dashboard/summary');
  }
}
