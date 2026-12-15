import type { Env, LeadInput, DeepFinding, AuditResult } from "./types";

function corsHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function json(data: unknown, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

function normalizeUrl(raw: string): string | null {
  let u = raw.trim();
  if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try {
    const parsed = new URL(u);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function runDeepAudit(website: string): Promise<AuditResult> {
  const findings: DeepFinding[] = [];
  let score = 100;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(website, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "WebRehabSTL-Audit/1.0 (+https://webrehabstl.com)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timeout);

    const finalUrl = res.url;
    const headers = res.headers;
    const html = await res.text();
    const lower = html.toLowerCase();

    if (!finalUrl.startsWith("https://")) {
      findings.push({ category: "Security", level: "bad", message: "Site is not served over HTTPS." });
      score -= 20;
    } else {
      findings.push({ category: "Security", level: "info", message: "HTTPS is enabled." });
    }

    if (!res.ok) {
      findings.push({ category: "Availability", level: "bad", message: `Server responded with ${res.status}.` });
      score -= 25;
    }

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "";
    if (!title) {
      findings.push({ category: "SEO", level: "bad", message: "Missing or empty <title> tag." });
      score -= 15;
    } else if (title.length < 10) {
      findings.push({ category: "SEO", level: "warn", message: `Title is very short: “${title}”.` });
      score -= 8;
    } else {
      findings.push({ category: "SEO", level: "info", message: `Title present (${title.length} chars).` });
    }

    if (!/name=["']description["']/i.test(html)) {
      findings.push({ category: "SEO", level: "warn", message: "No meta description found." });
      score -= 8;
    }

    if (!/name=["']viewport["']/i.test(html)) {
      findings.push({ category: "Mobile", level: "bad", message: "No viewport meta — likely poor mobile layout." });
      score -= 15;
    } else {
      findings.push({ category: "Mobile", level: "info", message: "Viewport meta present." });
    }

    const hasTel = /href=["']tel:/i.test(html) || /\(\d{3}\)\s*\d{3}[-.\s]?\d{4}/.test(html);
    const hasEmail = /href=["']mailto:/i.test(html);
    const hasForm = /<form[\s>]/i.test(html);
    if (!hasTel && !hasEmail && !hasForm) {
      findings.push({ category: "Conversion", level: "bad", message: "No obvious phone, email, or form on the homepage." });
      score -= 15;
    } else {
      const bits = [hasTel && "phone", hasEmail && "email", hasForm && "form"].filter(Boolean);
      findings.push({ category: "Conversion", level: "info", message: `Contact signals found: ${bits.join(", ")}.` });
    }

    if (!headers.get("strict-transport-security")) {
      findings.push({ category: "Security", level: "warn", message: "Missing HSTS header." });
      score -= 5;
    }

    if (lower.includes("wix.com") || lower.includes("static.wix")) {
      findings.push({ category: "Platform", level: "warn", message: "Looks like a Wix site — speed and ownership tradeoffs are common." });
      score -= 5;
    }
    if (lower.includes("cdn.squarespace") || lower.includes("squarespace.com")) {
      findings.push({ category: "Platform", level: "warn", message: "Looks like Squarespace — fine for some businesses, limited for local lead capture." });
      score -= 3;
    }

    if (html.length > 500_000) {
      findings.push({ category: "Performance", level: "warn", message: "Homepage HTML is very large — may hurt mobile load time." });
      score -= 8;
    }

    score = Math.max(0, Math.min(100, score));
  } catch {
    clearTimeout(timeout);
    findings.push({
      category: "Availability",
      level: "bad",
      message: "Could not fetch the site (timeout, blocked, or offline).",
    });
    score = 20;
  }

  return {
    website,
    score,
    findings,
    fetchedAt: new Date().toISOString(),
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = env.SITE_ORIGIN || "*";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({ ok: true, service: "webrehabstl-audit" }, 200, origin);
    }

    if (url.pathname === "/audit" && request.method === "POST") {
      let body: LeadInput;
      try {
        body = (await request.json()) as LeadInput;
      } catch {
        return json({ error: "Invalid JSON body" }, 400, origin);
      }

      const website = normalizeUrl(body.website || "");
      const name = (body.name || "").trim();
      const email = (body.email || "").trim();
      const notes = (body.notes || "").trim();

      if (!website) return json({ error: "Valid website URL required" }, 400, origin);
      if (!name || !email) return json({ error: "Name and email required" }, 400, origin);
      if (!isValidEmail(email)) return json({ error: "Valid email required" }, 400, origin);

      const audit = await runDeepAudit(website);

      let leadId: string | null = null;
      if (env.DB) {
        leadId = crypto.randomUUID();
        try {
          await env.DB.prepare(
            `INSERT INTO leads (id, name, email, website, notes, deep_findings, score, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`
          )
            .bind(leadId, name, email, website, notes || null, JSON.stringify(audit.findings), audit.score)
            .run();
        } catch (e) {
          console.error("D1 insert failed", e);
        }
      }

      return json(
        {
          ok: true,
          leadId,
          audit,
          message: leadId
            ? "Report ready. We saved your request and will follow up."
            : "Report ready. (Lead storage not yet connected — results still returned.)",
        },
        200,
        origin
      );
    }

    if (url.pathname === "/leads" && request.method === "GET") {
      if (!env.DB) {
        return json({ error: "Database not configured", leads: [] }, 503, origin);
      }
      const { results } = await env.DB.prepare(
        `SELECT id, created_at, name, email, website, notes, status, score, source
         FROM leads ORDER BY created_at DESC LIMIT 50`
      ).all();
      return json({ leads: results }, 200, origin);
    }

    return json({ error: "Not found" }, 404, origin);
  },
};
