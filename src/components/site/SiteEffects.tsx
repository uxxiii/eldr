'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Page-level motion, re-run on every navigation:
 *  - .reveal elements fade up as they scroll in
 *  - [data-count] numbers count up once visible
 *  - statement lines "light up" (fallback where CSS scroll timelines aren't supported)
 * Content is fully visible without JS; nothing runs for prefers-reduced-motion.
 */
export function SiteEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector('.site');
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    const observers: IntersectionObserver[] = [];

    // Reveal
    root.classList.add('reveal-ready');
    const rev = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            rev.unobserve(en.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    root.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => rev.observe(el));
    observers.push(rev);

    // Count-up
    const counter = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          counter.unobserve(en.target);
          const el = en.target as HTMLElement;
          const target = Number.parseInt(el.dataset.count ?? '0', 10);
          const prefix = el.dataset.prefix ?? '';
          const suffix = el.dataset.suffix ?? '';
          const start = performance.now();
          const step = (now: number) => {
            const p = Math.min((now - start) / 1400, 1);
            el.textContent = `${prefix}${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }),
      { threshold: 0.6 }
    );
    root.querySelectorAll('[data-count]').forEach((el) => counter.observe(el));
    observers.push(counter);

    // Statement fallback
    const supportsTimeline = CSS.supports?.('animation-timeline: view()');
    if (!supportsTimeline && root.querySelector('.statement')) {
      document.documentElement.classList.add('js-lit');
      const lit = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('is-lit');
              lit.unobserve(en.target);
            }
          }),
        { rootMargin: '0px 0px -35% 0px' }
      );
      root.querySelectorAll('.statement__line').forEach((el) => lit.observe(el));
      observers.push(lit);
    }

    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  return null;
}
