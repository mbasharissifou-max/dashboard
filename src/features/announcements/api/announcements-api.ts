import { http } from '@/infrastructure/api/http/http-client';

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  priority: 'normal' | 'urgent' | 'info';
  audience: 'all' | 'military_family' | 'landlord' | 'service_provider';
  isActive: boolean;
  publishedAt: string;
  createdByAdminId?: string;
  attachmentUrl?: string;
}

export interface CreateAnnouncementDto {
  title: string;
  content: string;
  priority?: string;
  audience?: 'all' | 'military_family' | 'landlord' | 'service_provider';
  attachmentUrl?: string;
}

export class AnnouncementsApi {
  async list(): Promise<AnnouncementItem[]> {
    return http.get<AnnouncementItem[]>('/admin/announcements');
  }

  async create(dto: CreateAnnouncementDto): Promise<AnnouncementItem> {
    return http.post<AnnouncementItem>('/admin/announcements', dto);
  }

  async update(
    id: string,
    dto: Partial<CreateAnnouncementDto> & { isActive?: boolean },
  ): Promise<AnnouncementItem> {
    return http.put<AnnouncementItem>(`/admin/announcements/${id}`, dto);
  }

  async delete(id: string): Promise<{ success: boolean }> {
    return http.delete<{ success: boolean }>(`/admin/announcements/${id}`);
  }
}

export const announcementsApi = new AnnouncementsApi();
