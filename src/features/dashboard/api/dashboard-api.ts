// src/features/dashboard/api/dashboard-api.ts
import { RealDashboardApi } from '@/infrastructure/api/adapters/real/real-dashboard-api';
import type { DashboardStat, ActivityItem, QuickAction } from '../model/types';

export type { DashboardStat, ActivityItem, QuickAction };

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

export const dashboardApi: DashboardApi = new RealDashboardApi();
