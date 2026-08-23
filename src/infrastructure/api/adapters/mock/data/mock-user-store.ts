import { mockUsers } from './users';
import type { AppUser } from '@/entities/user/model/types';

class MockUserStore {
  users: AppUser[] = mockUsers.map((u) => ({ ...u }));
}

export const mockUserStore = new MockUserStore();
