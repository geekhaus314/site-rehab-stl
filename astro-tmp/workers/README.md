# Web Rehab STL — Edge audit worker

Cloudflare Worker that:

1. Runs a **free deep audit** when a visitor submits the hybrid form
2. Stores the lead in **D1** (when bound)
3. Exposes a simple `/leads` list for the dashboard

## Endpoints

| Method | Path | Purpose |
|--------|------|--------|
| GET | `/` or `/health` | Health check |
| POST | `/audit` | Body: `{ name, email, website, notes? }` → audit + store lead |
| GET | `/leads` | Last 50 leads (lock down before production) |

## Setup

```bash
cd astro-tmp/workers
npx wrangler login
npx wrangler d1 create webrehabstl-leads
# paste database_id into wrangler.toml and uncomment [[d1_databases]]
npx wrangler d1 execute webrehabstl-leads --file=./schema.sql
npx wrangler deploy
```

After deploy, set the Worker URL in the Astro site (or use a Pages Function / route rewrite).

## Local

```bash
npx wrangler dev
```

## Next

- Protect `/leads` (Cloudflare Access or simple token)
- Workers AI pitch generator
- Email notify on new lead (Resend)
