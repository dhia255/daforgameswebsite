import Link from 'next/link';
import { LifeBuoy, Mail, MessageCircleQuestion } from 'lucide-react';

export const metadata = { title: 'Support' };

const CHANNELS = [
  { icon: Mail, title: 'Email support', desc: 'Get a response within 1 business day.', action: 'support@daforgames.example', href: 'mailto:support@daforgames.example' },
  { icon: MessageCircleQuestion, title: 'FAQ', desc: 'Answers to the most common questions.', action: 'Browse FAQ', href: '/faq' },
  { icon: LifeBuoy, title: 'Report an issue', desc: 'Trouble with a download or account?', action: 'Contact us', href: '/contact' },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient">Support</h1>
      <p className="text-ink-muted mt-3">We're here to help with accounts, downloads, and everything in between.</p>

      <div className="mt-10 grid sm:grid-cols-3 gap-5">
        {CHANNELS.map(({ icon: Icon, title, desc, action, href }) => (
          <Link
            key={title}
            href={href}
            className="rounded-2xl border border-border bg-surface p-6 hover:border-signal/50 hover:shadow-glow transition-all"
          >
            <Icon className="text-signal-glow" size={24} />
            <h3 className="font-display font-semibold mt-4">{title}</h3>
            <p className="text-sm text-ink-muted mt-1">{desc}</p>
            <span className="text-sm text-arcane-glow mt-4 inline-block">{action} →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
