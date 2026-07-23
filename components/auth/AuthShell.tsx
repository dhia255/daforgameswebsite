import Link from 'next/link';

export function AuthShell({
  title, subtitle, children, footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-16 card-grid-bg relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-fade pointer-events-none" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="w-8 h-8 rounded-lg bg-signal-arcane flex items-center justify-center font-display font-bold text-white">D</span>
          <span className="font-display font-semibold text-lg">DAForGames</span>
        </Link>
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-glow">
          <h1 className="font-display text-2xl font-bold text-center">{title}</h1>
          {subtitle && <p className="text-center text-sm text-ink-muted mt-2">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="text-center mt-6 text-sm text-ink-muted">{footer}</div>}
      </div>
    </div>
  );
}

export function AuthInput({
  label, type = 'text', value, onChange, required = true, placeholder, autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block mb-4">
      <span className="block text-sm text-ink-muted mb-1.5">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm text-ink
                   outline-none focus:border-signal transition-colors placeholder:text-ink-faint"
      />
    </label>
  );
}

export function AuthButton({ children, loading }: { children: React.ReactNode; loading?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full bg-signal-arcane text-white font-medium py-2.5 rounded-lg shadow-glow
                 hover:brightness-110 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {loading ? 'Please wait…' : children}
    </button>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
      {message}
    </div>
  );
}

export function AuthSuccess({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-lg border border-success/30 bg-success/10 px-3.5 py-2.5 text-sm text-success">
      {message}
    </div>
  );
}
