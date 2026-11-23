'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  commissionsApi,
  type CommissionConfig,
} from '../api/commissions-api';

const CONFIG_KEY = ['admin', 'commissions', 'config'];

export function useCommissionConfig() {
  return useQuery({
    queryKey: CONFIG_KEY,
    queryFn: () => commissionsApi.getConfig(),
  });
}

export function useUpdateCommissionConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: {
      defaultCommissionRate?: number;
      topPerformingCommissionRate?: number;
      categoryRates?: Record<string, number>;
      description?: string;
    }) => commissionsApi.updateConfig(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CONFIG_KEY });
    },
  });
}

export function useSetProviderCommission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      providerId,
      dto,
    }: {
      providerId: string;
      dto: { rateOverride: number | null; isTopPerforming?: boolean };
    }) => commissionsApi.setProviderCommission(providerId, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'services', 'providers'] });
    },
  });
}
