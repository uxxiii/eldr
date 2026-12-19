import { ArrowRight, Building2, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { DemoButton } from '@/components/demo/DemoButton';
import { Container, PageHero } from '@/components/ui';
import { SCHOOL_MODELS } from '@/data/eldrData';
import { SITE, whatsappLink } from '@/lib/site';

export const metadata: Metadata = {
  title: 'eldr. for Schools — Debate Society, Bootcamps & Judging',
  description:
    'Partner with eldr. to set up a school debate society, run pre-tournament bootcamps, or bring experienced adjudicators and equity officers to your inter-school events.',
  alternates: { canonical: '/schools' },
};

const PHOTOS = [
  {
    src: '/assets/photos/school-workshop.jpg',
    alt: 'School students collaborating during an Eldr argumentation workshop',
    caption: 'In-school argumentation modules',
  },
  {
    src: '/assets/photos/coach-session.jpg',
    alt: 'Eldr trainer mentoring a school cohort',
    caption: 'Interactive cohort & faculty sessions',
  },
];

export default function SchoolsPage() {
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Building2 className="h-3.5 w-3.5" /> School partnerships
          </>
        }
        title="eldr. for Schools"
        description="Partnership programmes for schools that want a debate culture of their own — combining competitive rigour with safe, moderated rooms."
      >
        <DemoButton variant="solid-light" interest="School Partnership">
          Partner with us
          <ArrowRight className="h-4 w-4" />
        </DemoButton>
      </PageHero>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {PHOTOS.map((p) => (
              <div key={p.src} className="relative h-64 overflow-hidden rounded-2xl border border-navy-900/15 bg-ink">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-transparent to-transparent" />
                <p className="absolute bottom-4 left-4 font-mono text-xs font-semibold tracking-wider text-white uppercase">
                  {p.caption}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SCHOOL_MODELS.map((m) => (
              <article key={m.title} className="flex flex-col justify-between rounded-2xl border border-navy-900/15 bg-white p-6 shadow-sm">
                <div>
                  <span className="rounded-full bg-navy-900 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                    {m.tag}
                  </span>
                  <h2 className="mt-4 text-xl font-bold">{m.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy-900/75">{m.detail}</p>
                  <ul className="mt-4 space-y-2 border-t border-navy-900/10 pt-4">
                    {m.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-navy-900/85">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <DemoButton interest={`School Partnership — ${m.title}`} variant="text" className="mt-6 self-start">
                  Request a proposal
                  <ArrowRight className="h-3.5 w-3.5" />
                </DemoButton>
              </article>
            ))}
          </div>

          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-navy-900/15 bg-white p-6">
            <ShieldCheck className="h-6 w-6 shrink-0 text-navy-900" />
            <p className="text-base text-navy-900/85">
              <strong>School enquiries:</strong> email{' '}
              <a href={`mailto:${SITE.email}`} className="font-bold underline underline-offset-4">
                {SITE.email}
              </a>{' '}
              or WhatsApp{' '}
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">
                {SITE.phoneDisplay}
              </a>{' '}
              for custom schedules and fee structures.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
