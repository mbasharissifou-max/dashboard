import { ApiError } from '@/infrastructure/api/errors/api-error';
import { simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { mockInstallations } from '@/infrastructure/api/adapters/mock/data/installations';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealInstallationApi } from '@/infrastructure/api/adapters/real/real-installation-api';
import type { Installation } from '@/entities/installation/model/types';

export interface InstallationApi {
  list(): Promise<Installation[]>;
  getById(id: string): Promise<Installation>;
  create(input: { name: string; city: string; branch: string }): Promise<Installation>;
}

class MockInstallationApi implements InstallationApi {
  private store = mockInstallations.map((i) => ({ ...i }));

  async list() {
    await simulateLatency();
    return this.store;
  }

  async getById(id: string) {
    await simulateLatency();
    const found = this.store.find((i) => i.id === id);
    if (!found) throw ApiError.notFound('Installation');
    return found;
  }

  async create(input: { name: string; city: string; branch: string }) {
    await simulateLatency(300, 700);
    const installation: Installation = {
      id: `inst_${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}_${Date.now()}`,
      name: input.name,
      city: input.city,
      branch: input.branch,
      resourceCount: 0,
      briefingCount: 0,
      resources: [],
      housingBriefings: [],
    };
    this.store = [installation, ...this.store];
    return installation;
  }
}

function createInstallationApi(): InstallationApi {
  return apiConfig.useMockApi ? new MockInstallationApi() : new RealInstallationApi();
}

export const installationApi = createInstallationApi();