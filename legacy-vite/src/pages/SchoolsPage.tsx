import { ArrowRight, Building2, CheckCircle2, ShieldCheck } from 'lucide-react';

interface SchoolsPageProps {
  onOpenDemo: (preselected?: string) => void;
}

const SCHOOL_MODELS = [
  {
    tag: 'MODEL 01',
    title: 'School Debate Society Setup',
    detail:
      'Year-round structured curriculum delivered online or hybrid for Grades 5–12, turning casual clubs into competitive school squads.',
    points: [
      'Weekly guided practice & sparring',
      'Separate Junior (5–8) & Senior (9–12) tracks',
      'Term-end progress reports for faculty',
    ],
  },
  {
    tag: 'MODEL 02',
    title: 'Pre-Tournament Bootcamps',
    detail:
      'Intensive 1-week preparation sprints ahead of major regional, national, or international WSDC/BP/AP tournaments.',
    points: [
      'Custom motion prep & case-building labs',
      'Simulated rounds with rubric scoring',
      'Available in Basic, Pro & Elite tiers',
    ],
  },
  {
    tag: 'MODEL 03',
    title: 'Moderated Equity & Judging',
    detail:
      'Bring Eldr’s experienced parliamentary & school equity officers to adjudicate your inter-school fest or calibrate your student judges.',
    points: [
      'Experienced CAP & equity panels',
      'Structured judge training workshops',
      'Zero-friction online or on-campus support',
    ],
  },
];

export function SchoolsPage({ onOpenDemo }: SchoolsPageProps) {
  return (
    <div>
      <section className="bg-navy-circular pt-28 pb-16 text-white sm:pt-32 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-[11px] font-medium tracking-[0.18em] uppercase">
            <Building2 className="h-3.5 w-3.5" />
            12+ Partner Schools &amp; Collabs
          </div>
          <h1 className="font-display mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            eldr. for Schools
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Partnership programmes for schools that want a debate culture of their
            own—combining competitive rigour with safe, moderated rooms.
          </p>

          <button
            type="button"
            onClick={() => onOpenDemo('School Partnership (eldr. for Schools)')}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-xs font-bold tracking-wider text-[#05070D] uppercase transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            Partner with us
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="bg-[#F4F7FC] py-16 text-[#05070D] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Real In-School Workshop Visuals */}
          <div className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="relative h-64 overflow-hidden rounded-2xl border border-[#0B1739]/15 bg-[#05070D]">
              <img
                src="/assets/photos/school-workshop.jpg"
                alt="School students collaborating during an Eldr argumentation workshop"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/80 via-transparent to-transparent" />
              <p className="font-mono-tech absolute bottom-4 left-4 text-[11px] font-semibold tracking-wider text-white uppercase">
                In-School Argumentation Modules
              </p>
            </div>
            <div className="relative h-64 overflow-hidden rounded-2xl border border-[#0B1739]/15 bg-[#05070D]">
              <img
                src="/assets/photos/coach-session.jpg"
                alt="Eldr trainer mentoring a school cohort"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/80 via-transparent to-transparent" />
              <p className="font-mono-tech absolute bottom-4 left-4 text-[11px] font-semibold tracking-wider text-white uppercase">
                Interactive Cohort &amp; Faculty Sessions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SCHOOL_MODELS.map((m) => (
              <div
                key={m.title}
                className="flex flex-col justify-between rounded-2xl border border-[#0B1739]/15 bg-white p-6 shadow-sm"
              >
                <div>
                  <span className="font-mono-tech rounded-full bg-[#0B1739] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                    {m.tag}
                  </span>
                  <h2 className="font-display mt-4 text-xl font-bold">{m.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/75">
                    {m.detail}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[#0B1739]/10 pt-4">
                    {m.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-xs text-[#0B1739]/85"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B1739]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDemo(`School Partnership — ${m.title}`)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#05070D] uppercase hover:gap-2.5 cursor-pointer"
                >
                  Request school proposal
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center gap-3 rounded-2xl border border-[#0B1739]/15 bg-white p-6">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[#0B1739]" />
            <p className="text-sm text-[#0B1739]/85">
              <strong>Direct Institutional Desk:</strong> Reach us at{' '}
              <a
                href="mailto:eldr.debate@gmail.com"
                className="font-bold underline underline-offset-4"
              >
                eldr.debate@gmail.com
              </a>{' '}
              or WhatsApp{' '}
              <a
                href="https://wa.me/919661063981"
                target="_blank"
                rel="noreferrer"
                className="font-bold underline underline-offset-4"
              >
                +91 96610 63981
              </a>{' '}
              for custom school schedules and fee structures.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
