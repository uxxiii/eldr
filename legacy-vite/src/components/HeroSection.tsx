import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IMPACT_NUMBERS } from '../data/eldrData';
import { CelestialCanvas } from './CelestialCanvas';

interface HeroSectionProps {
  isNight: boolean;
  onOpenDemo: () => void;
}

const HERO_SLIDES = [
  {
    id: '01',
    label: 'Coaching',
    eyebrow: 'ONLINE DEBATE COACHING · GRADES 5–12',
    headlineTop: 'Debate & Public',
    headlineBottom: 'Speaking Coaching',
    description:
      'Live online batches in World Schools, British Parliamentary and Asian Parliamentary debate, for Grades 5–8 and 9–12.',
    primaryLabel: 'Book a FREE DEMO class',
    secondaryLabel: 'See programmes',
    secondaryTo: '/programmes',
  },
  {
    id: '02',
    label: 'Safe Rooms',
    eyebrow: 'EQUITY MODERATED · MAX 8 STUDENTS',
    headlineTop: 'Every Child Speaks.',
    headlineBottom: 'Every Room Moderated.',
    description:
      'No 30-student webinars or muted screens. Experienced equity officers moderate every single class so shy and competitive speakers thrive alike.',
    primaryLabel: 'Book a FREE DEMO class',
    secondaryLabel: 'How a batch works',
    secondaryTo: '/how-it-works',
  },
  {
    id: '03',
    label: 'Circuits',
    eyebrow: '1000+ STUDENTS · 7 COUNTRIES',
    headlineTop: 'Trained for Breaks,',
    headlineBottom: 'Built for Life.',
    description:
      'From LSE pre-WSDC 2026 and Harvard DAIS to Indian Debating League state teams—real argumentation without scripted templates.',
    primaryLabel: 'Book a FREE DEMO class',
    secondaryLabel: 'View student results',
    secondaryTo: '/results',
  },
];

const STARS = [
  { top: '8%', left: '10%', size: 2, dur: '3.2s', delay: '0s' },
  { top: '16%', left: '28%', size: 3, dur: '4.5s', delay: '0.6s' },
  { top: '11%', left: '46%', size: 2, dur: '3.8s', delay: '1.1s' },
  { top: '22%', left: '62%', size: 2, dur: '5.1s', delay: '0.3s' },
  { top: '9%', left: '78%', size: 3, dur: '4.0s', delay: '1.5s' },
  { top: '24%', left: '90%', size: 2, dur: '3.4s', delay: '0.9s' },
  { top: '38%', left: '16%', size: 2, dur: '4.7s', delay: '1.8s' },
  { top: '44%', left: '84%', size: 3, dur: '3.9s', delay: '0.4s' },
  { top: '58%', left: '8%', size: 2, dur: '4.2s', delay: '1.2s' },
  { top: '65%', left: '74%', size: 2, dur: '5.0s', delay: '0.7s' },
  { top: '76%', left: '34%', size: 3, dur: '3.6s', delay: '1.6s' },
  { top: '31%', left: '54%', size: 2, dur: '4.4s', delay: '0.2s' },
  { top: '52%', left: '42%', size: 1.5, dur: '3.5s', delay: '1.4s' },
  { top: '18%', left: '95%', size: 2, dur: '4.8s', delay: '0.5s' },
  { top: '70%', left: '92%', size: 2.5, dur: '4.1s', delay: '1.9s' },
];

