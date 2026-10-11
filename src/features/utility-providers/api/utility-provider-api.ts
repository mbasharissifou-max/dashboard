import { ApiError } from '@/infrastructure/api/errors/api-error';
import { applySearch, paginate, simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { mockUtilityProviders } from '@/infrastructure/api/adapters/mock/data/utility-providers';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealUtilityProviderApi } from '@/infrastructure/api/adapters/real/real-utility-provider-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { UtilityProvider, UtilityProviderListItem } from '@/entities/utility-provider/model/types';

export interface UtilityProviderApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<UtilityProviderListItem>>;
  getById(id: string): Promise<UtilityProvider>;
  create(input: CreateUtilityProviderInput): Promise<UtilityProvider>;
}

export interface CreateUtilityProviderInput {
  name: string;
  displayName: string;
  type: UtilityProvider['type'];
  coverageArea?: string;
  militaryDiscount?: string;
  militaryFriendly?: boolean;
  website?: string;
  phone?: string;
  activationTime?: string;
  estimatedCompletion?: string;
  setupGuide?: string[];
}

function toListItem(p: UtilityProvider): UtilityProviderListItem {
  const { id, name, type, coverage, militaryDiscount, status } = p;
  return { id, name, type, coverage, militaryDiscount, status };
}

class MockUtilityProviderApi implements UtilityProviderApi {
  private store = mockUtilityProviders.map((p) => ({ ...p }));

  async list(params: ListQueryParams = {}) {
    await simulateLatency();
    const filtered = applySearch(this.store, params.search, (p) => `${p.name} ${p.type}`);
    return paginate(filtered.map(toListItem), params);
  }

  async getById(id: string) {
    await simulateLatency();
    const found = this.store.find((p) => p.id === id);
    if (!found) throw ApiError.notFound('Utility provider');
    return found;
  }

  async create(input: CreateUtilityProviderInput) {
    await simulateLatency();
    const provider: UtilityProvider = {
      id: `custom-${Date.now()}`,
      name: input.name,
      displayName: input.displayName,
      type: input.type,
      coverage: input.coverageArea ?? '',
      militaryDiscount: input.militaryDiscount ?? 'None',
      status: 'active',
      rating: 0,
      reviewCount: 0,
      verified: false,
      militaryFriendly: input.militaryFriendly ?? false,
      website: input.website ?? '',
      phone: input.phone ?? '',
      coverageArea: input.coverageArea ?? '',
      activationTime: input.activationTime ?? '',
      estimatedCompletion: input.estimatedCompletion ?? '',
      setupGuide: (input.setupGuide ?? []).map((label, index) => ({ step: index + 1, label })),
    };
    this.store.push(provider);
    return provider;
  }
}

function createUtilityProviderApi(): UtilityProviderApi {
  return apiConfig.useMockApi ? new MockUtilityProviderApi() : new RealUtilityProviderApi();
}

export const utilityProviderApi = createUtilityProviderApi();