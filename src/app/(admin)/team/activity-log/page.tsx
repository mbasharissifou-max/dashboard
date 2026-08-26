'use client';

import { format } from 'date-fns';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card } from '@/shared/ui/card';
import { useActivityLog } from '@/features/team/hooks/use-team';
import { OwnerOnlyGuard } from '@/features/team/ui/owner-only-guard';

export default function ActivityLogPage() {
  const { data, isLoading } = useActivityLog({ pageSize: 50 });
  const entries = data?.data ?? [];

  return (
    <OwnerOnlyGuard>
      <TopBar title="Admin Activity Log" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Team & Access', href: '/team' }, { label: 'Activity Log' }]} />

        <h1 className="mb-6 mt-4 text-2xl font-black text-navy">Admin Activity Log</h1>

        <Card>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-control bg-slate-100" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <p className="py-8 text-center text-sm font-semibold text-text-muted">No admin activity yet.</p>
          ) : (
            <ul className="divide-y divide-[rgba(30,58,95,0.06)]">
              {entries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-4 py-4">
                  <span className="flex items-center gap-3 text-sm font-semibold text-navy">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                    <span>
                      <span className="font-black">{entry.actorName}</span> — {entry.description}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-text-faint">
                    {format(new Date(entry.createdAt), 'MMM d, yyyy h:mm a')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </main>
    </OwnerOnlyGuard>
  );
}
