-- =====================================================================
-- eldr. admin — initial schema
-- Run in Supabase: Dashboard → SQL Editor → paste → Run
-- (or `npx supabase db push` if you link the CLI).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Admin users & roles
-- ---------------------------------------------------------------------
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null,
  role       text not null default 'admin' check (role in ('owner', 'admin', 'coach')),
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER so RLS policies can call it without recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and role = 'owner');
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Leads (demo requests / enquiries)
-- ---------------------------------------------------------------------
create table public.leads (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  student_name  text not null,
  grade         text,
  programme     text,
  parent_name   text,
  parent_phone  text not null,
  parent_email  text,
  source        text not null default 'demo_form'
                check (source in ('demo_form', 'whatsapp', 'phone', 'school', 'referral', 'manual')),
  status        text not null default 'new'
                check (status in ('new', 'contacted', 'demo_scheduled', 'demo_done', 'enrolled', 'lost')),
  demo_at       timestamptz,
  page_path     text,
  student_id    uuid  -- set when converted (FK added below)
);
create index leads_status_idx on public.leads (status);
create index leads_created_idx on public.leads (created_at desc);
create trigger leads_touch before update on public.leads
  for each row execute function public.touch_updated_at();

create table public.lead_notes (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete cascade,
  author     text,
  body       text not null,
  created_at timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at desc);

-- ---------------------------------------------------------------------
-- Blog
-- ---------------------------------------------------------------------
create table public.blog_posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null,
  excerpt      text not null default '',
  category     text not null default 'Tournament Stories'
               check (category in ('Tournament Stories', 'MasterClass', 'Parent Guides')),
  cover_image  text,
  body         text not null default '',          -- Markdown
  read_time    text,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger blog_posts_touch before update on public.blog_posts
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Site content collections (edited from /admin/content)
-- ---------------------------------------------------------------------
create table public.programmes (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  tag          text not null,
  title        text not null,
  audience     text not null default 'all' check (audience in ('junior', 'senior', 'all')),
  description  text not null,
  highlights   text[] not null default '{}',
  format_badge text,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.results (
  id           uuid primary key default gen_random_uuid(),
  rank         text not null,
  title        text not null,
  event        text not null,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.achievements (
  id           uuid primary key default gen_random_uuid(),
  tournament   text not null,
  badge        text not null,
  story        text not null,
  image        text,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.coaches (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  role         text not null,
  bio          text not null,
  photo        text,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  quote        text not null,
  parent       text not null,
  caption      text,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.faqs (
  id           uuid primary key default gen_random_uuid(),
  question     text not null,
  answer       text not null,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.schedule_slots (
  id           uuid primary key default gen_random_uuid(),
  track        text not null,
  slots        text[] not null default '{}',
  cap          text,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

create table public.impact_numbers (
  id           uuid primary key default gen_random_uuid(),
  value        text not null,
  label        text not null,
  sub          text,
  sort_order   int not null default 0,
  is_published boolean not null default true
);

-- ---------------------------------------------------------------------
-- Students, batches, enrolments, payments (mini CRM)
-- ---------------------------------------------------------------------
create table public.batches (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  programme    text,                       -- e.g. "Junior Batch"
  level        text check (level in ('junior', 'senior', 'mixed')),
  schedule     text,                       -- e.g. "Tue & Thu · 6 PM IST"
  coach        text,
  capacity     int not null default 8 check (capacity > 0),
  start_date   date,
  meeting_link text,
  status       text not null default 'active' check (status in ('upcoming', 'active', 'completed')),
  created_at   timestamptz not null default now()
);

create table public.students (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  grade        text,
  school       text,
  city         text,
  parent_name  text,
  parent_phone text,
  parent_email text,
  status       text not null default 'active' check (status in ('active', 'paused', 'left')),
  joined_on    date not null default current_date,
  notes        text,
  lead_id      uuid references public.leads (id) on delete set null,
  created_at   timestamptz not null default now()
);

alter table public.leads
  add constraint leads_student_fk foreign key (student_id) references public.students (id) on delete set null;

create table public.enrolments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students (id) on delete cascade,
  batch_id    uuid not null references public.batches (id) on delete cascade,
  enrolled_on date not null default current_date,
  status      text not null default 'active' check (status in ('active', 'ended')),
  unique (student_id, batch_id)
);

create table public.payments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students (id) on delete cascade,
  amount      numeric(10, 2) not null check (amount >= 0),
  paid_on     date not null default current_date,
  period      text,                         -- e.g. "Jan–Mar 2027"
  method      text check (method in ('upi', 'bank', 'cash', 'card', 'other')),
  reference   text,
  notes       text,
  created_at  timestamptz not null default now()
);
create index payments_paid_on_idx on public.payments (paid_on desc);

-- ---------------------------------------------------------------------
-- Row Level Security
--   * Admin-only for all private data.
--   * Public (anon) may SELECT published site content only.
--   * Leads are inserted server-side with the service role, never by anon.
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'admin_users','leads','lead_notes','blog_posts','programmes','results','achievements',
    'coaches','testimonials','faqs','schedule_slots','impact_numbers',
    'batches','students','enrolments','payments'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "admins full access" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t
    );
  end loop;

  foreach t in array array[
    'programmes','results','achievements','coaches','testimonials','faqs','schedule_slots','impact_numbers'
  ] loop
    execute format(
      'create policy "public read published" on public.%I for select to anon, authenticated using (is_published)',
      t
    );
  end loop;
end $$;

create policy "public read published posts" on public.blog_posts
  for select to anon, authenticated using (status = 'published');

-- Only owners may change who is an admin.
drop policy "admins full access" on public.admin_users;
create policy "admins read admins" on public.admin_users
  for select to authenticated using (public.is_admin());
create policy "owners manage admins" on public.admin_users
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- ---------------------------------------------------------------------
-- Storage: public "media" bucket for blog covers, coach photos, etc.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "admins upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "admins update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "admins delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());
