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
  totalEarnings: number;
  totalOrders: number;
  user?: { name: string; email: string };
  listings?: ServiceListingItem[];
}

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

  async deleteListing(id: string): Promise<{ success: boolean }> {
    return http.delete<{ success: boolean }>(`/admin/services/listings/${id}`);
  }
}

export const servicesApi = new ServicesApi();
