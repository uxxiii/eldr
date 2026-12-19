import { ArrowLeft, Dices, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container } from '@/components/ui';
import { MOTION_TYPES } from '@/lib/motions';
import { createPublicClient } from '@/lib/supabase/public';

type Props = { params: Promise<{ id: string }> };

async function getMotion(id: string) {
  const db = createPublicClient();
  if (!db || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db
    .from('motions')
    .select('id, text, info_slide, round, topics, motion_type, year, format, level, source_url, motion_tournaments(id, name, tab_url)')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle();
  return data as unknown as {
    id: string;
    text: string;
    info_slide: string | null;
    round: string | null;
    topics: string[];
    motion_type: string | null;
    year: number | null;
    format: string | null;
    level: string | null;
    source_url: string | null;
    motion_tournaments: { id: string; name: string; tab_url: string | null } | null;
  } | null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await getMotion((await params).id);
  if (!m) return {};
  return {
    title: `${m.text.slice(0, 70)}${m.text.length > 70 ? '…' : ''}`,
    description: `${m.motion_tournaments?.name ?? 'Debate motion'}${m.year ? ` ${m.year}` : ''}: ${m.text}`,
    alternates: { canonical: `/motions/${m.id}` },
  };
}

export default async function MotionPage({ params }: Props) {
  const m = await getMotion((await params).id);
  if (!m) notFound();
  const type = MOTION_TYPES.find((t) => t.value === m.motion_type);

  const db = createPublicClient()!;
  const { data: siblings } = m.motion_tournaments
    ? await db
        .from('motions')
        .select('id, text, round')
        .eq('tournament_id', m.motion_tournaments.id)
        .eq('status', 'published')
        .neq('id', m.id)
        .order('round_seq', { nullsFirst: false })
        .limit(12)
    : { data: [] };

  return (
    <section className="page-hero-wrap">
      <div className="page-hero">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/motions" className="flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Motion bank
            </Link>
            <Link href="/motions/random" className="flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
              <Dices className="h-4 w-4" /> Another random motion
            </Link>
          </div>
          <p className="hero__badge" style={{ marginTop: 28, textTransform: 'uppercase' }}>
            {[m.motion_tournaments?.name, m.year, m.round, m.format].filter(Boolean).join(' · ')}
          </p>
          <h1 className="page-hero__title balance">{m.text}</h1>
          {type && type.value !== 'Other' && <p className="page-hero__lead">{type.label}</p>}
        </div>
      </div>

      <Container width="prose" className="py-12">
        {m.info_slide && (
          <div className="rounded-3xl bg-blue-25 p-6 sm:p-8">
            <p className="eyebrow">Info slide</p>
            <p className="text-lg leading-relaxed whitespace-pre-line text-ink">{m.info_slide}</p>
          </div>
        )}
        {m.topics.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {m.topics.map((t) => (
              <Link key={t} href={`/motions?topic=${encodeURIComponent(t)}`} className="rounded-full bg-blue-25 px-3 py-1 text-sm font-semibold text-navy-900/80 hover:text-blue">
                {t}
              </Link>
            ))}
          </div>
        )}
        {(m.source_url || m.motion_tournaments?.tab_url) && (
          <a
            href={m.source_url ?? m.motion_tournaments?.tab_url ?? '#'}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold"
          >
            Source: {m.motion_tournaments?.name ?? 'tournament'} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        {siblings && siblings.length > 0 && (
          <div className="mt-12">
            <p className="eyebrow">More from {m.motion_tournaments?.name}</p>
            <ul className="space-y-2">
              {siblings.map((s: { id: string; text: string; round: string | null }) => (
                <li key={s.id}>
                  <Link href={`/motions/${s.id}`} className="block rounded-2xl border border-navy-900/10 p-4 text-ink hover:border-blue/40 hover:text-ink">
                    {s.round && <span className="mr-2 font-mono text-xs font-semibold text-blue uppercase">{s.round}</span>}
                    {s.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
