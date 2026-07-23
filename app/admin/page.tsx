'use client';

import { useEffect, useState } from 'react';
import { Users, Gamepad2, Download, Eye, DollarSign } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { StatCard } from '@/components/admin/StatCard';
import { apiClient, formatPrice } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type Stats = {
  users: { total: number; new30d: number };
  games: { total: number; published: number };
  downloads: { total: number };
  visits: { last30d: number };
  revenueCents: number;
  downloadTrend: { day: string; count: number }[];
};

export default function AdminDashboardPage() {
  const { accessToken } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    apiClient.get<Stats>('/admin/stats', accessToken).then(setStats).catch(() => {});
  }, [accessToken]);

  const chartData = (stats?.downloadTrend || []).map((d) => ({
    day: new Date(d.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    downloads: d.count,
  }));

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Dashboard</h1>
      <p className="text-ink-muted text-sm mb-8">An overview of platform activity.</p>

      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Users" value={stats?.users.total ?? '—'} icon={Users} accent="signal" sub={stats ? `+${stats.users.new30d} last 30d` : undefined} />
        <StatCard label="Games" value={stats?.games.total ?? '—'} icon={Gamepad2} accent="arcane" sub={stats ? `${stats.games.published} published` : undefined} />
        <StatCard label="Downloads" value={stats?.downloads.total.toLocaleString() ?? '—'} icon={Download} accent="success" />
        <StatCard label="Visits (30d)" value={stats?.visits.last30d.toLocaleString() ?? '—'} icon={Eye} accent="warning" />
        <StatCard label="Revenue" value={stats ? formatPrice(stats.revenueCents) : '—'} icon={DollarSign} accent="signal" />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-display font-semibold mb-4">Downloads — last 14 days</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="downloadGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F7CFF" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#9B5CFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#262A3D" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke="#565A72" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#565A72" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: '#12141F', border: '1px solid #262A3D', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#F1F2F8' }}
              />
              <Area type="monotone" dataKey="downloads" stroke="#4F7CFF" fill="url(#downloadGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
