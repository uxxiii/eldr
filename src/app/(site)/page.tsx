import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { DemoButton } from '@/components/demo/DemoButton';
import { HomeHero } from '@/components/site/HomeHero';
import { MarqueeToggle } from '@/components/site/MarqueeToggle';
import { getAchievements, getCoaches, getImpactNumbers, getResults, getTestimonials } from '@/lib/content';
import { whatsappLink } from '@/lib/site';

export const revalidate = 3600;

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

const FACTS = [
  { label: 'WHO', value: 'Grades 5–12', sub: 'Junior 5–8 · Senior 9–12' },
  { label: 'WHAT', value: 'WSDC · BP · AP', sub: 'Plus public speaking and general awareness' },
  { label: 'WHERE', value: 'Live online', sub: 'Up to 8 students a batch · Moderated rooms' },
  { label: 'CIRCUITS', value: 'Harvard · IDL', sub: 'Vietnam · WSC, and more' },
];

const CIRCUIT_TILES = [
  ['HARVARD', 'DAIS Circuit'],
  ['HARVARD INDIA', 'Invitationals'],
  ['LSE', 'pre-WSDC'],
  ['INDIAN', 'Debating League'],
  ['ISDS', 'National circuit'],
  ['WSC', 'Global Rounds'],
  ['VIETNAM', 'International rounds'],
  ['TEAM INDIA', 'Selection camps'],
];

const JOURNEY = [
  { title: 'Free demo class', text: 'Book online or on WhatsApp and try a live class. No commitment.' },
  { title: 'Juniors · Grades 5–8', text: 'First speeches, first rebuttals, first wins.' },
  { title: 'Seniors · Grades 9–12', text: 'WSDC, BP and AP, at tournament pace.' },
  { title: 'Circuits', text: 'Harvard, IDL, WSC and national team selection camps.' },
  { title: 'Beyond school', text: 'Former students now debate on the university circuit.' },
];

const CHECKLIST = [
  'Up to 8 students in a batch, so everyone gets speaking time',
  'A moderator in every room',
  'Coaches who still compete on national and international circuits',
  'A clear path from the first speech to national circuits',
];

function Tick() {
  return (
    <span className="tick">
      <svg viewBox="0 0 24 24" fill="none" stroke="#0068CC" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12l5 5 9-10" />
      </svg>
    </span>
  );
}

function QuoteMark() {
  return (
    <svg viewBox="0 0 34 26" aria-hidden="true">
      <path d="M2 26V15C2 6 7 1 14 0l1 4c-4 1-6 4-6 8h6v14zM20 26V15c0-9 5-14 12-15l1 4c-4 1-6 4-6 8h6v14z" fill="#0068CC" />
    </svg>
  );
}

/** "1000+" → count-up attributes; "≤ 8" (no leading number) stays static. */
function countAttrs(value: string) {
  const m = value.match(/^(\D*?)(\d+)(.*)$/);
  if (!m || /[≤<>]/.test(m[1])) return {};
  return { 'data-count': m[2], 'data-prefix': m[1], 'data-suffix': m[3] };
}

