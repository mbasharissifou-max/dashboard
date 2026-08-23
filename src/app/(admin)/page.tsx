'use client';

import Link from 'next/link';
import { ShieldCheck, Building2, UserPlus, Briefcase, Zap, ChevronRight } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { useDashboardSummary } from '@/features/dashboard/hooks/use-dashboard';
import { StatCard } from '@/features/dashboard/ui/stat-card';
import { PlatformGrowthChart } from '@/features/dashboard/ui/platform-growth-chart';
import { WeeklyApprovalsChart } from '@/features/dashboard/ui/weekly-approvals-chart';

const ACTIVITY_ICONS = {
  shield: ShieldCheck,
  building: Building2,
  user: UserPlus,
  briefcase: Briefcase,
  zap: Zap,
} as const;

export default function DashboardPage() {
  const { data, isLoading } = useDashboardSummary();

  return (
    <>
      <TopBar title="Dashboard" />
      <main className="flex-1 space-y-6 bg-app-bg p-6">
        <div>
          <p className="text-sm text-text-muted">Good morning,</p>
          <h1 className="text-2xl font-black text-navy">Admin Dashboard</h1>
        </div>

        {isLoading || !data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-card bg-slate-100" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.stats.map((stat) => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <CardEyebrow>Platform Growth</CardEyebrow>
                    <p className="mt-0.5 text-xs text-text-muted">Users &amp; listings over 6 months</p>
                  </div>
                </div>
                <div className="mt-2">
                  <PlatformGrowthChart data={data.platformGrowth} />
                </div>
              </Card>

              <Card>
                <CardEyebrow>Weekly Approvals</CardEyebrow>
                <p className="mt-0.5 text-xs text-text-muted">Reviews processed per day</p>
                <div className="mt-2">
                  <WeeklyApprovalsChart data={data.weeklyApprovals} />
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
              <Card>
                <div className="flex items-center justify-between">
                  <CardEyebrow>Recent Activity</CardEyebrow>
                  <Link href="#" className="text-xs font-bold text-gold hover:underline">
                    See all
                  </Link>
                </div>
                <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
                  {data.recentActivity.map((item) => {
                    const Icon = ACTIVITY_ICONS[item.icon];
                    return (
                      <li key={item.id} className="flex items-center gap-3 py-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-navy">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-navy">{item.text}</p>
                          <p className="text-xs text-text-faint">{item.time}</p>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              <Card>
                <CardEyebrow>Quick Actions</CardEyebrow>
                <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
                  {data.quickActions.map((action) => (
                    <li key={action.id}>
                      <Link
                        href={action.href}
                        className="flex items-center justify-between py-3 text-sm font-semibold text-navy"
                      >
                        <span>{action.label}</span>
                        <span className="flex items-center gap-2">
                          {action.count ? (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-bg px-1.5 text-xs font-bold text-danger">
                              {action.count}
                            </span>
                          ) : null}
                          <ChevronRight className="h-4 w-4 text-text-faint" aria-hidden />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </>
        )}
      </main>
    </>
  );
}
