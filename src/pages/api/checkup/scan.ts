import type { APIRoute } from "astro";
import { auditSummaryLine, auditWebsite } from "../../../lib/server/audit";
import { createRateLimiter, hitPersistentRateLimit } from "../../../lib/server/rateLimit";
import { clientKey, json, readEnv, textField } from "../../../lib/server/types";
import { assertResolvesPublic, parsePublicHttpUrl } from "../../../lib/server/urlSafety";

export const prerender = false;

const SCAN_TIMEOUT_MS = 8000;
const MAX_FINDINGS = 12;
const fallbackLimit = createRateLimiter({ windowMs: 60 * 60 * 1000, limit: 8 });

export const POST: APIRoute = async ({ request, locals }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Send the request as JSON." }, 400);
  }

  if (!body || typeof body !== "object") {
    return json({ error: "Enter a website address." }, 400);
  }

  const input = body as Record<string, unknown>;
  const website = textField(input.website, 500);
  const honeypot = textField(input.company_website, 120) || textField(input.company, 120);
  const env = readEnv(locals);

  const limited = await hitPersistentRateLimit(
    env.DB,
    "checkup-scan",
    clientKey(request),
    { windowMs: 60 * 60 * 1000, limit: 8 },
    fallbackLimit,
  );
  if (limited) {
    return json({ error: "Too many instant checks from this address. Try again later, or call (636) 448-3574." }, 429);
  }

  if (honeypot) {
    return json({
      summary: "No public issues recorded for this request.",
      findings: [],
      health: null,
      reachable: false,
    });
  }

  const parsed = parsePublicHttpUrl(website);
  if (!parsed.ok) {
    return json({ error: parsed.error }, 400);
  }

  const dns = await assertResolvesPublic(parsed.url.hostname);
  if (!dns.ok) {
    return json({ error: dns.error }, 400);
  }

  try {
    const result = await auditWebsite(parsed.href, "", SCAN_TIMEOUT_MS);
    if (result.finalUrl) {
      try {
        const finalParsed = parsePublicHttpUrl(result.finalUrl);
        if (!finalParsed.ok) {
          return json({ error: "The site redirected to an address that cannot be checked." }, 400);
        }
        const finalDns = await assertResolvesPublic(finalParsed.url.hostname);
        if (!finalDns.ok) {
          return json({ error: "The site redirected to an address that cannot be checked." }, 400);
        }
      } catch {
        return json({ error: "The site redirected to an address that cannot be checked." }, 400);
      }
    }

    const findings = [...result.findings]
      .sort((a, b) => b.penalty - a.penalty)
      .slice(0, MAX_FINDINGS)
      .map((finding) => ({
        code: finding.code,
        label: finding.label,
        detail: finding.detail,
        quote: finding.quote || finding.detail,
      }));

    return json({
      url: result.url,
      finalUrl: result.finalUrl || result.url,
      title: result.title,
      reachable: result.reachable,
      health: result.health,
      loadMs: result.loadMs,
      summary: auditSummaryLine(result),
      findings,
      note: "This is an automated first look at the public homepage. It is not a ranking guarantee. Send the follow-up form if you want the site reviewed by hand.",
    });
  } catch (error) {
    console.error("Instant checkup failed", { url: parsed.href, error });
    return json({ error: "The instant check could not finish. Try again, or send the follow-up form." }, 502);
  }
};
