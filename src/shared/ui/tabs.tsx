'use client';

import { cn } from '@/shared/lib/cn';

export interface TabOption {
  value: string;
  label: string;
}

export function Tabs({
  options,
  value,
  onChange,
}: {
  options: TabOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="tablist" className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-control px-4 py-2 text-sm font-bold transition-colors',
              isActive ? 'bg-navy text-white' : 'text-text-muted hover:bg-slate-100',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}