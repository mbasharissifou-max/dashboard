import { forwardRef } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Optional icon rendered inside the input, left-aligned (e.g. a mail glyph). */
  leadingIcon?: ReactNode;
  /** Optional element rendered inside the input, right-aligned (e.g. a show/hide password toggle). */
  trailingSlot?: ReactNode;
}

export const FormField = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, error, className, id, leadingIcon, trailingSlot, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
    return (
      <div>
        <label htmlFor={inputId} className="text-[10px] font-black uppercase tracking-wide text-text-muted">
          {label}
        </label>
        <div className="relative mt-1.5">
          {leadingIcon && (
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-faint">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={cn(
              'h-11 w-full rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-4 text-sm text-navy focus:border-navy',
              leadingIcon && 'pl-11',
              trailingSlot && 'pr-11',
              error && 'border-danger',
              className,
            )}
            {...props}
          />
          {trailingSlot && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">{trailingSlot}</span>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs font-semibold text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);
FormField.displayName = 'FormField';