import { NOTIFY_EMAIL, type SiteEnv } from "./types";

export interface LeadEmailConfig {
  apiKey: string;
  fromEmail: string;
  mock: boolean;
}

export function readLeadEmailConfig(env: SiteEnv): LeadEmailConfig | null {
  const mock = env.EMAIL_MOCK === "1" || env.EMAIL_MOCK === "true";
  const apiKey = env.RESEND_API_KEY || "";
  const fromEmail = env.LEAD_FROM_EMAIL || env.BOOKING_FROM_EMAIL || "";
  if (mock) {
    return { apiKey: apiKey || "mock", fromEmail: fromEmail || "Web Rehab STL <hello@webrehabstl.com>", mock: true };
  }
  if (!apiKey || !fromEmail) return null;
  return { apiKey, fromEmail, mock: false };
}

export interface LeadEmailMessage {
  to?: string;
  subject: string;
  lines: string[];
  replyTo?: string;
}

export type LeadEmailResult = { sent: true; mocked?: boolean } | { sent: false; error: string };

export async function sendLeadEmail(config: LeadEmailConfig, message: LeadEmailMessage): Promise<LeadEmailResult> {
  const to = message.to || NOTIFY_EMAIL;
  if (config.mock) {
    console.log("EMAIL_MOCK", JSON.stringify({ to, subject: message.subject, replyTo: message.replyTo, lines: message.lines }));
    return { sent: true, mocked: true };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: config.fromEmail,
        to: [to],
        subject: message.subject,
        text: message.lines.join("\n"),
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return { sent: false, error: `Resend HTTP ${response.status}: ${detail.slice(0, 240)}` };
    }
    return { sent: true };
  } catch (error) {
    return { sent: false, error: error instanceof Error ? error.message : "Unknown email failure" };
  }
}
