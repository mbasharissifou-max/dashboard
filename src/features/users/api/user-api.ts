// src/features/users/api/user-api.ts
import { RealUserApi } from '@/infrastructure/api/adapters/real/real-user-api';
import type { UserApi } from './user-api.contract';

export const userApi: UserApi = new RealUserApi();
