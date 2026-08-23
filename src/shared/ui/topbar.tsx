'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Menu } from 'lucide-react';
import { NotificationsMenu } from './notifications-menu';
import { useSidebarStore } from '@/shared/store/sidebar-store';

export function TopBar({
  title,
  showBack = false,
}: {
  title: string;
  showBack?: boolean;
}) {
  const router = useRouter();
  const openMobile = useSidebarStore((s) => s.openMobile);

  return (
    <header className="flex h-[69px] shrink-0 items-center gap-4 border-b border-[rgba(30,58,95,0.08)] bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={openMobile}
        aria-label="Open menu"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-navy hover:bg-slate-100 lg:hidden"
      >
        <Menu className="h-[18px] w-[18px]" aria-hidden />
      </button>
      {showBack && (
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="hidden h-8 w-8 items-center justify-center rounded-full text-navy hover:bg-slate-100 sm:flex"
        >
          <ChevronLeft className="h-[18px] w-[18px]" aria-hidden />
        </button>
      )}
      <h1 className="min-w-0 flex-1 truncate text-lg font-black text-navy">{title}</h1>
      <div className="flex items-center gap-3">
        <NotificationsMenu />
        <Link
          href="/profile"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-black text-navy"
          aria-label="Admin profile"
        >
          AD
        </Link>
      </div>
    </header>
  );
}