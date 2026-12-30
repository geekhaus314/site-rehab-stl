import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import { makeEnv, MemoryD1 } from "./helpers";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function jsonRequest(path: string, init: RequestInit = {}) {
  return new Request(`https://api.webrehabstl.com${path}`, init);
}

describe("worker API", () => {
  it("reports unhealthy when D1 is missing", async () => {
    const env = makeEnv({ DB: undefined });
    const response = await worker.fetch(jsonRequest("/api/health"), env as never);
    expect(response.status).toBe(503);
    const body = (await response.json()) as { ok: boolean };
    expect(body.ok).toBe(false);
  });

  it("rejects checkup when the database is missing instead of claiming success", async () => {
    const env = makeEnv({ DB: undefined });
    const response = await worker.fetch(
      jsonRequest("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://webrehabstl.com" },
        body: JSON.stringify({ website: "https://example.com", email: "pat@example.com" }),
      }),
      env as never,
    );
    expect(response.status).toBe(503);
    const body = (await response.json()) as { ok?: boolean; error?: string };
    expect(body.ok).not.toBe(true);
    expect(String(body.error)).toMatch(/not saved/i);
  });

  it("rejects invalid checkup input", async () => {
    const env = makeEnv();
    const response = await worker.fetch(
      jsonRequest("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://webrehabstl.com" },
        body: JSON.stringify({ website: "javascript:alert(1)", email: "pat@example.com" }),
      }),
      env as never,
    );
    expect(response.status).toBe(400);
  });

  it("saves a lead and never reports success without persistence", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("cloudflare-dns.com")) {
          return new Response(JSON.stringify({ Answer: [{ type: 1, data: "93.184.216.34" }] }), {
            headers: { "content-type": "application/dns-json" },
          });
        }
        return new Response("<html><head><title>Example Domain Site</title><meta name='viewport' content='width=device-width'></head><body><h1>Hi</h1><a href='tel:6364483574'>Call</a></body></html>", {
          status: 200,
          headers: { "content-type": "text/html", "strict-transport-security": "max-age=31536000" },
        });
      }),
    );

    const db = new MemoryD1();
    const env = makeEnv({ DB: db });
    const response = await worker.fetch(
      jsonRequest("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://webrehabstl.com" },
        body: JSON.stringify({
          website: "https://example.com",
          email: "pat@example.com",
          name: "Pat",
        }),
      }),
      env as never,
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      ok: boolean;
      id: string;
      emailSent: boolean;
      message: string;
    };
    expect(body.ok).toBe(true);
    expect(body.id).toBeTruthy();
    expect(db.leads).toHaveLength(1);
    expect(body.emailSent).toBe(false);
    expect(body.message).toMatch(/saved/i);
  });

  it("does not persist honeypot submissions", async () => {
    const db = new MemoryD1();
    const env = makeEnv({ DB: db });
    const response = await worker.fetch(
      jsonRequest("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://webrehabstl.com" },
        body: JSON.stringify({
          website: "https://example.com",
          email: "bot@example.com",
          company: "Acme",
        }),
      }),
      env as never,
    );
    expect(response.status).toBe(204);
    expect(db.leads).toHaveLength(0);
  });

  it("blocks admin lead listing without the secret", async () => {
    const env = makeEnv();
    const response = await worker.fetch(
      jsonRequest("/api/leads", {
        headers: { origin: "https://admin.webrehabstl.com" },
      }),
      env as never,
    );
    expect(response.status).toBe(401);
  });

  it("lists leads for an authenticated admin", async () => {
    const db = new MemoryD1();
    db.leads.push({
      id: "lead-1",
      created_at: "2026-12-30T00:00:00.000Z",
      name: "Pat",
      email: "pat@example.com",
      website: "https://example.com/",
      notes: null,
      status: "new",
      client_findings: "[]",
      deep_findings: "[]",
      score: 80,
      source: "hybrid-audit",
    });
    const env = makeEnv({ DB: db });
    const response = await worker.fetch(
      jsonRequest("/api/leads", {
        headers: {
          origin: "https://admin.webrehabstl.com",
          "X-Admin-Secret": "test-admin-secret",
        },
      }),
      env as never,
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { leads: { email: string }[] };
    expect(body.leads).toHaveLength(1);
    expect(body.leads[0].email).toBe("pat@example.com");
  });

  it("allows the .info public origin", async () => {
    const env = makeEnv({ DB: undefined });
    const response = await worker.fetch(
      jsonRequest("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://webrehabstl.info" },
        body: JSON.stringify({ website: "https://example.com", email: "pat@example.com" }),
      }),
      env as never,
    );
    expect(response.status).toBe(503);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("https://webrehabstl.info");
  });

  it("rejects disallowed CORS origins", async () => {
    const env = makeEnv();
    const response = await worker.fetch(
      jsonRequest("/api/checkup", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://evil.example" },
        body: JSON.stringify({ website: "https://example.com", email: "pat@example.com" }),
      }),
      env as never,
    );
    expect(response.status).toBe(403);
  });
});
