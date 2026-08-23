'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function WeeklyApprovalsChart({ data }: { data: { day: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F4" vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#90A1B9' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#90A1B9' }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: 'rgba(244,180,0,0.08)' }}
          contentStyle={{ borderRadius: 12, border: '1px solid rgba(30,58,95,0.1)', fontSize: 12 }}
        />
        <Bar dataKey="count" name="Approvals" fill="#F4B400" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
