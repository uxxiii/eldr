import type { Metadata } from 'next';
import { BatchSafetySection } from '@/components/how-it-works/BatchSafetySection';
import { JsonLd, PageHero } from '@/components/ui';
import { getFaqs } from '@/lib/content';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'How a Batch Works, Safe Rooms & FAQs',
  description:
    'From a free diagnostic demo to weekly moderated sessions: see how eldr. keeps online debate classes small (max 8), structured and safe — plus answers to common parent questions.',
  alternates: { canonical: '/how-it-works' },
};

export default async function HowItWorksPage() {
  const faqs = await getFaqs();
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <>
      <JsonLd data={faqLd} />
      <PageHero
        eyebrow="For parents & students"
        title="How a batch works & safe rooms"
        description="From your free diagnostic demo to weekly moderated sessions — see exactly how we keep classes small, structured and safe."
      />
      <BatchSafetySection />
    </>
  );
}
