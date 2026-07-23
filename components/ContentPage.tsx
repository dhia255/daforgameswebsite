export function ContentPage({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient">{title}</h1>
      {subtitle && <p className="text-ink-muted mt-3">{subtitle}</p>}
      <div className="mt-10 prose-content space-y-6 text-ink-muted leading-relaxed">
        {children}
      </div>
    </div>
  );
}
