import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-card border border-[rgba(30,58,95,0.07)] bg-white p-5 shadow-card',
        className,
      )}
      {...props}
    />
  );
}

export function CardEyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'text-xs font-black uppercase tracking-[1.2px] text-navy',
        className,
      )}
      {...props}
    />
  );
}