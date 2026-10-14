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

export const dashboardStats: DashboardStat[] = [
  { id: 'users', label: 'Total Users', value: '1,284', delta: '+12% this month', trend: 'up', icon: 'users' },
  { id: 'listings', label: 'Active Listings', value: '342', delta: '+5% this month', trend: 'up', icon: 'listings' },
  { id: 'verifications', label: 'Pending Verifications', value: '28', delta: 'Requires review', trend: 'down', icon: 'verifications' },
  { id: 'approvals', label: 'Pending Approvals', value: '14', delta: 'Awaiting action', trend: 'down', icon: 'approvals' },
];

export const platformGrowth = [
  { month: 'Dec', users: 980, listings: 210 },
  { month: 'Jan', users: 1040, listings: 240 },
  { month: 'Feb', users: 1110, listings: 265 },
  { month: 'Mar', users: 1175, listings: 290 },
  { month: 'Apr', users: 1230, listings: 315 },
  { month: 'May', users: 1284, listings: 342 },
];

export const weeklyApprovals = [
  { day: 'Mon', count: 5 },
  { day: 'Tue', count: 7 },
  { day: 'Wed', count: 3 },
  { day: 'Thu', count: 8 },
  { day: 'Fri', count: 5 },
  { day: 'Sat', count: 2 },
  { day: 'Sun', count: 1 },
];

export const recentActivity: ActivityItem[] = [
  { id: '1', icon: 'shield', text: 'James Rodriguez submitted landlord verification', time: '2 min ago' },
  { id: '2', icon: 'building', text: 'Sunset Ridge Townhomes listed for approval', time: '15 min ago' },
  { id: '3', icon: 'user', text: 'Elena Vasquez registered a new military account', time: '1 hr ago' },
  { id: '4', icon: 'briefcase', text: 'New job posting: Project Manager at Booz Allen', time: '3 hr ago' },
  { id: '5', icon: 'zap', text: 'ClearWater Services provider status updated', time: '5 hr ago' },
];

export const quickActions: QuickAction[] = [
  { id: 'listings', label: 'Review Listings', href: '/properties', count: 5 },
  { id: 'landlords', label: 'Verify Landlords', href: '/verification', count: 2 },
  { id: 'utilities', label: 'Utility Providers', href: '/utility-providers' },
  { id: 'jobs', label: 'Job Listings', href: '/job-listings', count: 4 },
  { id: 'installations', label: 'Installations', href: '/installations' },
];