import { ChevronDown, Shield, Users, MessageSquareQuote } from 'lucide-react';
import { useState } from 'react';
import { BATCH_STEPS, COACHES, FAQS, PARENT_VOICES } from '../data/eldrData';

export function BatchSafetySection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="how-it-works" className="bg-[#ECEFF5] py-16 text-[#05070D] sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Banner */}
        <div className="rounded-2xl bg-[#0B1739] px-6 py-6 text-white shadow-lg sm:px-8">
          <p className="font-mono-tech text-[11px] tracking-[0.2em] text-white/60 uppercase">
            Simple, Transparent Process
          </p>
          <h2 className="font-display mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            How a Batch Works
          </h2>
        </div>

        {/* 2-Column Layout matching PDF */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 01 - 04 Steps */}
          <div className="space-y-4 lg:col-span-6">
            {BATCH_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 rounded-2xl border border-[#0B1739]/12 bg-[#F4F7FC] p-5 transition-colors hover:border-[#0B1739]/30"
              >
                <span className="font-mono-tech flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#05070D] text-sm font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#05070D]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#0B1739]/75">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Classroom Visual + Who Teaches + Safe Rooms */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {/* Real Class / Workshop Photo Card (from eldr.co.in) */}
            <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-[#0B1739]/20 bg-[#05070D] text-white shadow-lg">
              <img
                src="/assets/photos/coach-session.jpg"
                alt="eldr. mentor leading a live debate workshop"
                className="absolute inset-0 h-full w-full object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05070D] via-[#0B1739]/55 to-[#05070D]/30" />

              <div className="relative z-10 flex items-center justify-between p-6">
                <span className="font-mono-tech rounded-full border border-white/25 bg-[#05070D]/70 px-3 py-1 text-[10px] tracking-[0.18em] uppercase backdrop-blur-sm">
                  Live Cohort Room · Max 8
                </span>
                <img
                  src="/assets/logo-mark-white.png"
                  alt="eldr. mark"
                  className="h-9 w-auto object-contain"
                />
              </div>

              <div className="relative z-10 p-6 pt-16">
                <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  THINK. SPEAK. REPEAT!
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/85">
                  Interactive live rooms where every student speaks every session—no
                  muted webcams, no passive lectures, and constructive written feedback.
                </p>
              </div>
            </div>

            {/* Who Teaches */}
            <div className="rounded-2xl border border-[#0B1739]/12 bg-[#F4F7FC] p-5">
              <div className="flex items-center gap-2 text-[#0B1739]">
                <Users className="h-4 w-4" />
                <span className="font-mono-tech text-[11px] font-bold tracking-[0.18em] uppercase">
                  Who Teaches
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#05070D]/85">
                In-house trainers with ABP experience, WSDC judging, AWGMDC and ESL
                titles, and an AWGMDC 2026 Open semi-final.
              </p>
            </div>

            {/* Safe Rooms */}
            <div className="rounded-2xl border-2 border-[#0B1739] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-[#05070D]">
                <Shield className="h-4 w-4 text-[#0B1739]" />
                <span className="font-mono-tech text-[11px] font-bold tracking-[0.18em] uppercase">
                  Safe Rooms · Parent Guarantee
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#05070D]/85">
                Every class has a moderator: experienced equity officers from
                parliamentary and schools tournaments.
              </p>
            </div>
          </div>
        </div>

        {/* Meet the Team 2026-27 (from eldr.co.in/about-us) */}
        <div className="mt-20">
          <div className="flex items-center gap-2 text-[#0B1739]">
            <Users className="h-4 w-4" />
            <span className="font-mono-tech text-[11px] font-bold tracking-[0.2em] uppercase">
              eldr. Debate Team 2026–27
            </span>
          </div>
          <h3 className="font-display mt-1.5 text-3xl font-bold tracking-tight">
            Meet the Coaches
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {COACHES.map((coach) => (
              <article
                key={coach.name}
                className="rounded-2xl border border-[#0B1739]/12 bg-[#F4F7FC] p-6"
              >
                <span className="font-mono-tech inline-block rounded-full bg-[#0B1739] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
                  {coach.role}
                </span>
                <h4 className="font-display mt-3 text-xl font-bold text-[#05070D]">
                  {coach.name}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#0B1739]/80">
                  {coach.bio}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Parent Voices */}
        <div className="mt-16">
          <div className="flex items-center gap-2 text-[#0B1739]">
            <MessageSquareQuote className="h-4 w-4" />
            <span className="font-mono-tech text-[11px] font-bold tracking-[0.2em] uppercase">
              Parent Voices · Verified from eldr.co.in
            </span>
          </div>
          <h3 className="font-display mt-1.5 text-3xl font-bold tracking-tight">
            Why parents trust eldr.
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {PARENT_VOICES.map((v) => (
              <blockquote
                key={v.parent}
                className="flex flex-col justify-between rounded-2xl border border-[#0B1739]/12 bg-[#F4F7FC] p-6"
              >
                <p className="text-sm leading-relaxed text-[#05070D]/90">
                  &ldquo;{v.quote}&rdquo;
                </p>
                <footer className="mt-4 border-t border-[#0B1739]/10 pt-3">
                  <p className="text-xs font-bold text-[#05070D]">{v.parent}</p>
                  <p className="font-mono-tech text-[11px] text-[#0B1739]/65">
                    {v.location}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Parent FAQ */}
        <div className="mt-16 rounded-2xl border border-[#0B1739]/12 bg-[#F4F7FC] p-6 sm:p-8">
          <h3 className="font-display text-2xl font-bold tracking-tight">
            Questions Parents Ask Us
          </h3>
          <div className="mt-5 divide-y divide-[#0B1739]/12">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={faq.question} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 text-left font-semibold text-[#05070D] cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#0B1739]/80">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
