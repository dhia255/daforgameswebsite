'use client';

import { useEffect, useState } from 'react';

function getRemaining(target: string) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, done: diff <= 0 };
}

function Digit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative bg-void border border-border rounded-lg px-2.5 py-1.5 min-w-[3rem] text-center overflow-hidden">
        <span className="font-mono text-lg font-semibold text-gradient tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
        <div className="absolute inset-x-0 top-1/2 h-px bg-border/60" />
      </div>
      <span className="mt-1 text-[10px] uppercase tracking-widest text-ink-faint">{label}</span>
    </div>
  );
}

/** Live countdown to a pre-order release date, styled like a status readout. */
export function Countdown({ target }: { target: string }) {
  const [time, setTime] = useState(() => getRemaining(target));

  useEffect(() => {
    const id = setInterval(() => setTime(getRemaining(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (time.done) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-success/10 border border-success/30 px-3 py-1 text-success text-xs font-mono">
        <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulseGlow" /> RELEASED
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Digit value={time.days} label="days" />
      <span className="text-ink-faint pb-4">:</span>
      <Digit value={time.hours} label="hrs" />
      <span className="text-ink-faint pb-4">:</span>
      <Digit value={time.minutes} label="min" />
      <span className="text-ink-faint pb-4">:</span>
      <Digit value={time.seconds} label="sec" />
    </div>
  );
}
