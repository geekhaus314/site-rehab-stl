import { assertPublicHttpUrl } from "./ssrf";
import type { Finding } from "./types";

const MAX_REDIRECTS = 4;
const MAX_HTML_BYTES = 512_000;
const FETCH_TIMEOUT_MS = 8000;

export type AuditResult = {
  website: string;
  finalUrl: string | null;
  score: number;
  findings: Finding[];
  fetchedAt: string;
};

async function readLimitedText(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > MAX_HTML_BYTES) {
      chunks.push(value.slice(0, Math.max(0, MAX_HTML_BYTES - (total - value.byteLength))));
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(Math.min(total, MAX_HTML_BYTES));
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(merged);
}

async function fetchPublic(url: string): Promise<Response> {
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicHttpUrl(current);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "WebRehabSTL-Checkup/1.0 (+https://webrehabstl.com)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) return response;
        current = new URL(location, current).href;
        continue;
      }
      return response;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("Too many redirects");
}

export async function runDeepAudit(website: string): Promise<AuditResult> {
  const findings: Finding[] = [];
  let score = 100;
  let finalUrl: string | null = null;

  try {
    const response = await fetchPublic(website);
    finalUrl = response.url || website;
    const html = await readLimitedText(response);
    const headers = response.headers;

    if (!finalUrl.startsWith("https://")) {
      findings.push({ category: "Security", level: "bad", label: "Site is not served over HTTPS." });
      score -= 20;
    } else {
      findings.push({ category: "Security", level: "ok", label: "HTTPS is enabled." });
    }

    if (!response.ok) {
      findings.push({
        category: "Availability",
        level: "bad",
        label: `Server responded with ${response.status}.`,
      });
      score -= 25;
    } else {
      findings.push({
        category: "Availability",
        level: "ok",
        label: `Homepage responded with ${response.status}.`,
      });
    }

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "";
    if (!title) {
      findings.push({ category: "SEO", level: "bad", label: "Missing or empty title tag." });
      score -= 15;
    } else if (title.length < 10) {
      findings.push({ category: "SEO", level: "warn", label: `Title is very short: “${title}”.` });
      score -= 8;
    } else {
      findings.push({ category: "SEO", level: "ok", label: `Title present (${title.length} characters).` });
    }

    if (!/name=["']description["']/i.test(html)) {
      findings.push({ category: "SEO", level: "warn", label: "No meta description found." });
      score -= 8;
    }

    if (!/name=["']viewport["']/i.test(html)) {
      findings.push({
        category: "Mobile",
        level: "bad",
        label: "No viewport meta — likely poor mobile layout.",
      });
      score -= 15;
    } else {
      findings.push({ category: "Mobile", level: "ok", label: "Viewport meta present." });
    }

    if (!/<h1[\s>]/i.test(html)) {
      findings.push({ category: "SEO", level: "warn", label: "No H1 detected on the homepage." });
      score -= 5;
    }

    const hasTel = /href=["']tel:/i.test(html) || /\(\d{3}\)\s*\d{3}[-.\s]?\d{4}/.test(html);
    const hasEmail = /href=["']mailto:/i.test(html);
    const hasForm = /<form[\s>]/i.test(html);
    if (!hasTel && !hasEmail && !hasForm) {
      findings.push({
        category: "Conversion",
        level: "bad",
        label: "No obvious phone, email, or form on the homepage.",
      });
      score -= 15;
    } else {
      const bits = [hasTel && "phone", hasEmail && "email", hasForm && "form"].filter(Boolean);
      findings.push({
        category: "Conversion",
        level: "ok",
        label: `Contact signals found: ${bits.join(", ")}.`,
      });
    }

    if (!headers.get("strict-transport-security") && finalUrl.startsWith("https://")) {
      findings.push({ category: "Security", level: "warn", label: "Missing HSTS header." });
      score -= 5;
    }

    if (!/application\/ld\+json/i.test(html)) {
      findings.push({
        category: "SEO",
        level: "warn",
        label: "No JSON-LD structured data detected.",
      });
      score -= 4;
    }

    if (html.length > 500_000) {
      findings.push({
        category: "Performance",
        level: "warn",
        label: "Homepage HTML is very large — may hurt mobile load time.",
      });
      score -= 8;
    }

    score = Math.max(0, Math.min(100, score));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not fetch the site";
    findings.push({
      category: "Availability",
      level: "bad",
      label: message.startsWith("That host") || message.startsWith("Only http")
        ? message
        : "Could not fetch the site (timeout, blocked, private host, or offline).",
    });
    score = 20;
  }

  return {
    website,
    finalUrl,
    score,
    findings,
    fetchedAt: new Date().toISOString(),
  };
}
