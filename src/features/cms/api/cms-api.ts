import { type CmsPage } from '@/entities/cms/model/types';
import { RealCmsApi } from '@/infrastructure/api/adapters/real/real-cms-api';

export interface CmsApi {
  list(): Promise<CmsPage[]>;
  getBySlug(slug: string): Promise<CmsPage>;
  updateContent(slug: string, content: string): Promise<CmsPage>;
}


export const cmsApi: CmsApi = new RealCmsApi();