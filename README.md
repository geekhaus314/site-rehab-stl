# Web Rehab STL

Public site, admin dashboard, and Cloudflare Worker API for [webrehabstl.com](https://webrehabstl.com).

## Apps

| App | URL | Path |
|-----|-----|------|
| Public site | webrehabstl.com | `/` |
| Admin dashboard | admin.webrehabstl.com | `/admin-app` |
| API | `*.workers.dev` or api.webrehabstl.com | `/workers` |

`boilerplate/` is a separate white-label Next.js client template. It is not part of the public site.

## Stack

- Public: Astro 5 + Svelte 5 islands + Three.js hero
- Admin: Astro + Svelte, server-rendered, behind Cloudflare Access
- API: Cloudflare Worker with D1 persistence
- Optional: Workers AI for admin follow-up drafts, Resend for transactional checkup email

## Local

```bash
# public site
cp .env.example .env
npm install
npm run dev

# admin app
cd admin-app
cp .env.example .env
npm install
npm run dev

# worker
cd workers
cp .dev.vars.example .dev.vars
npm install
npx wrangler d1 migrations apply webrehabstl-leads --local
npx wrangler dev
```

The public form posts to `PUBLIC_API_URL`. The admin dashboard talks to same-origin `/api/*` routes, which proxy to the Worker with `ADMIN_API_SECRET`.

## Owner setup (required before production use)

Do not deploy from this repository change. When you are ready:

1. Create the D1 database:
   ```bash
   cd workers
   npx wrangler d1 create webrehabstl-leads
   ```
   Put the returned `database_id` into `workers/wrangler.toml`.

2. Apply the schema:
   ```bash
   npx wrangler d1 migrations apply webrehabstl-leads --remote
   ```

3. Set Worker secrets:
   ```bash
   npx wrangler secret put ADMIN_API_SECRET
   npx wrangler secret put RESEND_API_KEY   # optional; checkup still saves without it
   ```
   `ADMIN_API_SECRET` must match the admin Pages secret of the same name.

4. Deploy the Worker:
   ```bash
   npx wrangler deploy
   ```
   Set the public site `PUBLIC_API_URL` to that Worker URL.

5. Protect `admin.webrehabstl.com` with Cloudflare Access:
   - Create an Access application for the admin hostname.
   - Allow only your identity (email / one-time PIN or your IdP).
   - The admin app rejects requests that lack a `Cf-Access-Jwt-Assertion` header.

6. Set admin Pages environment variables:
   - `WORKER_API_URL` — Worker origin, no trailing slash
   - `ADMIN_API_SECRET` — same value as the Worker secret
   - Do **not** set `ADMIN_DEV_OPEN` in production

7. Optional transactional email:
   - Verify `webrehabstl.com` in Resend
   - Keep `FROM_EMAIL` on a verified domain
   - If Resend is missing, the lead is still saved and the public form shows the report on the page instead of claiming an email was sent

## Checks

```bash
npm run typecheck
npm run build
npm test
npm run typecheck --prefix admin-app
npm run build --prefix admin-app
npm run typecheck --prefix workers
```

## What this API does

- `POST /api/checkup` validates input, rate-limits by IP hash, fetches the target site with SSRF protections, and saves the lead in D1. Success is returned only after the insert.
- `GET /api/leads` and related admin routes require `X-Admin-Secret`.
- Follow-up drafts are generated for the admin to send manually. The Worker does not send cold email.
