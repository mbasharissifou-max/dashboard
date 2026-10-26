import { RealInstallationApi } from '@/infrastructure/api/adapters/real/real-installation-api';
import type { Installation } from '@/entities/installation/model/types';

export interface InstallationApi {
  list(): Promise<Installation[]>;
  getById(id: string): Promise<Installation>;
  create(input: { name: string; city: string; branch: string }): Promise<Installation>;
}


export const installationApi: InstallationApi = new RealInstallationApi();