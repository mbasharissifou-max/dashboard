import { Users, Building2, ShieldAlert, Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/cn';
import type { DashboardStat } from '@/infrastructure/api/adapters/mock/data/dashboard';

const ICONS = {
  users: Users,
  listings: Building2,
  verifications: ShieldAlert,
  approvals: Clock,
} as const;

const ICON_STYLES = {
  users: 'bg-slate-100 text-slate-500',
  listings: 'bg-warning-bg text-warning',
  verifications: 'bg-danger-bg text-danger',
  approvals: 'bg-success-bg text-success',
} as const;

export function StatCard({ stat }: { stat: DashboardStat }) {
  const Icon = ICONS[stat.icon];
  const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;

  return (
    <Card>
      <div className="flex items-start justify-between">
        <span className={cn('flex h-9 w-9 items-center justify-center rounded-full', ICON_STYLES[stat.icon])}>
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <TrendIcon
          className={cn('h-4 w-4', stat.trend === 'up' ? 'text-success' : 'text-danger')}
          aria-hidden
        />
      </div>
      <p className="mt-3 text-2xl font-black text-navy">{stat.value}</p>
      <p className="text-sm text-text-muted">{stat.label}</p>
      <p className={cn('mt-1 text-xs font-semibold', stat.trend === 'up' ? 'text-success' : 'text-warning')}>
        {stat.delta}
      </p>
    </Card>
  );
}
