'use client';

import { useState, useRef, useEffect } from 'react';
import { Bell, ShieldCheck, Building2, Users, Zap, Briefcase } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface Notification {
  id: string;
  icon: typeof Bell;
  iconClass: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const notifications: Notification[] = [
  {
    id: '1',
    icon: ShieldCheck,
    iconClass: 'bg-warning-bg text-warning',
    title: 'New Landlord Verification',
    body: 'James Rodriguez submitted landlord verification documents.',
    time: '2 min ago',
    unread: true,
  },
  {
    id: '2',
    icon: Building2,
    iconClass: 'bg-slate-100 text-navy',
    title: 'Property Pending Approval',
    body: 'Sunset Ridge Townhomes is awaiting your approval.',
    time: '15 min ago',
    unread: true,
  },
  {
    id: '3',
    icon: Users,
    iconClass: 'bg-success-bg text-success',
    title: 'New User Registration',
    body: 'Elena Vasquez created a new account.',
    time: '1 hr ago',
    unread: false,
  },
  {
    id: '4',
    icon: Zap,
    iconClass: 'bg-indigo-100 text-indigo-500',
    title: 'Provider Status Changed',
    body: 'ClearWater Services has been disabled.',
    time: '3 hr ago',
    unread: false,
  },
  {
    id: '5',
    icon: Briefcase,
    iconClass: 'bg-danger-bg text-danger',
    title: 'Job Listing Added',
    body: 'New posting: Project Manager at Booz Allen.',
    time: '5 hr ago',
    unread: false,
  },
];

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => n.unread).length;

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
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
      >
        <Bell className="h-4.5 w-4.5" aria-hidden />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" aria-hidden />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="fixed left-4 right-4 z-50 mt-2 rounded-card border border-[rgba(30,58,95,0.07)] bg-white p-2 shadow-card sm:absolute sm:left-auto sm:right-0 sm:w-96"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <h2 className="text-lg font-black text-navy">Notifications</h2>
            <button type="button" className="text-sm font-bold text-navy hover:underline">
              Mark all as read
            </button>
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {notifications.map((n) => {
              const Icon = n.icon;
              return (
                <li
                  key={n.id}
                  className={cn(
                    'flex gap-3 rounded-lg px-3 py-3',
                    n.unread && 'bg-warning-bg/60',
                  )}
                >
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', n.iconClass)}>
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-navy">{n.title}</span>
                      {n.unread && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />}
                    </span>
                    <p className="text-sm text-slate-500">{n.body}</p>
                    <p className="mt-1 text-xs text-text-faint">{n.time}</p>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}