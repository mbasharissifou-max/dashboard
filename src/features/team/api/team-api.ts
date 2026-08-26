import { apiConfig } from '@/infrastructure/api/config/api-config';
import { MockTeamApi } from '@/infrastructure/api/adapters/mock/mock-team-api';
import type { TeamApi } from './team-api.contract';

/**
 * Single binding point between the contract and its implementation.
 * When a real backend exists, add `RealTeamApi` here and flip
 * `apiConfig.useMockApi` — nothing outside this file changes.
 */
function createTeamApi(): TeamApi {
  if (apiConfig.useMockApi) {
    return new MockTeamApi();
  }
  // return new RealTeamApi(apiClient);
  throw new Error('Real API adapter not yet implemented.');
}

export const teamApi = createTeamApi();
