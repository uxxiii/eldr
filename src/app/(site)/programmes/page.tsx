import { CalendarClock } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { DemoButton } from '@/components/demo/DemoButton';
import { BatchFinder } from '@/components/programmes/BatchFinder';
import { ProgrammesSection } from '@/components/programmes/ProgrammesSection';
import { Container, Eyebrow, JsonLd, PageHero } from '@/components/ui';
import { FORMAT_EXPLAINER } from '@/data/eldrData';
import { getProgrammes, getScheduleSlots, type Programme } from '@/lib/content';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Programmes — Junior, Senior, Bootcamps & General Awareness',
  description:
    'Online debate programmes for Grades 5–12: Junior Batch (5–8), Senior Batch (9–12), tournament bootcamps and General Awareness. WSDC, BP and AP formats, max 8 students per batch.',
  alternates: { canonical: '/programmes' },
};

export const revalidate = 3600;

const coursesLd = (programmes: Programme[]) => ({
  '@context': 'https://schema.org',
  '@graph': programmes.map((p) => ({
    '@type': 'Course',
    name: p.title,
    description: p.description,
    url: `${SITE.url}/programmes#${p.id}`,
    provider: { '@type': 'EducationalOrganization', name: SITE.legalName, sameAs: SITE.url },
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
  })),
});

const SHOWCASE = [
  {
    title: 'Workshops',
    badge: 'Online & offline',
    image: '/assets/photos/coach-session.jpg',
    alt: 'Eldr online and offline debate workshops',
    text: 'Apart from batch-based classes, eldr. runs debate workshops throughout the year — online and offline, including in-school sessions — from basic foundations to advanced competitive concepts.',
  },
  {
    title: 'Competitions',
    badge: 'School & open circuits',
    image: '/assets/photos/students-columns.jpg',
    alt: 'Eldr students competing at international debate tournaments',
    text: 'Our students actively compete in recognised national and international tournaments across WSDC, BP, AP and conventional formats — not just train passively.',
  },
];

export default async function ProgrammesPage() {
  const [programmes, scheduleSlots] = await Promise.all([getProgrammes(), getScheduleSlots()]);
  return (
    <>
      <JsonLd data={coursesLd(programmes)} />
      <PageHero
        eyebrow="Curriculum · Grades 5–12"
        title="Programmes & Formats"
        description="Every batch is capped at 8 students and supervised by an experienced equity moderator — so your child gets real speaking time every week."
      >
        <DemoButton variant="solid-light">Book a free demo</DemoButton>
      </PageHero>

      <ProgrammesSection programmes={programmes} />

      <section className="py-16">
        <Container className="space-y-10">
          <BatchFinder />

          <div className="rounded-3xl border border-navy-900/10 bg-white p-6 shadow-editorial-sm sm:p-8">
            <Eyebrow>
              <CalendarClock className="h-4 w-4" /> 2027 cohort timings · Weekday &amp; weekend options
            </Eyebrow>
            <h2 className="mt-1.5 text-2xl font-bold">Weekly schedule</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {scheduleSlots.map((s) => (
                <div key={s.track} className="rounded-xl border border-navy-900/15 bg-ice p-5">
                  <h3 className="text-base font-bold">{s.track}</h3>
                  <ul className="mt-3 space-y-1.5 text-sm font-semibold text-navy-900">
                    {s.slots.map((slot) => (
                      <li key={slot}>• {slot}</li>
                    ))}
                  </ul>
                  <p className="mt-3 font-mono text-[11px] text-navy-900/70 uppercase">{s.cap}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SHOWCASE.map((s) => (
            <article key={s.title} className="group overflow-hidden rounded-3xl border border-navy-900/10 bg-ice shadow-editorial-sm">
              <div className="relative h-56 overflow-hidden bg-ink">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(min-width: 768px) 560px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 rounded-md bg-ink/85 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                  {s.badge}
                </span>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-bold">{s.title}</h2>
                <p className="mt-2 text-base leading-relaxed text-navy-900/80">{s.text}</p>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <section id="formats" className="scroll-mt-28 border-t border-navy-900/10 bg-ice py-16 sm:py-20">
        <Container>
          <Eyebrow>Parent guide to debate formats</Eyebrow>
          <h2 className="mt-1.5 text-3xl font-bold tracking-tight">What do WSDC, BP &amp; AP mean?</h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FORMAT_EXPLAINER.map((f) => (
              <div key={f.code} className="rounded-3xl border border-navy-900/10 bg-white p-6 shadow-editorial-sm">
                <span className="inline-block rounded-md bg-ink px-3 py-1 font-mono text-xs font-bold text-white">{f.code}</span>
                <h3 className="mt-4 text-lg font-bold">{f.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-900/80">{f.detail}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
