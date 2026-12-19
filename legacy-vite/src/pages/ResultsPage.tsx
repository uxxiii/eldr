import { ResultsJourneySection } from '../components/ResultsJourneySection';

export function ResultsPage() {
  return (
    <div>
      <section className="border-b border-[#0B1739]/10 bg-[#ECEFF5] pt-28 pb-14 text-[#05070D] sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#0B1739]/60 uppercase">
            Our Wins · National &amp; International
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Celebrating trophies and the students who earn them.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#0B1739]/75 sm:text-base">
            “Beware of the dreamers of the day, for they might work on their dreams with
            their eyes open.” — Consistent breaks and speaker awards across school and
            university-hosted invitationals.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#0B1739]/15 bg-[#F4F7FC] p-5">
              <p className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#0B1739]/60 uppercase">
                Community Impact
              </p>
              <p className="mt-1.5 text-sm text-[#05070D]/85">
                Partnered with schools to introduce structured debate programs, engaging
                hundreds of young voices in critical thinking.
              </p>
            </div>
            <div className="rounded-2xl border border-[#0B1739]/15 bg-[#F4F7FC] p-5">
              <p className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#0B1739]/60 uppercase">
                Our Mission
              </p>
              <p className="mt-1.5 text-sm text-[#05070D]/85">
                We empower students to build confidence, sharpen reasoning, and express
                ideas clearly on any stage.
              </p>
            </div>
          </div>
        </div>
      </section>

      <ResultsJourneySection />
    </div>
  );
}
