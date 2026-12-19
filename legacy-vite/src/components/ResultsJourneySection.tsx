import { Award, Compass } from 'lucide-react';
import {
  ACHIEVEMENT_STORIES,
  JOURNEY_MILESTONES,
  RESULTS,
  RESULT_PILLS,
} from '../data/eldrData';

export function ResultsJourneySection() {
  return (
    <section
      id="results"
      className="bg-navy-circular-mid relative overflow-hidden py-16 text-white sm:py-24"
    >
      <img
        src="/assets/photos/auditorium.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.12] mix-blend-luminosity"
      />
      <div className="bg-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* STUDENT RESULTS */}
        <div className="text-center">
          <p className="font-mono-tech text-[11px] tracking-[0.25em] text-white/60 uppercase">
            Student Results
          </p>
          <h2 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Our Results
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/75">
            Real podium finishes and break rounds across national and international
            parliamentary &amp; World Schools circuits.
          </p>
        </div>

        {/* 4 Podium Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RESULTS.map((res) => (
            <div
              key={res.event}
              className="rounded-2xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/35 hover:bg-white/[0.1]"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-bold tracking-tight text-white">
                  {res.rank}
                </span>
                <Award className="h-5 w-5 text-white/55" />
              </div>
              <p className="mt-3 text-base font-bold text-white">{res.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-white/70">{res.event}</p>
            </div>
          ))}
        </div>

        {/* Achievement Pills */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {RESULT_PILLS.map((pill) => (
            <span
              key={pill}
              className="rounded-full border border-white/20 bg-[#05070D]/60 px-4 py-2 text-xs font-medium text-white/85"
            >
              {pill}
            </span>
          ))}
        </div>

        {/* Real Tournament Stories from eldr.co.in */}
        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2">
          {ACHIEVEMENT_STORIES.map((item) => (
            <article
              key={item.tournament}
              className="overflow-hidden rounded-2xl border border-white/12 bg-[#05070D]/75 transition-all hover:border-white/30"
            >
              <div className="relative h-52 w-full overflow-hidden bg-[#070E24]">
                <img
                  src={item.image}
                  alt={item.tournament}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05070D] via-transparent to-transparent" />
                <span className="font-mono-tech absolute bottom-3 left-4 inline-block rounded-full border border-white/25 bg-[#05070D]/80 px-2.5 py-0.5 text-[10px] tracking-wider text-white uppercase backdrop-blur-sm">
                  {item.badge}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-white">
                  {item.tournament}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                  {item.story}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* OUR JOURNEY */}
        <div className="mt-20 border-t border-white/12 pt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] tracking-[0.22em] text-white/60 uppercase">
                <Compass className="h-3.5 w-3.5" />
                Our Journey
              </span>
              <h3 className="font-display mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
                Built for thinkers, trusted by parents.
              </h3>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-white/70 sm:text-sm">
              From Delhi · Gurgaon classrooms to global online cohorts, every decision we
              made put speaking time and student safety first.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_MILESTONES.map((m, idx) => (
              <div
                key={m.phase}
                className="relative rounded-2xl border border-white/12 bg-[#05070D]/65 p-6"
              >
                <span className="font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-white/50 uppercase">
                  0{idx + 1} · {m.phase}
                </span>
                <h4 className="font-display mt-2.5 text-lg font-bold text-white">
                  {m.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-white/70">{m.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
