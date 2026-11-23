// src/features/dashboard/model/types.ts
export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down';
  icon: 'users' | 'listings' | 'verifications' | 'approvals';
}

export interface ActivityItem {
  id: string;
  icon: 'shield' | 'building' | 'user' | 'briefcase' | 'zap';
  text: string;
  time: string;
}

export interface QuickAction {
  id: string;
  label: string;
  href: string;
  count?: number;
}

export interface AdminNotification {
  id: string;
  icon: 'shield' | 'building' | 'user' | 'briefcase' | 'zap';
  title: string;
  body: string;
  time: string;
  href: string;
}
