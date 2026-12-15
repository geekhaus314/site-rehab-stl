# Web Rehab STL (Astro + Svelte engine)

Astro is the site engine. Interactive pieces are **Svelte** islands. Three.js powers a lightweight hero visual.

## Stack

| Layer | Choice |
|-------|--------|
| Engine | Astro |
| Interactive UI | Svelte islands |
| Visual | Three.js (respects `prefers-reduced-motion`) |
| Edge (planned) | Cloudflare Workers + D1 + Workers AI |
| Deploy target | Cloudflare Pages (`main`) |

## Commands

```bash
cd astro-tmp
npm install
npm run dev
npm run build
```

## Structure

- `src/pages/` — routes (`/`, `/admin`)
- `src/components/` — Header (Astro), HybridAudit (Svelte), HeroThree (Svelte)
- `src/lib/studio.ts` — business data
- `workers/` — edge logic stubs

## Branch

Lives on `feat/astro-svelte-engine`. Production Cloudflare branch remains `main` until this is merged and cut over.
