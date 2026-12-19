'use client';

import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { Programme } from '@/data/eldrData';
import { DemoButton } from '../demo/DemoButton';
import { cn, Container, Eyebrow } from '../ui';

type FilterKey = 'all' | 'junior' | 'senior';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'junior', label: 'Junior (5–8)' },
  { key: 'senior', label: 'Senior (9–12)' },
];

export function ProgrammesSection({ programmes }: { programmes: Programme[] }) {
  const [filter, setFilter] = useState<FilterKey>('all');

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Structured curriculum · Grades 5–12</p>
            <h2 className="h-display fs-56">Our programmes</h2>
          </div>
          <div className="inline-flex self-start rounded-full bg-blue-25 p-1 sm:self-auto" role="group" aria-label="Filter by grade">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  'min-h-10 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                  filter === f.key ? 'bg-ink text-white' : 'text-navy-900/70 hover:text-ink'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {programmes.map((prog) => {
            const filteredOut = filter !== 'all' && prog.audience !== filter && prog.audience !== 'all';
            return (
              <article
                key={prog.id}
                id={prog.id}
                className={cn(
                  'group flex scroll-mt-28 flex-col justify-between rounded-3xl border border-navy-900/10 bg-white p-6 shadow-editorial-sm transition-all duration-300 hover:-translate-y-1 target:ring-4 target:ring-navy-700/40',
                  filteredOut && 'hidden'
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-ink px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                      {prog.tag}
                    </span>
                    <span className="font-mono text-[11px] text-navy-900/70">{prog.formatBadge}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold">{prog.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-900/75">{prog.description}</p>
                  <ul className="mt-4 space-y-2 border-t border-navy-900/12 pt-4">
                    {prog.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-sm leading-snug text-navy-900/85">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <DemoButton interest={prog.title} variant="text" className="mt-6 justify-start self-start">
                  Book a demo
                  <ArrowRight className="h-3.5 w-3.5" />
                </DemoButton>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
