'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import { getNavSections } from '@/shared/config/nav';
import { cn } from '@/shared/lib/cn';
import { useSidebarStore } from '@/shared/store/sidebar-store';
import { logout } from '@/shared/lib/auth';
import { isOwner } from '@/shared/lib/permissions';

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  // `isOwner()` reads localStorage/cookies, which don't exist during SSR.
  // Always start from the same (non-owner) nav the server rendered, then
  // reveal owner-only items after mount once we can safely check the
  // client's session. This avoids a hydration mismatch at the cost of the
  // owner-only items popping in a frame after first paint.
  const [ownerNav, setOwnerNav] = useState(false);
  useEffect(() => {
    setOwnerNav(isOwner());
  }, []);

  const navSections = getNavSections(ownerNav);

  return (
    <>
      {/* Logo */}
      <div
        className={cn(
          'flex h-[69px] shrink-0 items-center gap-3 border-b border-white/[0.08] px-5',
          collapsed && 'justify-center px-0',
        )}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/15">
          <Home className="h-5 w-5 text-gold" aria-hidden />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-base font-black leading-none">HouseOps</p>
            <p className="mt-1 truncate text-[10px] font-semibold uppercase tracking-widest text-white/40">
              Admin Portal
            </p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
        {navSections.map((section) => (
          <div key={section.label} className="mb-1 mt-5 first:mt-0">
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-black uppercase tracking-widest text-white/30">
                {section.label}
              </p>
            )}
            <ul>
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href} className="mt-1.5">
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center rounded-control px-3 py-2.5 text-sm font-semibold transition-colors',
                        collapsed ? 'justify-center' : 'justify-between',
                        isActive
                          ? 'bg-gold/15 text-gold'
                          : 'text-white/65 hover:bg-white/5 hover:text-white',
                      )}
                    >
                      <span className={cn('flex items-center', !collapsed && 'gap-3')}>
                        <Icon className="h-4 w-4 shrink-0" aria-hidden />
                        {!collapsed && item.label}
                      </span>
                      {item.badge && !collapsed ? (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-black text-navy">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="shrink-0 border-t border-white/[0.08] px-3 py-4">
        <Link
          href="/profile"
          onClick={onNavigate}
          title={collapsed ? 'Admin User — Super Administrator' : undefined}
          className={cn(
            'flex items-center rounded-control px-3 py-2.5 hover:bg-white/5',
            collapsed ? 'justify-center' : 'gap-3',
          )}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-black text-navy">
            AD
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <p className="truncate text-sm font-bold text-white">Admin User</p>
              <p className="truncate text-[10px] font-medium text-white/40">
                Super Administrator
              </p>
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            logout();
          }}
          title={collapsed ? 'Log out' : undefined}
          className={cn(
            'mt-1 flex w-full items-center rounded-control px-3 py-2.5 text-sm font-semibold text-white/65 transition-colors hover:bg-white/5 hover:text-white',
            collapsed ? 'justify-center' : 'gap-3',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden />
          {!collapsed && 'Log out'}
        </button>
      </div>
    </>
  );
}

export function Sidebar({ className }: { className?: string }) {
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);
  const isMobileOpen = useSidebarStore((s) => s.isMobileOpen);
  const closeMobile = useSidebarStore((s) => s.closeMobile);

  return (
    <>
      {/* Desktop sidebar — fixed full-height, collapsible */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col bg-navy text-white transition-[width] duration-200 ease-in-out lg:flex',
          isCollapsed ? 'w-[76px]' : 'w-64',
          className,
        )}
        aria-label="Primary navigation"
      >
        <SidebarContent collapsed={isCollapsed} />

        {/* Collapse/expand toggle */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-[26px] -right-3 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-navy text-white/70 shadow-md hover:bg-navy/80 hover:text-white"
        >
          {isCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
          )}
        </button>
      </aside>

      {/* Mobile off-canvas drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeMobile}
            aria-hidden
          />
          <aside
            className="relative flex h-full w-72 max-w-[80vw] flex-col bg-navy text-white shadow-xl"
            aria-label="Primary navigation"
          >
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Close menu"
              className="absolute top-5 right-3 flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            <SidebarContent collapsed={false} onNavigate={closeMobile} />
          </aside>
        </div>
      )}
    </>
  );
}
