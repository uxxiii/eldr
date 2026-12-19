import { ArrowRight, Building2, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { PROGRAMMES } from '../data/eldrData';

interface ProgrammesSectionProps {
  onOpenDemo: (preselected?: string) => void;
}

type FilterKey = 'all' | 'junior' | 'senior';

export function ProgrammesSection({ onOpenDemo }: ProgrammesSectionProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const visibleProgrammes = PROGRAMMES.filter((p) => {
    if (filter === 'all') return true;
    return p.audience === filter || p.audience === 'all';
  });

  return (
    <section id="programmes" className="bg-grid-editorial bg-[#F4F7FC] py-16 text-[#05070D] sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#05070D] bg-[#0B1739] px-6 py-6 text-white shadow-editorial sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.2em] text-white/60 uppercase">
              Structured Curriculum · Grades 5–12
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              Our Programmes
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-white/20 bg-[#05070D]/60 p-1">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'junior', label: 'Junior (5–8)' },
                { key: 'senior', label: 'Senior (9–12)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  filter === tab.key
                    ? 'bg-white text-[#05070D]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Programme Cards Grid (Editorial Border + Offset Shadow) */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {visibleProgrammes.map((prog) => (
            <article
              key={prog.id}
              className="group flex flex-col justify-between rounded-xl border border-[#0B1739] bg-white p-6 shadow-editorial-sm transition-all duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech rounded-md bg-[#05070D] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                    {prog.tag}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#0B1739]/65">
                    {prog.formatBadge}
                  </span>
                </div>

                <h3 className="font-display mt-4 text-xl font-bold text-[#05070D]">
                  {prog.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/75">
                  {prog.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-[#0B1739]/12 pt-4">
                  {prog.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-snug text-[#0B1739]/85"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B1739]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenDemo(prog.title)}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#05070D] uppercase transition-all group-hover:gap-2.5 cursor-pointer"
              >
                Book demo for {prog.title}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>
          ))}
        </div>

        {/* eldr. for Schools Banner */}
        <div
          id="for-schools"
          className="mt-8 flex flex-col justify-between gap-6 rounded-xl border border-[#0B1739] bg-white p-6 shadow-editorial-sm sm:flex-row sm:items-center sm:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#05070D] text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#0B1739]/60 uppercase">
                Institutional Collaborations · Partner Schools
              </span>
              <h3 className="font-display mt-0.5 text-2xl font-bold text-[#05070D]">
                eldr. for Schools
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-[#0B1739]/75">
                Partnership programmes for schools that want a lasting debate culture of
                their own—custom society training, tournament prep, and judge calibration.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDemo('School Partnership (eldr. for Schools)')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#05070D] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#0B1739] cursor-pointer"
          >
            Partner with us
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
