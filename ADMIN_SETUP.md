# eldr. admin — setup

The admin dashboard lives at **`/admin`**. It needs a (free) Supabase project for the database, logins and image storage. One-time setup takes about 10 minutes.

## 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) → **New project**. Pick region **Mumbai (ap-south-1)** — closest to your users.
2. Save the database password somewhere safe.

## 2. Create the tables

1. In Supabase, open **SQL Editor → New query**.
2. Paste the whole of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and click **Run**.
3. New query → paste [`supabase/migrations/0002_api_grants.sql`](supabase/migrations/0002_api_grants.sql) → **Run** (lets the website's API roles reach the tables; RLS still controls access).
4. New query → paste [`supabase/migrations/0003_team.sql`](supabase/migrations/0003_team.sql) → **Run** (team portal: staff role, tasks, work logs).
5. New query → paste [`supabase/migrations/0004_motions_portal_fees.sql`](supabase/migrations/0004_motions_portal_fees.sql) → **Run** (motion bank, student/parent portal, attendance, homework, fees & UPI).
6. New query → paste [`supabase/migrations/0005_fees_parent_only.sql`](supabase/migrations/0005_fees_parent_only.sql) → **Run** (bills and payments visible to parent logins only, not student logins).

This creates every table, the security rules (only admins can read leads/students/payments; the public can only read published content), and a `media` bucket for images.

## 3. Add your keys

1. Supabase → **Project Settings → API**.
2. Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` / secret key — **never share or commit this** |

## 4. Import the current content & create your login

```bash
npm run db:seed                                          # copies programmes, results, coaches, blog… into the database
npm run admin:create -- you@example.com "Your Name" owner  # prints a temporary password
npm run build && npm start                               # or: npm run dev
```

Sign in at **http://localhost:3000/admin/login**.

Add teammates from **Admin → Team → Add team member** — it creates their login and shows a temporary password to share. Roles:

| Role | Gets |
|---|---|
| `staff` | Team portal at `/team` only: work log, their tasks, batches they coach (roster, no fees), leads assigned to them, blog drafts |
| `admin` | Everything in the admin dashboard (plus the team portal for their own hours) |
| `owner` | Admin + can create/promote admins and owners |

The team signs in at `/admin/login` and lands in the right place (admins → `/admin`, staff → `/team`). Students and parents have their own login at `/login` — each page turns away the other kind of account and points them to the right one.

## 5. Deploy on Vercel

1. Push the repo to GitHub → **vercel.com → Add New → Project** → import it.
2. In **Settings → Environment Variables**, add the same three variables.
3. Deploy, then point the `eldr.co.in` domain at Vercel (**Settings → Domains**).
4. In Supabase → **Authentication → URL Configuration**, set the Site URL to `https://eldr.co.in`.

## What's in the dashboard

| Section | What it does |
|---|---|
| **Dashboard** | New leads, weekly lead chart, pipeline, conversion, seats filled, fees this month, upcoming demos |
| **Leads** | Every website demo request lands here automatically. Status pipeline (New → Contacted → Demo scheduled → Demo done → Enrolled / Lost), notes, one-click WhatsApp, convert to student |
| **Students** | Profiles, batch enrolment (capacity enforced), fee payments |
| **Batches** | Cohorts with schedule, coach, meeting link, seat meter and roster |
| **Payments** | Month-by-month fee collection |
| **Blog** | Markdown editor with live preview, cover upload, draft / publish |
| **Site content** | Programmes, results, achievement stories, coaches (with photos), testimonials, FAQs, schedule, impact numbers — reorder, hide or edit; the website updates within seconds |
| **Team** | Create logins, set roles, deactivate, reset passwords; each person's hours, tasks and batches |
| **Tasks** | Board (To do / In progress / Done), assign with due date & priority, comment thread with the assignee |
| **Work logs** | Approve or send back (with a reason) hours logged by the team; filter by person/week; bulk approve |

### Team portal (`/team`)

| Section | What staff can do |
|---|---|
| **Home** | Hours this week, pending approvals, quick “Log work”, their tasks and batches |
| **Work log** | Log date · hours · activity (class, demo, prep, content, admin) · batch · notes; fix and resubmit rejected entries |
| **My tasks** | Move tasks between To do / In progress / Done, post updates |
| **My batches** | Schedule, meeting link, roster with parent WhatsApp |
| **My leads** | Leads assigned to them: update status / demo time, add notes |
| **Blog drafts** | Write posts and submit for review — admins publish |

All of this is enforced by the database (Row Level Security), not just hidden in the UI.

### Student & parent portal (`/portal`)

Create logins from **Admin → Students → (student) → Portal access**. Children and parents sign in at **`/login`** (linked as “Student & parent login” in the site footer) and land in `/portal`.

| Login | Sees |
|---|---|
| Student | Their batches & class links, homework (docs + links), attendance |
| Parent | Everything above for each of their children (one login for siblings), plus bills, UPI payment and payment history |

**Coaches** take attendance and post homework from their batch page (team portal); admins can do the same from Admin → Batches.

### Fees & UPI payments

1. Set prices in **Site content → Programmes** (fee + monthly/quarterly/one-time). Override per batch in **Batches** if needed.
2. Set your UPI ID and payee in **Payment settings** (test the ₹1 QR there).
3. Bills: **Fees & bills → Generate bills** (or automatically on the 1st of each month on Vercel — add a `CRON_SECRET` env var; `vercel.json` schedules `/api/cron/invoices`).
4. Parents pay from the portal: QR with the amount prefilled, or one-tap GPay / PhonePe / Paytm buttons on mobile, then enter the UPI reference (UTR).
5. Verify in **Fees & bills → Payments to verify** against your UPI app/bank. Send WhatsApp reminders from the Bills list.

> UPI can’t confirm payments automatically without a payment gateway — that’s why parents submit the UTR and you verify. Switch to Razorpay later for automatic confirmation.

### Motion bank (`/motions`)

Public search with filters (year, format, level, topic, motion type, tournament, info slide), random motion and a page per motion.

- **Admin → Motion bank**: import from public Tabbycat tab sites (paste URLs), import CSV, add single motions, edit/hide.
- Bulk: `npm run motions:import -- motions.csv` (columns: motion, tournament, year, format, level, round, info_slide, topics, source_url).
- Only add motions from sources that allow it (your own, tournament-published tab sites). debatedata.io’s Terms forbid scraping.

## Notes

- Until step 3 is done, the public site keeps working using the built-in content in `src/data/eldrData.ts`, and demo requests fall back to WhatsApp only.
- Website edits appear immediately (pages are regenerated on save); otherwise pages refresh hourly.
- Images: upload JPG/PNG/WebP up to 5 MB.
