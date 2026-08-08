# Eduexpose Student Acquisition Platform — Phase 1

A production-ready Next.js 15 + Supabase + Clerk application for Eduexpose
Technologies: a premium marketing site with a validated lead-capture form,
and a private, authenticated admin dashboard for managing every lead that
comes in. Built to be the foundation for later automation phases (CRM,
AI chat, WhatsApp, and a voice agent) without needing to be re-architected.

---

## 1. Stack

| Layer | Choice | Free tier |
|---|---|---|
| Frontend | Next.js 15 (App Router) · React 19 · TypeScript · Tailwind | — |
| Animation | Framer Motion | — |
| Forms | React Hook Form + Zod | — |
| Database | Supabase (Postgres) | 500 MB DB, 50k MAUs |
| Auth | Clerk | 10,000 MAUs |
| Email | Resend | 3,000 emails/mo, 100/day |
| Charts | Recharts | — |
| Hosting | Vercel | Hobby plan |
| Automation | n8n (self-hosted, free) or n8n Cloud free trial | — |

No paid service is required to run Phase 1 end-to-end.

---

## 2. Project structure

```
src/
  app/                    Routes (App Router)
    page.tsx              Homepage (all marketing sections)
    domains/               Full domain catalogue + /domains/[slug]
    thank-you/              Post-submission confirmation
    sign-in/[[...sign-in]]/ Clerk sign-in (no sign-up route exists — by design)
    not-admin/             Shown to signed-in users not on ADMIN_EMAILS
    admin/                  Private dashboard (Clerk + ADMIN_EMAILS protected)
      page.tsx              Overview + charts
      leads/                Lead table, filters, export
      leads/[id]/           Single lead: notes, activity, status
    api/
      leads/                POST (public, rate-limited) + GET (admin, filterable)
      leads/[id]/            GET/PATCH/DELETE (admin)
      leads/[id]/notes/      POST (admin)
      leads/export/          CSV export (admin)
      analytics/track/       Public funnel event logging
      analytics/summary/     Admin dashboard aggregates
  components/
    ui/                    Button, Input, Select, Card, etc. (design primitives)
    site/                  Navbar, Footer, Reveal (motion), page sections
    admin/                 AdminShell, StatCard, StatusBadge
  data/site-content.ts     ALL site copy lives here — see section 4
  lib/
    auth/isAdmin.ts        The real admin authorization check
    supabase/admin.ts      Server-only Supabase client (service role)
    validations/lead.ts    Zod schema shared by form + API
    webhook/trigger.ts     Signed outbound webhook to n8n
    email/sendConfirmation.ts  Resend integration
    utils/                 rateLimit, csv, leadId, utm, cn
  types/lead.ts            Lead / LeadNote / LeadActivity types
supabase/schema.sql        Full DB schema — run this once in Supabase
n8n/lead-webhook-example.json  Importable starter n8n workflow
scripts/seed-admin.ts      One-time script to register your first admin
middleware.ts              Clerk route protection for /admin
```

---

## 3. Local development

```bash
npm install
cp .env.example .env.local   # fill in real values, see section 5
npm run dev
```

Open `http://localhost:3000`. The admin dashboard is at `/admin` — you'll
be redirected to `/sign-in` until you've completed the Clerk + admin setup
in section 5.

---

## 4. Editing content (do this before launch)

