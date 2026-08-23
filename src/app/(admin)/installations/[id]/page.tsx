'use client';

import { use } from 'react';
import { FileText, Pencil } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { useInstallation } from '@/features/installations/hooks/use-installations';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function InstallationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: installation, isLoading, error } = useInstallation(id);

  if (isLoading) {
    return (
      <>
        <TopBar title="Installation Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !installation) {
    return (
      <>
        <TopBar title="Installation Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that installation."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Installation Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Installations', href: '/installations' }, { label: installation.name }]} />

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_240px]">
          <div className="space-y-4">
            <Card>
              <h2 className="text-xl font-black text-navy">{installation.name}</h2>
              <p className="text-sm text-text-muted">
                {installation.city} · {installation.branch}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-control bg-app-bg p-4 text-center">
                  <p className="text-2xl font-black text-navy">{installation.resourceCount}</p>
                  <p className="text-xs text-text-muted">Resources</p>
                </div>
                <div className="rounded-control bg-app-bg p-4 text-center">
                  <p className="text-2xl font-black text-navy">{installation.briefingCount}</p>
                  <p className="text-xs text-text-muted">Briefings</p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <CardEyebrow>Resources</CardEyebrow>
                <button type="button" className="text-xs font-bold text-gold hover:underline">
                  View all
                </button>
              </div>
              <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
                {installation.resources.map((r) => (
                  <li key={r.id} className="flex items-center justify-between py-3">
                    <span className="flex items-center gap-3 text-sm font-semibold text-navy">
                      <FileText className="h-4 w-4 text-text-muted" aria-hidden />
                      {r.label}
                    </span>
                    <button type="button" className="text-xs font-bold text-navy hover:underline">
                      View
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <CardEyebrow>Housing Briefings</CardEyebrow>
                <button type="button" className="text-xs font-bold text-gold hover:underline">
                  View all
                </button>
              </div>
              <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
                {installation.housingBriefings.map((b) => (
                  <li key={b.id} className="flex items-center justify-between py-3">
                    <span className="flex items-center gap-3 text-sm font-semibold text-navy">
                      <FileText className="h-4 w-4 text-text-muted" aria-hidden />
                      {b.label}
                    </span>
                    <button type="button" className="text-xs font-bold text-navy hover:underline">
                      View
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div>
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-control border border-navy px-4 py-2.5 text-sm font-bold text-navy hover:bg-navy/5"
            >
              <Pencil className="h-4 w-4" aria-hidden />
              Edit Installation
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
