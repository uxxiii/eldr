# eldr

Website, admin dashboard, team portal and student/parent portal for [eldr.co.in](https://eldr.co.in) — live online debate & public speaking for Grades 5–12.

- **Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · Supabase (database, auth, storage) · Vercel
- **Public site:** `src/app/(site)` · **Admin:** `/admin` · **Team:** `/team` · **Students & parents:** `/portal` (login at `/login`)
- **Setup:** see [ADMIN_SETUP.md](ADMIN_SETUP.md) — copy `.env.example` to `.env.local`, run the SQL files in `supabase/migrations` in order, then `npm install && npm run dev`.

`legacy-vite/` holds the previous Vite version of the site for reference.
