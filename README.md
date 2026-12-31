# Web Rehab STL

Astro + Svelte public site, separate **admin.webrehabstl.com** dashboard, Cloudflare Workers API.

## Apps

| App | URL | Path |
|-----|-----|------|
| Public site | webrehabstl.com | `/` (this package root) |
| Admin dashboard | **admin.webrehabstl.com** | `/admin-app` |
| API | api.webrehabstl.com (or `*.workers.dev`) | `/workers` |

## Stack

- **Public:** Astro 5 + Svelte 5 islands + Three.js hero
- **Admin:** Astro + Svelte on subdomain `admin.webrehabstl.com`
- **Edge:** Cloudflare Worker (leads, deeper audit, Workers AI pitch, send/follow-up)
- **Storage:** D1 (recommended) or KV for leads

## Public routes

- `/` checkup, diagnostic ledger, `#pricing`
- `/services` same `#pricing` rate table
- `/trust` written guarantees
- `/contact` work request form with `?tier=` preselection and `company_website` honeypot
- `/work` live projects
- `/privacy`

The contact form posts to the Worker `POST /api/contact`. Until that Worker is deployed with D1 and outbound email, the form falls back to a mailto draft.

## Local

```bash
# public site
npm install
npm run dev

# admin app
cd admin-app && npm install && npm run dev

# worker
cd workers && npm install && npx wrangler dev
```

## Deploy

1. Pages project `webrehabstl` → root build → custom domain webrehabstl.com
2. Pages project `webrehabstl-admin` → `admin-app` build → custom domain **admin.webrehabstl.com**
3. Worker `webrehabstl-api` → routes for audit/leads/pitch (bind D1 + AI)

DNS: CNAME `admin` → Pages admin project.

## Roadmap

- [x] Astro public shell + hybrid audit (client light checks)
- [x] admin.webrehabstl.com app scaffold
- [x] Worker API skeleton (leads, audit, pitch)
- [ ] D1 schema + real persistence
- [ ] Admin auth (password or Cloudflare Access)
- [ ] Workers AI pitch + Resend/email send + follow-up
- [ ] Port services/work pages; cut over production
