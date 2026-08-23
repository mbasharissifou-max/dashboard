import { mockVerifications } from './verifications';
import type { Verification } from '@/entities/verification/model/types';

/**
 * Module-level mutable store simulating a database for the mock adapter.
 * Deliberately NOT exported raw — go through the adapters so call sites
 * stay identical to how they'd look against a real API.
 */
class MockStore {
  verifications: Verification[] = mockVerifications.map((v) => ({ ...v }));
}

export const mockStore = new MockStore();
