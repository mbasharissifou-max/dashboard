import { ApiError } from '../../errors/api-error';
import { applySearch, paginate, simulateLatency } from './mock-behavior';
import { mockUserStore } from './data/mock-user-store';
import type { UserApi } from '@/features/users/api/user-api.contract';
import type { AppUser, AppUserListItem } from '@/entities/user/model/types';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';

function toListItem(u: AppUser): AppUserListItem {
  const { id, name, email, phone, role, status, joinedAt } = u;
  return { id, name, email, phone, role, status, joinedAt };
}

export class MockUserApi implements UserApi {
  async list(params: ListQueryParams = {}) {
    await simulateLatency();
    const filtered = applySearch(mockUserStore.users, params.search, (u) => `${u.name} ${u.email}`);
    return paginate(filtered.map(toListItem), params);
  }

  async getById(id: string) {
    await simulateLatency();
    const found = mockUserStore.users.find((u) => u.id === id);
    if (!found) throw ApiError.notFound('User');
    return found;
  }

  async suspend(id: string) {
    await simulateLatency(300, 700);
    const found = mockUserStore.users.find((u) => u.id === id);
    if (!found) throw ApiError.notFound('User');
    found.status = 'suspended';
    return found;
  }

  async reactivate(id: string) {
    await simulateLatency(300, 700);
    const found = mockUserStore.users.find((u) => u.id === id);
    if (!found) throw ApiError.notFound('User');
    found.status = 'active';
    return found;
  }
}
