'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Gamepad2, Users, MessageSquareWarning,
  Clock, Settings, ScrollText, LogOut,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/games', label: 'Games', icon: Gamepad2 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquareWarning },
  { href: '/admin/preorders', label: 'Pre-orders', icon: Clock },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/logs', label: 'Activity Logs', icon: ScrollText },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="w-64 flex-shrink-0 border-r border-border bg-surface min-h-screen flex flex-col">
      <div className="px-6 py-6 border-b border-border">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-signal-arcane flex items-center justify-center font-display font-bold text-white text-sm">D</span>
          <div>
            <p className="font-display font-semibold text-sm leading-none">DAForGames</p>
            <p className="text-[10px] text-ink-faint mt-0.5">Admin Console</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                ${active ? 'bg-signal/10 text-signal-glow border border-signal/20' : 'text-ink-muted hover:text-ink hover:bg-elevated'}`}
            >
              <Icon size={16} /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <button
          onClick={() => logout()}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-ink-muted hover:text-danger hover:bg-danger/10 w-full transition-colors"
        >
          <LogOut size={16} /> Log out
        </button>
      </div>
    </aside>
  );
}
