import { cn } from '@/shared/lib/cn';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  info: 'bg-info-bg text-info',
  neutral: 'bg-slate-100 text-slate-500',
};

const DOT_CLASSES: Record<StatusTone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  neutral: 'bg-slate-400',
};

/** Maps common domain statuses to a visual tone. Extend as new statuses appear. */
export function toneForStatus(status: string): StatusTone {
  const s = status.toLowerCase();
  if (['active', 'approved', 'verified', 'success'].includes(s)) return 'success';
  if (['pending', 'awaiting'].includes(s)) return 'warning';
  if (['suspended', 'rejected', 'disabled', 'failed'].includes(s)) return 'danger';
  return 'neutral';
}

export function StatusBadge({
  status,
  label,
  tone,
}: {
  status: string;
  label?: string;
  tone?: StatusTone;
}) {
  const resolvedTone = tone ?? toneForStatus(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold',
        TONE_CLASSES[resolvedTone],
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASSES[resolvedTone])} aria-hidden />
      {label ?? status}
    </span>
  );
}
