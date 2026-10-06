import { apiConfig } from '@/infrastructure/api/config/api-config';
import { MockTeamApi } from '@/infrastructure/api/adapters/mock/mock-team-api';
import { RealTeamApi } from '@/infrastructure/api/adapters/real/real-team-api';
import type { TeamApi } from './team-api.contract';

/**
 * Single binding point between the contract and its implementation.
 * When a real backend exists, add `RealTeamApi` here and flip
 * `apiConfig.useMockApi` — nothing outside this file changes.
 */
function createTeamApi(): TeamApi {
  return apiConfig.useMockApi ? new MockTeamApi() : new RealTeamApi();
}

export const teamApi = createTeamApi();