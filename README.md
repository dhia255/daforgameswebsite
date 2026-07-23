# DAForGames

A full-stack game publishing platform: browse, download, wishlist, review, and
pre-order games, with a complete admin dashboard for managing the catalog,
users, moderation, and analytics.

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion
- **Backend:** Node.js + Express + PostgreSQL
- **Auth:** JWT access tokens + hashed refresh tokens (httpOnly cookies)
- **Storage:** Local disk (`backend/uploads`), swappable for S3-compatible storage

This repo was generated as a complete source scaffold and has **not been
`npm install`-ed or run** in the environment that produced it (no network
access there). Follow the steps below on your own machine before relying on
it — see **Known gaps / next steps** at the bottom for anything you should
double-check first.

---

## 1. Prerequisites

- Node.js 18+
- PostgreSQL 14+
- `pg_dump` / `psql` on your PATH (used by the admin backup/restore feature)

## 2. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, JWT secrets, SMTP creds (optional in dev), etc.

npm install
createdb daforgames        # or create the DB another way

npm run migrate            # creates all tables
npm run seed                # inserts sample games, categories, admin + demo user

npm run dev                 # starts the API on http://localhost:5000
```

The seed script prints the generated admin and demo user credentials to the
console — by default:

- **Admin:** `admin@daforgames.example` / value of `ADMIN_PASSWORD` in `.env` (default `ChangeMe!123`)
- **Demo user:** `nova@example.com` / `Password123`

**Change the admin password and all JWT/cookie secrets before deploying.**

If `SMTP_USER` is not set, outgoing emails (verification, password reset) are
logged to the console instead of sent — convenient for local development.

## 3. Frontend setup

```bash
cd frontend
npm install
npm run dev                 # starts on http://localhost:3000
```

`next.config.js` proxies `/api/*` to `NEXT_PUBLIC_API_URL` (defaults to
`http://localhost:5000`), so the browser only ever talks to the frontend's own
origin — this keeps cookies same-site and avoids CORS complexity in dev.

Open `http://localhost:3000` for the public site and
`http://localhost:3000/admin/login` for the admin console.

## 4. Project structure

```
backend/
  src/
    config/db.js            # PostgreSQL pool + query/transaction helpers
    migrations/schema.sql   # full DB schema
    seed/seed.js             # sample data
    middleware/              # auth, security (helmet/CORS/rate-limit/CSRF), uploads, sanitization
    controllers/, routes/    # REST API, grouped by resource
    utils/                   # JWT, hashing, email, activity logging
  uploads/                   # user-uploaded media (created at runtime)
  backups/                   # pg_dump snapshots (created at runtime)

frontend/
  app/                       # Next.js App Router pages (public + /admin)
  components/                # shared UI (GameCard, Countdown, StarRating, admin widgets, ...)
  lib/                       # api client, auth context, i18n context, mock data
  locales/                   # en / fr / ar dictionaries
  public/sample-media/       # placeholder cover/banner/screenshot art for the seeded games
```

## 5. Key features implemented

**Public site:** home page (featured / latest / popular / announcements /
pre-orders with a live countdown), full catalog with search + category/price
filters + sort + pagination, game detail pages (gallery, trailer, system
requirements, changelog, developer info, tags, reviews with 5-star ratings and
a report action, wishlist/favorite/pre-order actions), full auth flow (signup,
login, forgot/reset password, email verification), a profile page (avatar
upload, wishlist, favorites, download history, language preference), and
About/Contact/Privacy/Terms/FAQ/Support pages. English, French, and Arabic are
supported, including RTL layout for Arabic.

**Admin dashboard** (`/admin`, guarded to `role = admin`): stats overview with
a downloads-trend chart, game management (create with drag-and-drop
screenshot/trailer/banner/build uploads, publish/unpublish/delete), user
management (roles, ban/unban, delete), review moderation (sorted by report
count, hide/unhide), pre-order tracking, site settings (name, tagline, theme
colors, logo, and announcements), and activity logs. Database backup/restore
is wired to `pg_dump`/`psql` on the server.

**Security:** bcrypt password hashing, JWT access tokens + refresh tokens
hashed at rest, helmet CSP headers, CORS locked to the frontend origin, global
+ auth-specific rate limiting, HPP protection, double-submit-cookie CSRF
protection on all state-changing requests, and input sanitization — combined
with parameterized SQL everywhere as the primary SQL-injection defense.

## 6. Known gaps / next steps

Because this was built without the ability to install packages or run a
database in the generating environment, please do the following before
treating it as production-ready:

- **Run `npm install` in both `backend/` and `frontend/`** and fix any
  version-resolution issues (dependency versions in `package.json` were
  pinned to what was current at the time of writing).
- **Smoke-test the full flow locally**: migrate → seed → sign up → verify
  email (check console logs if SMTP isn't configured) → log in → browse →
  download → review → and the admin console end to end.
- The sample game cover/banner/screenshot images in
  `frontend/public/sample-media` are generated placeholders (solid gradients
  with the game's slug as text), not real artwork — swap them for real
  assets, or re-upload games through the admin "Add Game" flow, which uses
  the real drag-and-drop upload pipeline.
- The **contact form** currently only shows a client-side success state; wire
  it to a real `/api/contact` endpoint (or an email service) if you want it
  to actually deliver messages.
- Review the CSP `connectSrc`/`scriptSrc` directives in
  `backend/src/middleware/security.js` if you add any third-party scripts or
  a CDN.
- For production, put real values in `backend/.env` (strong random JWT/cookie
  secrets, a real SMTP provider, `NODE_ENV=production`, HTTPS-only cookies),
  and consider moving `uploads/` to S3-compatible object storage for
  horizontal scaling.
