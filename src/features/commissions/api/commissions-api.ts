import { http } from '@/infrastructure/api/http/http-client';

export interface CommissionConfig {
  id: string;
  defaultCommissionRate: number;
  topPerformingCommissionRate: number;
  categoryRates?: Record<string, number> | null;
  description?: string;
  updatedByAdminId?: string;
}

export class CommissionsApi {
  async getConfig(): Promise<CommissionConfig> {
    return http.get<CommissionConfig>('/admin/commissions/config');
  }

  async updateConfig(dto: {
    defaultCommissionRate?: number;
    topPerformingCommissionRate?: number;
    categoryRates?: Record<string, number>;
    description?: string;
  }): Promise<CommissionConfig> {
    return http.put<CommissionConfig>('/admin/commissions/config', dto);
  }

  async setProviderCommission(
    providerId: string,
    dto: { rateOverride: number | null; isTopPerforming?: boolean },
  ): Promise<unknown> {
    return http.patch(`/admin/commissions/provider/${providerId}`, dto);
  }
}

export const commissionsApi = new CommissionsApi();
