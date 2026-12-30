export interface Env {
  DB: D1Database;
  AI?: Ai;
  ADMIN_API_SECRET: string;
  PUBLIC_ORIGINS: string;
  ADMIN_ORIGINS: string;
  NOTIFY_EMAIL?: string;
  FROM_EMAIL?: string;
  RESEND_API_KEY?: string;
  RATE_LIMIT_MAX?: string;
  RATE_LIMIT_WINDOW_SEC?: string;
}

export type FindingLevel = "info" | "ok" | "warn" | "bad";

export type Finding = {
  label: string;
  level: FindingLevel;
  category?: string;
};

export type LeadStatus = "new" | "contacted" | "closed";

export type LeadRecord = {
  id: string;
  createdAt: string;
  name: string | null;
  email: string;
  website: string;
  notes: string | null;
  status: LeadStatus;
  clientFindings: Finding[];
  deepFindings: Finding[];
  score: number | null;
  source: string;
};

export type CheckupInput = {
  website: string;
  email: string;
  name?: string;
  notes?: string;
  clientFindings?: Finding[];
  company?: string;
};
