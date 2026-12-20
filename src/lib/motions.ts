/** Shared motion-bank vocabulary + auto-tagging (used by importers, filters and pages). */

export const MOTION_FORMATS = ['BP', 'AP', 'WSDC', 'PF', 'LD', 'Other'] as const;
export const PUBLIC_MOTION_FORMATS = ['BP', 'AP', 'WSDC'] as const;
export const MOTION_LEVELS = [
  { value: 'school', label: 'School' },
  { value: 'university', label: 'University' },
  { value: 'open', label: 'Open' },
] as const;

export const MOTION_TYPES = [
  { value: 'THW', label: 'This House Would' },
  { value: 'THBT', label: 'This House Believes That' },
  { value: 'THS', label: 'This House Supports' },
  { value: 'THO', label: 'This House Opposes' },
  { value: 'THR', label: 'This House Regrets' },
  { value: 'THP', label: 'This House Prefers' },
  { value: 'Actor', label: 'Actor motion (“TH, as X…”)' },
  { value: 'Other', label: 'Other' },
] as const;

/** Topic → keywords (lower-case, matched on word boundaries against motion + info slide). */
const TOPIC_KEYWORDS: Record<string, string[]> = {
  Economics: ['economic', 'economy', 'tax', 'market', 'capitalism', 'wealth', 'inflation', 'trade', 'corporation', 'universal basic income', 'ubi', 'debt', 'bank', 'labour', 'labor', 'wage', 'union'],
  'International Relations': ['international', 'foreign', 'united nations', 'nato', 'sanction', 'war', 'military', 'china', 'russia', 'usa', 'united states', 'eu', 'european union', 'asean', 'geopolit', 'superpower', 'diplomac'],
  Politics: ['democracy', 'democratic', 'election', 'vote', 'voting', 'parliament', 'political part', 'populis', 'government', 'politician', 'referendum', 'authoritarian'],
  'Social Movements': ['feminis', 'lgbt', 'queer', 'gender', 'women', 'racial', 'race', 'minority', 'activist', 'social movement', 'protest', 'identity', 'caste'],
  'Technology': ['artificial intelligence', ' ai ', 'technology', 'social media', 'internet', 'algorithm', 'robot', 'automation', 'data', 'privacy', 'crypto', 'big tech', 'genetic', 'space exploration'],
  Environment: ['climate', 'environment', 'carbon', 'emission', 'fossil', 'renewable', 'animal', 'conservation', 'nuclear energy', 'sustainab'],
  Education: ['education', 'school', 'university', 'student', 'teacher', 'exam', 'curriculum'],
  'Justice & Law': ['criminal', 'justice', 'prison', 'police', 'court', 'law', 'legal', 'death penalty', 'punish', 'crime', 'judge'],
  Media: ['media', 'journalis', 'news', 'press', 'film', 'art', 'celebrit', 'advertis', 'influencer'],
  Religion: ['religio', 'church', 'god', 'faith', 'islam', 'christian', 'hindu', 'atheis', 'spiritual'],
  Health: ['health', 'medical', 'medicine', 'drug', 'vaccine', 'pandemic', 'mental', 'disease', 'doctor', 'euthanasia', 'abortion'],
  Sports: ['sport', 'olympic', 'athlete', 'football', 'cricket', 'doping', 'esports'],
  Philosophy: ['moral', 'ethic', 'meaning of life', 'free will', 'utilitarian', 'happiness', 'truth', 'existential'],
  Development: ['developing', 'global south', 'aid', 'poverty', 'ngo', 'microfinance', 'post-colonial', 'postcolonial'],
  Culture: ['culture', 'tradition', 'language', 'family', 'marriage', 'romantic', 'love', 'parent', 'children'],
};
export const MOTION_TOPICS = Object.keys(TOPIC_KEYWORDS);

export function classifyMotionType(text: string): string {
  const t = text.trim().toLowerCase().replace(/^(motion:\s*)/, '');
  if (/^this house,? as\b|^th,? as\b|^assuming|^in a world/.test(t)) return 'Actor';
  if (/^(this house|th) would\b|^thw\b/.test(t)) return 'THW';
  if (/^(this house|th) believes?\b|^thbt\b/.test(t)) return 'THBT';
  if (/^(this house|th) (supports?|welcomes?)\b|^ths\b/.test(t)) return 'THS';
  if (/^(this house|th) opposes?\b|^tho\b/.test(t)) return 'THO';
  if (/^(this house|th) regrets?\b|^thr\b/.test(t)) return 'THR';
  if (/^(this house|th) (prefers?|would prefer)\b|^thp\b/.test(t)) return 'THP';
  return 'Other';
}

export function tagTopics(text: string, infoSlide?: string | null, hint?: string | null): string[] {
  const hay = ` ${`${text} ${infoSlide ?? ''}`.toLowerCase()} `;
  const tags = new Set<string>();
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => hay.includes(w.startsWith(' ') ? w : ` ${w}`) || hay.includes(` ${w}`))) tags.add(topic);
  }
  // Tabbycat "reference" (e.g. "Education") often names the topic.
  if (hint) {
    const match = MOTION_TOPICS.find((t) => t.toLowerCase().startsWith(hint.toLowerCase().slice(0, 5)));
    if (match) tags.add(match);
  }
  return [...tags].slice(0, 4);
}

export function guessFormat(name: string): (typeof MOTION_FORMATS)[number] {
  const n = name.toLowerCase();
  if (/\bwsdc\b|world schools|pre-?wsdc|schools debating/.test(n)) return 'WSDC';
  if (/\bwudc\b|\beudc\b|\bbp\b|british parliamentary|worlds|euros|open\b|iv\b|cup\b/.test(n)) return 'BP';
  if (/\babp\b|\bap\b|asian|uadc|australs/.test(n)) return 'AP';
  return 'Other';
}

export function guessLevel(name: string): 'school' | 'university' | 'open' {
  const n = name.toLowerCase();
  if (/school|schools|junior|middle|wsdc|isds|idl/.test(n)) return 'school';
  if (/university|universities|\bwudc\b|\beudc\b|\buadc\b|varsity|\biv\b|college/.test(n)) return 'university';
  return 'open';
}

export function guessYear(...candidates: Array<string | null | undefined>): number | null {
  for (const c of candidates) {
    const m = c?.match(/(19[89]\d|20[0-4]\d)/);
    if (m) return Number(m[1]);
  }
  return null;
}
