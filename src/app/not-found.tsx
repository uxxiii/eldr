import Link from 'next/link';
import { buttonStyles, Container, Eyebrow } from '@/components/ui';

export default function NotFound() {
  return (
    <section className="bg-navy-circular flex min-h-[70vh] items-center pt-28 pb-16 text-white">
      <Container className="text-center">
        <Eyebrow tone="dark">404 · Motion not found</Eyebrow>
        <h1 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">This page doesn’t exist.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-white/75">
          The link may be old or mistyped. Let’s get you back to the debate.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonStyles('solid-light')}>
            Go home
          </Link>
          <Link href="/programmes" className={buttonStyles('outline-light')}>
            See programmes
          </Link>
        </div>
      </Container>
    </section>
  );
}
