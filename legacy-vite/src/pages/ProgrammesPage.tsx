import { CalendarClock, Printer } from 'lucide-react';
import { BatchFinder } from '../components/BatchFinder';
import { ProgrammesSection } from '../components/ProgrammesSection';

interface ProgrammesPageProps {
  onOpenDemo: (preselected?: string) => void;
}

const FORMAT_EXPLAINER = [
  {
    code: 'WSDC',
    name: 'World Schools Debating Championship',
    detail:
      '3-on-3 school format combining prepared and impromptu motions, 8-minute speeches, 4-minute reply speeches, and Points of Information (POIs).',
  },
  {
    code: 'BP',
    name: 'British Parliamentary',
    detail:
      '2-on-2 four-team format used at Oxford, Cambridge, and Harvard Invitationals. Builds rapid adaptability, comparative weighing, and extension strategy.',
  },
  {
    code: 'AP',
    name: 'Asian Parliamentary',
    detail:
      '3-on-3 rapid-rebuttal format emphasizing team-line consistency, clash resolution, and high-energy delivery across regional circuits.',
  },
];

const SCHEDULE_SLOTS = [
  {
    track: 'Junior Batch (Grades 5–8)',
    slots: ['Tue & Thu · 6:00 PM IST', 'Sat & Sun · 11:00 AM IST'],
    cap: 'Max 8 Students · Moderator in Room',
  },
  {
    track: 'Senior Batch (Grades 9–12)',
    slots: ['Wed & Fri · 7:00 PM IST', 'Sat & Sun · 4:00 PM IST'],
    cap: 'Max 8 Students · Competitive Sparring',
  },
  {
    track: 'General Awareness (Siddhant)',
    slots: ['2 Live Classes / Month', 'Monthly Evening Trivia'],
    cap: 'Current Affairs · Static GK · Matter Files',
  },
];

export function ProgrammesPage({ onOpenDemo }: ProgrammesPageProps) {
  return (
    <div>
      {/* Page Header */}
      <section className="bg-navy-circular pt-28 pb-16 text-white sm:pt-32 sm:pb-20">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-end sm:px-6">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.22em] text-white/60 uppercase">
              Curriculum · Grades 5–12
            </p>
            <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Programmes &amp; Formats
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
              Every batch is capped at 8 students and supervised by an experienced equity
              moderator—so your child gets real speaking time every week.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-white/20 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Save 2027 Brochure (PDF)
          </button>
        </div>
      </section>

      <ProgrammesSection onOpenDemo={onOpenDemo} />

      {/* 30-Second Batch Finder + Weekly Schedule Preview */}
      <section className="border-t border-[#0B1739]/10 bg-[#F4F7FC] py-16 text-[#05070D]">
        <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
          <BatchFinder onOpenDemo={onOpenDemo} />

          {/* Live Weekly Schedule Preview */}
          <div className="rounded-xl border border-[#0B1739] bg-white p-6 shadow-editorial-sm sm:p-8">
            <div className="flex items-center gap-2 text-[#0B1739]">
              <CalendarClock className="h-4 w-4" />
              <span className="font-mono-tech text-[10px] font-bold tracking-[0.2em] uppercase">
                2027 Cohort Timings · Weekday &amp; Weekend Options
              </span>
            </div>
            <h2 className="font-display mt-1.5 text-2xl font-bold">
              Live Weekly Schedule Preview
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {SCHEDULE_SLOTS.map((s) => (
                <div
                  key={s.track}
                  className="rounded-xl border border-[#0B1739]/15 bg-[#F4F7FC] p-5"
                >
                  <p className="font-display text-base font-bold text-[#05070D]">
                    {s.track}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs font-semibold text-[#0B1739]">
                    {s.slots.map((slot) => (
                      <li key={slot}>• {slot}</li>
                    ))}
                  </ul>
                  <p className="font-mono-tech mt-3 text-[10px] text-[#0B1739]/65 uppercase">
                    {s.cap}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Workshops & Competitions Visual Showcase */}
      <section className="border-t border-[#0B1739]/10 bg-white py-16 text-[#05070D]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-2">
          <article className="group overflow-hidden rounded-xl border border-[#0B1739] bg-[#F4F7FC] shadow-editorial-sm">
            <div className="relative h-56 overflow-hidden bg-[#05070D]">
              <img
                src="/assets/photos/coach-session.jpg"
                alt="Eldr online and offline debate workshops"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="font-mono-tech absolute top-4 left-4 rounded-md bg-[#05070D]/85 px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                Online &amp; Offline
              </span>
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold">Workshops</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/80">
                Apart from batch-based classes, Eldr conducts accessible debate workshops
                throughout the year—both online and offline, including in-school
                sessions—covering basic foundations to high-level competitive concepts.
              </p>
            </div>
          </article>

          <article className="group overflow-hidden rounded-xl border border-[#0B1739] bg-[#F4F7FC] shadow-editorial-sm">
            <div className="relative h-56 overflow-hidden bg-[#05070D]">
              <img
                src="/assets/photos/students-columns.jpg"
                alt="Eldr students competing at international debate tournaments"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="font-mono-tech absolute top-4 left-4 rounded-md bg-[#0B1739]/90 px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                School &amp; Open Circuits
              </span>
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold">Competitions</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/80">
                We make sure our students actively compete in recognized national and
                international tournaments across WSDC, BP, AP, and conventional formats—not
                just train passively.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Format Explainer for Parents */}
      <section className="border-t border-[#0B1739]/10 bg-[#F4F7FC] py-16 text-[#05070D] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-mono-tech text-[11px] tracking-[0.2em] text-[#0B1739]/60 uppercase">
            Parent Guide to Debate Formats
          </p>
          <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight">
            What do WSDC, BP &amp; AP mean?
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FORMAT_EXPLAINER.map((f) => (
              <div
                key={f.code}
                className="rounded-xl border border-[#0B1739] bg-white p-6 shadow-editorial-sm"
              >
                <span className="font-mono-tech inline-block rounded-md bg-[#05070D] px-3 py-1 text-xs font-bold text-white">
                  {f.code}
                </span>
                <h3 className="font-display mt-4 text-lg font-bold">{f.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/80">
                  {f.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
