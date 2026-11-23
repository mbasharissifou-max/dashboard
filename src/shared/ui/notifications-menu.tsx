'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ShieldCheck,
  Building2,
  Users,
  Zap,
  Briefcase,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useAdminNotifications } from '@/features/dashboard/hooks/use-dashboard';
import type { AdminNotification } from '@/features/dashboard/model/types';

const ICON_MAP = {
  shield: { icon: ShieldCheck, class: 'bg-warning-bg text-warning' },
  building: { icon: Building2, class: 'bg-slate-100 text-navy' },
  user: { icon: Users, class: 'bg-success-bg text-success' },
  briefcase: { icon: Briefcase, class: 'bg-danger-bg text-danger' },
  zap: { icon: Zap, class: 'bg-indigo-100 text-indigo-500' },
};

const STORAGE_KEY = 'houseops_admin_read_notifs';

export function NotificationsMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { data: notifications = [], isLoading } = useAdminNotifications();

  // Track which notification IDs have been viewed/read by the admin
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !readIds.has(n.id)).length;
  }, [notifications, readIds]);

  const markAsRead = (id: string, href?: string) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
    setOpen(false);
    if (href) {
      router.push(href);
    }
  };

  const markAllAsRead = () => {
    const allIds = new Set(notifications.map((n) => n.id));
    setReadIds(allIds);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(allIds)));
    } catch {}
  };

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 transition-colors"
      >
        <Bell className="h-4.5 w-4.5" aria-hidden />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="fixed left-4 right-4 z-50 mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xl sm:absolute sm:left-auto sm:right-0 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Notifications</h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>

          <ul className="max-h-96 divide-y divide-slate-50 overflow-y-auto">
            {isLoading ? (
              <li className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </li>
            ) : notifications.length === 0 ? (
              <li className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2 opacity-80" />
                <p className="text-sm font-semibold text-slate-700">All caught up!</p>
                <p className="text-xs text-slate-400 mt-0.5">No new alerts at this time.</p>
              </li>
            ) : (
              notifications.map((n: AdminNotification) => {
                const iconConfig = ICON_MAP[n.icon] || ICON_MAP.shield;
                const Icon = iconConfig.icon;
                const unread = !readIds.has(n.id);

                return (
                  <li
                    key={n.id}
                    onClick={() => markAsRead(n.id, n.href)}
                    className={cn(
                      'flex cursor-pointer gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-slate-50',
                      unread && 'bg-blue-50/50 hover:bg-blue-50/80',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full mt-0.5',
                        iconConfig.class,
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 leading-tight">
                          {n.title}
                        </span>
                        {unread && (
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600"
                            aria-hidden
                          />
                        )}
                      </span>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {n.body}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">{n.time}</p>
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
