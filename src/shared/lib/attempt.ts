import { toast } from '@/shared/lib/toast';
import { ApiError } from '@/infrastructure/api/errors/api-error';

/**
 * Runs an async action and shows an error toast if it fails.
 * Returns true on success so callers can close dialogs only when it worked.
 */
export async function attempt(action: () => Promise<unknown>, failTitle: string): Promise<boolean> {
  try {
    await action();
    return true;
  } catch (e) {
    toast.error(failTitle, e instanceof ApiError ? e.message : undefined);
    return false;
  }
}
