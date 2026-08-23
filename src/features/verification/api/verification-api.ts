import { apiConfig } from '@/infrastructure/api/config/api-config';
import { MockVerificationApi } from '@/infrastructure/api/adapters/mock/mock-verification-api';
import type { VerificationApi } from './verification-api.contract';

/**
 * Single binding point between the contract and its implementation.
 * When a real backend exists, add `RealVerificationApi` here and flip
 * `apiConfig.useMockApi` — nothing outside this file changes.
 */
function createVerificationApi(): VerificationApi {
  if (apiConfig.useMockApi) {
    return new MockVerificationApi();
  }
  // return new RealVerificationApi(apiClient);
  throw new Error('Real API adapter not yet implemented.');
}

export const verificationApi = createVerificationApi();
