import type { APIRoute } from "astro";
import { markInquiryEmail, recordInquiry } from "../../lib/server/db";
import { readLeadEmailConfig, sendLeadEmail } from "../../lib/server/email";
import { createRateLimiter, hitPersistentRateLimit } from "../../lib/server/rateLimit";
import {
  EMAIL_PATTERN,
  NOTIFY_EMAIL,
  clientKey,
  json,
  readEnv,
  textField,
} from "../../lib/server/types";
import { parsePublicHttpUrl } from "../../lib/server/urlSafety";

export const prerender = false;

const fallbackLimit = createRateLimiter({ windowMs: 60 * 60 * 1000, limit: 5 });

export const POST: APIRoute = async ({ request, locals }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Send the request as JSON." }, 400);
  }

  if (!body || typeof body !== "object") {
    return json({ error: "Complete the form." }, 400);
  }

  const input = body as Record<string, unknown>;
  const name = textField(input.name, 120);
  const email = textField(input.email, 200);
  const websiteRaw = textField(input.website, 500);
  const message = textField(input.message, 2000) || textField(input.notes, 2000);
  const source = textField(input.source, 80);
  const page = textField(input.page, 300);
  const consent = input.consent === true;
  const honeypot = textField(input.company_website, 120) || textField(input.company, 120);
  const findings = Array.isArray(input.findings) ? JSON.stringify(input.findings).slice(0, 8000) : "[]";
  const env = readEnv(locals);

  const limited = await hitPersistentRateLimit(
    env.DB,
    "checkup",
    clientKey(request),
    { windowMs: 60 * 60 * 1000, limit: 5 },
    fallbackLimit,
  );
  if (limited) {
    return json({ error: "Too many checkup requests from this address. Email hello@webrehabstl.com instead." }, 429);
  }

  if (honeypot) {
    return json({ ok: true, message: "Checkup request received. The report goes to the email on the form." });
  }

  if (!name || !email || !websiteRaw) {
    return json({ error: "Add your name, email, and the website address to check." }, 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return json({ error: "Enter an email with an @ and a domain." }, 400);
  }
  if (!consent) {
    return json({ error: "Confirm that the checkup report may be emailed to you." }, 400);
  }

  const parsed = parsePublicHttpUrl(websiteRaw);
  if (!parsed.ok) {
    return json({ error: parsed.error }, 400);
  }

  if (!env.DB) {
    return json({ error: "The request could not be saved. Call (636) 448-3574 or email hello@webrehabstl.com." }, 503);
  }

  const requestId = crypto.randomUUID();
  try {
    await recordInquiry(env.DB, {
      id: requestId,
      kind: "checkup",
      name,
      email,
      phone: "",
      website: parsed.href,
      tier: "",
      message,
      consent,
      findings,
      source,
      page,
    });
  } catch (error) {
    console.error("Could not persist checkup request", { requestId, error });
    return json({ error: "The request could not be saved. Try again, or call (636) 448-3574." }, 500);
  }

  const config = readLeadEmailConfig(env);
  const recipient = env.LEAD_NOTIFY_EMAIL || NOTIFY_EMAIL;
  if (!config) {
    console.error("Lead email is not configured for checkup requests", { requestId });
    return json(
      {
        ok: true,
        saved: true,
        emailSent: false,
        requestId,
        message:
          "The request is saved. Email delivery is not configured yet, so call or text (636) 448-3574 if you need a reply quickly.",
      },
      202,
    );
  }

  const lines = [`Name: ${name}`, `Email: ${email}`, `Website: ${parsed.href}`];
  if (message) lines.push("", `Notes: ${message}`);
  if (source) lines.push(`Source: ${source}`);
  if (page) lines.push(`Page: ${page}`);
  lines.push("", `Request id: ${requestId}`);

  const result = await sendLeadEmail(config, {
    to: recipient,
    subject: `New site checkup request: ${parsed.href}`,
    replyTo: email,
    lines,
  });

  if (!result.sent) {
    console.error("Checkup notification email failed", { requestId, error: result.error });
    return json(
      {
        ok: true,
        saved: true,
        emailSent: false,
        requestId,
        message:
          "The request is saved, but the notification email failed. Call or text (636) 448-3574 so nothing is lost.",
      },
      202,
    );
  }

  try {
    await markInquiryEmail(env.DB, requestId, true);
  } catch (error) {
    console.error("Could not mark checkup email as sent", { requestId, error });
  }

  return json({
    ok: true,
    saved: true,
    emailSent: true,
    requestId,
    message: "Checkup request received. The report goes to your email, usually within two business days.",
  });
};