Every visible string lives in **`src/data/site-content.ts`**. Fields are
commented `VERIFIED` (confirmed from Eduexpose's public site/registry as of
Aug 2026) or `CONFIGURE` (left blank/generic on purpose — Eduexpose's own
site is a client-rendered React app, so its full `/alldomains` list and
exact mission/vision copy couldn't be scraped automatically). Specifically
replace before going live:

- `domains[]` — only 3 confirmed programs are pre-filled. Add the rest from
  the live `/alldomains` page.
- `about.mission` / `about.vision` / `about.impact` — paste official copy.
- `testimonials[]` — currently generic sample themes. Replace with real,
  **consented** testimonials (name + college, with permission).
- `statCounters[]` — intentionally empty so the site never shows an
  invented number. Add real figures here once you have them; the Stats
  section renders qualitative badges until you do.

---

## 5. Deployment guide

### 5.1 Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor → New query**, paste the entire contents of
   `supabase/schema.sql`, and run it. It's idempotent — safe to re-run.
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (not currently
     used client-side, but kept for future phases)
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` — **server only,
     never expose this in client code or commit it**

### 5.2 Clerk

1. Create a free app at [clerk.com](https://clerk.com).
2. In **User & Authentication**, turn **OFF** "Allow sign-ups" — this app
   has no registration page by design; you add admins manually.
3. Copy your keys into `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and
   `CLERK_SECRET_KEY`.
4. Set `ADMIN_EMAILS` to your own email (comma-separated for more than
   one admin). This is the actual access gate — see
   `src/lib/auth/isAdmin.ts`.
5. Deploy, visit `/sign-in`, sign in with an allow-listed email. You'll
   land on `/not-admin` the first time — that's expected.
6. In the Clerk dashboard → **Users**, copy your new user's ID
   (`user_xxxxx`).
7. Run the seed script to register yourself in the `admins` table (used
   for note/activity attribution, not for the access gate itself):
   ```bash
   npm run seed:admin -- --clerk-id user_XXXXXXXX --email you@example.com --name "Your Name"
   ```
8. Visit `/admin` again — you're in.

### 5.3 Resend (lead confirmation emails — optional but recommended)

1. Create a free account at [resend.com](https://resend.com).
2. Verify a sending domain (or use their test domain while developing).
3. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`. Leave both blank to
   disable confirmation emails without breaking anything else — the lead
   still saves, `confirmation_email_sent` just stays `false`.

### 5.4 Vercel

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add every variable from `.env.example` in **Project Settings →
   Environment Variables** (use your real values, not the placeholders).
4. Set `NEXT_PUBLIC_SITE_URL` to your production URL once you know it
   (needed for correct sitemap/OG URLs) and redeploy.
5. Deploy. Free Hobby plan is sufficient for Phase 1 traffic levels.

### 5.5 n8n (optional, for outbound automation)

1. Run n8n free via Docker (`docker run -it --rm -p 5678:5678 n8nio/n8n`)
   or use n8n Cloud's free trial.
2. Import `n8n/lead-webhook-example.json`.
3. Copy the webhook's production URL into `N8N_LEAD_WEBHOOK_URL`.
4. Set `WEBHOOK_SIGNING_SECRET` to a long random string, matching it in
   both this app's env vars and the n8n workflow's signature-check node.
5. Every new lead now POSTs to n8n automatically (see
   `src/lib/webhook/trigger.ts`), and every attempt — success or failure —
   is logged to the `webhook_logs` table for debugging/replay.

---

## 6. Free-tier limitations, stated honestly

- **Rate limiting** (`src/lib/utils/rateLimit.ts`) is in-memory. It resets
  on redeploy and doesn't share state across concurrent serverless
  instances. Fine at Phase 1 traffic; swap for Upstash Redis (10k free
  commands/day) if you outgrow it — same function signature, small diff.
- **Resend's free tier** caps at 100 emails/day. Fine for lead
  confirmations at this stage; you'll see it in Resend's dashboard if you
  approach the limit.
- **Supabase free tier** pauses projects after 7 days with zero API
  requests. A live site with any traffic won't hit this; a totally idle
  demo might — just open the Supabase dashboard to un-pause.
- **AI Voice Agent (Phase 4)**: real PSTN phone calls are not free
  anywhere — Twilio, Exotel, Plivo etc. all charge per minute. This is
  architected for (see `docs/ARCHITECTURE.md` and the
  `voice_agent_call_status` column already in the schema), but actually
  placing/receiving calls will need a paid telephony provider plugged in
  when you reach Phase 4. Everything else in that phase (LLM reasoning,
  language handling, conversation memory) can run on free-tier LLM APIs.

---

## 7. What's next

See `docs/ARCHITECTURE.md` for how Phases 2–5 (CRM, AI chat, voice agent,
full BD operating system) plug into what's already built here without
requiring a rewrite.
