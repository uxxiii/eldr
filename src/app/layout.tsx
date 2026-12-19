import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { SITE } from '@/lib/site';
import './globals.css';

// Variable fonts: every weight (incl. the 900 display weight) from one file each.
const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'eldr. — Debate & Public Speaking Coaching for Grades 5–12',
    template: '%s · eldr.',
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    'debate classes for kids',
    'online debate coaching India',
    'public speaking classes Grades 5-12',
    'WSDC coaching',
    'British Parliamentary debate training',
    'Asian Parliamentary debate',
    'debate classes Delhi Gurgaon',
  ],
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_IN',
    url: '/',
    images: [{ url: '/assets/img/og-image.jpg', width: 1200, height: 630, alt: 'eldr. — Trained for breaks. Built for life.' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/assets/img/favicon.svg', apple: '/assets/logo-mark.png' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: '#0068cc',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the day/night script sets data-sky on <html> before React hydrates.
    <html lang="en-IN" className={`${inter.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-white text-ink">{children}</body>
    </html>
  );
}
