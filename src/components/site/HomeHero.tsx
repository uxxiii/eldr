'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDemo } from '../demo/DemoProvider';

const TABS = [
  {
    label: '01 · COACHING',
    lead: 'From LSE pre-WSDC 2026 and Harvard DAIS to Indian Debating League state teams: real argumentation, without scripted templates.',
  },
  {
    label: '02 · SAFE ROOMS',
    lead: 'Every live room has a moderator: experienced equity officers from parliamentary and school tournaments.',
  },
  {
    label: '03 · CIRCUITS',
    lead: 'Our debaters compete at Harvard, the Indian Debating League, WSC and national team selection camps.',
  },
];
const TAB_MS = 6000;

export function HomeHero() {
  const { openDemo } = useDemo();
  const heroRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [current, setCurrent] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [paused, setPaused] = useState(false);
  const [swapKey, setSwapKey] = useState(0);

  const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const select = useCallback((i: number, focus = false) => {
    const next = (i + TABS.length) % TABS.length;
    setCurrent(next);
    setSwapKey((k) => k + 1);
    if (focus) tabRefs.current[next]?.focus();
  }, []);

  // Auto-rotate unless paused (hover/focus/hidden tab) or reduced motion.
  useEffect(() => {
    if (paused || reduceMotion()) {
      setRotating(false);
      return;
    }
    setRotating(false);
    const raf = requestAnimationFrame(() => setRotating(true)); // restart the progress bar
    const t = window.setTimeout(() => select(current + 1), TAB_MS);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [current, paused, select]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <section className="hero-wrap" aria-labelledby="hero-title">
      <div
        ref={heroRef}
        className={`hero${rotating ? ' is-rotating' : ''}${paused ? ' is-paused' : ''}`}
        style={{ ['--tab-ms' as string]: `${TAB_MS}ms` }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!heroRef.current?.contains(e.relatedTarget as Node)) setPaused(false);
        }}
      >
        <div className="hero__fade" aria-hidden="true" />
        <svg className="hero__stars" viewBox="0 0 760 800" preserveAspectRatio="xMinYMin slice" aria-hidden="true">
          <circle cx="700" cy="-40" r="270" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1.2" />
          <polyline points="560,70 640,42 712,96 682,172 600,150 560,70" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.2" />
          <polyline points="26,706 92,640 172,692 142,764" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.2" />
          <line x1="214" y1="74" x2="330" y2="22" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.6" strokeLinecap="round" />
          <g fill="#FFFFFF" fillOpacity="0.75">
            <circle cx="560" cy="70" r="2.6" />
            <circle cx="640" cy="42" r="2.6" />
            <circle cx="712" cy="96" r="3.2" />
            <circle cx="682" cy="172" r="2.6" />
            <circle cx="600" cy="150" r="2.6" />
            <circle className="lo" cx="26" cy="706" r="2.6" />
            <circle className="lo" cx="92" cy="640" r="3" />
            <circle className="lo" cx="172" cy="692" r="2.6" />
            <circle className="lo" cx="142" cy="764" r="2.6" />
            <circle className="twinkle" cx="74" cy="52" r="1.8" />
            <circle className="twinkle" cx="318" cy="36" r="1.6" />
            <circle className="twinkle" cx="470" cy="118" r="1.6" />
            <circle className="twinkle" cx="420" cy="740" r="1.8" />
            <circle className="twinkle" cx="560" cy="610" r="1.6" />
          </g>

          {/* Night sky only: crescent moon + extra stars */}
          <g className="sky-night">
            <defs>
              <radialGradient id="moon-glow">
                <stop offset="0%" stopColor="#FFF4CF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFF4CF" stopOpacity="0" />
              </radialGradient>
              <mask id="moon-crescent">
                <rect x="380" y="20" width="180" height="180" fill="white" />
                <circle cx="485" cy="98" r="24" fill="black" />
              </mask>
            </defs>
            <circle cx="470" cy="110" r="70" fill="url(#moon-glow)" />
            <circle cx="470" cy="110" r="26" fill="#FFF4CF" mask="url(#moon-crescent)" />
            <g fill="#FFFFFF">
              <circle className="twinkle" cx="140" cy="140" r="1.4" />
              <circle className="twinkle" cx="250" cy="200" r="1.2" />
              <circle className="twinkle" cx="380" cy="300" r="1.5" />
              <circle className="twinkle" cx="40" cy="360" r="1.3" />
              <circle className="twinkle" cx="300" cy="520" r="1.2" />
              <circle className="twinkle" cx="640" cy="420" r="1.5" />
              <circle className="twinkle" cx="700" cy="300" r="1.2" />
              <circle className="twinkle" cx="200" cy="620" r="1.4" />
              <circle className="twinkle" cx="520" cy="740" r="1.3" />
              <circle className="twinkle" cx="610" cy="230" r="1.1" />
            </g>
          </g>
        </svg>
        <span className="hero__shooting-star" aria-hidden="true" />

        <Image
          className="hero__student"
          src="/assets/img/student-bust.webp"
          alt="An eldr. student in a suit, smiling"
          width={742}
          height={1110}
          sizes="(max-width: 820px) 90vw, 640px"
          priority
        />

        <div className="hero__content">
          <h1 className="hero__title" id="hero-title">
            <span className="line">Trained for breaks.</span> <br />
            Built for <span>life.</span>
          </h1>
          <p key={swapKey} className={`hero__lead${swapKey ? ' is-swapping' : ''}`} id="hero-lead" aria-live="polite">
            {TABS[current].lead}
          </p>
          <div className="hero__ctas">
            <button type="button" className="btn btn--caps btn--white" onClick={() => openDemo()}>
              Book a free demo class <span aria-hidden="true">→</span>
            </button>
            <Link className="btn btn--caps btn--ghost-white" href="/results">
              View student results <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="hero__tabs" role="tablist" aria-label="What eldr. offers">
            {TABS.map((t, i) => (
              <button
                key={t.label}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                className="hero__tab"
                type="button"
                role="tab"
                aria-selected={i === current}
                aria-controls="hero-lead"
                tabIndex={i === current ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    select(i + 1, true);
                  }
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    select(i - 1, true);
                  }
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
