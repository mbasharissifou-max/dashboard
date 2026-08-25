'use client';

import { use, useState } from 'react';
import { Check } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { useCmsPage, useUpdateCmsContent } from '@/features/cms/hooks/use-cms';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import type { CmsPage } from '@/entities/cms/model/types';

export default function CmsEditorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data: page, isLoading, error } = useCmsPage(slug);

  if (isLoading) {
    return (
      <>
        <TopBar title="Content Editor" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-96 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !page) {
    return (
      <>
        <TopBar title="Content Editor" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that page."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  // Keyed on slug+content so the draft state resets cleanly whenever the
  // underlying page identity changes, without needing an effect to sync it.
  return <CmsEditorForm key={`${page.slug}:${page.content}`} page={page} />;
}

function CmsEditorForm({ page }: { page: CmsPage }) {
  const update = useUpdateCmsContent();
  const [draft, setDraft] = useState(page.content);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedJustNow, setSavedJustNow] = useState(false);

  const isDirty = draft !== page.content;

  async function handleSave() {
    setSaveError(null);
    try {
      await update.mutateAsync({ slug: page.slug, content: draft });
      setSavedJustNow(true);
      setTimeout(() => setSavedJustNow(false), 2000);
    } catch (e) {
      setSaveError(e instanceof ApiError ? e.message : 'Could not save your changes.');
    }
  }

  function handleDiscard() {
    setDraft(page.content);
  }

  return (
    <>
      <TopBar title="Content Editor" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'CMS', href: '/cms' }, { label: `Edit ${page.title}` }]} />

        <div className="mt-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <p className="min-w-0 text-xs font-black uppercase tracking-wide text-navy">Edit {page.title}</p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={handleDiscard} disabled={!isDirty || update.isPending}>
                  Discard
                </Button>
                <Button variant="primary" size="sm" onClick={handleSave} isLoading={update.isPending} disabled={!isDirty}>
                  {savedJustNow ? <Check className="h-3.5 w-3.5" aria-hidden /> : null}
                  {savedJustNow ? 'Saved' : 'Save Changes'}
                </Button>
              </div>
            </div>
            {saveError && (
              <p role="alert" className="mb-3 rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                {saveError}
              </p>
            )}
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Write the ${page.title.toLowerCase()} content here...`}
              className="min-h-[480px] w-full resize-y rounded-control border border-[rgba(30,58,95,0.15)] bg-app-bg p-4 text-sm text-navy placeholder:text-text-faint focus:border-navy"
              aria-label={`${page.title} content`}
            />
          </Card>
        </div>
      </main>
    </>
  );
}