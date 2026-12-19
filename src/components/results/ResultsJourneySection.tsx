import { Award, Compass } from 'lucide-react';
import Image from 'next/image';
import { JOURNEY_MILESTONES, RESULT_PILLS } from '@/data/eldrData';
import { getAchievements, getResults } from '@/lib/content';
import { Container, Eyebrow, SectionHeading } from '../ui';

export async function ResultsJourneySection() {
  const [results, achievements] = await Promise.all([getResults(), getAchievements()]);
  return (
    <section className="panel-wrap py-6 sm:py-10">
      <div className="panel bg-navy-circular-mid relative overflow-hidden rounded-[32px] py-16 text-white sm:rounded-[44px] sm:py-24">
      <Container className="relative z-10">
        <div className="text-center">
          <Eyebrow tone="dark">Student results</Eyebrow>
          <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Our Results</h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-white/75">
            Podium finishes and break rounds across national and international parliamentary
            &amp; World Schools circuits.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((r) => (
            <div
              key={r.event}
              className="rounded-2xl border border-white/15 bg-white/6 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/35"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-bold tracking-tight">{r.rank}</span>
                <Award className="h-5 w-5 text-white/60" />
              </div>
              <p className="mt-3 text-base font-bold">{r.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/70">{r.event}</p>
            </div>
          ))}
        </div>

        <ul className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {RESULT_PILLS.map((pill) => (
            <li key={pill} className="rounded-full border border-white/20 bg-ink/60 px-4 py-2 text-sm text-white/85">
              {pill}
            </li>
          ))}
        </ul>

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2">
          {achievements.map((item) => (
            <article
              key={item.tournament}
              className="group overflow-hidden rounded-2xl border border-white/12 bg-ink/75 transition-colors hover:border-white/30"
            >
              <div className="relative h-56 overflow-hidden bg-navy-950">
                <Image
                  src={item.image}
                  alt={item.tournament}
                  fill
                  sizes="(min-width: 768px) 560px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-ink via-transparent to-transparent" />
                <span className="absolute bottom-3 left-4 rounded-full border border-white/25 bg-ink/80 px-2.5 py-0.5 font-mono text-[11px] tracking-wider uppercase backdrop-blur-sm">
                  {item.badge}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold">{item.tournament}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{item.story}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20 border-t border-white/12 pt-16">
          <SectionHeading
            tone="dark"
            eyebrow={
              <>
                <Compass className="h-3.5 w-3.5" /> Our journey
              </>
            }
            title="Built for thinkers, trusted by parents."
            action={
              <p className="max-w-md text-sm leading-relaxed text-white/70">
                From Delhi · Gurgaon classrooms to global online cohorts, every decision we made
                put speaking time and student safety first.
              </p>
            }
          />
          <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_MILESTONES.map((m, idx) => (
              <li key={m.phase} className="rounded-2xl border border-white/12 bg-ink/65 p-6">
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-white/60 uppercase">
                  0{idx + 1} · {m.phase}
                </span>
                <h4 className="mt-2.5 text-lg font-bold">{m.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{m.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
      </div>
    </section>
  );
}
