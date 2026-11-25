'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  servicesApi,
  type BookingsQuery,
  type CreateListingOnBehalfDto,
} from '../api/services-api';

const PROVIDERS_KEY = ['admin', 'services', 'providers'];
const LISTINGS_KEY = ['admin', 'services', 'listings'];
const BOOKINGS_KEY = ['admin', 'services', 'bookings'];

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

export function useApproveListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => servicesApi.approveListing(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LISTINGS_KEY });
    },
  });
}

export function useRejectListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      servicesApi.rejectListing(id, reason),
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

export function useAdminBookings(query: BookingsQuery) {
  return useQuery({
    queryKey: [...BOOKINGS_KEY, 'list', query],
    queryFn: () => servicesApi.listBookings(query),
    placeholderData: (prev) => prev,
  });
}

export function useBookingsSummary() {
  return useQuery({
    queryKey: [...BOOKINGS_KEY, 'summary'],
    queryFn: () => servicesApi.bookingsSummary(),
  });
}

function useBookingMutation<V>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BOOKINGS_KEY });
    },
  });
}

export function useRefundBooking() {
  return useBookingMutation(
    ({ id, amount, reason }: { id: string; amount?: number; reason: string }) =>
      servicesApi.refundBooking(id, { amount, reason }),
  );
}

export function useCancelBooking() {
  return useBookingMutation(({ id, reason }: { id: string; reason: string }) =>
    servicesApi.cancelBooking(id, reason),
  );
}

export function useReleaseBooking() {
  return useBookingMutation((id: string) => servicesApi.releaseBooking(id));
}
