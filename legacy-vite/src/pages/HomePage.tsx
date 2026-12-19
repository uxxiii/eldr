import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { PARENT_VOICES } from '../data/eldrData';

interface HomePageProps {
  isNight: boolean;
  onOpenDemo: (preselected?: string) => void;
}

const SHOWCASE_ITEMS = [
  {
    num: '01',
    title: 'Global Circuits & Ivy League Stages',
    subtitle: 'Harvard DAIS · LSE pre-WSDC · Vietnam International',
    description:
      'Students from beginner batches step onto international stages—earning Top-5 speaker awards and breaking into elimination rounds.',
    image: '/assets/photos/students-columns.jpg',
    to: '/results',
    cta: 'Explore student results',
  },
  {
    num: '02',
    title: 'Live Equity-Moderated Cohorts',
    subtitle: 'Max 8 Students · Moderator in Every Room',
    description:
      'Every live online room has an experienced equity officer moderating turns, ensuring shy speakers find their voice safely.',
    image: '/assets/photos/coach-session.jpg',
    to: '/how-it-works',
    cta: 'See how a batch works',
  },
  {
    num: '03',
    title: 'In-School Debate Societies',
    subtitle: 'Curriculum Integration · Argumentation Modules',
    description:
      'We partner directly with schools to run structured workshops, train school teams, and build lasting debate cultures.',
    image: '/assets/photos/school-workshop.jpg',
    to: '/schools',
    cta: 'Explore eldr. for Schools',
  },
  {
    num: '04',
    title: 'National Podium Finishes',
    subtitle: 'Indian Debating League · ISDS · SRCC Gambit',
    description:
      'Consistent state team selections, Best Speaker awards, and breaking teams across India’s top school and collegiate circuits.',
    image: '/assets/photos/trophy-hall.jpg',
    to: '/blog',
    cta: 'Read tournament dispatches',
  },
];

const DIRECTORY_ROWS = [
  {
    num: '01',
    title: 'Programmes & Formats',
    meta: 'Junior (5–8) · Senior (9–12) · Bootcamps · General Awareness',
    to: '/programmes',
  },
  {
    num: '02',
    title: 'Achievements & Our Journey',
    meta: 'LSE pre-WSDC · Harvard DAIS · IDL 2025 · WSC Kanpur',
    to: '/results',
  },
  {
    num: '03',
    title: 'Meet the Team & Safe Rooms',
    meta: 'Siddhant Gautam · Abhijit Kartikeya · Lui Paikray · Equity Officers',
    to: '/about',
  },
  {
    num: '04',
    title: 'eldr. for Schools',
    meta: 'Curriculum Integration · Workshops · Judge Calibration',
    to: '/schools',
  },
];

