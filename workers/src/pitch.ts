import type { Env, Finding, LeadRecord } from "./types";

export function templatePitch(lead: LeadRecord): string {
  const findings = [...lead.deepFindings, ...lead.clientFindings]
    .filter((finding) => finding.level === "warn" || finding.level === "bad")
    .slice(0, 8)
    .map((finding) => `- ${finding.label}`)
    .join("\n");

  return `Hi${lead.name ? ` ${lead.name}` : ""} —

I took a look at ${lead.website}. A few things stood out:
${findings || "- (basic pass only)"}

If useful, I can send a plain-English report and a fixed-scope option to fix what is costing you calls. No retainer required.

— Jake
Web Rehab STL
(636) 448-3574`;
}

export async function generatePitch(env: Env, lead: LeadRecord): Promise<{ pitch: string; source: "ai" | "template" }> {
  const fallback = templatePitch(lead);
  if (!env.AI) return { pitch: fallback, source: "template" };

  const bullets = [...lead.deepFindings, ...lead.clientFindings]
    .slice(0, 8)
    .map((finding: Finding) => `- ${finding.label}`)
    .join("\n");

  try {
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content:
            "You write short, plain, non-hype sales follow-up emails for a St. Louis website repair studio called Web Rehab STL. No jargon. No fake metrics. Under 160 words. Do not invent findings.",
        },
        {
          role: "user",
          content: `Write a follow-up email about ${lead.website}. Findings:\n${bullets || "general checkup"}`,
        },
      ],
    });
    const text = (result as { response?: string }).response?.trim();
    if (text) return { pitch: text, source: "ai" };
  } catch (error) {
    console.error("Workers AI pitch failed", error);
  }

  return { pitch: fallback, source: "template" };
}
