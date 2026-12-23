export const SITE = {
  name: 'eldr.',
  legalName: 'eldr. Debate Organisation',
  url: 'https://eldr.co.in',
  tagline: 'Think. Speak. Repeat!',
  description:
    'Live online debate and public speaking coaching for Grades 5–12 in World Schools, British Parliamentary and Asian Parliamentary formats. Maximum 8 students per batch, with an equity moderator in every room.',
  email: 'eldr.debate@gmail.com',
  phoneDisplay: '+91 96610 63981',
  phoneE164: '+919661063981',
  whatsappNumber: '919661063981',
  locations: 'Delhi · Gurgaon',
  foundingYear: 2024,
  ogImage: '/assets/photos/auditorium.jpg',
} as const;

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Programmes', href: '/programmes' },
  { label: 'Results', href: '/results' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'For Schools', href: '/schools' },
  { label: 'Motions', href: '/motions' },
  { label: 'Tournaments', href: '/tournaments' },
  { label: 'Blog', href: '/blog' },
] as const;
