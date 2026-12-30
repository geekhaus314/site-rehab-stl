import type { Finding, LeadRecord, LeadStatus } from "./types";

type LeadRow = {
  id: string;
  created_at: string;
  name: string | null;
  email: string;
  website: string;
  notes: string | null;
  status: string;
  client_findings: string | null;
  deep_findings: string | null;
  score: number | null;
  source: string | null;
};

function parseFindings(raw: string | null): Finding[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Finding[]) : [];
  } catch {
    return [];
  }
}

export function rowToLead(row: LeadRow): LeadRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    email: row.email,
    website: row.website,
    notes: row.notes,
    status: (row.status as LeadStatus) || "new",
    clientFindings: parseFindings(row.client_findings),
    deepFindings: parseFindings(row.deep_findings),
    score: row.score,
    source: row.source || "hybrid-audit",
  };
}

export async function insertLead(
  db: D1Database,
  lead: {
    id: string;
    name?: string;
    email: string;
    website: string;
    notes?: string;
    clientFindings: Finding[];
    deepFindings: Finding[];
    score: number;
    ipHash: string;
  },
): Promise<void> {
  const result = await db
    .prepare(
      `INSERT INTO leads (
        id, name, email, website, notes, status, client_findings, deep_findings, score, source, ip_hash
      ) VALUES (?, ?, ?, ?, ?, 'new', ?, ?, ?, 'hybrid-audit', ?)`,
    )
    .bind(
      lead.id,
      lead.name ?? null,
      lead.email,
      lead.website,
      lead.notes ?? null,
      JSON.stringify(lead.clientFindings),
      JSON.stringify(lead.deepFindings),
      lead.score,
      lead.ipHash,
    )
    .run();

  if (!result.success) {
    throw new Error("Lead insert failed");
  }
}

export async function listLeads(db: D1Database, limit = 100): Promise<LeadRecord[]> {
  const { results } = await db
    .prepare(
      `SELECT id, created_at, name, email, website, notes, status, client_findings, deep_findings, score, source
       FROM leads ORDER BY created_at DESC LIMIT ?`,
    )
    .bind(limit)
    .all<LeadRow>();
  return (results || []).map(rowToLead);
}

export async function getLead(db: D1Database, id: string): Promise<LeadRecord | null> {
  const row = await db
    .prepare(
      `SELECT id, created_at, name, email, website, notes, status, client_findings, deep_findings, score, source
       FROM leads WHERE id = ?`,
    )
    .bind(id)
    .first<LeadRow>();
  return row ? rowToLead(row) : null;
}

export async function updateLeadStatus(db: D1Database, id: string, status: LeadStatus): Promise<boolean> {
  const result = await db.prepare(`UPDATE leads SET status = ? WHERE id = ?`).bind(status, id).run();
  return Boolean(result.success && (result.meta.changes ?? 0) > 0);
}

export async function hitRateLimit(
  db: D1Database,
  key: string,
  max: number,
  windowSec: number,
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Math.floor(Date.now() / 1000);
  const existing = await db
    .prepare(`SELECT count, window_start FROM rate_limits WHERE key = ?`)
    .bind(key)
    .first<{ count: number; window_start: number }>();

  if (!existing || now - existing.window_start >= windowSec) {
    await db
      .prepare(
        `INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start`,
      )
      .bind(key, now)
      .run();
    return { allowed: true, remaining: Math.max(0, max - 1) };
  }

  if (existing.count >= max) {
    return { allowed: false, remaining: 0 };
  }

  await db.prepare(`UPDATE rate_limits SET count = count + 1 WHERE key = ?`).bind(key).run();
  return { allowed: true, remaining: Math.max(0, max - existing.count - 1) };
}
