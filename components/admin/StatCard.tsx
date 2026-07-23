import { LucideIcon } from 'lucide-react';

export function StatCard({
  label, value, icon: Icon, accent = 'signal', sub,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'signal' | 'arcane' | 'success' | 'warning';
  sub?: string;
}) {
  const accentMap = {
    signal: 'text-signal-glow bg-signal/10 border-signal/20',
    arcane: 'text-arcane-glow bg-arcane/10 border-arcane/20',
    success: 'text-success bg-success/10 border-success/20',
    warning: 'text-warning bg-warning/10 border-warning/20',
  };
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-ink-faint">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${accentMap[accent]}`}>
          <Icon size={15} />
        </div>
      </div>
      <p className="font-display text-2xl font-bold mt-3 font-mono">{value}</p>
      {sub && <p className="text-xs text-ink-faint mt-1">{sub}</p>}
    </div>
  );
}
