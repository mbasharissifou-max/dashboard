import { Check } from 'lucide-react';
import type { PropertyActivityStep } from '@/entities/property/model/types';
import { cn } from '@/shared/lib/cn';

export function PropertyActivityTimeline({ steps }: { steps: PropertyActivityStep[] }) {
  return (
    <ol className="space-y-4">
      {steps.map((step) => (
        <li key={step.id} className="flex items-start gap-3">
          <span
            className={cn(
              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
              step.done ? 'bg-success text-white' : 'border-2 border-text-faint bg-white',
            )}
          >
            {step.done && <Check className="h-3 w-3" aria-hidden />}
          </span>
          <span>
            <p className={cn('text-sm font-bold', step.done ? 'text-navy' : 'text-text-muted')}>{step.label}</p>
            <p className="text-xs text-text-faint">{step.time}</p>
          </span>
        </li>
      ))}
    </ol>
  );
}
