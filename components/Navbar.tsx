'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Gamepad2, User as UserIcon } from 'lucide-react';
import { SearchBar } from './SearchBar';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const links = [
    { href: '/games', label: t('nav.games') },
    { href: '/categories', label: t('nav.categories') },
    { href: '/games?preorders=true', label: t('nav.preorders') },
    { href: '/about', label: t('nav.about') },
    { href: '/support', label: t('nav.support') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-void/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-signal-arcane flex items-center justify-center shadow-glow">
            <Gamepad2 size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            DAFor<span className="text-gradient">Games</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 ml-4">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-ink-muted hover:text-ink transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block ml-auto">
          <SearchBar />
        </div>

        <div className="hidden md:flex items-center gap-3 ml-2">
          <LanguageSwitcher />
          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/profile" className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 hover:border-signal/50 transition-colors">
                <UserIcon size={14} className="text-ink-muted" />
                <span className="text-sm">{user.username}</span>
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className="text-sm text-arcane-glow hover:underline">Admin</Link>
              )}
              <button onClick={() => logout()} className="text-sm text-ink-muted hover:text-danger transition-colors">
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-ink-muted hover:text-ink transition-colors">{t('nav.login')}</Link>
              <Link
                href="/signup"
                className="text-sm font-medium bg-signal-arcane text-white px-4 py-2 rounded-lg shadow-glow hover:brightness-110 transition-all"
              >
                {t('nav.signup')}
              </Link>
            </div>
          )}
        </div>

        <button className="lg:hidden ml-auto text-ink-muted" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border px-4 py-4 space-y-4">
          <SearchBar />
          <nav className="flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-ink-muted" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <LanguageSwitcher />
            {user ? (
              <button onClick={() => logout()} className="text-sm text-danger">Log out</button>
            ) : (
              <div className="flex gap-3">
                <Link href="/login" className="text-sm text-ink-muted">{t('nav.login')}</Link>
                <Link href="/signup" className="text-sm text-signal-glow font-medium">{t('nav.signup')}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
