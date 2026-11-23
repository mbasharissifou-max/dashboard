'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  announcementsApi,
  type CreateAnnouncementDto,
} from '../api/announcements-api';

const ANNOUNCEMENTS_KEY = ['admin', 'announcements'];

export function useAnnouncements() {
  return useQuery({
    queryKey: ANNOUNCEMENTS_KEY,
    queryFn: () => announcementsApi.list(),
  });
}

export function useCreateAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAnnouncementDto) => announcementsApi.create(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ANNOUNCEMENTS_KEY });
    },
  });
}

export function useUpdateAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: Partial<CreateAnnouncementDto> & { isActive?: boolean };
    }) => announcementsApi.update(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ANNOUNCEMENTS_KEY });
    },
  });
}

export function useDeleteAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => announcementsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ANNOUNCEMENTS_KEY });
    },
  });
}
