'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function PlatformGrowthChart({
  data,
}: {
  data: { month: string; users: number; listings: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F4B400" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#F4B400" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F4" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 12, fill: '#90A1B9' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis tick={{ fontSize: 12, fill: '#90A1B9' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            borderRadius: 12,
            border: '1px solid rgba(30,58,95,0.1)',
            fontSize: 12,
          }}
        />
        <Area
          type="monotone"
          dataKey="users"
          name="Users"
          stroke="#F4B400"
          strokeWidth={2}
          fill="url(#usersGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
