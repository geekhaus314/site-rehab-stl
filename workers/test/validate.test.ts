import { describe, expect, it } from "vitest";
import { isValidEmail, normalizeWebsite, parseCheckupBody } from "../src/validate";

describe("normalizeWebsite", () => {
  it("adds https when the scheme is missing", () => {
    expect(normalizeWebsite("example.com")).toBe("https://example.com/");
  });

  it("rejects javascript URLs", () => {
    expect(normalizeWebsite("javascript:alert(1)")).toBeNull();
  });

  it("rejects loopback hosts", () => {
    expect(normalizeWebsite("http://127.0.0.1")).toBeNull();
    expect(normalizeWebsite("http://localhost")).toBeNull();
  });
});

describe("parseCheckupBody", () => {
  it("requires a valid email and website", () => {
    expect(parseCheckupBody({ website: "example.com" }).ok).toBe(false);
    expect(parseCheckupBody({ website: "example.com", email: "not-an-email" }).ok).toBe(false);
  });

  it("accepts a complete payload", () => {
    const parsed = parseCheckupBody({
      website: "example.com",
      email: "Owner@Example.com",
      name: "Pat",
      notes: "Phone does not ring",
    });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.email).toBe("owner@example.com");
      expect(parsed.value.website).toBe("https://example.com/");
    }
  });
});

describe("isValidEmail", () => {
  it("rejects empty values", () => {
    expect(isValidEmail("")).toBe(false);
  });
});
