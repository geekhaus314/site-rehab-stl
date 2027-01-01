import type { APIRoute } from "astro";
import { json, readEnv } from "../../lib/server/types";

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const env = readEnv(locals);
  return json({
    ok: true,
    service: "site-rehab-stl",
    d1: Boolean(env.DB),
    email: Boolean(env.RESEND_API_KEY && (env.LEAD_FROM_EMAIL || env.BOOKING_FROM_EMAIL)) || env.EMAIL_MOCK === "1",
  });
};
