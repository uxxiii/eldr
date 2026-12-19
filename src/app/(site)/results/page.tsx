import type { Metadata } from 'next';
import { ResultsJourneySection } from '@/components/results/ResultsJourneySection';
import { PageHero } from '@/components/ui';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Student Results & Our Journey',
  description:
    'eldr. students break and win speaker awards at LSE pre-WSDC, Harvard WSDC Invitational (DAIS), Indian Debating League, ISDS, Vietnam and World Scholar’s Cup.',
  alternates: { canonical: '/results' },
};

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our wins · National & international"
        title="Celebrating trophies and the students who earn them."
        description="Consistent breaks and speaker awards across school and university-hosted invitationals — earned through real argumentation, not scripted templates."
      />
      <ResultsJourneySection />
    </>
  );
}
