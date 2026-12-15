# Web Rehab STL (Astro + Svelte)

New engine branch: **Astro** as the site engine, **Svelte** islands for interactive UI, **Three.js** for a lightweight hero visual, Cloudflare Pages + Workers for edge logic.

## Branch roles

- `feat/astro-svelte-engine` — this scaffold (work in progress)
- `main` — previous Next.js production target (Cloudflare Pages)
- `master` — legacy

## Stack

| Layer | Tech |
|-------|------|
| Engine | Astro 5 |
| Islands | Svelte 5 |
| Hero visual | Three.js (respects `prefers-reduced-motion`) |
| Hybrid audit | Client light checks on URL input → full free report on submit (Worker TBD) |
| Dashboard | `/admin` stub → leads + AI pitch + send/follow-up |
| Deploy | Cloudflare Pages |

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

Deploy (after build):

```bash
npm run deploy
```

## Roadmap on this branch

1. Wire hybrid audit submit → Cloudflare Worker (store lead + deeper free scan)
2. Protect `/admin` and list leads
3. Workers AI pitch generator + email send / follow-up
4. Port remaining marketing pages (services, work) from live site
5. Cut over Cloudflare Pages production branch when ready