export function HomePage({ isNight, onOpenDemo }: HomePageProps) {
  const [activeShowcase, setActiveShowcase] = useState(0);
  const current = SHOWCASE_ITEMS[activeShowcase];

  const PARTNER_SCHOOLS = [
    'Partner School 01 · Delhi NCR',
    'Partner School 02 · Gurgaon',
    'Partner School 03 · Odisha',
    'Harvard DAIS Circuit',
    'IDL State Teams',
    'WSC Global Rounds',
  ];

  return (
    <>
      <HeroSection isNight={isNight} onOpenDemo={() => onOpenDemo()} />

      {/* Partner Schools & Circuits Strip */}
      <div className="border-b border-[#0B1739]/12 bg-[#05070D] py-4 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span className="font-mono-tech text-[10px] font-bold tracking-[0.22em] text-white/50 uppercase">
            Collabs &amp; Circuits
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {PARTNER_SCHOOLS.map((school) => (
              <span
                key={school}
                className="font-mono-tech rounded-md border border-white/15 bg-white/5 px-3 py-1 text-[10px] tracking-wider text-white/80 uppercase"
              >
                {school}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Split Photo Showcase (Replaces Bento Grid) */}
      <section className="bg-[#ECEFF5] py-20 text-[#05070D] sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 border-b border-[#0B1739]/15 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[#0B1739]/60 uppercase">
                About Eldr Debate Organisation
              </p>
              <h2 className="font-display mt-2.5 text-4xl leading-[1.03] font-bold tracking-tight sm:text-5xl">
                There is more in YOU than you think.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#0B1739]/75 sm:text-base">
                We empower students to think critically and speak confidently through
                structured debate—never forcing scripted answers, always capping live
                batches at 8 students.
              </p>
              <Link
                to="/about"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#05070D] uppercase underline underline-offset-4 hover:text-[#132352]"
              >
                Read our full story &amp; meet the coaches
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Interactive Split Showcase: Left Selector List + Right Clean 16:10 Frame */}
          <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="divide-y divide-[#0B1739]/15 border-y border-[#0B1739]/15 lg:col-span-5">
              {SHOWCASE_ITEMS.map((item, idx) => {
                const isActive = idx === activeShowcase;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => setActiveShowcase(idx)}
                    className={`w-full py-5 text-left transition-all cursor-pointer ${
                      isActive ? 'pl-3' : 'opacity-60 hover:opacity-95'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono-tech text-[11px] font-bold text-[#0B1739]">
                        {item.num}
                      </span>
                      <span className="font-display flex-1 text-lg font-bold text-[#05070D]">
                        {item.title}
                      </span>
                    </div>
                    {isActive && (
                      <div className="mt-2 pl-7">
                        <p className="text-xs leading-relaxed text-[#0B1739]/80">
                          {item.description}
                        </p>
                        <Link
                          to={item.to}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#05070D] uppercase underline underline-offset-4"
                        >
                          {item.cta}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-[#0B1739]/15 bg-[#05070D] shadow-[0_24px_60px_rgba(11,23,57,0.14)]">
                <img
                  src={current.image}
                  alt={current.title}
                  className="aspect-[16/10] w-full object-cover object-center transition-all duration-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#070E24] px-6 py-4 text-white">
                  <span className="font-mono-tech text-[10px] tracking-[0.2em] text-white/70 uppercase">
                    {current.num} · {current.subtitle}
                  </span>
                  <Link
                    to={current.to}
                    className="inline-flex items-center gap-1 text-xs font-bold text-white hover:underline"
                  >
                    View page <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Typographic Multi-Page Directory (No Boxed Grid) */}
          <div className="mt-20">
            <p className="font-mono-tech text-[10px] font-bold tracking-[0.22em] text-[#0B1739]/60 uppercase">
              Explore eldr.
            </p>
            <div className="mt-4 divide-y divide-[#0B1739]/15 border-y border-[#0B1739]/15">
              {DIRECTORY_ROWS.map((row) => (
                <Link
                  key={row.to}
                  to={row.to}
                  className="group flex flex-col justify-between gap-2 py-5 transition-all hover:pl-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono-tech text-xs font-bold text-[#0B1739]/55">
                      {row.num}
                    </span>
                    <span className="font-display text-xl font-bold text-[#05070D] sm:text-2xl">
                      {row.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 pl-8 sm:pl-0">
                    <span className="text-xs text-[#0B1739]/70">{row.meta}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#05070D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Parent Testimonials Section on Home */}
      <section className="bg-grid-editorial border-t border-[#0B1739]/12 bg-[#E6EAF2] py-20 text-[#05070D]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono-tech text-[10px] font-bold tracking-[0.22em] text-[#0B1739]/60 uppercase">
                Parent Testimonials · eldr.co.in
              </span>
              <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
                What Parents Say About eldr.
              </h2>
            </div>

            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0B1739] uppercase hover:underline"
            >
              Meet the coaches &amp; safety standards
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PARENT_VOICES.map((item) => (
              <blockquote
                key={item.parent}
                className="flex flex-col justify-between rounded-xl border border-[#0B1739]/20 bg-white p-8 shadow-sm"
              >
                <p className="text-sm leading-relaxed text-[#05070D]/90 sm:text-base">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-6 border-t border-[#0B1739]/12 pt-4">
                  <p className="font-display text-base font-bold text-[#05070D]">
                    {item.parent}
                  </p>
                  <p className="font-mono-tech text-[11px] text-[#0B1739]/65">
                    {item.location}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
