# Web Rehab STL

This Next.js App Router application is the canonical source for the public Web
Rehab STL website at [webrehabstl.com](https://webrehabstl.com). The older
static implementation under `local-outreach/sites/site-rehab-stl/` is retained
as a migration reference; do not add new public-site features there.

## Public routes

- `/` — studio overview, services, pricing, portfolio, and estimator.
- `/st-louis-small-business-websites` — local-business landing page.
- `/website-audit` — direct website-review inquiry flow.

The homepage content and estimator inputs live in `src/lib/studio-data.ts`.
The estimator and website-review form are client-side only: they do not submit
or store visitor data. Inquiry forms prepare an email draft that the visitor
must review and send. Portfolio screenshots are local assets in
`public/shots/`; the public work gallery separates live projects from
illustrative, clearly identified design concepts.


## Project-local Slag configuration

`slag.config.json`, `slag.facts.json`, and the copied JSON schemas in this
repository describe this website only. They are maintained here and are not
part of the public `slagtech-agent-control` npm package. The site config uses
production delivery mode, records the active App Router/Cloudflare static
export capabilities, and excludes the retained `boilerplate/` migration
reference from the active application audit.

Run Slag from this repository after the package is available from npm:

```bash
npx --yes slagtech-agent-control@latest brief
npx --yes slagtech-agent-control@latest audit
npx --yes slagtech-agent-control@latest verify
npx --yes slagtech-agent-control@latest gate
```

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

The Cloudflare Pages production branch is documented as `main`. The GitHub
repository's default branch is `master`; release pull requests should target
`main` so a merge can trigger the connected Cloudflare Pages production build.
The Cloudflare dashboard's Git integration and production-branch setting are
external to this repository and must remain aligned with that documented
branch.

For an intentional manual fallback only, `npm run deploy` builds and uses
Wrangler to deploy `out/` to project `webrehabstl` on branch `main`. It
requires Cloudflare authentication. Routine releases should use the connected
Git workflow, not a manual deploy.
