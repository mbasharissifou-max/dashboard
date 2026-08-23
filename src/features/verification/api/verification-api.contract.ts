import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { Verification, VerificationListItem, VerificationType } from '@/entities/verification/model/types';

export interface ListVerificationsParams extends ListQueryParams {
  type?: VerificationType;
}

/**
 * Contract the UI depends on. `MockVerificationApi` implements this today;
 * a `RealVerificationApi` backed by the API client implements the same
 * contract later (master prompt §3/§7) — no UI code changes when it does.
 */
export interface VerificationApi {
  list(params?: ListVerificationsParams): Promise<PaginatedResponse<VerificationListItem>>;
  getById(id: string): Promise<Verification>;
  approve(id: string): Promise<Verification>;
  reject(id: string, reason?: string): Promise<Verification>;
}
