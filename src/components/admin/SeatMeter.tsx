import { cn } from '../ui';

/** Seats filled out of capacity — one block per seat (batches are small, max ~8). */
export function SeatMeter({ filled, capacity }: { filled: number; capacity: number }) {
  const full = filled >= capacity;
  return (
    <div className="flex items-center gap-2" aria-label={`${filled} of ${capacity} seats filled`}>
      <div className="flex gap-0.5" aria-hidden="true">
        {Array.from({ length: Math.min(capacity, 16) }, (_, i) => (
          <span
            key={i}
            className={cn('h-3 w-2 rounded-[2px]', i < filled ? (full ? 'bg-amber-600' : 'bg-navy-900') : 'bg-navy-900/12')}
          />
        ))}
      </div>
      <span className={cn('text-sm font-semibold tabular-nums', full && 'text-amber-700')}>
        {filled}/{capacity}
      </span>
    </div>
  );
}
