import type { D1Database } from "./types";

export interface InquiryRecord {
  id: string;
  kind: "checkup" | "contact";
  name: string;
  email: string;
  phone: string;
  website: string;
  tier: string;
  message: string;
  consent: boolean;
  findings: string;
  source: string;
  page: string;
}

export async function recordInquiry(db: D1Database, record: InquiryRecord): Promise<void> {
  await db
    .prepare(
      `INSERT INTO inquiries (
        id, kind, name, email, phone, website, tier, message, consent, findings, source, page, status, email_sent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received', 0)`,
    )
    .bind(
      record.id,
      record.kind,
      record.name,
      record.email,
      record.phone,
      record.website,
      record.tier,
      record.message,
      record.consent ? 1 : 0,
      record.findings,
      record.source,
      record.page,
    )
    .run();
}

export async function markInquiryEmail(db: D1Database, id: string, sent: boolean): Promise<void> {
  await db.prepare("UPDATE inquiries SET email_sent = ? WHERE id = ?").bind(sent ? 1 : 0, id).run();
}
