import { ArrowRight, Globe2, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COACHES } from '../data/eldrData';

interface AboutPageProps {
  onOpenDemo: (preselected?: string) => void;
}

const WHAT_WE_DO = [
  {
    tag: '01 · WORKSHOPS',
    title: 'Workshops',
    detail:
      'Interactive online and offline sessions—including in-school workshops—designed to sharpen argument skills and public speaking across all experience levels.',
  },
  {
    tag: '02 · COMPETITIONS',
    title: 'Competitions',
    detail:
      'Opportunities to compete locally, nationally, and internationally in WSDC, British Parliamentary, and Asian Parliamentary circuits.',
  },
  {
    tag: '03 · COACHING',
    title: 'Coaching',
    detail:
      'Tailored batch and individual coaching sessions capped at 8 students per room to boost individual strengths and address specific challenges.',
  },
];

export function AboutPage({ onOpenDemo }: AboutPageProps) {
  return (
    <div>
      {/* Editorial Split Hero */}
      <section className="bg-navy-circular pt-28 pb-16 text-white sm:pt-32 sm:pb-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-[11px] tracking-[0.22em] text-white/60 uppercase">
              Who We Are · Founded 2024
            </p>
            <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-6xl">
              Nurturing confident thinkers through debate.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              At eldr. debate organisation, we empower students to build confidence,
              sharpen reasoning, and express ideas clearly—moving beyond scripted
              speeches to real intellectual agility.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenDemo('Free Diagnostic Demo')}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-xs font-bold tracking-wider text-[#05070D] uppercase transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                Join Us · Book Demo
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3 text-xs font-bold tracking-wider text-white uppercase hover:bg-white/15"
              >
                Safe Rooms &amp; Batch Flow
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#05070D] shadow-2xl">
              <img
                src="/assets/photos/auditorium.jpg"
                alt="International debate championship hall"
                className="h-72 w-full object-cover sm:h-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05070D] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs">
                <span className="font-mono-tech text-[10px] tracking-[0.18em] text-white/80 uppercase">
                  1000+ Students · 7 Countries
                </span>
                <span className="font-mono-tech rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] text-white backdrop-blur-sm">
                  WSDC · BP · AP
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet The Team 2026-27 */}
      <section className="bg-[#ECEFF5] py-16 text-[#05070D] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center gap-2 text-[#0B1739]">
            <Users className="h-4 w-4" />
            <span className="font-mono-tech text-[11px] font-bold tracking-[0.2em] uppercase">
              Meet The Team
            </span>
          </div>
          <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            eldr. Debate Team 2026–27
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {COACHES.map((coach) => (
              <article
                key={coach.name}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#0B1739] bg-white shadow-editorial-sm transition-all hover:-translate-y-1"
              >
                {/* Coach Portrait Placeholder */}
                <div className="relative flex h-52 items-end justify-between overflow-hidden bg-navy-circular p-5 text-white">
                  <div className="bg-grid-dark pointer-events-none absolute inset-0" />
                  <span className="font-display relative z-10 text-5xl font-bold tracking-tighter text-white/25">
                    {coach.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                  <span className="font-mono-tech relative z-10 rounded-md border border-white/25 bg-[#05070D]/70 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                    {coach.role}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-[#05070D]">
                    {coach.name}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#0B1739]/80 sm:text-sm">
                    {coach.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Work: MasterClass + School Outreach */}
      <section className="border-t border-[#0B1739]/10 bg-[#F4F7FC] py-16 text-[#05070D] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-[#0B1739]/15 bg-[#0B1739] p-8 text-white lg:col-span-7">
              <div>
                <span className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-white/65 uppercase">
                  <Globe2 className="h-3.5 w-3.5" /> Our Work · Flagship Initiative
                </span>
                <h3 className="font-display mt-3 text-3xl font-bold">
                  The eldr. MasterClass
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">
                  We held a 2-day MasterClass with 100+ Participants from 7 Countries—bringing
                  accessible, high-calibre debate training to students across borders.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-[#05070D] uppercase"
                >
                  Read MasterClass recap
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#0B1739]/15 bg-white lg:col-span-5">
              <img
                src="/assets/photos/school-workshop.jpg"
                alt="School Outreach workshop"
                className="h-48 w-full object-cover"
              />
              <div className="p-6">
                <span className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] text-[#0B1739]/60 uppercase">
                  <Sparkles className="h-3.5 w-3.5" /> School Outreach
                </span>
                <h3 className="font-display mt-1.5 text-2xl font-bold">
                  Bringing debate directly to schools.
                </h3>
                <Link
                  to="/schools"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#05070D] uppercase hover:gap-3"
                >
                  Explore eldr. for Schools
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* What We Do */}
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {WHAT_WE_DO.map((item) => (
              <div
                key={item.tag}
                className="rounded-2xl border border-[#0B1739]/12 bg-white p-6"
              >
                <span className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#0B1739]/60 uppercase">
                  {item.tag}
                </span>
                <h3 className="font-display mt-2 text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/75">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
