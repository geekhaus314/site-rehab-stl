# Web Rehab STL

Public site, admin dashboard, and Cloudflare Worker API for [webrehabstl.com](https://webrehabstl.com) and [webrehabstl.info](https://webrehabstl.info).

## Apps

| App | URL | Path |
|-----|-----|------|
| Public site | webrehabstl.com and webrehabstl.info | `/` |
| Admin dashboard | admin.webrehabstl.com | `/admin-app` |
| API | `*.workers.dev` or api.webrehabstl.com | `/workers` |

Canonical URLs, sitemap, and structured data stay on `https://webrehabstl.com`. Attach both apex domains and both `www` hosts to the same public Pages project.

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

This environment cannot reach your Cloudflare account until `CLOUDFLARE_API_TOKEN` is available. Create a token with D1 edit, Workers Scripts edit, Pages edit, and Access edit.

```bash
export CLOUDFLARE_API_TOKEN=...
npm install
npm run cf:setup
```

That creates D1 `webrehabstl-leads`, writes the real `database_id` into `workers/wrangler.toml`, applies migrations, and sets `ADMIN_API_SECRET`. It does **not** deploy unless you add `--deploy`.

Then finish the dashboard pieces the API cannot do alone:

1. Add custom domains `webrehabstl.com`, `www.webrehabstl.com`, `webrehabstl.info`, and `www.webrehabstl.info` to the public Pages project.
2. Protect `admin.webrehabstl.com` with Cloudflare Access and allow only your email.
3. Set admin Pages vars `WORKER_API_URL` and `ADMIN_API_SECRET` to the same values the Worker uses.
4. Set the public Pages **build** variable `PUBLIC_API_URL` to the Worker URL. Astro inlines that value at build time.
5. Optional: verify `webrehabstl.com` in Resend and set `RESEND_API_KEY`. Without it, checkups still save and the form shows the report on the page.

Do not set `ADMIN_DEV_OPEN` in production.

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
