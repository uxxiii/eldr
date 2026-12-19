import { DemoProvider } from '@/components/demo/DemoProvider';
import { WhatsAppFab } from '@/components/layout/WhatsAppFab';
import { DayNight } from '@/components/site/DayNight';
import { SKY_SCRIPT } from '@/lib/sky';
import { SiteEffects } from '@/components/site/SiteEffects';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { JsonLd } from '@/components/ui';
import { getProgrammes } from '@/lib/content';
import { SITE } from '@/lib/site';
import './site.css';

const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: SITE.legalName,
  alternateName: 'eldr.',
  url: SITE.url,
  logo: `${SITE.url}/assets/logo-full.png`,
  email: SITE.email,
  telephone: SITE.phoneE164,
  foundingDate: String(SITE.foundingYear),
  slogan: SITE.tagline,
  description: SITE.description,
  areaServed: 'IN',
  address: { '@type': 'PostalAddress', addressLocality: 'Gurgaon', addressRegion: 'Haryana', addressCountry: 'IN' },
};

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const programmes = await getProgrammes();
  const navProgrammes = programmes.map((p) => ({ id: p.id, title: p.title, tag: p.tag, formatBadge: p.formatBadge }));

  return (
    <div className="site">
      {/* Set day/night before first paint (no flash of the wrong sky) */}
      <script dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }} />
      <DayNight />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <DemoProvider programmeTitles={programmes.map((p) => p.title)}>
        <SiteHeader programmes={navProgrammes} />
        <main id="main">{children}</main>
        <SiteFooter programmes={navProgrammes} />
        <WhatsAppFab />
      </DemoProvider>
      <SiteEffects />
      <JsonLd data={organizationLd} />
    </div>
  );
}
