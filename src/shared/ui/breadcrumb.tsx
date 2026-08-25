import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-3 text-sm font-semibold">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={item.label} className="flex min-w-0 items-center gap-3">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-text-faint" aria-hidden />}
            {item.href && !isLast ? (
              <Link href={item.href} className="shrink-0 text-text-muted hover:text-navy">
                {item.label}
              </Link>
            ) : (
              <span
                className={`min-w-0 truncate ${isLast ? 'text-navy' : 'text-text-muted'}`}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}