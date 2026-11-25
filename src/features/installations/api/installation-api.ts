import { RealInstallationApi } from '@/infrastructure/api/adapters/real/real-installation-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type {
  Installation,
  InstallationDetail,
  InstallationOffice,
  InstallationResourceDetail,
  InstallationResourceInput,
  InstallationUpdate,
} from '@/entities/installation/model/types';

export interface InstallationApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<Installation>>;
  /** Every installation (all pages), for pickers. */
  listAll(): Promise<Installation[]>;
  getById(id: string): Promise<Installation>;
  getDetail(id: string): Promise<InstallationDetail>;
  create(input: { name: string; city: string; branch: string }): Promise<Installation>;
  update(id: string, patch: InstallationUpdate): Promise<void>;
  remove(id: string): Promise<void>;
  upsertOffice(id: string, office: InstallationOffice): Promise<void>;
  removeOffice(id: string, officeKey: string): Promise<void>;
  addBriefing(id: string, label: string): Promise<void>;
  removeBriefing(id: string, briefingId: string): Promise<void>;
  listResources(id: string): Promise<InstallationResourceDetail[]>;
  createResource(id: string, input: InstallationResourceInput): Promise<void>;
  updateResource(resourceId: string, input: InstallationResourceInput): Promise<void>;
  removeResource(resourceId: string): Promise<void>;
}

export const installationApi: InstallationApi = new RealInstallationApi();
