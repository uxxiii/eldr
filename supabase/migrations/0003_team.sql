-- =====================================================================
-- eldr. — Team portal: employees, tasks, work logs
-- Run in Supabase: SQL Editor → paste → Run (after 0001 and 0002).
--
-- Roles:  owner / admin → full admin dashboard
--         staff         → team portal only (/team)
-- Every rule below is enforced by Row Level Security, not just the UI.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Team members (extends admin_users)
-- ---------------------------------------------------------------------
alter table public.admin_users drop constraint if exists admin_users_role_check;
update public.admin_users set role = 'staff' where role = 'coach';
alter table public.admin_users
  add constraint admin_users_role_check check (role in ('owner', 'admin', 'staff'));

alter table public.admin_users
  add column if not exists email     text,
  add column if not exists title     text,          -- e.g. "Debate Coach"
  add column if not exists phone     text,
  add column if not exists is_active boolean not null default true;

update public.admin_users a set email = u.email from auth.users u where u.id = a.user_id and a.email is null;

-- Admin = active owner/admin. Member = any active team member.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and role in ('owner', 'admin') and is_active
  );
$$;

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and role = 'owner' and is_active
  );
$$;

create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and is_active);
$$;
grant execute on function public.is_member() to anon, authenticated, service_role;

create policy "members read self" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Leads: assign to a team member
-- ---------------------------------------------------------------------
alter table public.leads
  add column if not exists assigned_to uuid references public.admin_users (user_id) on delete set null;
create index if not exists leads_assigned_idx on public.leads (assigned_to);

create policy "staff read assigned leads" on public.leads
  for select to authenticated using (assigned_to = auth.uid() and public.is_member());
create policy "staff update assigned leads" on public.leads
  for update to authenticated
  using (assigned_to = auth.uid() and public.is_member())
  with check (assigned_to = auth.uid());

-- Staff may change only status + demo time on their leads.
create or replace function public.leads_staff_guard()
returns trigger language plpgsql as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if (to_jsonb(new) - array['status', 'demo_at', 'updated_at'])
     is distinct from (to_jsonb(old) - array['status', 'demo_at', 'updated_at']) then
    raise exception 'You can only change the status and demo time of an assigned lead.';
  end if;
  return new;
end $$;
create trigger leads_staff_guard before update on public.leads
  for each row execute function public.leads_staff_guard();

create policy "staff read notes on assigned leads" on public.lead_notes
  for select to authenticated
  using (public.is_member() and exists (select 1 from public.leads l where l.id = lead_id and l.assigned_to = auth.uid()));
create policy "staff add notes on assigned leads" on public.lead_notes
  for insert to authenticated
  with check (public.is_member() and exists (select 1 from public.leads l where l.id = lead_id and l.assigned_to = auth.uid()));

-- ---------------------------------------------------------------------
-- Batches: link a coach (team member) → they see batch, roster, students
-- ---------------------------------------------------------------------
alter table public.batches
  add column if not exists coach_id uuid references public.admin_users (user_id) on delete set null;
create index if not exists batches_coach_idx on public.batches (coach_id);

create policy "staff read own batches" on public.batches
  for select to authenticated using (coach_id = auth.uid() and public.is_member());

create policy "staff read own rosters" on public.enrolments
  for select to authenticated
  using (public.is_member() and exists (select 1 from public.batches b where b.id = batch_id and b.coach_id = auth.uid()));

create policy "staff read own students" on public.students
  for select to authenticated
  using (
    public.is_member() and exists (
      select 1 from public.enrolments e join public.batches b on b.id = e.batch_id
      where e.student_id = students.id and e.status = 'active' and b.coach_id = auth.uid()
    )
  );
-- (payments stay admin-only)

-- ---------------------------------------------------------------------
-- Blog: staff write drafts, admins publish
-- ---------------------------------------------------------------------
alter table public.blog_posts
  add column if not exists author_id    uuid references public.admin_users (user_id) on delete set null,
  add column if not exists author_name  text,
  add column if not exists submitted_at timestamptz;   -- staff "submit for review"

create policy "staff read own posts" on public.blog_posts
  for select to authenticated using (author_id = auth.uid() and public.is_member());
create policy "staff create drafts" on public.blog_posts
  for insert to authenticated
  with check (author_id = auth.uid() and status = 'draft' and public.is_member());
create policy "staff edit own drafts" on public.blog_posts
  for update to authenticated
  using (author_id = auth.uid() and status = 'draft' and public.is_member())
  with check (author_id = auth.uid() and status = 'draft');
create policy "staff delete own drafts" on public.blog_posts
  for delete to authenticated using (author_id = auth.uid() and status = 'draft' and public.is_member());

