import { RealUtilityProviderApi } from '@/infrastructure/api/adapters/real/real-utility-provider-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { ProviderStatus, UtilityProvider, UtilityProviderListItem } from '@/entities/utility-provider/model/types';

export interface UtilityProviderApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<UtilityProviderListItem>>;
  getById(id: string): Promise<UtilityProvider>;
  create(input: CreateUtilityProviderInput): Promise<UtilityProvider>;
  update(id: string, input: Partial<CreateUtilityProviderInput> & { status?: ProviderStatus }): Promise<UtilityProvider>;
  remove(id: string): Promise<void>;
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


export const utilityProviderApi: UtilityProviderApi = new RealUtilityProviderApi();