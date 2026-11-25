import { RealPropertyApi } from '@/infrastructure/api/adapters/real/real-property-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { Property, PropertyListItem } from '@/entities/property/model/types';

export interface PropertyApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<PropertyListItem>>;
  getById(id: string): Promise<Property>;
  approve(id: string): Promise<Property>;
  reject(id: string, reason?: string): Promise<Property>;
  suspendLandlord(id: string): Promise<Property>;
  remove(id: string): Promise<void>;
}


export const propertyApi: PropertyApi = new RealPropertyApi();