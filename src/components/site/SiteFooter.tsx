import Image from 'next/image';
import Link from 'next/link';
import { SITE, whatsappLink } from '@/lib/site';
import { DemoButton } from '../demo/DemoButton';
import type { HeaderProgramme } from './SiteHeader';

const COMPANY = [
  { label: 'About us', href: '/about' },
  { label: 'Student results', href: '/results' },
  { label: 'How it works & FAQs', href: '/how-it-works' },
  { label: 'For schools', href: '/schools' },
  { label: 'Motion bank', href: '/motions' },
  { label: 'Tournaments', href: '/tournaments' },
  { label: 'Blog', href: '/blog' },
];

export function SiteFooter({ programmes }: { programmes: HeaderProgramme[] }) {
  return (
    <div className="foot-wrap">
      <div className="foot-panel">
        {/* Faint debate-hall photo behind the blue (day) / navy (night) panel */}
        <Image src="/assets/photos/auditorium.jpg" alt="" fill sizes="100vw" className="foot-panel__bg" />
        <section className="final-cta" aria-labelledby="cta-title">
        <h2 className="final-cta__title" id="cta-title">
          Their first class <br />
          is on us.
        </h2>
        <p className="final-cta__lead">Book a free live demo for Grades 5–12. We’ll fix a slot on WhatsApp.</p>
        <div className="final-cta__actions">
          <DemoButton unstyled className="btn btn--pill-white">
            Book a free demo class
          </DemoButton>
          <a className="btn btn--pill-ghost" href={whatsappLink("Hi eldr.! I'd like to book a free demo class for my child.")} target="_blank" rel="noopener noreferrer">
            Message on WhatsApp
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <Link className="wordmark" href="/">
              eldr.
            </Link>
            <p className="site-footer__tag">{SITE.tagline} Live online debate &amp; public speaking for Grades 5–12.</p>
          </div>
          <div>
            <p className="site-footer__head">Programmes</p>
            <ul className="site-footer__list">
              {programmes.map((p) => (
                <li key={p.id}>
                  <Link href={`/programmes#${p.id}`}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer__head">eldr.</p>
            <ul className="site-footer__list">
              {COMPANY.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer__head">Contact</p>
            <ul className="site-footer__list">
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                  WhatsApp {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
              <li>{SITE.locations} · Classes live online</li>
              <li>
                <DemoButton unstyled>Book a free demo</DemoButton>
              </li>
              <li>
                <Link href="/login">Student &amp; parent login</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="site-footer__base">
          <span>
            © {new Date().getFullYear()} {SITE.legalName} · {SITE.tagline}
          </span>
        </div>
      </footer>
      </div>
    </div>
  );
}
