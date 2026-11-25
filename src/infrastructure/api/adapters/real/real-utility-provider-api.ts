import { http } from '../../http/http-client';
import { listQuery, titleCase, toPaginated, type BackendPage } from './shared';
import type {
  CreateUtilityProviderInput,
  UtilityProviderApi,
} from '@/features/utility-providers/api/utility-provider-api';
import type { ListQueryParams } from '../../types/pagination';
import type {
  ProviderStatus,
  UtilityProvider,
  UtilityProviderListItem,
  UtilityType,
} from '@/entities/utility-provider/model/types';

interface BackendProvider {
  id: string;
  name: string;
  displayName: string;
  type: string;
  status: ProviderStatus;
  coverageArea: string | null;
  militaryDiscount: string | null;
  militaryFriendly: boolean;
  verified: boolean;
  rating: number | string;
  reviewCount: number;
  website: string | null;
  phone: string | null;
  activationTime: string | null;
  estimatedCompletion: string | null;
  setupGuide?: { stepNumber?: number; step?: number; label: string }[];
}

function toListItem(p: BackendProvider): UtilityProviderListItem {
  return {
    id: p.id,
    name: p.displayName || p.name,
    type: titleCase(p.type) as UtilityType,
    coverage: p.coverageArea ?? '',
    militaryDiscount: p.militaryDiscount ?? 'None',
    status: p.status,
  };
}

function toProvider(p: BackendProvider): UtilityProvider {
  return {
    ...toListItem(p),
    legalName: p.name,
    displayName: p.displayName,
    rating: Number(p.rating) || 0,
    reviewCount: p.reviewCount,
    verified: p.verified,
    militaryFriendly: p.militaryFriendly,
    website: p.website ?? '',
    phone: p.phone ?? '',
    coverageArea: p.coverageArea ?? '',
    activationTime: p.activationTime ?? '',
    estimatedCompletion: p.estimatedCompletion ?? '',
    setupGuide: (p.setupGuide ?? [])
      .map((s, i) => ({ step: s.stepNumber ?? s.step ?? i + 1, label: s.label }))
      .sort((a, b) => a.step - b.step),
  };
}

export class RealUtilityProviderApi implements UtilityProviderApi {
  async list(params: ListQueryParams = {}) {
    const res = await http.get<BackendPage<BackendProvider>>('/admin/utility-providers', {
      query: listQuery(params),
    });
    return toPaginated(res, toListItem);
  }

  async getById(id: string) {
    return toProvider(await http.get<BackendProvider>(`/admin/utility-providers/${id}`));
  }

  async update(id: string, input: Partial<CreateUtilityProviderInput> & { status?: ProviderStatus }) {
    return toProvider(
      await http.patch<BackendProvider>(`/admin/utility-providers/${id}`, {
        ...input,
        type: input.type ? input.type.toLowerCase() : undefined,
      }),
    );
  }

  async remove(id: string) {
    await http.delete(`/admin/utility-providers/${id}`);
  }

  async create(input: CreateUtilityProviderInput) {
    const type = input.type.toLowerCase();
    return toProvider(
      await http.post<BackendProvider>('/admin/utility-providers', {
        ...input,
        type,
      }),
    );
  }
}
