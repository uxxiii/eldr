/**
 * Shown instantly while a dashboard page loads its data, so a click always feels
 * immediate (the sidebar stays put; only the content area shimmers).
 */
export function PageSkeleton() {
  const bar = 'animate-pulse rounded-lg bg-navy-900/[0.07]';
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="space-y-2.5">
        <div className={`${bar} h-8 w-56`} />
        <div className={`${bar} h-4 w-96 max-w-full`} />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-navy-900/8 bg-white p-5">
            <div className={`${bar} h-3 w-20`} />
            <div className={`${bar} mt-3 h-7 w-16`} />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-navy-900/8 bg-white p-5">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-navy-900/5 py-3.5 last:border-0">
            <div className={`${bar} h-9 w-9 rounded-full`} />
            <div className="flex-1 space-y-2">
              <div className={`${bar} h-3.5`} style={{ width: `${55 - i * 5}%` }} />
              <div className={`${bar} h-3 w-1/4`} />
            </div>
            <div className={`${bar} h-6 w-16 rounded-full`} />
          </div>
        ))}
      </div>
    </div>
  );
}
