import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventApi } from '../api/event-api';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { UpdateEventDto, CreateEventDto } from '../api/event-api';
import type { EventListFilters } from '@/entities/event/model/types';

export const eventKeys = {
  all: ['community-events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (params: object) => [...eventKeys.lists(), params] as const,
  detail: (id: string) => [...eventKeys.all, 'detail', id] as const,
};

export function useEventsList(params: ListQueryParams & EventListFilters = {}) {
  return useQuery({
    queryKey: eventKeys.list(params),
    queryFn: () => eventApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useEvent(id: string | null) {
  return useQuery({
    queryKey: eventKeys.detail(id ?? ''),
    queryFn: () => eventApi.getById(id as string),
    enabled: Boolean(id),
  });
}

export function useEventAttendees(id: string | null) {
  return useQuery({
    queryKey: [...eventKeys.detail(id ?? ''), 'attendees'],
    queryFn: () => eventApi.attendees(id as string),
    enabled: Boolean(id),
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateEventDto }) => eventApi.update(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}

export function usePublishEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventApi.publish(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}

export function useUnpublishEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventApi.unpublish(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateEventDto) => eventApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}
