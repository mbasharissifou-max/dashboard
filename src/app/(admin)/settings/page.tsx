'use client';

import { useState } from 'react';
import { FileText, Mail, BarChart2, ChevronRight } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Toggle } from '@/shared/ui/toggle';

const ABOUT_ITEMS = [
  { label: 'Platform', value: 'HouseOps Admin' },
  { label: 'Version', value: '2.1.0' },
  { label: 'Build', value: '2024.05.15' },
  { label: 'Environment', value: 'Production' },
];

const SUPPORT_ITEMS = [
  { label: 'Documentation', icon: FileText },
  { label: 'Contact Support', icon: Mail },
  { label: 'System Status', icon: BarChart2 },
];

export default function SettingsPage() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);

  return (
    <>
      <TopBar title="Settings" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Settings</h1>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr]">
          <Card>
            <CardEyebrow>Notification Settings</CardEyebrow>
            <div className="mt-4 divide-y divide-[rgba(30,58,95,0.06)]">
              <div className="flex items-center justify-between py-3">
                <span>
                  <p className="text-sm font-bold text-navy">Push Notifications</p>
                  <p className="text-xs text-text-muted">Receive push alerts for platform events</p>
                </span>
                <Toggle checked={pushEnabled} onChange={setPushEnabled} label="Push Notifications" />
              </div>
              <div className="flex items-center justify-between py-3">
                <span>
                  <p className="text-sm font-bold text-navy">Email Notifications</p>
                  <p className="text-xs text-text-muted">Get email summaries of admin activity</p>
                </span>
                <Toggle checked={emailEnabled} onChange={setEmailEnabled} label="Email Notifications" />
              </div>
            </div>
          </Card>

          <div className="space-y-4">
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

            <Card>
              <CardEyebrow>Support</CardEyebrow>
              <div className="mt-4 divide-y divide-[rgba(30,58,95,0.06)]">
                {SUPPORT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      className="flex w-full items-center justify-between py-3 text-left"
                    >
                      <span className="flex items-center gap-3 text-sm font-bold text-navy">
                        <Icon className="h-4 w-4 text-text-muted" aria-hidden />
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4 text-text-faint" aria-hidden />
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
