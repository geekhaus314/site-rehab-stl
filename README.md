# Web Rehab STL

Astro + Svelte public site for webrehabstl.com. Merges to `feat/astro-svelte-engine` deploy live. The design rules and the audit of the earlier workshop look are in `docs/ANTI_SLOP.md`.

The public site has six themes: Nocturne, Matrix, Cyan Field, Paper, BIOS, and Locker. Paper is a spiral notebook. BIOS is a late-night blue-black theme with a decorative cube field when FX is on. A stored `blueprint` choice maps to BIOS.

## What this site does

- `/` instant homepage checkup, a terminal that runs that checkup, four-question estimator, posted rates, FAQ
- `/hive/hunt` hidden notes, linked from the footer
- `/services` rate sheet and estimator
- `/work` live projects
- `/about` Jake Viefhaus, with the owner-supplied headshot
- `/designs` concept snapshots, not a second price list
- `/trust` written guarantees
- `/contact` work request form with `?tier=` preselection and a `company_website` honeypot
- `/privacy`
- `POST /api/checkup/scan` instant homepage report
- `POST /api/checkup` follow-up checkup request
- `POST /api/contact` work request

Public forms post to the same Worker that serves the site. The old `webrehabstl-api.geekhaus314.workers.dev` URL is not used.

## Storage and email

Leads go to the existing D1 database `webrehabstl-leads` (`a38546ef-3b32-4458-a58f-bf433255eee8`). That database already belongs to this site, is empty, and already has `leads` and `rate_limits`. Reusing `local-outreach` would mix this site with the outreach CRM, so it is not used.

Worker previews use a separate database, `webrehabstl-leads-preview` (`a1505637-636b-465c-a8e2-99c876b1f91a`), so a preview form post does not write into the production leads database.

A notification email goes to `geekhaus314@proton.me` through Resend when `RESEND_API_KEY` and `LEAD_FROM_EMAIL` are set. If email fails, the lead is still saved and the form returns a saved-but-not-emailed message.

## Local

Use Node 24. The lockfile records every Rollup optional platform package so `npm ci` works on npm 10 and npm 11.

```bash
npm ci
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply webrehabstl-leads --local
npm run build
npx wrangler dev
```

`EMAIL_MOCK=1` in `.dev.vars` records the notification in the Worker log instead of calling Resend.

## Deploy

Workers Builds should use:

- Build command: `npm ci && npm run build`
- Deploy command: `npx wrangler deploy`

`wrangler.jsonc` sets `workers_dev` and `preview_urls` to false so deploys do not re-enable the public workers.dev URL. Custom domain routes stay as they are in that file.

Remote setup, after review:

```bash
npx wrangler d1 migrations apply webrehabstl-leads --remote
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put LEAD_FROM_EMAIL
```

`LEAD_FROM_EMAIL` must be a Resend-verified sender on webrehabstl.com.

## Admin

`/admin` still redirects to `admin.webrehabstl.com`. That dashboard is not part of this cutover.
