import { http } from '../../http/http-client';
import { ApiError } from '../../errors/api-error';
import { listQuery, toPaginated, type BackendPage } from './shared';
import type { InstallationApi } from '@/features/installations/api/installation-api';
import type { ListQueryParams } from '../../types/pagination';
import type {
  Installation,
  InstallationDetail,
  InstallationOffice,
  InstallationResourceDetail,
  InstallationResourceInput,
  InstallationUpdate,
  ResourceCategory,
} from '@/entities/installation/model/types';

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

interface BackendInstallationDetail {
  id: string;
  name: string;
  city: string;
  branch: string;
  address?: string | null;
  gpsCoordinates?: string | null;
  gateDelayMinutes?: number | null;
  hoursFrom?: string | null;
  hoursTo?: string | null;
  emergencyNumber?: string | null;
  website?: string | null;
  notes?: string | null;
  offices?: { officeKey: string; phone?: string | null; building?: string | null }[];
}

interface BackendResource {
  id: string;
  name: string;
  category?: ResourceCategory | null;
  description?: string | null;
  address?: string | null;
  phone?: string | null;
  website?: string | null;
  hours?: string | null;
  isPublished: boolean;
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

const clean = (v: string | undefined) => (v === undefined ? undefined : v.trim());

function resourceBody(input: InstallationResourceInput) {
  return {
    name: input.name.trim(),
    category: input.category ?? undefined,
    description: input.description.trim(),
    address: input.address.trim(),
    phone: input.phone.trim(),
    website: input.website.trim(),
    hours: input.hours.trim(),
    isPublished: input.isPublished,
  };
}

export class RealInstallationApi implements InstallationApi {
  async list(params: ListQueryParams = {}) {
    const res = await http.get<BackendPage<BackendInstallation>>('/admin/portal/installations', {
      query: listQuery({ pageSize: 20, ...params }),
    });
    return toPaginated(res, toInstallation);
  }

  async listAll() {
    const all: Installation[] = [];
    let page = 1;
    for (;;) {
      const res = await http.get<BackendPage<BackendInstallation>>('/admin/portal/installations', {
        query: { page, pageSize: 100 },
      });
      all.push(...res.items.map(toInstallation));
      if (page >= res.totalPages) break;
      page += 1;
    }
    return all;
  }

  async getById(id: string) {
    return toInstallation(await http.get<BackendInstallation>(`/admin/portal/installations/${id}`));
  }

  async getDetail(id: string): Promise<InstallationDetail> {
    const i = await http.get<BackendInstallationDetail>(`/admin/installations/${id}`);
    return {
      id: i.id,
      name: i.name,
      city: i.city,
      branch: i.branch,
      address: i.address ?? '',
      gpsCoordinates: i.gpsCoordinates ?? '',
      gateDelayMinutes: i.gateDelayMinutes ?? null,
      hoursFrom: i.hoursFrom ?? '',
      hoursTo: i.hoursTo ?? '',
      emergencyNumber: i.emergencyNumber ?? '',
      website: i.website ?? '',
      notes: i.notes ?? '',
      offices: (i.offices ?? []).map((o) => ({
        officeKey: o.officeKey,
        phone: o.phone ?? '',
        building: o.building ?? '',
      })),
    };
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

  async update(id: string, patch: InstallationUpdate) {
    await http.patch(`/admin/installations/${id}`, {
      name: clean(patch.name),
      city: clean(patch.city),
      branch: patch.branch,
      address: clean(patch.address),
      gpsCoordinates: clean(patch.gpsCoordinates),
      gateDelayMinutes: patch.gateDelayMinutes ?? undefined,
      hoursFrom: clean(patch.hoursFrom),
      hoursTo: clean(patch.hoursTo),
      emergencyNumber: clean(patch.emergencyNumber),
      website: clean(patch.website),
      notes: clean(patch.notes),
    });
  }

  async remove(id: string) {
    await http.delete(`/admin/installations/${id}`);
  }

  async upsertOffice(id: string, office: InstallationOffice) {
    await http.post(`/admin/installations/${id}/offices`, {
      officeKey: office.officeKey.trim(),
      phone: office.phone.trim(),
      building: office.building.trim(),
    });
  }

  async removeOffice(id: string, officeKey: string) {
    await http.delete(`/admin/installations/${id}/offices/${encodeURIComponent(officeKey)}`);
  }

  async addBriefing(id: string, label: string) {
    await http.post(`/admin/installations/${id}/briefings`, { label: label.trim() });
  }

  async removeBriefing(id: string, briefingId: string) {
    await http.delete(`/admin/installations/${id}/briefings/${briefingId}`);
  }

  async listResources(id: string): Promise<InstallationResourceDetail[]> {
    const rows = await http.get<BackendResource[]>(`/admin/installations/${id}/resources`);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category ?? null,
      description: r.description ?? '',
      address: r.address ?? '',
      phone: r.phone ?? '',
      website: r.website ?? '',
      hours: r.hours ?? '',
      isPublished: r.isPublished,
    }));
  }

  async createResource(id: string, input: InstallationResourceInput) {
    await http.post(`/admin/installations/${id}/resources`, resourceBody(input));
  }

  async updateResource(resourceId: string, input: InstallationResourceInput) {
    await http.patch(`/admin/installations/resources/${resourceId}`, resourceBody(input));
  }

  async removeResource(resourceId: string) {
    await http.delete(`/admin/installations/resources/${resourceId}`);
  }
}
