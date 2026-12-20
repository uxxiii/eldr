'use client';

import { useEffect } from 'react';

/**
 * Automated marquee controller: runs continuously and smoothly slows down
 * (without pausing or jumping) when hovered or focused.
 */
export function MarqueeToggle() {
  useEffect(() => {
    const marquees = Array.from(document.querySelectorAll<HTMLElement>('.showcase .marquee'));
    if (!marquees.length) return;

    const setRate = (el: HTMLElement, rate: number) => {
      const track = el.querySelector<HTMLElement>('.marquee__track');
      if (!track || typeof track.getAnimations !== 'function') return;
      for (const anim of track.getAnimations()) {
        anim.playbackRate = rate;
      }
    };

    const cleanups: Array<() => void> = [];
    for (const el of marquees) {
      const slow = () => setRate(el, 0.25);
      const normal = () => setRate(el, 1);
      el.addEventListener('pointerenter', slow);
      el.addEventListener('pointerleave', normal);
      el.addEventListener('focusin', slow);
      el.addEventListener('focusout', normal);
      cleanups.push(() => {
        el.removeEventListener('pointerenter', slow);
        el.removeEventListener('pointerleave', normal);
        el.removeEventListener('focusin', slow);
        el.removeEventListener('focusout', normal);
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, []);

  return null;
}
