import { toast as sonnerToast } from 'sonner';

/**
 * Single toast entry point for the app. Wrapping sonner here means:
 *  - call sites never import sonner directly (`import { toast } from
 *    '@/shared/lib/toast'` everywhere), so swapping the toast library
 *    later is a one-file change.
 *  - copy/wording conventions (e.g. always a title, optional description)
 *    stay consistent across every mutation in the app.
 */
export const toast = {
  success: (title: string, description?: string) =>
    sonnerToast.success(title, { description }),
  error: (title: string, description?: string) =>
    sonnerToast.error(title, { description }),
  info: (title: string, description?: string) =>
    sonnerToast(title, { description }),
  loading: (title: string) => sonnerToast.loading(title),
  dismiss: (id: string | number) => sonnerToast.dismiss(id),
};
