import { ChevronDown, MessageSquareQuote, Shield, Users } from 'lucide-react';
import Image from 'next/image';
import { BATCH_STEPS } from '@/data/eldrData';
import { getCoaches, getFaqs, getTestimonials } from '@/lib/content';
import { Container, Eyebrow } from '../ui';

export async function BatchSafetySection() {
  const [coaches, faqs, testimonials] = await Promise.all([getCoaches(), getFaqs(), getTestimonials()]);
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <ol className="space-y-4 lg:col-span-6">
            {BATCH_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex items-start gap-4 rounded-2xl border border-navy-900/12 bg-ice p-5 transition-colors hover:border-navy-900/30"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-mono text-sm font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <h2 className="text-lg font-bold">{item.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-navy-900/75">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="relative flex min-h-65 flex-col justify-between overflow-hidden rounded-2xl border border-navy-900/20 bg-ink text-white shadow-lg">
              <Image
                src="/assets/photos/coach-session.jpg"
                alt="eldr. mentor leading a live debate workshop"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink via-navy-900/55 to-ink/30" />
              <div className="relative z-10 flex items-center justify-between p-6">
                <span className="rounded-full border border-white/25 bg-ink/70 px-3 py-1 font-mono text-[11px] tracking-[0.18em] uppercase backdrop-blur-sm">
                  Live cohort room · Max 8
                </span>
                <Image src="/assets/logo-mark-white.png" alt="" width={1035} height={1079} className="h-9 w-auto" />
              </div>
              <div className="relative z-10 p-6 pt-16">
                <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">THINK. SPEAK. REPEAT!</p>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/85">
                  Interactive live rooms where every student speaks every session — no muted
                  webcams, no passive lectures, and constructive written feedback.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-navy-900/12 bg-ice p-5">
              <Eyebrow>
                <Users className="h-4 w-4" /> Who teaches
              </Eyebrow>
              <p className="mt-2 text-sm leading-relaxed text-ink/85">
                In-house trainers with ABP experience, WSDC judging, AWGMDC and ESL titles, and an
                AWGMDC 2026 Open semi-final.
              </p>
            </div>

            <div className="rounded-2xl border border-blue/25 bg-blue-25 p-5">
              <Eyebrow className="text-ink">
                <Shield className="h-4 w-4" /> Safe rooms · Parent guarantee
              </Eyebrow>
              <p className="mt-2 text-sm leading-relaxed text-ink/85">
                Every class has a moderator: experienced equity officers from parliamentary and
                schools tournaments.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-20">
          <Eyebrow>
            <Users className="h-4 w-4" /> eldr. Debate Team 2026–27
          </Eyebrow>
          <h2 className="mt-1.5 text-3xl font-bold tracking-tight">Meet the Coaches</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {coaches.map((coach) => (
              <article key={coach.name} className="rounded-2xl border border-navy-900/12 bg-ice p-6">
                <span className="inline-block rounded-full bg-navy-900 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                  {coach.role}
                </span>
                <h3 className="mt-3 text-xl font-bold">{coach.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-900/80">{coach.bio}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <Eyebrow>
            <MessageSquareQuote className="h-4 w-4" /> Parent voices
          </Eyebrow>
          <h2 className="mt-1.5 text-3xl font-bold tracking-tight">Why parents trust eldr.</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {testimonials.map((v) => (
              <figure key={v.parent} className="flex flex-col justify-between rounded-2xl border border-navy-900/12 bg-ice p-6">
                <blockquote className="text-base leading-relaxed text-ink/90">&ldquo;{v.quote}&rdquo;</blockquote>
                <figcaption className="mt-4 border-t border-navy-900/10 pt-3">
                  <p className="text-sm font-bold">{v.parent}</p>
                  <p className="font-mono text-xs text-navy-900/70">{v.location}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div id="faq" className="mt-16 scroll-mt-28 rounded-2xl border border-navy-900/12 bg-ice p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">Questions parents ask us</h2>
          <div className="mt-5 divide-y divide-navy-900/12">
            {faqs.map((faq, i) => (
              <details key={faq.question} open={i === 0} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-navy-900/80 sm:text-base">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
