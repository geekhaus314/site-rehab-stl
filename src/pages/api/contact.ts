import type { APIRoute } from "astro";
import { isTierId } from "../../lib/tiers";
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
  const phone = textField(input.phone, 40);
  const website = textField(input.website, 500);
  const tier = textField(input.tier, 40);
  const message = textField(input.message, 2000);
  const source = textField(input.source, 80);
  const page = textField(input.page, 300);
  const honeypot = textField(input.company_website, 120);
  const env = readEnv(locals);

  const limited = await hitPersistentRateLimit(
    env.DB,
    "contact",
    clientKey(request),
    { windowMs: 60 * 60 * 1000, limit: 5 },
    fallbackLimit,
  );
  if (limited) {
    return json({ error: "Too many work requests from this address. Email hello@webrehabstl.com instead." }, 429);
  }

  if (honeypot) {
    return json({ ok: true, message: "Request received. I will reply from hello@webrehabstl.com." });
  }

  if (!name || !email || !message) {
    return json({ error: "Add your name, email, and what is broken or what you need built." }, 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return json({ error: "Enter an email with an @ and a domain." }, 400);
  }
  if (tier && !isTierId(tier)) {
    return json({ error: "That job is not on the rate sheet." }, 400);
  }

  if (!env.DB) {
    return json({ error: "The request could not be saved. Call (636) 448-3574 or email hello@webrehabstl.com." }, 503);
  }

  const requestId = crypto.randomUUID();
  try {
    await recordInquiry(env.DB, {
      id: requestId,
      kind: "contact",
      name,
      email,
      phone,
      website,
      tier,
      message,
      consent: true,
      findings: "[]",
      source,
      page,
    });
  } catch (error) {
    console.error("Could not persist contact request", { requestId, error });
    return json({ error: "The request could not be saved. Try again, or call (636) 448-3574." }, 500);
  }

  const config = readLeadEmailConfig(env);
  const recipient = env.LEAD_NOTIFY_EMAIL || NOTIFY_EMAIL;
  if (!config) {
    console.error("Lead email is not configured for contact requests", { requestId });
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

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : "Phone: not provided",
    website ? `Website: ${website}` : "Website: not provided",
    tier ? `Tier: ${tier}` : "Tier: not sure yet",
    "",
    message,
  ];
  if (source) lines.push(`Source: ${source}`);
  if (page) lines.push(`Page: ${page}`);
  lines.push("", `Request id: ${requestId}`);

  const result = await sendLeadEmail(config, {
    to: recipient,
    subject: tier ? `Work request: ${tier}` : "Work request from webrehabstl.com",
    replyTo: email,
    lines,
  });

  if (!result.sent) {
    console.error("Contact notification email failed", { requestId, error: result.error });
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
    console.error("Could not mark contact email as sent", { requestId, error });
  }

  return json({
    ok: true,
    saved: true,
    emailSent: true,
    requestId,
    message: "Request received. I will reply from hello@webrehabstl.com.",
  });
};
