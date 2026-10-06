import { ApiError } from '@/infrastructure/api/errors/api-error';
import { simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { cmsPages, type CmsPage } from '@/entities/cms/model/types';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealCmsApi } from '@/infrastructure/api/adapters/real/real-cms-api';

export interface CmsApi {
  list(): Promise<CmsPage[]>;
  getBySlug(slug: string): Promise<CmsPage>;
  updateContent(slug: string, content: string): Promise<CmsPage>;
}

class MockCmsApi implements CmsApi {
  private store = cmsPages.map((p) => ({ ...p }));

  async list() {
    await simulateLatency();
    return this.store;
  }

  async getBySlug(slug: string) {
    await simulateLatency();
    const found = this.store.find((p) => p.slug === slug);
    if (!found) throw ApiError.notFound('Page');
    return found;
  }

  async updateContent(slug: string, content: string) {
    await simulateLatency(300, 700);
    const found = this.store.find((p) => p.slug === slug);
    if (!found) throw ApiError.notFound('Page');
    found.content = content;
    return found;
  }
}

function createCmsApi(): CmsApi {
  return apiConfig.useMockApi ? new MockCmsApi() : new RealCmsApi();
}

export const cmsApi = createCmsApi();