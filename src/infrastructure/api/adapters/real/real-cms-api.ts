import { http } from '../../http/http-client';
import { ApiError } from '../../errors/api-error';
import { cmsPages, type CmsPage } from '@/entities/cms/model/types';
import type { CmsApi } from '@/features/cms/api/cms-api';

interface BackendCmsPage {
  slug: string;
  title: string;
  content: string;
}

/** The dashboard's page slugs → the slugs the backend / mobile app use. */
const BACKEND_SLUG: Record<string, string> = {
  faqs: 'faq',
  'privacy-policy': 'privacy-policy',
  terms: 'terms-of-service',
};

function backendSlug(slug: string): string {
  return BACKEND_SLUG[slug] ?? slug;
}

export class RealCmsApi implements CmsApi {
  async list() {
    const stored = await http.get<BackendCmsPage[]>('/admin/cms');
    return cmsPages.map((page) => {
      const match = stored.find((s) => s.slug === backendSlug(page.slug));
      return { ...page, content: match?.content ?? '' };
    });
  }

  async getBySlug(slug: string): Promise<CmsPage> {
    const base = cmsPages.find((p) => p.slug === slug);
    if (!base) throw ApiError.notFound('Page');
    try {
      const stored = await http.get<BackendCmsPage>(`/admin/cms/${backendSlug(slug)}`);
      return { ...base, content: stored.content };
    } catch (error) {
      // Not written yet — the editor simply starts empty.
      if (error instanceof ApiError && error.code === 'NOT_FOUND') return { ...base, content: '' };
      throw error;
    }
  }

  async updateContent(slug: string, content: string): Promise<CmsPage> {
    const base = cmsPages.find((p) => p.slug === slug);
    if (!base) throw ApiError.notFound('Page');
    await http.put(`/admin/cms/${backendSlug(slug)}`, { title: base.title, content });
    return { ...base, content };
  }
}
