import {
  dashboardStats,
  platformGrowth,
  weeklyApprovals,
  recentActivity,
  quickActions,
  type DashboardStat,
  type ActivityItem,
  type QuickAction,
} from '@/infrastructure/api/adapters/mock/data/dashboard';
import { simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealDashboardApi } from '@/infrastructure/api/adapters/real/real-dashboard-api';

export interface DashboardSummary {
  stats: DashboardStat[];
  platformGrowth: { month: string; users: number; listings: number }[];
  weeklyApprovals: { day: string; count: number }[];
  recentActivity: ActivityItem[];
  quickActions: QuickAction[];
}

export interface DashboardApi {
  getSummary(): Promise<DashboardSummary>;
}

class MockDashboardApi implements DashboardApi {
  async getSummary(): Promise<DashboardSummary> {
    await simulateLatency();
    return { stats: dashboardStats, platformGrowth, weeklyApprovals, recentActivity, quickActions };
  }
}

export const dashboardApi: DashboardApi = apiConfig.useMockApi ? new MockDashboardApi() : new RealDashboardApi();