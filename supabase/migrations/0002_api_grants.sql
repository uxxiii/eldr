-- =====================================================================
-- eldr. admin — API role grants
-- Newer Supabase projects don't auto-grant table access to the Data API
-- roles. Row Level Security (from 0001) still decides which ROWS each
-- role can see; these grants only let the roles reach the tables.
-- Run in Supabase: SQL Editor → paste → Run.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Public website: read-only access to published content (RLS filters to published rows).
grant select on
  public.programmes, public.results, public.achievements, public.coaches,
  public.testimonials, public.faqs, public.schedule_slots, public.impact_numbers,
  public.blog_posts
to anon;

-- Signed-in users: full table access, but RLS limits everything to admins.
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Server-side service role (demo form inserts, seed & admin scripts).
grant all on all tables in schema public to service_role;

-- Helper functions used inside RLS policies.
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_owner() to anon, authenticated, service_role;

-- Apply the same to tables created later.
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
