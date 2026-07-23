'use client';

import { Star } from 'lucide-react';
import { useState } from 'react';

export function StarRating({
  value, count, size = 16, interactive = false, onChange,
}: {
  value: number;
  count?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (val: number) => void;
}) {
  const [hover, setHover] = useState(0);
  const display = interactive && hover ? hover : value;

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onMouseEnter={() => interactive && setHover(i)}
            onMouseLeave={() => interactive && setHover(0)}
            onClick={() => interactive && onChange?.(i)}
            className={interactive ? 'cursor-pointer' : 'cursor-default'}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
          >
            <Star
              size={size}
              className={i <= Math.round(display) ? 'fill-warning text-warning' : 'text-ink-faint'}
            />
          </button>
        ))}
      </div>
      {typeof count === 'number' && (
        <span className="text-ink-muted text-xs font-mono">
          {value.toFixed(1)} ({count})
        </span>
      )}
    </div>
  );
}
