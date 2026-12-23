import type { Metadata } from 'next';
import { TournamentBrowser } from '@/components/tournaments/TournamentBrowser';
import { Container, PageHero } from '@/components/ui';
import { getTournamentArchive, getTournaments, TOURNAMENT_SHEET_URL } from '@/lib/tournaments';

export const metadata: Metadata = {
  title: 'Debate Tournaments 2026–27 — Upcoming BP, AP & WSDC Competitions',
  description:
    'Upcoming debate tournaments worldwide — university and schools, online and in person — with dates, formats, fees and registration links, plus an archive of past tournament tabs.',
  alternates: { canonical: '/tournaments' },
};

// Re-read the spreadsheet at most every 30 minutes.
export const revalidate = 1800;

/** Today's date in India (yyyy-mm-dd), so events drop off after they end for our families. */
function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export default async function TournamentsPage() {
  const [{ tournaments, ok }, archive] = await Promise.all([getTournaments(), getTournamentArchive()]);
  const today = todayIST();
  const upcoming = tournaments.filter((t) => (t.end ?? t.start ?? `${t.monthKey}-31`) >= today);

  return (
    <>
      <PageHero
        eyebrow="Tournaments"
        title="Find your next tournament."
        description="Upcoming debate competitions around the world — university and schools, online and in person — with dates, fees and registration links in one place."
      />

      <section className="py-12 sm:py-16">
        <Container>
          {!ok ? (
            <div className="rounded-3xl bg-blue-25 p-8 text-center">
              <p className="text-lg font-semibold text-ink">The tournament list is taking a breather.</p>
              <p className="mt-2 text-sm text-navy-900/70">
                We couldn’t reach the source spreadsheet just now. Please try again in a few minutes, or{' '}
                <a href={TOURNAMENT_SHEET_URL} target="_blank" rel="noreferrer" className="font-semibold text-blue underline">
                  open the spreadsheet directly
                </a>
                .
              </p>
            </div>
          ) : (
            <TournamentBrowser tournaments={upcoming} archive={archive} today={today} />
          )}

          <p className="mt-10 text-center text-xs leading-relaxed text-navy-900/55">
            Listings come from the community-run{' '}
            <a href={TOURNAMENT_SHEET_URL} target="_blank" rel="noreferrer" className="font-semibold text-navy-900/70 underline underline-offset-2">
              Official Global Debating Spreadsheet
            </a>{' '}
            and refresh automatically every 30 minutes. Details are set by each tournament’s organisers — always confirm dates and fees on their
            registration page.
          </p>
        </Container>
      </section>
    </>
  );
}
