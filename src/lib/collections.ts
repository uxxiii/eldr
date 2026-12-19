/**
 * Site-content collections editable from /admin/content.
 * One config drives the list page, the edit form and the save action,
 * so adding a new collection = add a table + an entry here.
 */

export type FieldType = 'text' | 'textarea' | 'list' | 'select' | 'image';

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  options?: readonly { value: string; label: string }[];
  max?: number;
}

export interface CollectionConfig {
  key: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  /** Column shown as the row title in lists. */
  titleField: string;
  subtitleField?: string;
  fields: FieldConfig[];
  /** Where it shows on the public site. */
  usedOn: string;
}

export const COLLECTIONS: CollectionConfig[] = [
  {
    key: 'programmes',
    table: 'programmes',
    label: 'Programmes',
    singular: 'Programme',
    description: 'Junior, Senior, Bootcamps… shown on /programmes, the nav dropdown and the demo form.',
    usedOn: '/programmes',
    titleField: 'title',
    subtitleField: 'tag',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { name: 'slug', label: 'Anchor ID', type: 'text', required: true, hint: 'Lowercase, dashes — used in links like /programmes#junior-batch', max: 60 },
      { name: 'tag', label: 'Tag', type: 'text', required: true, hint: 'e.g. GRADES 5–8', max: 40 },
      {
        name: 'audience',
        label: 'Audience',
        type: 'select',
        options: [
          { value: 'junior', label: 'Junior (5–8)' },
          { value: 'senior', label: 'Senior (9–12)' },
          { value: 'all', label: 'All grades' },
        ],
      },
      { name: 'description', label: 'Description', type: 'textarea', required: true, max: 600 },
      { name: 'highlights', label: 'Highlights', type: 'list', hint: 'One per line' },
      { name: 'format_badge', label: 'Format badge', type: 'text', hint: 'e.g. Foundation + WSDC', max: 60 },
      { name: 'fee_amount', label: 'Fee (₹)', type: 'text', hint: 'Number only, e.g. 4500. Used for bills, the pay page and shown on /programmes. Leave blank to hide.', max: 12 },
      {
        name: 'fee_cycle',
        label: 'Billing cycle',
        type: 'select',
        options: [
          { value: 'monthly', label: 'Monthly' },
          { value: 'quarterly', label: 'Quarterly (Jan / Apr / Jul / Oct)' },
          { value: 'one_time', label: 'One-time' },
        ],
      },
      { name: 'fee_note', label: 'Fee note', type: 'text', hint: 'Optional, e.g. “Sibling discount available”', max: 120 },
    ],
  },
  {
    key: 'results',
    table: 'results',
    label: 'Results',
    singular: 'Result',
    description: 'Podium cards on /results (e.g. “1st · Best speaker · IDL 6.0”).',
    usedOn: '/results',
    titleField: 'title',
    subtitleField: 'event',
    fields: [
      { name: 'rank', label: 'Rank', type: 'text', required: true, hint: 'e.g. 1st, Top 5', max: 20 },
      { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { name: 'event', label: 'Event', type: 'text', required: true, max: 200 },
    ],
  },
  {
    key: 'achievements',
    table: 'achievements',
    label: 'Achievement stories',
    singular: 'Story',
    description: 'Tournament story cards with photos on /results.',
    usedOn: '/results',
    titleField: 'tournament',
    subtitleField: 'badge',
    fields: [
      { name: 'tournament', label: 'Tournament', type: 'text', required: true, max: 160 },
      { name: 'badge', label: 'Badge', type: 'text', required: true, hint: 'e.g. 5TH BEST SPEAKER · MIDDLE', max: 80 },
      { name: 'story', label: 'Story', type: 'textarea', required: true, max: 1200 },
      { name: 'image', label: 'Photo', type: 'image' },
    ],
  },
  {
    key: 'coaches',
    table: 'coaches',
    label: 'Coaches',
    singular: 'Coach',
    description: 'Team cards on /about and /how-it-works.',
    usedOn: '/about',
    titleField: 'name',
    subtitleField: 'role',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 120 },
      { name: 'role', label: 'Role', type: 'text', required: true, max: 120 },
      { name: 'bio', label: 'Bio', type: 'textarea', required: true, max: 1500 },
      { name: 'photo', label: 'Photo', type: 'image', hint: 'Square photo works best' },
    ],
  },
  {
    key: 'testimonials',
    table: 'testimonials',
    label: 'Testimonials',
    singular: 'Testimonial',
    description: 'Parent quotes on the homepage and /how-it-works.',
    usedOn: '/',
    titleField: 'parent',
    subtitleField: 'caption',
    fields: [
      { name: 'quote', label: 'Quote', type: 'textarea', required: true, max: 1500 },
      { name: 'parent', label: 'Parent name', type: 'text', required: true, max: 120 },
      { name: 'caption', label: 'Caption', type: 'text', hint: 'e.g. Parent of Aanya · Best APD Speaker', max: 160 },
    ],
  },
  {
    key: 'faqs',
    table: 'faqs',
    label: 'FAQs',
    singular: 'FAQ',
    description: 'Parent questions on /how-it-works (also sent to Google as FAQ data).',
    usedOn: '/how-it-works',
    titleField: 'question',
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, max: 300 },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true, max: 2000 },
    ],
  },
  {
    key: 'schedule',
    table: 'schedule_slots',
    label: 'Schedule',
    singular: 'Schedule track',
    description: 'Weekly timings shown on /programmes.',
    usedOn: '/programmes',
    titleField: 'track',
    fields: [
      { name: 'track', label: 'Track', type: 'text', required: true, hint: 'e.g. Junior Batch (Grades 5–8)', max: 120 },
      { name: 'slots', label: 'Time slots', type: 'list', hint: 'One per line, e.g. Tue & Thu · 6:00 PM IST' },
      { name: 'cap', label: 'Footnote', type: 'text', hint: 'e.g. Max 8 students · Moderator in room', max: 120 },
    ],
  },
  {
    key: 'impact',
    table: 'impact_numbers',
    label: 'Impact numbers',
    singular: 'Number',
    description: 'The big stats under the homepage hero (1000+ students…).',
    usedOn: '/',
    titleField: 'label',
    subtitleField: 'value',
    fields: [
      { name: 'value', label: 'Value', type: 'text', required: true, hint: 'e.g. 1000+', max: 20 },
      { name: 'label', label: 'Label', type: 'text', required: true, max: 60 },
      { name: 'sub', label: 'Sub-label', type: 'text', max: 80 },
    ],
  },
];

export function getCollection(key: string) {
  return COLLECTIONS.find((c) => c.key === key) ?? null;
}
