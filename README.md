# Zenith Wellness Studio — Renaissance app block

The website and booking system for Zenith Wellness Studio, Michigan's first fully immersive sound bath & rest therapy spa at the Russell Industrial Center (1600 Clay St, Building 1, Suite 144, Detroit).

Built from the [Renaissance app block template](https://github.com/buidl-renaissance/renaissance-app-block-template) with Next.js (pages router), styled-components, Drizzle ORM and Turso (libSQL).

## Features

- **Catalog from the database.** Services, weekly schedules and dated sessions live in Turso. The home page is statically rendered and refreshes every minute, and immediately after admin edits.
- **Native booking** at `/book/[slug]`:
  - *Scheduled* services: guests pick a session with live remaining spots. Capacity is enforced atomically in the database.
  - *Request* services (private sessions, passes): guests propose a time and the studio confirms it.
  - Guests get a confirmation email with a signed link to `/bookings/[reference]`, where they can view or cancel.
- **Private event inquiries** (groups, Tea Dojo parties, house cleansing, in-home) from the home page. The studio is notified by email.
- **Admin panel** at `/admin`:
  - Dashboard, bookings (status, payment, notes, request confirmation) and inquiries.
  - Services CRUD with image upload, weekly schedules, dated sessions, per-session capacity, cancellations and guest rosters.
- **Payments are not collected yet.** Bookings record an amount and `paymentStatus` (`unpaid`, meaning pay at the studio), ready for a payment provider.

## Data model

`services`, `schedules` (weekly rules in America/Detroit time), `sessions` (concrete occurrences and overrides), `bookings`, `inquiries`, `media` (uploaded images). See `src/db/schema.ts`.

Occurrences are generated from schedules for the next 8 weeks and merged with `sessions`. A session row is created the first time an occurrence is booked or edited.

## Admin access

Admins sign in with phone + PIN (app-context and QR sessions can't reach admin). Grant access after the person has registered at `/register`:

```bash
yarn admin:promote 313-555-0123          # make admin
yarn admin:promote 313-555-0123 --demote # remove admin
```

Run it with the production `TURSO_*` variables in `.env.local` to promote on production.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `TURSO_DATABASE_URL` | yes | Turso database URL (`libsql://…`) |
| `TURSO_AUTH_TOKEN` | yes | Turso auth token |
| `SESSION_SECRET` | yes | 32+ random characters; signs session cookies and booking links |
| `RESEND_API_KEY` | for email | Resend API key; without it emails are skipped and logged |
| `EMAIL_FROM` | for email | Verified sender, e.g. `Zenith Wellness Studio <bookings@yourdomain.com>` |
| `STUDIO_NOTIFY_EMAIL` | optional | Where booking and inquiry notifications go (defaults to the studio Gmail) |
| `NEXT_PUBLIC_SITE_URL` | optional | Public base URL used in email links (defaults to the Vercel production URL) |

## Development

```bash
yarn install
USE_LOCAL=true yarn db:deploy   # migrate + seed a local dev.sqlite3
USE_LOCAL=true yarn dev
```

`yarn db:deploy` runs migrations and seeds an empty catalog from `src/data/seed-services.json`. On Vercel it runs automatically through the `vercel-build` script. The seed never overwrites an existing catalog, so admin edits are safe across deploys.

Brand content (contact, hours, group packages, testimonials) lives in `src/lib/zenith.ts`. Images are served from `public/images`.
