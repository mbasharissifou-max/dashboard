import { ApiError } from '@/infrastructure/api/errors/api-error';
import { applySearch, paginate, simulateLatency } from '@/infrastructure/api/adapters/mock/mock-behavior';
import { mockProperties } from '@/infrastructure/api/adapters/mock/data/properties';
import { apiConfig } from '@/infrastructure/api/config/api-config';
import { RealPropertyApi } from '@/infrastructure/api/adapters/real/real-property-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { Property, PropertyListItem, PropertyStatus } from '@/entities/property/model/types';

export interface PropertyApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<PropertyListItem>>;
  getById(id: string): Promise<Property>;
  approve(id: string): Promise<Property>;
  reject(id: string): Promise<Property>;
  suspendLandlord(id: string): Promise<Property>;
  remove(id: string): Promise<void>;
}

function toListItem(p: Property): PropertyListItem {
  return {
    id: p.id,
    title: p.title,
    cityState: p.cityState,
    status: p.status,
    monthlyRent: p.monthlyRent,
    landlordName: p.landlord.name,
  };
}

class MockPropertyApi implements PropertyApi {
  private store = mockProperties.map((p) => ({ ...p }));

  private setStatus(id: string, status: PropertyStatus) {
    const found = this.store.find((p) => p.id === id);
    if (!found) throw ApiError.notFound('Property');
    found.status = status;
    return found;
  }

  async list(params: ListQueryParams = {}) {
    await simulateLatency();
    const filtered = applySearch(this.store, params.search, (p) => `${p.title} ${p.cityState}`);
    return paginate(filtered.map(toListItem), params);
  }

  async getById(id: string) {
    await simulateLatency();
    const found = this.store.find((p) => p.id === id);
    if (!found) throw ApiError.notFound('Property');
    return found;
  }

  async approve(id: string) {
    await simulateLatency(300, 700);
    return this.setStatus(id, 'approved');
  }

  async reject(id: string) {
    await simulateLatency(300, 700);
    return this.setStatus(id, 'rejected');
  }

  async suspendLandlord(id: string) {
    await simulateLatency(300, 700);
    const found = this.store.find((p) => p.id === id);
    if (!found) throw ApiError.notFound('Property');
    return found;
  }

  async remove(id: string) {
    await simulateLatency(300, 700);
    const idx = this.store.findIndex((p) => p.id === id);
    if (idx === -1) throw ApiError.notFound('Property');
    this.store.splice(idx, 1);
  }
}

function createPropertyApi(): PropertyApi {
  return apiConfig.useMockApi ? new MockPropertyApi() : new RealPropertyApi();
}

export const propertyApi = createPropertyApi();