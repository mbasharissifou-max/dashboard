'use client';

import Link from 'next/link';
import { ChevronRight, UserCircle, UserCog } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { useAdminAccess } from '@/shared/lib/use-permission';

const ABOUT_ITEMS = [
  { label: 'Platform', value: 'HouseOps Admin' },
  { label: 'Environment', value: process.env.NODE_ENV === 'production' ? 'Production' : 'Development' },
];

export default function SettingsPage() {
  const { isOwner } = useAdminAccess();

  const links = [
    { label: 'Your profile and password', href: '/profile', icon: UserCircle, show: true },
    { label: 'Team and access', href: '/team', icon: UserCog, show: isOwner },
  ].filter((l) => l.show);

  return (
    <>
      <TopBar title="Settings" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Settings</h1>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr]">
          <Card>
            <CardEyebrow>Account</CardEyebrow>
            <div className="mt-4 divide-y divide-[rgba(30,58,95,0.06)]">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} className="flex w-full items-center justify-between py-3 text-left">
                    <span className="flex items-center gap-3 text-sm font-bold text-navy">
                      <Icon className="h-4 w-4 text-text-muted" aria-hidden />
                      {item.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-text-faint" aria-hidden />
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardEyebrow>About</CardEyebrow>
            <div className="mt-4 divide-y divide-[rgba(30,58,95,0.06)]">
              {ABOUT_ITEMS.map((item) => (
                <div key={item.label} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-bold text-navy">{item.label}</span>
                  <span className="text-text-muted">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
