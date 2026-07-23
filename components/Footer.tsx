import Link from 'next/link';
import { Gamepad2 } from 'lucide-react';

export function Footer() {
  const columns = [
    {
      title: 'Platform',
      links: [
        { href: '/games', label: 'Browse Games' },
        { href: '/games?preorders=true', label: 'Pre-orders' },
        { href: '/about', label: 'About Us' },
      ],
    },
    {
      title: 'Support',
      links: [
        { href: '/faq', label: 'FAQ' },
        { href: '/support', label: 'Support' },
        { href: '/contact', label: 'Contact' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { href: '/privacy', label: 'Privacy Policy' },
        { href: '/terms', label: 'Terms of Service' },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-surface mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-signal-arcane flex items-center justify-center">
              <Gamepad2 size={16} className="text-white" />
            </div>
            <span className="font-display font-bold">DAForGames</span>
          </div>
          <p className="mt-3 text-sm text-ink-muted">Your next game is already loading.</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="text-xs uppercase tracking-wider text-ink-faint mb-3">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-ink-muted hover:text-signal-glow transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-ink-faint">
        © {new Date().getFullYear()} DAForGames. All rights reserved.
      </div>
    </footer>
  );
}
