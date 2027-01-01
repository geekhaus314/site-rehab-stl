/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

type Runtime = import("@astrojs/cloudflare").Runtime<{
  DB?: import("./lib/server/types").D1Database;
  RESEND_API_KEY?: string;
  LEAD_FROM_EMAIL?: string;
  BOOKING_FROM_EMAIL?: string;
  LEAD_NOTIFY_EMAIL?: string;
  EMAIL_MOCK?: string;
}>;

declare namespace App {
  interface Locals extends Runtime {}
}
