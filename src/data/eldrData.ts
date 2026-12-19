export interface Programme {
  id: string;
  tag: string;
  title: string;
  audience: 'junior' | 'senior' | 'all';
  description: string;
  highlights: string[];
  formatBadge: string;
}

export interface ResultStat {
  rank: string;
  title: string;
  event: string;
}

export interface AchievementStory {
  tournament: string;
  badge: string;
  story: string;
  image: string;
}

export interface CoachProfile {
  name: string;
  role: string;
  bio: string;
}

export interface JourneyMilestone {
  phase: string;
  title: string;
  detail: string;
}

export interface BlogPost {
  id: string;
  category: 'Tournament Stories' | 'MasterClass' | 'Parent Guides';
  title: string;
  excerpt: string;
  body: string[];
  image: string;
  readTime: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'eldr-masterclass-7-countries',
    category: 'MasterClass',
    title: 'The eldr. MasterClass: 100+ Participants Across 7 Countries',
    excerpt:
      'How a 2-day intensive brought young speakers from 7 countries together for structured argumentation and live feedback.',
    body: [
      'At eldr. debate organisation, our mission has always been to make high-quality debate education accessible beyond regular weekly batches.',
      'We hosted a 2-day eldr. MasterClass that brought together 100+ participants from 7 countries, covering foundational case building, rebuttal mechanics, and real-world parliamentary strategy.',
      'Students worked directly with our coaching team—practising live speeches rather than passively watching lectures—and carried those tools straight into school and international circuits.',
    ],
    image: '/assets/photos/auditorium.jpg',
    readTime: '3 min read',
  },
  {
    id: 'harvard-dais-grade-6',
    category: 'Tournament Stories',
    title: 'Inside Harvard Invitational WSDC at DAIS: A Grade 6 Speaker’s Top-5 Run',
    excerpt:
      'Stepping into the Middle category at the youngest eligible age and earning 5th Best Speaker.',
    body: [
      'A 12-year-old student from Grade 6 stepped into the Middle category of the Harvard WSDC Invitationals at DAIS—one of the most formidable school debate competitions in India.',
      'While being in Grade 6 at the lower age limit of the Middle bracket might seem intimidating, consistent speaking drills, structured case prep, and calm rebuttal work paid off.',
      'She was awarded 5th Best Speaker in her category—an Ivy League-affiliated milestone for her and for Eldr.',
    ],
    image: '/assets/photos/students-columns.jpg',
    readTime: '3 min read',
  },
  {
    id: 'idl-2025-state-teams',
    category: 'Tournament Stories',
    title: 'Indian Debating League 2025: 7 State Selections & Best APD Speaker',
    excerpt:
      'Seven Eldr students selected for state teams, Aanya Mittal crowned Best APD Speaker, and Team Odisha reaching the finals.',
    body: [
      'At the Indian Debating League 2025, seven Eldr students earned spots on their respective state teams.',
      'Our student Aanya Mittal was crowned the Best APD Speaker in the Inter-State rounds, and Team Odisha made it all the way to the finals as the 2nd Breaking Team.',
      'Results like these come from steady weekly practice in small 8-student batches where every speaker gets real floor time and honest adjudication.',
    ],
    image: '/assets/photos/trophy-hall.jpg',
    readTime: '2 min read',
  },
  {
    id: 'natural-thinking-over-scripts',
    category: 'Parent Guides',
    title: 'Why We Teach Natural Thinking Instead of Scripted Speeches',
    excerpt:
      'How parliamentary debate builds genuine critical thinking, active listening, and confidence for Grades 5–12.',
    body: [
      'Many public speaking programmes ask students to memorize pre-written paragraphs. The moment an unexpected question or counter-argument arrives, confidence collapses.',
      'At Eldr, our coaches focus on bringing out a child’s natural thinking—teaching them how to read current affairs, structure an argument on the spot, and listen respectfully.',
      'With batches capped at 8 students and an experienced equity moderator in every live room, even shy beginners find their voice safely.',
    ],
    image: '/assets/photos/school-workshop.jpg',
    readTime: '4 min read',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const IMPACT_NUMBERS = [
  { value: '1000+', label: 'Students Trained', sub: 'Across 7 countries' },
  { value: '≤ 8', label: 'Students Per Batch', sub: 'Guaranteed speaking time' },
  { value: '100%', label: 'Moderated Rooms', sub: 'Equity officer in every class' },
  { value: '100+', label: 'MasterClass Participants', sub: '7 countries represented' },
];

export const PROGRAMMES: Programme[] = [
  {
    id: 'junior-batch',
    tag: 'GRADES 5–8',
    title: 'Junior Batch',
    audience: 'junior',
    description:
      'WSDC, BP and AP, taught live online. Up to 8 students, with a moderator in every room.',
    highlights: [
      'Structured argument building & rebuttal basics',
      'Confidence & stage presence without scripted speeches',
      'Live moderated practice rounds every week',
    ],
    formatBadge: 'Foundation + WSDC',
  },
  {
    id: 'senior-batch',
    tag: 'GRADES 9–12',
    title: 'Senior Batch',
    audience: 'senior',
    description:
      'WSDC, BP and AP for the competitive circuit, taught live online in batches of up to 8.',
    highlights: [
      'Deep case construction, policy & clash analysis',
      'Strategic weighing & Points of Information (POIs)',
      'Direct prep for national & international break rounds',
    ],
    formatBadge: 'Competitive Circuit',
  },
  {
    id: 'bootcamps',
    tag: 'PER TOURNAMENT',
    title: 'Bootcamps',
    audience: 'all',
    description:
      'Week-long, live online prep for a named tournament, in Basic, Pro and Elite tiers.',
    highlights: [
      'Motion-specific prep & sparring before tournament day',
      'Basic, Pro & Elite tiers matched to experience',
      'Targeted adjudicator feedback on real rubrics',
    ],
    formatBadge: 'Basic · Pro · Elite',
  },
  {
    id: 'general-awareness',
    tag: 'TAUGHT BY SIDDHANT',
    title: 'General Awareness',
    audience: 'all',
    description:
      'Current affairs, static GK and quizzing: two classes a month and a trivia evening.',
    highlights: [
      'Geopolitics, economics & policy made accessible',
      'Matter-file building for impromptu motions',
      'Monthly interactive trivia evening with peers',
    ],
    formatBadge: '2x/Month + Trivia',
  },
];

export const COACHES: CoachProfile[] = [
  {
    name: 'Siddhant Gautam',
    role: 'Founder & Head Coach',
    bio: 'Founded eldr. in 2024. Varsity Finalist at Motilal Nehru BP, broke as an adjudicator at Cambridge ABP while still in high school and at TransPacific WSDC. Coached students to Top 10 rankings at Ivy League-affiliated stages including Yale TOC and Harvard–DAIS.',
  },
  {
    name: 'Abhijit Kartikeya',
    role: 'Debate Coach & Senior Adjudicator',
    bio: 'Invited adjudicator at Vienna International Debating Championship (VIDC), Vienna BP, and Japan BP, with deep elimination judging at Tokyo IV. Chaired elimination rounds at CNLU PD, Calcutta Open, CVSPD, and Xavier Cup; Opening Government Final winner at East India Pre-WUDC.',
  },
  {
    name: 'Lui Paikray',
    role: 'Debate Coach & Competitive Speaker',
    bio: 'Coached 50+ students in case construction, role fulfillment, comparative weighing, and judge adaptation. Novice Finalist at MNBPD 2025, Semi-Finalist at Gambit 2025, 2nd Best Novice Speaker at NRMD 2025, and winner at MDI Tarq Colosseum & DRC Controversus 2025.',
  },
];

export const RESULTS: ResultStat[] = [
  {
    rank: '4th',
    title: 'Open breaking team',
    event: 'LSE pre-WSDC 2026, plus 4th best reply speaker',
  },
  {
    rank: 'Top 5',
    title: 'Speakers',
    event: 'Harvard India Invitationals 2025',
  },
  {
    rank: '1st',
    title: 'Best speaker',
    event: 'IDL 6.0 senior selections',
  },
  {
    rank: '2nd',
    title: 'Best junior speaker in India',
    event: 'ISDS',
  },
];

export const RESULT_PILLS = [
  'National team selection camps',
  'SRCC Gambit finalists',
  'DS Open Novice champions',
  '1st breaking team, middle category',
];

export const ACHIEVEMENT_STORIES: AchievementStory[] = [
  {
    tournament: 'Indian Debating League 2025',
    badge: '7 STATE TEAM SELECTIONS',
    story:
      '7 Eldr students made it to the state teams. Aanya Mittal was crowned Best APD Speaker in the Inter-State rounds, and Team Odisha reached the finals as the 2nd Breaking Team.',
    image: '/assets/photos/trophy-hall.jpg',
  },
  {
    tournament: 'Harvard Invitational WSDC at DAIS',
    badge: '5TH BEST SPEAKER · MIDDLE',
    story:
      'A 12-year-old Grade 6 student stepped into the Middle category—the youngest eligible age—and through structured speaking drills and case prep won 5th Best Speaker.',
    image: '/assets/photos/students-columns.jpg',
  },
  {
    tournament: 'Vietnam Inter-school Debating Championships',
    badge: 'INTERNATIONAL FINALISTS',
    story:
      'Three students aged 13, 16, and 16 entered their first 8-minute WSDC tournament, broke 3rd in Novice, and defeated international teams in quarters and semis to reach the finals.',
    image: '/assets/photos/vietnam-runnerup.jpg',
  },
  {
    tournament: 'World Scholar’s Cup · Kanpur',
    badge: 'SHOWCASE WINNERS · 5 GOLDS',
    story:
      'Selected for and won the Debate Showcase, earned the Team Writing trophy, and brought home 5 Gold medals across 5 subjects.',
    image: '/assets/photos/auditorium.jpg',
  },
];

export const BATCH_STEPS = [
  {
    step: '01',
    title: 'Book a free demo',
    detail: 'Message us on WhatsApp or fill in the demo form. Zero pressure, 100% diagnostic.',
  },
  {
    step: '02',
    title: 'Join your batch',
    detail: 'Junior (Grades 5–8) or Senior (Grades 9–12), strictly capped at 8 students.',
  },
  {
    step: '03',
    title: 'Train live, online',
    detail: 'WSDC, BP and AP, with an experienced equity moderator in every single room.',
  },
  {
    step: '04',
    title: 'Compete & grow',
    detail: 'Bootcamps, tournament prep, and structured feedback when your child is ready.',
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    phase: '2024 · THE SPARK',
    title: 'There Is More In YOU Than You Think',
    detail:
      'Founded by Siddhant Gautam in 2024 to replace scripted speech memorization with genuine critical thinking, structured reasoning, and fearless articulation.',
  },
  {
    phase: 'THE STANDARD',
    title: 'Safe Rooms & 8-Student Cap',
    detail:
      'We put an equity officer / moderator in every live room and capped batches at 8 so even the quietest student speaks every session.',
  },
  {
    phase: 'THE CIRCUIT',
    title: '1000+ Students Across 7 Countries',
    detail:
      'Our students do not just train—they actively compete across WSDC, BP, and AP circuits, breaking at IDL, ISDS, Harvard DAIS, Yale TOC, Vietnam, and LSE pre-WSDC.',
  },
  {
    phase: '2027 & BEYOND',
    title: 'eldr. for Schools & Pan-India Cohorts',
    detail:
      'Collaborating with schools and institutions to build lasting debate cultures while keeping every online cohort tight, rigorous, and parent-transparent.',
  },
];

export const PARENT_VOICES = [
  {
    quote:
      'When Aanya joined ELDR, she was a complete beginner. In just one year, her growth has been remarkable. Today, she debates with confidence, clarity, and structure, and carries herself with a maturity that truly stands out. Siddhant’s mentoring goes beyond teaching techniques—he builds thinkers and confident speakers.',
    parent: 'Shikha Mittal',
    location: 'Parent of Aanya Mittal · Best APD Speaker, IDL 2025',
  },
  {
    quote:
      'Siddhant has been a wonderful debating coach for Kabir. What we really appreciate is how he brings out a child’s natural thinking rather than forcing scripted answers. Kabir looks forward to his sessions, enjoys the learning process, and has shown visible improvement in both confidence and clarity.',
    parent: 'Swati Gilara',
    location: 'Parent of Kabir',
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'My child is shy or has never debated before. Will they cope?',
    answer:
      'Yes. Our Junior Batch (Grades 5–8) is built specifically for beginners. Because batches are capped at 8 students and every room has an equity moderator, no one is talked over and every child speaks in a supportive environment.',
  },
  {
    question: 'What do WSDC, BP, and AP mean?',
    answer:
      'These are the three gold-standard global debate formats: World Schools Debating Championship (WSDC, 3v3 school format), British Parliamentary (BP, 2v2 four-team format used at Oxford/Harvard/WUDC), and Asian Parliamentary (AP, 3v3 rapid-rebuttal format).',
  },
  {
    question: 'How do you keep online classes safe and focused?',
    answer:
      'Every single live class has a dedicated moderator—experienced equity officers from parliamentary and schools tournaments—who oversee room culture, speaking turns, and constructive feedback.',
  },
  {
    question: 'How does the Free Demo Class work?',
    answer:
      'Click "Book a Free Demo" or message us on WhatsApp (+91 96610 63981). We schedule a live diagnostic session where your child experiences a mini-round, meets a trainer, and receives a clear Junior/Senior batch recommendation.',
  },
];

/* ------------------------------------------------------------------ */
/* Page content previously hardcoded inside page components            */
/* ------------------------------------------------------------------ */

export const HOME_SHOWCASE = [
  {
    num: '01',
    title: 'Global Circuits & Ivy League Stages',
    subtitle: 'Harvard DAIS · LSE pre-WSDC · Vietnam International',
    description:
      'Students from beginner batches step onto international stages—earning Top-5 speaker awards and breaking into elimination rounds.',
    image: '/assets/photos/students-columns.jpg',
    to: '/results',
    cta: 'Explore student results',
  },
  {
    num: '02',
    title: 'Live Equity-Moderated Cohorts',
    subtitle: 'Max 8 Students · Moderator in Every Room',
    description:
      'Every live online room has an experienced equity officer moderating turns, ensuring shy speakers find their voice safely.',
    image: '/assets/photos/coach-session.jpg',
    to: '/how-it-works',
    cta: 'See how a batch works',
  },
  {
    num: '03',
    title: 'In-School Debate Societies',
    subtitle: 'Curriculum Integration · Argumentation Modules',
    description:
      'We partner directly with schools to run structured workshops, train school teams, and build lasting debate cultures.',
    image: '/assets/photos/school-workshop.jpg',
    to: '/schools',
    cta: 'Explore eldr. for Schools',
  },
  {
    num: '04',
    title: 'National Podium Finishes',
    subtitle: 'Indian Debating League · ISDS · SRCC Gambit',
    description:
      'Consistent state team selections, Best Speaker awards, and breaking teams across India’s top school and collegiate circuits.',
    image: '/assets/photos/trophy-hall.jpg',
    to: '/blog',
    cta: 'Read tournament dispatches',
  },
];

export const HOME_DIRECTORY = [
  {
    num: '01',
    title: 'Programmes & Formats',
    meta: 'Junior (5–8) · Senior (9–12) · Bootcamps · General Awareness',
    to: '/programmes',
  },
  {
    num: '02',
    title: 'Achievements & Our Journey',
    meta: 'LSE pre-WSDC · Harvard DAIS · IDL 2025 · WSC Kanpur',
    to: '/results',
  },
  {
    num: '03',
    title: 'How a Batch Works & Safe Rooms',
    meta: 'Demo → Batch → Live training → Compete · FAQs',
    to: '/how-it-works',
  },
  {
    num: '04',
    title: 'Meet the Team',
    meta: 'Siddhant Gautam · Abhijit Kartikeya · Lui Paikray',
    to: '/about',
  },
  {
    num: '05',
    title: 'eldr. for Schools',
    meta: 'Debate societies · Bootcamps · Judge calibration',
    to: '/schools',
  },
];

/** Real tournaments where Eldr students have competed / placed. */
export const CIRCUITS = [
  'Harvard WSDC Invitational · DAIS',
  'LSE pre-WSDC',
  'Indian Debating League',
  'ISDS',
  'Vietnam Inter-school',
  'World Scholar’s Cup',
];

export const WHAT_WE_DO = [
  {
    tag: '01 · Workshops',
    title: 'Workshops',
    detail:
      'Interactive online and offline sessions—including in-school workshops—designed to sharpen argument skills and public speaking across all experience levels.',
  },
  {
    tag: '02 · Competitions',
    title: 'Competitions',
    detail:
      'Opportunities to compete locally, nationally, and internationally in WSDC, British Parliamentary, and Asian Parliamentary circuits.',
  },
  {
    tag: '03 · Coaching',
    title: 'Coaching',
    detail:
      'Tailored batch and individual coaching sessions capped at 8 students per room to boost individual strengths and address specific challenges.',
  },
];

export const FORMAT_EXPLAINER = [
  {
    code: 'WSDC',
    name: 'World Schools Debating Championship',
    detail:
      '3-on-3 school format combining prepared and impromptu motions, 8-minute speeches, 4-minute reply speeches, and Points of Information (POIs).',
  },
  {
    code: 'BP',
    name: 'British Parliamentary',
    detail:
      '2-on-2 four-team format used at Oxford, Cambridge, and Harvard Invitationals. Builds rapid adaptability, comparative weighing, and extension strategy.',
  },
  {
    code: 'AP',
    name: 'Asian Parliamentary',
    detail:
      '3-on-3 rapid-rebuttal format emphasizing team-line consistency, clash resolution, and high-energy delivery across regional circuits.',
  },
];

// TODO(eldr team): confirm these timings are current before launch.
export const SCHEDULE_SLOTS = [
  {
    track: 'Junior Batch (Grades 5–8)',
    slots: ['Tue & Thu · 6:00 PM IST', 'Sat & Sun · 11:00 AM IST'],
    cap: 'Max 8 students · Moderator in room',
  },
  {
    track: 'Senior Batch (Grades 9–12)',
    slots: ['Wed & Fri · 7:00 PM IST', 'Sat & Sun · 4:00 PM IST'],
    cap: 'Max 8 students · Competitive sparring',
  },
  {
    track: 'General Awareness (Siddhant)',
    slots: ['2 live classes / month', 'Monthly evening trivia'],
    cap: 'Current affairs · Static GK · Matter files',
  },
];

export const SCHOOL_MODELS = [
  {
    tag: 'Model 01',
    title: 'School Debate Society Setup',
    detail:
      'Year-round structured curriculum delivered online or hybrid for Grades 5–12, turning casual clubs into competitive school squads.',
    points: [
      'Weekly guided practice & sparring',
      'Separate Junior (5–8) & Senior (9–12) tracks',
      'Term-end progress reports for faculty',
    ],
  },
  {
    tag: 'Model 02',
    title: 'Pre-Tournament Bootcamps',
    detail:
      'Intensive 1-week preparation sprints ahead of major regional, national, or international WSDC/BP/AP tournaments.',
    points: [
      'Custom motion prep & case-building labs',
      'Simulated rounds with rubric scoring',
      'Available in Basic, Pro & Elite tiers',
    ],
  },
  {
    tag: 'Model 03',
    title: 'Moderated Equity & Judging',
    detail:
      'Bring Eldr’s experienced parliamentary & school equity officers to adjudicate your inter-school fest or calibrate your student judges.',
    points: [
      'Experienced CAP & equity panels',
      'Structured judge training workshops',
      'Online or on-campus support',
    ],
  },
];
