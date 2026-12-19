import { BatchSafetySection } from '../components/BatchSafetySection';

export function HowItWorksPage() {
  return (
    <div>
      <section className="bg-navy-circular pt-28 pb-16 text-white sm:pt-32 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-mono-tech text-[11px] tracking-[0.22em] text-white/60 uppercase">
            For Parents &amp; Students
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            How a Batch Works &amp; Safe Rooms
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            From your free diagnostic demo to weekly moderated sessions—see exactly how
            we keep classes small, structured, and safe.
          </p>
        </div>
      </section>

      <BatchSafetySection />
    </div>
  );
}
