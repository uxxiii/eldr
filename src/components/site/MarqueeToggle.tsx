'use client';

import { useEffect, useRef, useState } from 'react';

/** Pause/play for the moving tournament rows (WCAG 2.2.2). Hidden for reduced motion. */
export function MarqueeToggle() {
  const ref = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setHidden(mq.matches);
    const on = (e: MediaQueryListEvent) => setHidden(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    ref.current?.closest('.showcase')?.classList.toggle('is-paused', paused);
  }, [paused]);

  return (
    <button ref={ref} className="marquee-toggle" type="button" aria-pressed={paused} hidden={hidden} onClick={() => setPaused((p) => !p)}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        {paused ? (
          <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
        ) : (
          <>
            <rect x="2" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" />
            <rect x="7.4" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" />
          </>
        )}
      </svg>
      <span>{paused ? 'PLAY' : 'PAUSE'}</span>
    </button>
  );
}
