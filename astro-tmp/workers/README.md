# Edge workers (Cloudflare)

Planned workers:

1. **audit** — deeper free site checks on submit (headers, basic SEO signals, contact paths)
2. **leads** — store inquiries (D1), list for dashboard
3. **pitch** — Workers AI pitch generator from audit + lead context
4. **send / followup** — email sender + simple follow-up cadence

Bind `AI`, `DB` (D1), and secrets (RESEND_API_KEY or similar) in wrangler.toml when ready.
