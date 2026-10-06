import { http } from '../../http/http-client';
import { ApiError } from '../../errors/api-error';
import type { InstallationApi } from '@/features/installations/api/installation-api';
import type { Installation } from '@/entities/installation/model/types';
import type { BackendPage } from './shared';

interface BackendInstallation {
  id: string;
  name: string;
  city: string;
  branch: string;
  branchLabel: string;
  resourceCount: number;
  briefingCount: number;
  resources: { id: string; label: string }[];
  briefings: { id: string; label: string }[];
}

const BRANCHES: Record<string, string> = {
  army: 'army',
  navy: 'navy',
  'air force': 'air_force',
  airforce: 'air_force',
  'marine corps': 'marine_corps',
  marines: 'marine_corps',
  marine: 'marine_corps',
  'coast guard': 'coast_guard',
  'space force': 'space_force',
};

function toInstallation(i: BackendInstallation): Installation {
  return {
    id: i.id,
    name: i.name,
    city: i.city,
    branch: i.branchLabel,
    resourceCount: i.resourceCount,
    briefingCount: i.briefingCount,
    resources: i.resources,
    housingBriefings: i.briefings,
  };
}

export class RealInstallationApi implements InstallationApi {
  async list() {
    const res = await http.get<BackendPage<BackendInstallation>>('/admin/portal/installations', {
      query: { page: 1, pageSize: 100 },
    });
    return res.items.map(toInstallation);
  }

  async getById(id: string) {
    return toInstallation(await http.get<BackendInstallation>(`/admin/portal/installations/${id}`));
  }

  async create(input: { name: string; city: string; branch: string }) {
    const branch = BRANCHES[input.branch.trim().toLowerCase()];
    if (!branch) {
      throw ApiError.validation([
        { field: 'branch', message: 'Use one of: Army, Navy, Air Force, Marine Corps, Coast Guard, Space Force.' },
      ]);
    }
    const created = await http.post<{ id: string }>('/admin/installations', {
      name: input.name.trim(),
      city: input.city.trim(),
      branch,
    });
    return this.getById(created.id);
  }
}
