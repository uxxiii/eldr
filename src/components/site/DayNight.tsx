'use client';

import { useEffect } from 'react';
import { isNightHour, skyOverride } from '@/lib/sky';

/**
 * Keeps <html data-sky="day|night"> in sync while the page is open (checks every minute).
 * The first value is set by SKY_SCRIPT before paint, so night visitors never see a daytime flash.
 */
export function DayNight() {
  useEffect(() => {
    const apply = () =>
      document.documentElement.setAttribute(
        'data-sky',
        skyOverride() ?? (isNightHour(new Date().getHours()) ? 'night' : 'day')
      );
    apply();
    const t = window.setInterval(apply, 60_000);
    return () => window.clearInterval(t);
  }, []);
  return null;
}