/** First sentence (or ~120 chars) of a story, for compact captions. */
function shortStory(s: string) {
  const first = s.split(/(?<=[.!?])\s/)[0];
  return first.length <= 140 ? first : `${first.slice(0, 120).replace(/\s+\S*$/, '')}…`;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export default async function HomePage() {
  const [impact, results, achievements, coaches, testimonials] = await Promise.all([
    getImpactNumbers(),
    getResults(),
    getAchievements(),
    getCoaches(),
    getTestimonials(),
  ]);

  return (
    <>
      <HomeHero />

      {/* Facts bar */}
      <div className="facts-wrap">
        <dl className="facts">
          {FACTS.map((f, i) => (
            <div className="fact" key={f.label}>
              <dt className="fact__label">
                <span>{f.label}</span>
                <span aria-hidden="true">0{i + 1}</span>
              </dt>
              <dd className="fact__value">{f.value}</dd>
              <dd className="fact__sub">{f.sub}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Stats */}
      <section className="stats wrap" aria-label="eldr. in numbers">
        <ul className="stats__grid">
          {impact.map((n, i) => (
            <li key={n.label} className="reveal" style={delay(i * 80)}>
              <p className="stat__num" {...countAttrs(n.value)}>
                {n.value}
              </p>
              <p className="stat__label">{n.label}</p>
              <p className="stat__sub">{n.sub}</p>
            </li>
          ))}
        </ul>
        <p className="trust-line">
          <svg viewBox="0 0 24 24" fill="none" stroke="#0068CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          Parent-trusted standard: every live room is supervised by experienced parliamentary and school equity officers.
        </p>
      </section>

      {/* Circuits showcase */}
      <section className="showcase" id="circuits" aria-labelledby="circuits-title">
        <div className="wrap showcase__head">
          <div>
            <p className="eyebrow">Collabs &amp; circuits</p>
            <h2 className="h-display fs-56 balance" id="circuits-title" style={{ lineHeight: 1.02 }}>
              Where eldr. debaters show up.
            </h2>
          </div>
          <p className="showcase__intro">The tournaments our students compete and break at, and the moments they’ve earned there.</p>
        </div>
        <div className="showcase__rows">
          <MarqueeToggle />
          <div className="marquee" role="region" aria-label="Tournaments and circuits">
            <div className="marquee__track">
              {[0, 1].map((copy) => (
                <ul className="marquee__set" key={copy} aria-hidden={copy === 1 || undefined}>
                  {CIRCUIT_TILES.map(([top, name]) => (
                    <li className="logo-tile" key={top + name}>
                      <span className="logo-tile__top">{top}</span>
                      <span className="logo-tile__name">{name}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
          <div className="marquee" role="region" aria-label="Recent achievements">
            <div className="marquee__track marquee__track--reverse">
              {[0, 1].map((copy) => (
                <ul className="marquee__set" key={copy} aria-hidden={copy === 1 || undefined}>
                  {achievements.map((a) => (
                    <li className="school-tile" key={a.tournament}>
                      <span className="school-tile__top">{a.badge}</span>
                      <span className="school-tile__name">{a.tournament}</span>
                    </li>
                  ))}
                  <li>
                    <Link className="school-tile school-tile--cta" href="/schools" tabIndex={copy === 1 ? -1 : undefined}>
                      <span className="school-tile__top">FOR SCHOOLS</span>
                      <span className="school-tile__name">Your school, next</span>
                    </Link>
                  </li>
                </ul>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="results wrap" id="results" aria-labelledby="results-title">
        <h2 className="h-display fs-76 center results__title" id="results-title">
          The results speak. Loudly.
        </h2>
        <svg className="squiggle" viewBox="0 0 1120 24" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 12 Q35 0 70 12 T140 12 T210 12 T280 12 T350 12 T420 12 T490 12 T560 12 T630 12 T700 12 T770 12 T840 12 T910 12 T980 12 T1050 12 T1120 12"
            fill="none"
            stroke="#B9D7F5"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ul className="results__grid">
          {results.slice(0, 4).map((r, i) => (
            <li key={r.event} className="reveal" style={delay(i * 80)}>
              <p className="result__num">{r.rank}</p>
              <p className="result__text">
                {r.title} · {r.event}
              </p>
            </li>
          ))}
        </ul>
        <p className="results__more">
          <Link className="text-link" href="/results">
            See every result and story ›
          </Link>
        </p>
      </section>

      {/* Statement */}
      <section className="statement" aria-label="What we believe">
        <p className="statement__line">We don’t teach children what to think.</p>
        <p className="statement__line">We teach them how to think,</p>
        <p className="statement__line">how to listen,</p>
        <p className="statement__line">and how to say it so the whole room</p>
        <p className="statement__line statement__line--accent">stops and listens.</p>
      </section>

      {/* Practice first */}
      <section className="wrap" aria-labelledby="practice-title">
        <div className="practice">
          <div className="ph practice__media reveal">
            <Image src="/assets/photos/coach-session.jpg" alt="An eldr. coach leading a live debate session" fill sizes="(max-width: 820px) 100vw, 560px" />
          </div>
          <div className="practice__body">
            <p className="eyebrow">Practice first</p>
            <h2 className="h-display fs-48 balance" id="practice-title">
              Every student speaks. Every class.
            </h2>
            <p className="practice__lead">
              No one hides behind a muted screen. Classes are built around speeches, rebuttals and coaching, not lectures.
            </p>
            <ul className="checklist">
              {CHECKLIST.map((c) => (
                <li key={c}>
                  <Tick />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <DemoButton unstyled className="text-link" >
              Book a free demo class ›
            </DemoButton>
          </div>
        </div>
      </section>

      {/* Moments (blue panel) */}
      <section className="panel-wrap" id="moments" aria-labelledby="moments-title">
        <div className="panel watch on-dark">
          <svg className="watch__stars" viewBox="0 0 150 110" aria-hidden="true">
            <polyline points="10,60 50,20 110,30 140,80 80,100 10,60" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
            <g fill="#FFFFFF" fillOpacity="0.75">
              <circle cx="10" cy="60" r="2.6" />
              <circle cx="50" cy="20" r="2.6" />
              <circle cx="110" cy="30" r="3" />
              <circle cx="140" cy="80" r="2.6" />
              <circle cx="80" cy="100" r="2.6" />
            </g>
          </svg>
          <h2 className="watch__title" id="moments-title">
            Where they’ve stood.
          </h2>
          <p className="watch__lead">From a first speech in a batch of eight to finals against international teams.</p>
          <ul className="clips">
            {achievements.slice(0, 4).map((a, i) => (
              <li key={a.tournament} className="clip reveal" style={delay(i * 100)}>
                <div className="ph clip__media">
                  <Image src={a.image} alt={`eldr. students at ${a.tournament}`} fill sizes="(max-width: 820px) 78vw, 280px" />
                  <span className="clip__badge">{a.badge}</span>
                </div>
                <p className="clip__title">{a.tournament}</p>
                <p className="clip__sub">{shortStory(a.story)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Journey */}
      <section className="journey wrap" id="journey" aria-labelledby="journey-title">
        <p className="eyebrow center">The eldr. journey</p>
        <h2 className="h-display fs-72 center balance" id="journey-title">
          From first speech to the big stage.
        </h2>
        <ol className="journey__grid">
          {JOURNEY.map((s, i) => (
            <li key={s.title} className="step reveal" style={delay(i * 70)}>
              <p className="step__num" aria-hidden="true">
                0{i + 1}
              </p>
              <h3 className="step__title">{s.title}</h3>
              <p className="step__text">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Batches */}
      <section className="batches wrap" id="batches" aria-labelledby="batches-title">
        <h2 className="h-display fs-76 center batches__title balance" id="batches-title">
          Two batches. One standard.
        </h2>
        <div className="batches__grid">
          <article className="batch batch--junior reveal" id="juniors">
            <p className="batch__grades">Grades 5–8</p>
            <h3 className="batch__name">Juniors</h3>
            <p className="batch__text">From the first speech to the first tournament.</p>
            <div className="batch__links">
              <Link className="text-link" href="/programmes#junior-batch">
                Learn more ›
              </Link>
              <DemoButton unstyled className="text-link" interest="Junior Batch">
                Book a demo ›
              </DemoButton>
            </div>
            <div className="ph batch__media">
              <Image src="/assets/photos/school-workshop.jpg" alt="Students in an eldr. workshop" fill sizes="(max-width: 820px) 100vw, 560px" />
            </div>
          </article>
          <article className="batch batch--senior on-dark reveal" id="seniors" style={delay(100)}>
            <p className="batch__grades">Grades 9–12</p>
            <h3 className="batch__name">Seniors</h3>
            <p className="batch__text">WSDC, British and Asian Parliamentary, at tournament pace.</p>
            <div className="batch__links">
              <Link className="text-link" href="/programmes#senior-batch">
                Learn more ›
              </Link>
              <DemoButton unstyled className="text-link" interest="Senior Batch">
                Book a demo ›
              </DemoButton>
            </div>
            <div className="ph batch__media">
              <Image
                src="/assets/photos/students-columns.jpg"
                alt="eldr. seniors at an international tournament"
                fill
                sizes="(max-width: 820px) 100vw, 560px"
                style={{ objectPosition: 'center 30%' }}
              />
            </div>
          </article>
        </div>
        <div className="ga-card reveal" id="general-awareness">
          <div className="ga-card__body">
            <p className="eyebrow">Also at eldr.</p>
            <h3 className="ga-card__title">General Awareness programme</h3>
            <p className="ga-card__text">
              Current affairs, static GK and quizzing: two classes a month and a trivia evening, taught by our founder.
            </p>
          </div>
          <DemoButton unstyled className="text-link" interest="General Awareness">
            Ask about it ›
          </DemoButton>
        </div>
      </section>

      {/* Coaches */}
      <section className="coaches wrap" id="coaches" aria-labelledby="coaches-title">
        <p className="eyebrow center">Coaches</p>
        <h2 className="h-display fs-60 center balance" id="coaches-title">
          Coached by people who still compete.
        </h2>
        <p className="coaches__intro center balance">Champions, judges and finalists from the circuits your child is training for.</p>
        <ul className="coaches__grid">
          {coaches.map((c, i) => (
            <li key={c.name} className="coach reveal" style={delay(i * 70)}>
              <div className="coach__photo">
                {c.photo ? <Image src={c.photo} alt="" fill sizes="96px" /> : <span aria-hidden="true">{initials(c.name)}</span>}
              </div>
              <h3 className="coach__name">{c.name}</h3>
              <p className="coach__role">{c.role}</p>
              <p className="coach__bio">{shortStory(c.bio)}</p>
            </li>
          ))}
        </ul>
        <p className="center" style={{ marginTop: 32 }}>
          <Link className="text-link" href="/about">
            Meet the full team ›
          </Link>
        </p>
      </section>

      {/* Camps & masterclasses */}
      <section className="events wrap" id="events" aria-labelledby="events-title">
        <div className="events__head">
          <div>
            <p className="eyebrow">Camps &amp; masterclasses</p>
            <h2 className="h-display fs-64" id="events-title">
              Beyond the weekly class.
            </h2>
          </div>
          <Link className="text-link" href="/programmes">
            All programmes ›
          </Link>
        </div>
        <div className="events__grid">
          <article className="event reveal">
            <div className="ph event__media">
              <Image src="/assets/photos/vietnam-runnerup.jpg" alt="eldr. debaters with their trophies" fill sizes="(max-width: 820px) 100vw, 380px" />
            </div>
            <div className="event__body">
              <p className="event__tag">ONLINE · ADJUDICATION</p>
              <h3 className="event__title">eldr.’s Adj Camp</h3>
              <p className="event__text">A live camp on Zoom for debaters and adjudicators: learn how rounds are really judged.</p>
              <a className="text-link" href={whatsappLink('Hi eldr.! Please keep me posted about the next Adj Camp.')} target="_blank" rel="noopener noreferrer">
                Get updates ›
              </a>
            </div>
          </article>
          <article className="event reveal" style={delay(80)}>
            <div className="ph event__media">
              <Image src="/assets/photos/auditorium.jpg" alt="A packed debate auditorium" fill sizes="(max-width: 820px) 100vw, 380px" />
            </div>
            <div className="event__body">
              <p className="event__tag">MASTERCLASS</p>
              <h3 className="event__title">eldr. MasterClass</h3>
              <p className="event__text">Open sessions with our coaches. 100+ participants from 7 countries so far.</p>
              <Link className="text-link" href="/blog/eldr-masterclass-7-countries">
                Read the recap ›
              </Link>
            </div>
          </article>
          <article className="event reveal" style={delay(160)}>
            <div className="ph event__media">
              <Image src="/assets/photos/trophy-hall.jpg" alt="A trophy raised at a debate tournament" fill sizes="(max-width: 820px) 100vw, 380px" />
            </div>
            <div className="event__body">
              <p className="event__tag">CIRCUITS</p>
              <h3 className="event__title">Tournament prep</h3>
              <p className="event__text">Week-long bootcamps for Harvard, IDL and WSC rounds, in Basic, Pro and Elite tiers.</p>
              <DemoButton unstyled className="text-link" interest="Bootcamps">
                Ask a coach ›
              </DemoButton>
            </div>
          </article>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="voices-wrap" aria-labelledby="voices-title">
          <div className="panel voices">
            <p className="eyebrow center">In their words</p>
            <h2 className="h-display fs-56 center voices__title balance" id="voices-title">
              Parents, unfiltered.
            </h2>
            <div className="voices__grid">
              {testimonials.map((t, i) => (
                <figure key={t.parent} className="voice reveal" style={delay(i * 80)}>
                  <QuoteMark />
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption>
                    <strong>{t.parent}</strong>
                    {t.location}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
