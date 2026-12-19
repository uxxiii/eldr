-- =====================================================================
-- eldr. — Motion bank, student/parent portal, attendance, homework, fees
-- Run in Supabase: SQL Editor → paste → Run (after 0001–0003).
-- =====================================================================

-- ---------------------------------------------------------------------
-- MOTION BANK
-- ---------------------------------------------------------------------
create table public.motion_tournaments (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  short_name  text,
  year        int check (year between 1950 and 2100),
  format      text not null default 'Other' check (format in ('BP', 'AP', 'WSDC', 'PF', 'LD', 'Other')),
  level       text not null default 'open' check (level in ('school', 'university', 'open')),
  country     text,
  tab_url     text,                -- credit / source link
  source      text not null default 'manual' check (source in ('manual', 'tabbycat', 'csv')),
  created_at  timestamptz not null default now(),
  unique (name, year)
);

create table public.motions (
  id             uuid primary key default gen_random_uuid(),
  tournament_id  uuid references public.motion_tournaments (id) on delete cascade,
  text           text not null,
  info_slide     text,
  round          text,             -- e.g. "Round 3", "Grand Final"
  round_seq      int,
  topics         text[] not null default '{}',
  motion_type    text,             -- THW / THBT / THR / THS / THO / THP / Actor / Other
  year           int,
  format         text,
  level          text,
  status         text not null default 'published' check (status in ('published', 'hidden')),
  external_id    text unique,      -- e.g. tabbycat:wudc2024.calicotab.com:37063 (dedupe)
  source_url     text,
  created_at     timestamptz not null default now(),
  search         tsvector generated always as (
                   to_tsvector('english', coalesce(text, '') || ' ' || coalesce(info_slide, ''))
                 ) stored
);
create index motions_search_idx on public.motions using gin (search);
create index motions_topics_idx on public.motions using gin (topics);
create index motions_year_idx on public.motions (year desc);
create index motions_format_idx on public.motions (format);
create index motions_tournament_idx on public.motions (tournament_id);

-- ---------------------------------------------------------------------
-- PORTAL ACCOUNTS (students & parents) — separate from admin_users
-- ---------------------------------------------------------------------
create table public.portal_accounts (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('student', 'parent')),
  name       text not null,
  email      text,
  phone      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- Which students each portal login may see (self for a child, children for a parent).
create table public.student_access (
  user_id    uuid not null references public.portal_accounts (user_id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  relation   text not null check (relation in ('self', 'parent')),
  primary key (user_id, student_id)
);

create or replace function public.can_access_student(sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.student_access sa
    join public.portal_accounts pa on pa.user_id = sa.user_id and pa.is_active
    where sa.user_id = auth.uid() and sa.student_id = sid
  );
$$;

create or replace function public.can_access_batch(bid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.enrolments e
    join public.student_access sa on sa.student_id = e.student_id
    join public.portal_accounts pa on pa.user_id = sa.user_id and pa.is_active
    where sa.user_id = auth.uid() and e.batch_id = bid and e.status = 'active'
  );
$$;

create or replace function public.is_batch_coach(bid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.batches b
    join public.admin_users a on a.user_id = b.coach_id and a.is_active
    where b.id = bid and b.coach_id = auth.uid()
  );
$$;

create or replace function public.is_parent()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.portal_accounts where user_id = auth.uid() and kind = 'parent' and is_active);
$$;

grant execute on function public.can_access_student(uuid), public.can_access_batch(uuid),
  public.is_batch_coach(uuid), public.is_parent() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- ATTENDANCE
-- ---------------------------------------------------------------------
create table public.class_sessions (
  id            uuid primary key default gen_random_uuid(),
  batch_id      uuid not null references public.batches (id) on delete cascade,
  session_date  date not null default current_date,
  topic         text,
  taken_by      uuid references public.admin_users (user_id) on delete set null,
  taken_by_name text,
  created_at    timestamptz not null default now(),
  unique (batch_id, session_date)
);