-- ---------------------------------------------------------------------
-- Tasks
-- ---------------------------------------------------------------------
create table public.tasks (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  description     text,
  assigned_to     uuid references public.admin_users (user_id) on delete set null,
  created_by      uuid references public.admin_users (user_id) on delete set null,
  created_by_name text,
  due_date        date,
  priority        text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status          text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  completed_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index tasks_assigned_idx on public.tasks (assigned_to, status);
create trigger tasks_touch before update on public.tasks
  for each row execute function public.touch_updated_at();

create or replace function public.tasks_guard()
returns trigger language plpgsql as $$
begin
  -- Staff may only move their task between statuses.
  if tg_op = 'UPDATE' and auth.uid() is not null and not public.is_admin() then
    if (to_jsonb(new) - array['status', 'completed_at', 'updated_at'])
       is distinct from (to_jsonb(old) - array['status', 'completed_at', 'updated_at']) then
      raise exception 'You can only change the status of your task.';
    end if;
  end if;
  -- Keep completed_at in sync with status.
  if new.status = 'done' and (tg_op = 'INSERT' or old.status is distinct from 'done') then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  end if;
  return new;
end $$;
create trigger tasks_guard before insert or update on public.tasks
  for each row execute function public.tasks_guard();

create table public.task_comments (
  id          uuid primary key default gen_random_uuid(),
  task_id     uuid not null references public.tasks (id) on delete cascade,
  author_id   uuid references public.admin_users (user_id) on delete set null,
  author_name text,
  body        text not null,
  created_at  timestamptz not null default now()
);
create index task_comments_task_idx on public.task_comments (task_id, created_at);

-- ---------------------------------------------------------------------
-- Work logs
-- ---------------------------------------------------------------------
create table public.work_logs (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.admin_users (user_id) on delete cascade,
  work_date        date not null default current_date,
  hours            numeric(4, 2) not null check (hours > 0 and hours <= 16),
  activity         text not null check (activity in ('class', 'demo', 'prep', 'content', 'admin', 'other')),
  batch_id         uuid references public.batches (id) on delete set null,
  description      text not null default '',
  status           text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note      text,
  reviewed_by_name text,
  reviewed_at      timestamptz,
  created_at       timestamptz not null default now()
);
create index work_logs_user_date_idx on public.work_logs (user_id, work_date desc);
create index work_logs_status_idx on public.work_logs (status);

-- Staff entries are always (re)submitted as pending; only admins review.
create or replace function public.work_logs_guard()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.status := 'pending';
    new.reviewed_at := null;
    new.reviewed_by_name := null;
    if tg_op = 'UPDATE' then new.user_id := old.user_id; end if;
  end if;
  return new;
end $$;
create trigger work_logs_guard before insert or update on public.work_logs
  for each row execute function public.work_logs_guard();

-- ---------------------------------------------------------------------
-- RLS for new tables
-- ---------------------------------------------------------------------
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.work_logs enable row level security;

create policy "admins full access" on public.tasks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "staff read own tasks" on public.tasks
  for select to authenticated using (assigned_to = auth.uid() and public.is_member());
create policy "staff update own tasks" on public.tasks
  for update to authenticated using (assigned_to = auth.uid() and public.is_member()) with check (assigned_to = auth.uid());

create policy "admins full access" on public.task_comments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "staff read comments on own tasks" on public.task_comments
  for select to authenticated
  using (public.is_member() and exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = auth.uid()));
create policy "staff comment on own tasks" on public.task_comments
  for insert to authenticated
  with check (
    author_id = auth.uid() and public.is_member()
    and exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = auth.uid())
  );

create policy "admins full access" on public.work_logs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "staff read own logs" on public.work_logs
  for select to authenticated using (user_id = auth.uid() and public.is_member());
create policy "staff add own logs" on public.work_logs
  for insert to authenticated with check (user_id = auth.uid() and public.is_member());
create policy "staff edit own unapproved logs" on public.work_logs
  for update to authenticated
  using (user_id = auth.uid() and status in ('pending', 'rejected') and public.is_member())
  with check (user_id = auth.uid());
create policy "staff delete own pending logs" on public.work_logs
  for delete to authenticated using (user_id = auth.uid() and status = 'pending' and public.is_member());

-- Staff may upload blog cover images (into media/blog/ only); deleting stays admin-only.
create policy "members upload blog images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_member() and (storage.foldername(name))[1] = 'blog');

grant select, insert, update, delete on public.tasks, public.task_comments, public.work_logs to authenticated;
grant all on public.tasks, public.task_comments, public.work_logs to service_role;
