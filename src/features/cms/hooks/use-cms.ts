import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cmsApi } from '../api/cms-api';
import { toast } from '@/shared/lib/toast';

export function useCmsPages() {
  return useQuery({ queryKey: ['cms', 'list'], queryFn: () => cmsApi.list() });
}

export function useCmsPage(slug: string) {
  return useQuery({
    queryKey: ['cms', 'detail', slug],
    queryFn: () => cmsApi.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useUpdateCmsContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, content }: { slug: string; content: string }) => cmsApi.updateContent(slug, content),
    onSuccess: (updated) => {
      queryClient.setQueryData(['cms', 'detail', updated.slug], updated);
      queryClient.invalidateQueries({ queryKey: ['cms', 'list'] });
      toast.success(`${updated.title} saved`, 'Your changes are now live.');
    },
  });
}