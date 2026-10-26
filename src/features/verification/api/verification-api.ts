// src/features/verification/api/verification-api.ts
import { RealVerificationApi } from '@/infrastructure/api/adapters/real/real-verification-api';
import type { VerificationApi } from './verification-api.contract';

export const verificationApi: VerificationApi = new RealVerificationApi();
