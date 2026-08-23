import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { AppUser, AppUserListItem } from '@/entities/user/model/types';

export interface UserApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<AppUserListItem>>;
  getById(id: string): Promise<AppUser>;
  suspend(id: string): Promise<AppUser>;
  reactivate(id: string): Promise<AppUser>;
}
