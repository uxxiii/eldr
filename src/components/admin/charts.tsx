/**
 * Server-rendered charts for the admin dashboard — no chart library.
 * Single-series → one navy hue, no legend (the card title names it).
 * Hover tooltips are pure CSS (group-hover), so no client JS is needed.
 * Each chart also ships an sr-only table so values are never visual-only.
 */

export interface WeekBucket {
  label: string; // e.g. "3 Feb"
  rangeLabel: string; // e.g. "3–9 Feb"
  count: number;
}

function niceMax(n: number) {
  if (n <= 4) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(n)));
  return Math.ceil(n / step) * step;
}

export function WeeklyLeadsChart({ weeks }: { weeks: WeekBucket[] }) {
  const max = niceMax(Math.max(...weeks.map((w) => w.count), 1));
  const ticks = [0, max / 2, max];
  const last = weeks.length - 1;

  return (
    <figure>
      <div className="flex gap-2">
        {/* Y axis labels */}
        <div className="relative h-44 w-6 shrink-0 text-right font-mono text-[11px] text-navy-900/50" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0" style={{ bottom: `${(t / max) * 100}%`, transform: 'translateY(50%)' }}>
              {t}
            </span>
          ))}
        </div>

        <div className="relative h-44 flex-1" aria-hidden="true">
          {/* Recessive gridlines */}
          {ticks.map((t) => (
            <div
              key={t}
              className={t === 0 ? 'absolute inset-x-0 border-t border-navy-900/25' : 'absolute inset-x-0 border-t border-dashed border-navy-900/10'}
              style={{ bottom: `${(t / max) * 100}%` }}
            />
          ))}

          {/* Bars: full-height hover columns, thin bars anchored to the baseline */}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {weeks.map((w, i) => (
              <div key={w.rangeLabel} className="group relative flex h-full flex-1 items-end justify-center">
                <div
                  className={`w-3/5 max-w-6 rounded-t-[4px] transition-colors sm:w-1/2 ${
                    i === last ? 'bg-navy-900' : 'bg-navy-900/70 group-hover:bg-navy-900'
                  }`}
                  style={{ height: `${(w.count / max) * 100}%`, minHeight: w.count ? 2 : 0 }}
                />
                {/* Tooltip */}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg group-hover:block">
                  <span className="font-bold tabular-nums">{w.count}</span> lead{w.count === 1 ? '' : 's'}
                  <span className="block text-white/70">{w.rangeLabel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* X axis: label every 3rd week + the current one */}
      <div className="mt-2 ml-8 flex gap-[2px] font-mono text-[11px] text-navy-900/55" aria-hidden="true">
        {weeks.map((w, i) => (
          <span key={w.rangeLabel} className="flex-1 truncate text-center">
            {i === last ? 'This wk' : (last - i) % 3 === 0 ? w.label : ''}
          </span>
        ))}
      </div>

      <table className="sr-only">
        <caption>Leads received per week, last {weeks.length} weeks</caption>
        <thead>
          <tr>
            <th>Week</th>
            <th>Leads</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.rangeLabel}>
              <td>{w.rangeLabel}</td>
              <td>{w.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export interface PipelineStage {
  label: string;
  count: number;
  href: string;
}

/** Horizontal bars, one hue; stage identity is carried by the text label. */
export function PipelineChart({ stages }: { stages: PipelineStage[] }) {
  const max = Math.max(...stages.map((s) => s.count), 1);
  return (
    <ul className="space-y-2.5">
      {stages.map((s) => (
        <li key={s.label}>
          <a href={s.href} className="group grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 rounded-md py-0.5 text-sm">
            <span className="truncate font-semibold text-navy-900/80 group-hover:text-ink">{s.label}</span>
            <span className="h-3 rounded-r-[4px] bg-navy-900/8" aria-hidden="true">
              <span
                className="block h-full rounded-r-[4px] bg-navy-900/75 transition-colors group-hover:bg-navy-900"
                style={{ width: `${(s.count / max) * 100}%`, minWidth: s.count ? 3 : 0 }}
              />
            </span>
            <span className="text-right font-semibold tabular-nums">{s.count}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
