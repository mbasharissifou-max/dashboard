import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { AppUser, AppUserListItem } from '@/entities/user/model/types';

export interface UserListFilters {
  /** Backend role value. */
  role?: 'military_family' | 'landlord' | 'service_provider';
  status?: 'active' | 'pending' | 'suspended';
}

export interface UserApi {
  list(params?: ListQueryParams & UserListFilters): Promise<PaginatedResponse<AppUserListItem>>;
  getById(id: string): Promise<AppUser>;
  suspend(id: string): Promise<AppUser>;
  reactivate(id: string): Promise<AppUser>;
}