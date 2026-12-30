import { isBlockedHostname } from "./ssrf";
import type { CheckupInput, Finding, LeadStatus } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 120;
const MAX_EMAIL = 254;
const MAX_NOTES = 2000;
const MAX_WEBSITE = 500;
const MAX_FINDINGS = 20;
const MAX_FINDING_LABEL = 240;

export function normalizeWebsite(raw: string): string | null {
  let value = raw.trim();
  if (!value || value.length > MAX_WEBSITE) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname) return null;
    if (isBlockedHostname(parsed.hostname)) return null;
    parsed.hash = "";
    return parsed.href;
  } catch {
    return null;
  }
}

export function isValidEmail(email: string): boolean {
  return email.length <= MAX_EMAIL && EMAIL_RE.test(email);
}

export function sanitizeFindings(input: unknown): Finding[] {
  if (!Array.isArray(input)) return [];
  const findings: Finding[] = [];
  for (const item of input.slice(0, MAX_FINDINGS)) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const label = typeof record.label === "string" ? record.label.trim() : "";
    const level = record.level;
    if (!label || label.length > MAX_FINDING_LABEL) continue;
    if (level !== "ok" && level !== "info" && level !== "warn" && level !== "bad") continue;
    const finding: Finding = { label, level };
    if (typeof record.category === "string" && record.category.trim()) {
      finding.category = record.category.trim().slice(0, 40);
    }
    findings.push(finding);
  }
  return findings;
}

export function parseCheckupBody(body: unknown): { ok: true; value: CheckupInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "JSON body required" };
  }
  const record = body as Record<string, unknown>;
  const website = typeof record.website === "string" ? normalizeWebsite(record.website) : null;
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const notes = typeof record.notes === "string" ? record.notes.trim() : "";
  const company = typeof record.company === "string" ? record.company.trim() : "";

  if (!website) return { ok: false, error: "A valid website URL is required" };
  if (!isValidEmail(email)) return { ok: false, error: "A valid email is required" };
  if (name.length > MAX_NAME) return { ok: false, error: "Name is too long" };
  if (notes.length > MAX_NOTES) return { ok: false, error: "Notes are too long" };

  return {
    ok: true,
    value: {
      website,
      email,
      name: name || undefined,
      notes: notes || undefined,
      clientFindings: sanitizeFindings(record.clientFindings),
      company: company || undefined,
    },
  };
}

export function isLeadStatus(value: unknown): value is LeadStatus {
  return value === "new" || value === "contacted" || value === "closed";
}
