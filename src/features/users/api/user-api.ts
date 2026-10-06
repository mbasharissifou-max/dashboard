import { apiConfig } from '@/infrastructure/api/config/api-config';
import { MockUserApi } from '@/infrastructure/api/adapters/mock/mock-user-api';
import { RealUserApi } from '@/infrastructure/api/adapters/real/real-user-api';
import type { UserApi } from './user-api.contract';

function createUserApi(): UserApi {
  return apiConfig.useMockApi ? new MockUserApi() : new RealUserApi();
}

export const userApi = createUserApi();