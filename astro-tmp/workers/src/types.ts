export interface LeadInput {
  name: string;
  email: string;
  website: string;
  notes?: string;
}

export interface QuickFinding {
  level: "info" | "warn" | "bad";
  message: string;
}

export interface DeepFinding {
  category: string;
  level: "info" | "warn" | "bad";
  message: string;
}

export interface AuditResult {
  website: string;
  score: number;
  findings: DeepFinding[];
  fetchedAt: string;
}

export interface Env {
  DB?: D1Database;
  AI?: Ai;
  NOTIFY_EMAIL: string;
  SITE_ORIGIN: string;
}
