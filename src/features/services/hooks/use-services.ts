'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  servicesApi,
  type CreateListingOnBehalfDto,
} from '../api/services-api';

const PROVIDERS_KEY = ['admin', 'services', 'providers'];
const LISTINGS_KEY = ['admin', 'services', 'listings'];

export function useServiceProviders() {
  return useQuery({
    queryKey: PROVIDERS_KEY,
    queryFn: () => servicesApi.listProviders(),
  });
}

export function useServiceListings() {
  return useQuery({
    queryKey: LISTINGS_KEY,
    queryFn: () => servicesApi.listListings(),
  });
}

export function useVerifyProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      servicesApi.verifyProvider(id, isVerified),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PROVIDERS_KEY });
    },
  });
}

export function useCreateListingOnBehalf() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      providerId,
      dto,
    }: {
      providerId: string;
      dto: CreateListingOnBehalfDto;
    }) => servicesApi.createListingOnBehalf(providerId, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LISTINGS_KEY });
      qc.invalidateQueries({ queryKey: PROVIDERS_KEY });
    },
  });
}

export function useUpdateServiceListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Partial<CreateListingOnBehalfDto> & { isActive?: boolean };
    }) => servicesApi.updateListing(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LISTINGS_KEY });
    },
  });
}

export function useDeleteServiceListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => servicesApi.deleteListing(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LISTINGS_KEY });
    },
  });
}