export function HeroSection({ isNight, onOpenDemo }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors duration-700 ${
        isNight
          ? 'bg-navy-circular border-white/10 text-white'
          : 'bg-day-circular border-[#0B1739]/12 text-[#05070D]'
      }`}
    >
      {/* Interactive Canvas Constellation / Daylight Particles */}
      <CelestialCanvas isNight={isNight} />

      {/* NIGHT SKY LAYER */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isNight ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        {STARS.map((star, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
            style={
              {
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                '--dur': star.dur,
                '--delay': star.delay,
              } as React.CSSProperties
            }
          />
        ))}
        {/* Subtle constellation lines */}
        <svg
          className="absolute top-8 right-12 h-64 w-64 opacity-20"
          viewBox="0 0 200 200"
          fill="none"
        >
          <path
            d="M30 40 L90 25 L145 75 L110 135 L45 110 Z"
            stroke="white"
            strokeWidth="0.75"
            strokeDasharray="3 3"
          />
          <circle cx="30" cy="40" r="2.5" fill="white" />
          <circle cx="90" cy="25" r="2" fill="white" />
          <circle cx="145" cy="75" r="3" fill="white" />
          <circle cx="110" cy="135" r="2" fill="white" />
          <circle cx="45" cy="110" r="2.5" fill="white" />
        </svg>
        <div className="animate-shoot absolute top-[15%] right-[14%] h-[2px] w-24 rounded-full bg-gradient-to-l from-white via-white/70 to-transparent" />
        <div className="animate-orbit-slow absolute -top-44 right-[-10%] h-[600px] w-[600px] rounded-full border border-white/[0.08]" />
      </div>

      {/* DAY SKY LAYER */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isNight ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      >
        <div className="absolute -top-24 right-[6%] h-80 w-80 rounded-full border border-[#0B1739]/12 bg-white/90 shadow-[0_0_120px_rgba(19,35,82,0.12)]" />
        <div className="absolute -top-10 right-[10%] h-52 w-52 rounded-full border border-[#0B1739]/15 bg-white" />
        <div className="animate-float-slow absolute top-[20%] right-[24%] h-9 w-32 rounded-full border border-[#0B1739]/12 bg-white/90 shadow-sm" />
      </div>

      {/* MAIN CONTAINER (Extra top padding for Floating Pill Navbar) */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 md:pt-32 md:pb-24">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          {/* LEFT COLUMN: Left-Aligned Headline + Progress Pagination */}
          <div className="lg:col-span-7">
            <span
              className={`font-mono-tech inline-flex items-center rounded-md border px-3 py-1 text-[10px] font-semibold tracking-[0.22em] uppercase ${
                isNight
                  ? 'border-white/20 bg-white/5 text-white/85'
                  : 'border-[#0B1739]/25 bg-white text-[#0B1739]'
              }`}
            >
              {slide.eyebrow}
            </span>

            <h1 className="font-display mt-6 text-5xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-6xl md:text-[4.25rem]">
              {slide.headlineTop}
              <br />
              <span
                className={
                  isNight
                    ? 'text-white/90 underline decoration-white/30 decoration-2 underline-offset-8'
                    : 'text-[#132352] underline decoration-[#0B1739]/30 decoration-2 underline-offset-8'
                }
              >
                {slide.headlineBottom}
              </span>
            </h1>

            <p
              className={`mt-6 max-w-xl text-base leading-relaxed sm:text-lg ${
                isNight ? 'text-white/75' : 'text-[#0B1739]/80'
              }`}
            >
              {slide.description}
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenDemo}
                className={`inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  isNight
                    ? 'bg-white text-[#05070D] hover:bg-white/90 hover:-translate-y-0.5'
                    : 'bg-[#05070D] text-white shadow-editorial-sm hover:bg-[#0B1739] hover:-translate-y-0.5'
                }`}
              >
                {slide.primaryLabel}
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                to={slide.secondaryTo}
                className={`inline-flex items-center gap-2 rounded-lg border px-6 py-3.5 text-xs font-bold tracking-wider uppercase transition-all ${
                  isNight
                    ? 'border-white/25 bg-white/5 text-white hover:bg-white/15'
                    : 'border-[#0B1739]/30 bg-white text-[#05070D] hover:bg-[#F4F7FC]'
                }`}
              >
                {slide.secondaryLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* LEFT PAGINATION WITH ANIMATED PROGRESS BAR */}
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t pt-5 border-current/15">
              {HERO_SLIDES.map((item, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Hero slide ${item.id}: ${item.label}`}
                    className="group text-left cursor-pointer"
                  >
                    <div
                      className={`h-[2px] w-full overflow-hidden rounded-full ${
                        isNight ? 'bg-white/15' : 'bg-[#0B1739]/15'
                      }`}
                    >
                      {isActive && (
                        <div
                          key={activeSlide}
                          className={`animate-slide-progress h-full w-full ${
                            isNight ? 'bg-white' : 'bg-[#05070D]'
                          }`}
                        />
                      )}
                    </div>
                    <p
                      className={`font-mono-tech mt-2.5 text-[11px] font-semibold tracking-wider uppercase transition-colors ${
                        isActive
                          ? isNight
                            ? 'text-white'
                            : 'text-[#05070D]'
                          : isNight
                            ? 'text-white/45 group-hover:text-white/75'
                            : 'text-[#0B1739]/45 group-hover:text-[#05070D]'
                      }`}
                    >
                      {item.id} · {item.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Architectural WHO / WHAT / WHERE Matrix */}
          <div className="lg:col-span-5">
            <div
              className={`divide-y rounded-xl border backdrop-blur-md ${
                isNight
                  ? 'divide-white/15 border-white/20 bg-[#05070D]/60'
                  : 'divide-[#0B1739]/15 border-[#0B1739] bg-white shadow-editorial'
              }`}
            >
              <div className="flex items-baseline justify-between gap-4 p-6">
                <div>
                  <p
                    className={`font-mono-tech text-[10px] tracking-[0.22em] uppercase ${
                      isNight ? 'text-white/50' : 'text-[#0B1739]/55'
                    }`}
                  >
                    Who
                  </p>
                  <p className="font-display mt-1 text-2xl font-bold">Grades 5–12</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      isNight ? 'text-white/65' : 'text-[#0B1739]/70'
                    }`}
                  >
                    Junior 5–8 · Senior 9–12
                  </p>
                </div>
                <span className="font-mono-tech text-xs opacity-40">01</span>
              </div>

              <div className="flex items-baseline justify-between gap-4 p-6">
                <div>
                  <p
                    className={`font-mono-tech text-[10px] tracking-[0.22em] uppercase ${
                      isNight ? 'text-white/50' : 'text-[#0B1739]/55'
                    }`}
                  >
                    What
                  </p>
                  <p className="font-display mt-1 text-2xl font-bold">WSDC · BP · AP</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      isNight ? 'text-white/65' : 'text-[#0B1739]/70'
                    }`}
                  >
                    Plus public speaking &amp; general awareness
                  </p>
                </div>
                <span className="font-mono-tech text-xs opacity-40">02</span>
              </div>

              <div className="flex items-baseline justify-between gap-4 p-6">
                <div>
                  <p
                    className={`font-mono-tech text-[10px] tracking-[0.22em] uppercase ${
                      isNight ? 'text-white/50' : 'text-[#0B1739]/55'
                    }`}
                  >
                    Where
                  </p>
                  <p className="font-display mt-1 text-2xl font-bold">Live online</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      isNight ? 'text-white/65' : 'text-[#0B1739]/70'
                    }`}
                  >
                    Up to 8 students a batch · Moderated rooms
                  </p>
                </div>
                <span className="font-mono-tech text-xs opacity-40">03</span>
              </div>

              {/* Compact Photo Strip Inside Right Card */}
              <div className="flex items-center justify-between gap-3 px-6 py-4">
                <div className="flex -space-x-2.5">
                  <img
                    src="/assets/photos/students-columns.jpg"
                    alt="Eldr international debaters"
                    className="h-9 w-9 rounded-full border-2 border-[#0B1739] object-cover"
                  />
                  <img
                    src="/assets/photos/school-workshop.jpg"
                    alt="Eldr school workshop"
                    className="h-9 w-9 rounded-full border-2 border-[#0B1739] object-cover"
                  />
                  <img
                    src="/assets/photos/trophy-hall.jpg"
                    alt="Eldr tournament trophy"
                    className="h-9 w-9 rounded-full border-2 border-[#0B1739] object-cover"
                  />
                </div>
                <p
                  className={`font-mono-tech text-[10px] tracking-wider uppercase ${
                    isNight ? 'text-white/70' : 'text-[#0B1739]/75'
                  }`}
                >
                  Harvard · IDL · Vietnam · WSC
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* OPEN TYPOGRAPHIC IMPACT BAR (No Boxed Grid) */}
        <div
          className={`mt-14 grid grid-cols-2 gap-8 border-t pt-8 sm:grid-cols-4 ${
            isNight ? 'border-white/15' : 'border-[#0B1739]/15'
          }`}
        >
          {IMPACT_NUMBERS.map((item) => (
            <div key={item.label}>
              <p className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-xs font-bold">{item.label}</p>
              <p
                className={`mt-0.5 text-[11px] ${
                  isNight ? 'text-white/55' : 'text-[#0B1739]/60'
                }`}
              >
                {item.sub}
              </p>
            </div>
          ))}
        </div>

        <div
          className={`mt-6 flex items-center gap-2 text-xs ${
            isNight ? 'text-white/65' : 'text-[#0B1739]/75'
          }`}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            Parent-trusted standard: every live room is supervised by experienced
            parliamentary &amp; school equity officers.
          </span>
        </div>
      </div>
    </section>
  );
}
