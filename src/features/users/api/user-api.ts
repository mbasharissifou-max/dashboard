import { apiConfig } from '@/infrastructure/api/config/api-config';
import { MockUserApi } from '@/infrastructure/api/adapters/mock/mock-user-api';
import type { UserApi } from './user-api.contract';

function createUserApi(): UserApi {
  if (apiConfig.useMockApi) return new MockUserApi();
  throw new Error('Real API adapter not yet implemented.');
}

export const userApi = createUserApi();
