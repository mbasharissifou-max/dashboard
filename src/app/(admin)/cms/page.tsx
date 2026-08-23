'use client';

import Link from 'next/link';
import { HelpCircle, Shield, FileText, ArrowRight } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { useCmsPages } from '@/features/cms/hooks/use-cms';

const ICONS = { 'help-circle': HelpCircle, shield: Shield, 'file-text': FileText } as const;
const ICON_STYLES = {
  'help-circle': 'bg-info-bg text-navy',
  shield: 'bg-warning-bg text-warning',
  'file-text': 'bg-success-bg text-success',
} as const;

export default function CmsPage() {
  const { data, isLoading } = useCmsPages();

  return (
    <>
      <TopBar title="Content Management" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Content Management</h1>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-card bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {data?.map((page) => {
              const Icon = ICONS[page.icon];
              return (
                <Card key={page.slug}>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full ${ICON_STYLES[page.icon]}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h2 className="mt-3 text-lg font-black text-navy">{page.title}</h2>
                  <p className="text-sm text-text-muted">{page.description}</p>
                  <Link
                    href={`/cms/${page.slug}`}
                    className="mt-3 flex items-center gap-1 text-sm font-bold text-gold hover:underline"
                  >
                    Edit Content
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
