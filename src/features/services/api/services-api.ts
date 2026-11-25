import { http } from '@/infrastructure/api/http/http-client';

export interface ServiceProviderItem {
  id: string;
  userId: string;
  businessName: string;
  category: 'moving' | 'cleaning' | 'storage' | 'daycare' | 'school';
  description?: string;
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
  city?: string;
  state?: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  isTopPerforming: boolean;
  commissionRateOverride?: number | null;
  /** Stripe payout setup: none | onboarding | active | restricted */
  stripeAccountStatus?: string;
  /** Verified by HouseOps AND payouts active: families can see and book it. */
  bookable?: boolean;
  listingCount?: number;
  bookingCount?: number;
  user?: { name: string; email: string };
  listings?: ServiceListingItem[];
}

export type ListingApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ServiceListingItem {
  id: string;
  providerId: string;
  title: string;
  description: string;
  category: string;
  price: number;
  pricingType: string;
  location?: string;
  isActive: boolean;
  approvalStatus?: ListingApprovalStatus;
  rejectionReason?: string | null;
  createdByAdmin: boolean;
  adminNotes?: string;
  provider?: ServiceProviderItem;
}

export interface CreateListingOnBehalfDto {
  title: string;
  description: string;
  category: 'moving' | 'cleaning' | 'storage' | 'daycare' | 'school';
  price: number;
  pricingType?: 'hourly' | 'fixed' | 'custom_quote';
  location?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'refunded';
export type PaymentStatus =
  | 'pending'
  | 'succeeded'
  | 'failed'
  | 'transferred'
  | 'partially_refunded'
  | 'refunded'
  | 'disputed';

export interface AdminBooking {
  id: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  quantity: number;
  totalAmount: number;
  refundedAmount: number;
  refundable: number;
  platformFee: number;
  commissionRate: number;
  providerAmount: number;
  providerShareAfterRefunds: number;
  scheduledDate: string | null;
  notes: string | null;
  paidAt: string | null;
  completedAt: string | null;
  releasedAt: string | null;
  autoReleaseAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  stripePaymentIntentId: string | null;
  stripeChargeId: string | null;
  stripeTransferId: string | null;
  listing: { id: string; title: string; category: string } | null;
  provider: { id: string; businessName: string; payoutStatus: string } | null;
  customer: { id: string; name: string; email: string } | null;
}

export interface BookingsPage {
  items: AdminBooking[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface BookingsSummary {
  gross: number;
  refunded: number;
  held: number;
  paidOut: number;
  revenue: number;
  inProgress: number;
  awaitingConfirmation: number;
  disputed: number;
}

export interface BookingsQuery {
  page: number;
  status?: BookingStatus | '';
  paymentStatus?: PaymentStatus | '';
  search?: string;
}

export class ServicesApi {
  async listProviders(): Promise<ServiceProviderItem[]> {
    return http.get<ServiceProviderItem[]>('/admin/services/providers');
  }

  async listListings(): Promise<ServiceListingItem[]> {
    return http.get<ServiceListingItem[]>('/admin/services/listings');
  }

  async verifyProvider(id: string, isVerified: boolean): Promise<ServiceProviderItem> {
    return http.patch<ServiceProviderItem>(`/admin/services/providers/${id}/verify`, { isVerified });
  }

  async createListingOnBehalf(
    providerId: string,
    dto: CreateListingOnBehalfDto,
  ): Promise<ServiceListingItem> {
    return http.post<ServiceListingItem>(`/admin/services/providers/${providerId}/listings`, dto);
  }

  async updateListing(
    id: string,
    dto: Partial<CreateListingOnBehalfDto> & { isActive?: boolean },
  ): Promise<ServiceListingItem> {
    return http.put<ServiceListingItem>(`/admin/services/listings/${id}`, dto);
  }

  async listBookings(q: BookingsQuery): Promise<BookingsPage> {
    const params = new URLSearchParams({ page: String(q.page), pageSize: '15' });
    if (q.status) params.set('status', q.status);
    if (q.paymentStatus) params.set('paymentStatus', q.paymentStatus);
    if (q.search?.trim()) params.set('search', q.search.trim());
    return http.get<BookingsPage>(`/admin/services/bookings?${params.toString()}`);
  }

  async bookingsSummary(): Promise<BookingsSummary> {
    return http.get<BookingsSummary>('/admin/services/bookings-summary');
  }

  /** Refund all that's left, or `amount` (USD). Reverses the provider's share if already paid. */
  async refundBooking(id: string, dto: { amount?: number; reason: string }): Promise<AdminBooking> {
    return http.post<AdminBooking>(`/admin/services/bookings/${id}/refund`, dto);
  }

  async cancelBooking(id: string, reason: string): Promise<AdminBooking> {
    return http.post<AdminBooking>(`/admin/services/bookings/${id}/cancel`, { reason });
  }

  /** Pay the provider now instead of waiting for the automatic release. */
  async releaseBooking(id: string): Promise<AdminBooking> {
    return http.post<AdminBooking>(`/admin/services/bookings/${id}/release`, {});
  }

  async approveListing(id: string): Promise<ServiceListingItem> {
    return http.post<ServiceListingItem>(`/admin/services/listings/${id}/approve`, {});
  }

  async rejectListing(id: string, reason: string): Promise<ServiceListingItem> {
    return http.post<ServiceListingItem>(`/admin/services/listings/${id}/reject`, { reason });
  }

  async deleteListing(id: string): Promise<{ success: boolean }> {
    return http.delete<{ success: boolean }>(`/admin/services/listings/${id}`);
  }
}

export const servicesApi = new ServicesApi();
