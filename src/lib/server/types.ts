export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface SiteEnv {
  DB?: D1Database;
  RESEND_API_KEY?: string;
  LEAD_FROM_EMAIL?: string;
  BOOKING_FROM_EMAIL?: string;
  LEAD_NOTIFY_EMAIL?: string;
  EMAIL_MOCK?: string;
}

export function readEnv(locals: unknown): SiteEnv {
  const runtime = (locals as { runtime?: { env?: SiteEnv } } | undefined)?.runtime;
  return runtime?.env ?? {};
}

export function clientKey(request: Request, fallback = "unknown"): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    fallback
  );
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export function textField(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NOTIFY_EMAIL = "geekhaus314@proton.me";
export const PUBLIC_EMAIL = "hello@webrehabstl.com";
export const PUBLIC_PHONE = "(636) 448-3574";
