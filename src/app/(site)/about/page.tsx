import { ArrowRight, Globe2, Sparkles, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { DemoButton } from '@/components/demo/DemoButton';
import { buttonStyles, Container, Eyebrow, PageHero } from '@/components/ui';
import { WHAT_WE_DO } from '@/data/eldrData';
import { getCoaches } from '@/lib/content';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'About Us & Our Coaches',
  description:
    'Founded in 2024 by Siddhant Gautam, eldr. nurtures confident thinkers through debate. Meet our coaches and learn how we teach real thinking instead of scripted speeches.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const coaches = await getCoaches();
  return (
    <>
      <PageHero
        eyebrow="Who we are · Founded 2024"
        title="Nurturing confident thinkers through debate."
        description="At eldr. debate organisation, we help students build confidence, sharpen reasoning and express ideas clearly — moving beyond scripted speeches to real intellectual agility."
        aside={
          <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-ink shadow-2xl">
            <div className="relative h-72 sm:h-80">
              <Image
                src="/assets/photos/auditorium.jpg"
                alt="International debate championship hall"
                fill
                priority
                sizes="(min-width: 1024px) 460px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-ink via-transparent to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-[0.18em] text-white/85 uppercase">
                1000+ students · 7 countries
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] backdrop-blur-sm">
                WSDC · BP · AP
              </span>
            </div>
          </div>
        }
      >
        <DemoButton variant="solid-light" interest="Not sure yet — please advise">
          Book a free demo
          <ArrowRight className="h-4 w-4" />
        </DemoButton>
        <Link href="/how-it-works" className={buttonStyles('outline-light')}>
          Safe rooms &amp; batch flow
        </Link>
      </PageHero>

      <section className="py-16 sm:py-24">
        <Container>
          <p className="eyebrow center">
            <Users className="mr-1.5 inline h-4 w-4 align-[-2px]" /> Meet the team
          </p>
          <h2 className="h-display fs-56 center balance">eldr. Debate Team 2026–27</h2>

          <ul className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {coaches.map((coach) => (
              <li key={coach.name} className="coach reveal">
                <div className="coach__photo">
                  {coach.photo ? (
                    <Image src={coach.photo} alt="" fill sizes="96px" />
                  ) : (
                    <span aria-hidden="true">
                      {coach.name
                        .split(/\s+/)
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                  )}
                </div>
                <h3 className="coach__name">{coach.name}</h3>
                <p className="coach__role">{coach.role}</p>
                <p className="coach__bio">{coach.bio}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl bg-navy-900 p-8 text-white lg:col-span-7">
              <div>
                <Eyebrow tone="dark">
                  <Globe2 className="h-3.5 w-3.5" /> Our work · Flagship initiative
                </Eyebrow>
                <h3 className="mt-3 text-3xl font-bold">The eldr. MasterClass</h3>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-white/80">
                  A 2-day MasterClass with 100+ participants from 7 countries — bringing
                  accessible, high-calibre debate training to students across borders.
                </p>
              </div>
              <Link href="/blog/eldr-masterclass-7-countries" className={buttonStyles('solid-light', 'mt-8 self-start')}>
                Read the MasterClass recap
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-navy-900/15 bg-white lg:col-span-5">
              <div className="relative h-48">
                <Image
                  src="/assets/photos/school-workshop.jpg"
                  alt="School outreach workshop"
                  fill
                  sizes="(min-width: 1024px) 460px, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6">
                <Eyebrow>
                  <Sparkles className="h-3.5 w-3.5" /> School outreach
                </Eyebrow>
                <h3 className="mt-1.5 text-2xl font-bold">Bringing debate directly to schools.</h3>
                <Link
                  href="/schools"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:gap-3"
                >
                  Explore eldr. for Schools <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {WHAT_WE_DO.map((item) => (
              <div key={item.tag} className="rounded-2xl border border-navy-900/12 bg-white p-6">
                <Eyebrow>{item.tag}</Eyebrow>
                <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-900/75">{item.detail}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
