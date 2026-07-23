'use client';

import { useState } from 'react';
import { Mail, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Wire this up to a real /api/contact endpoint if you add one to the backend.
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient">Contact Us</h1>
      <p className="text-ink-muted mt-3">Questions, partnership requests, or bug reports — we read everything.</p>

      <div className="mt-10 rounded-2xl border border-border bg-surface p-8">
        {sent ? (
          <div className="text-center py-8">
            <MessageSquare className="mx-auto text-success mb-3" size={32} />
            <p className="text-ink">Thanks — your message has been sent.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-ink-muted mb-1.5">Name</label>
              <input
                required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
              />
            </div>
            <div>
              <label className="block text-sm text-ink-muted mb-1.5">Email</label>
              <input
                required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
              />
            </div>
            <div>
              <label className="block text-sm text-ink-muted mb-1.5">Message</label>
              <textarea
                required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal resize-none"
              />
            </div>
            <button type="submit" className="w-full bg-signal-arcane text-white font-medium py-2.5 rounded-lg shadow-glow hover:brightness-110 transition-all flex items-center justify-center gap-2">
              <Mail size={16} /> Send message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
