import { runDeepAudit } from "./audit";
import { getLead, hitRateLimit, insertLead, listLeads, updateLeadStatus } from "./db";
import { sendCheckupEmails } from "./email";
import {
  allowedOrigin,
  clientIp,
  corsHeaders,
  json,
  parseOrigins,
  sha256Hex,
  timingSafeEqual,
} from "./http";
import { generatePitch } from "./pitch";
import { isLeadStatus, parseCheckupBody } from "./validate";
import type { Env } from "./types";

function publicOrigins(env: Env): string[] {
  return parseOrigins(env.PUBLIC_ORIGINS);
}

function adminOrigins(env: Env): string[] {
  return parseOrigins(env.ADMIN_ORIGINS);
}

function requireAdmin(request: Request, env: Env): boolean {
  const secret = env.ADMIN_API_SECRET || "";
  if (!secret) return false;
  const header = request.headers.get("X-Admin-Secret") || "";
  const bearer = request.headers.get("Authorization") || "";
  const token = header || (bearer.startsWith("Bearer ") ? bearer.slice(7) : "");
  return Boolean(token) && timingSafeEqual(token, secret);
}

function dbReady(env: Env): boolean {
  return Boolean(env.DB);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const publicOrigin = allowedOrigin(request, publicOrigins(env));
    const adminOrigin = allowedOrigin(request, [...adminOrigins(env), ...publicOrigins(env)]);
    const isAdminPath =
      url.pathname === "/api/leads" ||
      url.pathname.startsWith("/api/leads/") ||
      url.pathname === "/api/pitch";
    const origin = isAdminPath ? adminOrigin : publicOrigin;

    if (request.method === "OPTIONS") {
      if (!origin && request.headers.get("Origin")) {
        return json({ error: "Origin not allowed" }, 403, null);
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.headers.get("Origin") && !origin) {
      return json({ error: "Origin not allowed" }, 403, null);
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      const ready = dbReady(env);
      return json(
        {
          ok: ready,
          service: "webrehabstl-api",
          database: ready ? "bound" : "missing",
          email: env.RESEND_API_KEY && env.FROM_EMAIL ? "configured" : "not_configured",
        },
        ready ? 200 : 503,
        origin,
      );
    }

    if (url.pathname === "/api/checkup" && request.method === "POST") {
      if (!dbReady(env)) {
        return json({ error: "Lead storage is not configured. The checkup was not saved." }, 503, origin);
      }

      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON body" }, 400, origin);
      }

      const parsed = parseCheckupBody(body);
      if (!parsed.ok) return json({ error: parsed.error }, 400, origin);

      if (parsed.value.company) {
        return new Response(null, { status: 204, headers: corsHeaders(origin) });
      }

      const max = Number(env.RATE_LIMIT_MAX || "5");
      const windowSec = Number(env.RATE_LIMIT_WINDOW_SEC || "3600");
      const ipHash = await sha256Hex(clientIp(request));
      const limit = await hitRateLimit(env.DB, `checkup:${ipHash}`, max, windowSec);
      if (!limit.allowed) {
        return json({ error: "Too many checkup requests. Try again later." }, 429, origin);
      }

      const audit = await runDeepAudit(parsed.value.website);
      const id = crypto.randomUUID();

      try {
        await insertLead(env.DB, {
          id,
          name: parsed.value.name,
          email: parsed.value.email,
          website: parsed.value.website,
          notes: parsed.value.notes,
          clientFindings: parsed.value.clientFindings || [],
          deepFindings: audit.findings,
          score: audit.score,
          ipHash,
        });
      } catch (error) {
        console.error("D1 insert failed", error);
        return json({ error: "The checkup could not be saved. Please try again or call (636) 448-3574." }, 500, origin);
      }

      const findings = [...(parsed.value.clientFindings || []), ...audit.findings];
      const emails = await sendCheckupEmails(env, {
        id,
        name: parsed.value.name,
        email: parsed.value.email,
        website: parsed.value.website,
        notes: parsed.value.notes,
        findings: audit.findings,
        score: audit.score,
      });

      const emailSent = emails.visitor.sent;
      const message = emailSent
        ? "Checkup saved. A copy of the report is on its way to your email."
        : "Checkup saved. The report is below. Email delivery is not configured, so keep this page or call (636) 448-3574.";

      return json(
        {
          ok: true,
          id,
          score: audit.score,
          findings,
          emailSent,
          message,
        },
        200,
        origin,
      );
    }

    if (isAdminPath) {
      if (!env.ADMIN_API_SECRET) {
        return json({ error: "Admin authentication is not configured." }, 503, origin);
      }
      if (!requireAdmin(request, env)) {
        return json({ error: "Unauthorized" }, 401, origin);
      }
      if (!dbReady(env)) {
        return json({ error: "Database not configured" }, 503, origin);
      }
    }

    if (url.pathname === "/api/leads" && request.method === "GET") {
      const leads = await listLeads(env.DB);
      return json({ leads }, 200, origin);
    }

    const leadMatch = url.pathname.match(/^\/api\/leads\/([^/]+)$/);
    if (leadMatch && request.method === "GET") {
      const lead = await getLead(env.DB, leadMatch[1]);
      if (!lead) return json({ error: "Lead not found" }, 404, origin);
      return json({ lead }, 200, origin);
    }

    if (leadMatch && request.method === "PATCH") {
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON body" }, 400, origin);
      }
      const status = body && typeof body === "object" ? (body as { status?: unknown }).status : undefined;
      if (!isLeadStatus(status)) {
        return json({ error: "status must be new, contacted, or closed" }, 400, origin);
      }
      const updated = await updateLeadStatus(env.DB, leadMatch[1], status);
      if (!updated) return json({ error: "Lead not found" }, 404, origin);
      const lead = await getLead(env.DB, leadMatch[1]);
      return json({ lead }, 200, origin);
    }

    if (url.pathname === "/api/pitch" && request.method === "POST") {
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON body" }, 400, origin);
      }
      const leadId = body && typeof body === "object" ? (body as { leadId?: unknown }).leadId : undefined;
      if (typeof leadId !== "string" || !leadId) {
        return json({ error: "leadId is required" }, 400, origin);
      }
      const lead = await getLead(env.DB, leadId);
      if (!lead) return json({ error: "Lead not found" }, 404, origin);
      const result = await generatePitch(env, lead);
      return json(result, 200, origin);
    }

    return json({ error: "Not found" }, 404, origin);
  },
};
