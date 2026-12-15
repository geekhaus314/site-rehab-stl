# Web Rehab STL

This Next.js App Router application is the canonical source for the public Web
Rehab STL website at [webrehabstl.com](https://webrehabstl.com).

> **Branch roles (read this first)**
>
> - **`main`** — production branch. Cloudflare Pages is configured to build and
>   deploy from `main`. All release work and PRs should target `main`.
> - **`master`** — legacy default branch. Do not add new features here. It is
>   retained only for history; new work belongs on `main`.
>
> If the GitHub default branch is still `master`, change it to `main` in
> Settings → General → Default branch so clones and the UI match production.

The older static implementation under `local-outreach/sites/site-rehab-stl/` is
retained as a migration reference; do not add new public-site features there.

## Public routes

- `/` — studio overview, services, pricing, portfolio, and estimator.
- `/st-louis-small-business-websites` — local-business landing page.
- `/website-audit` — direct website-review inquiry flow.

Homepage content and estimator inputs live in `src/lib/studio-data.ts`.
The estimator and website-review form are client-side only: they do not submit
or store visitor data. Inquiry forms prepare an email draft that the visitor
must review and send. Portfolio screenshots are local assets in
`public/shots/`; the public work gallery separates live projects from
illustrative, clearly identified design concepts.

## Build and deployment

```bash
npm ci
npm run dev
npm run lint
npx --no-install tsc --noEmit
npm run build
```

`npm run build` creates a static Next.js export in `out/` for the existing
Cloudflare Pages project `webrehabstl`.

**Cloudflare Pages production branch = `main`.**
The GitHub default branch should also be `main`. Release pull requests target
`main` so a merge can trigger the connected Cloudflare Pages production build.

For an intentional manual fallback only:

```bash
npm run deploy
```

That builds and uses Wrangler to deploy `out/` to project `webrehabstl` on
branch `main`. It requires Cloudflare authentication. Routine releases should
use the connected Git workflow, not a manual deploy.
