import type { Env, Finding } from "./types";

export type EmailResult =
  | { sent: true }
  | { sent: false; reason: "not_configured" | "provider_error"; detail: string };

function findingsText(findings: Finding[]): string {
  if (!findings.length) return "- No findings recorded.";
  return findings.map((finding) => `- ${finding.label}`).join("\n");
}

async function sendResend(
  env: Env,
  payload: { to: string[]; subject: string; text: string },
): Promise<EmailResult> {
  if (!env.RESEND_API_KEY || !env.FROM_EMAIL) {
    return {
      sent: false,
      reason: "not_configured",
      detail: "RESEND_API_KEY and FROM_EMAIL must both be set to send transactional email.",
    };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.FROM_EMAIL,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    return {
      sent: false,
      reason: "provider_error",
      detail: `Resend rejected the message (${response.status}): ${detail.slice(0, 300)}`,
    };
  }

  return { sent: true };
}

export async function sendCheckupEmails(
  env: Env,
  input: {
    id: string;
    name?: string;
    email: string;
    website: string;
    notes?: string;
    findings: Finding[];
    score: number;
  },
): Promise<{ visitor: EmailResult; owner: EmailResult }> {
  const greeting = input.name ? `Hi ${input.name},` : "Hi,";
  const visitor = await sendResend(env, {
    to: [input.email],
    subject: `Your Web Rehab STL checkup for ${input.website}`,
    text: `${greeting}

Here is the free checkup for ${input.website}. Score: ${input.score}/100.

${findingsText(input.findings)}

This report is yours to keep. If you want help with any of it, reply to this email or call (636) 448-3574.

— Jake
Web Rehab STL
https://webrehabstl.com`,
  });

  const ownerAddress = env.NOTIFY_EMAIL;
  const owner = ownerAddress
    ? await sendResend(env, {
        to: [ownerAddress],
        subject: `New checkup lead: ${input.website}`,
        text: `New checkup saved.

ID: ${input.id}
Name: ${input.name || "—"}
Email: ${input.email}
Website: ${input.website}
Notes: ${input.notes || "—"}
Score: ${input.score}

${findingsText(input.findings)}`,
      })
    : {
        sent: false as const,
        reason: "not_configured" as const,
        detail: "NOTIFY_EMAIL is not set.",
      };

  return { visitor, owner };
}