create table public.attendance (
  session_id uuid not null references public.class_sessions (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  status     text not null check (status in ('present', 'late', 'absent', 'excused')),
  note       text,
  primary key (session_id, student_id)
);

-- ---------------------------------------------------------------------
-- HOMEWORK (documents + links, per batch)
-- ---------------------------------------------------------------------
create table public.assignments (
  id              uuid primary key default gen_random_uuid(),
  batch_id        uuid not null references public.batches (id) on delete cascade,
  title           text not null,
  description     text,
  links           jsonb not null default '[]',   -- [{label, url}]
  files           jsonb not null default '[]',   -- [{name, path}] in the private "homework" bucket
  due_date        date,
  created_by      uuid references public.admin_users (user_id) on delete set null,
  created_by_name text,
  created_at      timestamptz not null default now()
);
create index assignments_batch_idx on public.assignments (batch_id, created_at desc);

-- ---------------------------------------------------------------------
-- FEES
-- ---------------------------------------------------------------------
alter table public.programmes
  add column if not exists fee_amount numeric(10, 2),
  add column if not exists fee_cycle  text not null default 'monthly'
    check (fee_cycle in ('monthly', 'quarterly', 'one_time')),
  add column if not exists fee_note   text;

alter table public.batches
  add column if not exists fee_amount numeric(10, 2),          -- overrides the programme fee
  add column if not exists fee_cycle  text check (fee_cycle in ('monthly', 'quarterly', 'one_time'));

create table public.invoices (
  id           uuid primary key default gen_random_uuid(),
  number       text not null unique,                  -- e.g. ELDR-2027-01-0007
  student_id   uuid not null references public.students (id) on delete cascade,
  batch_id     uuid references public.batches (id) on delete set null,
  description  text not null,                          -- "Junior Batch · January 2027"
  period_key   text,                                   -- '2027-01', '2027-Q1', 'once' (dedupe per enrolment)
  amount       numeric(10, 2) not null check (amount > 0),
  due_date     date not null,
  status       text not null default 'due' check (status in ('due', 'pending_verification', 'paid', 'cancelled')),
  paid_at      timestamptz,
  created_at   timestamptz not null default now(),
  unique (student_id, batch_id, period_key)
);
create index invoices_status_idx on public.invoices (status, due_date);

alter table public.payments
  add column if not exists invoice_id     uuid references public.invoices (id) on delete set null,
  add column if not exists status         text not null default 'verified'
    check (status in ('pending', 'verified', 'rejected')),
  add column if not exists utr            text,
  add column if not exists proof_path     text,      -- private "payment-proofs" bucket
  add column if not exists submitted_by   uuid references auth.users (id) on delete set null,
  add column if not exists reviewed_by_name text,
  add column if not exists review_note    text;

-- Portal-submitted payments are always "pending"; the invoice moves to "pending_verification".
create or replace function public.payments_portal_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.status := 'pending';
    new.reviewed_by_name := null;
    new.review_note := null;
    new.submitted_by := auth.uid();
  end if;
  if new.invoice_id is not null and new.status = 'pending' then
    update public.invoices set status = 'pending_verification'
      where id = new.invoice_id and status = 'due';
  end if;
  return new;
end $$;
create trigger payments_portal_guard before insert on public.payments
  for each row execute function public.payments_portal_guard();

-- ---------------------------------------------------------------------
-- SITE SETTINGS (UPI details etc., editable in the admin)
-- ---------------------------------------------------------------------
create table public.site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (key, value) values
  ('upi', '{"vpa": "9661063981@ptaxis", "payee": "Siddhant Gautam", "note": "Scan with any UPI app"}'),
  ('fees', '{"due_day": 7, "reminder_days_before": 3}')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.motion_tournaments enable row level security;
alter table public.motions enable row level security;
alter table public.portal_accounts enable row level security;
alter table public.student_access enable row level security;
alter table public.class_sessions enable row level security;
alter table public.attendance enable row level security;
alter table public.assignments enable row level security;
alter table public.invoices enable row level security;
alter table public.site_settings enable row level security;

-- Admins: everything
do $$
declare t text;
begin
  foreach t in array array['motion_tournaments','motions','portal_accounts','student_access',
    'class_sessions','attendance','assignments','invoices','site_settings'] loop
    execute format('create policy "admins full access" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Public: motion bank + settings
create policy "public read tournaments" on public.motion_tournaments for select to anon, authenticated using (true);
create policy "public read motions" on public.motions for select to anon, authenticated using (status = 'published');
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);

-- Portal users: their own account + linked students
create policy "portal read self" on public.portal_accounts for select to authenticated using (user_id = auth.uid());
create policy "portal read own access" on public.student_access for select to authenticated using (user_id = auth.uid());
create policy "portal read students" on public.students for select to authenticated using (public.can_access_student(id));
create policy "portal read enrolments" on public.enrolments for select to authenticated using (public.can_access_student(student_id));
create policy "portal read batches" on public.batches for select to authenticated using (public.can_access_batch(id));
create policy "portal read sessions" on public.class_sessions for select to authenticated using (public.can_access_batch(batch_id));
create policy "portal read attendance" on public.attendance for select to authenticated using (public.can_access_student(student_id));
create policy "portal read assignments" on public.assignments for select to authenticated using (public.can_access_batch(batch_id));
create policy "portal read invoices" on public.invoices for select to authenticated using (public.can_access_student(student_id));
create policy "portal read payments" on public.payments for select to authenticated using (public.can_access_student(student_id));
create policy "parents submit payments" on public.payments for insert to authenticated
  with check (public.is_parent() and public.can_access_student(student_id) and status = 'pending');

-- Coaches: sessions, attendance and homework for the batches they coach
create policy "coach manage sessions" on public.class_sessions for all to authenticated
  using (public.is_batch_coach(batch_id)) with check (public.is_batch_coach(batch_id));
create policy "coach manage attendance" on public.attendance for all to authenticated
  using (exists (select 1 from public.class_sessions s where s.id = session_id and public.is_batch_coach(s.batch_id)))
  with check (exists (select 1 from public.class_sessions s where s.id = session_id and public.is_batch_coach(s.batch_id)));
create policy "coach manage assignments" on public.assignments for all to authenticated
  using (public.is_batch_coach(batch_id)) with check (public.is_batch_coach(batch_id));

-- ---------------------------------------------------------------------
-- Grants (new Supabase projects don't auto-grant)
-- ---------------------------------------------------------------------
grant select on public.motion_tournaments, public.motions, public.site_settings to anon;
grant select, insert, update, delete on public.motion_tournaments, public.motions, public.portal_accounts,
  public.student_access, public.class_sessions, public.attendance, public.assignments, public.invoices,
  public.site_settings to authenticated;
grant all on public.motion_tournaments, public.motions, public.portal_accounts, public.student_access,
  public.class_sessions, public.attendance, public.assignments, public.invoices, public.site_settings to service_role;

-- ---------------------------------------------------------------------
-- Storage: private buckets (files served via short-lived signed URLs)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('homework', 'homework', false, 20971520),          -- 20 MB
       ('payment-proofs', 'payment-proofs', false, 5242880) -- 5 MB
on conflict (id) do nothing;

create policy "team upload homework" on storage.objects for insert to authenticated
  with check (bucket_id = 'homework' and public.is_member());
create policy "parents upload payment proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and public.is_parent() and (storage.foldername(name))[1] = auth.uid()::text);
