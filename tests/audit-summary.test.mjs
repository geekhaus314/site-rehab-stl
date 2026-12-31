import test from "node:test";
import assert from "node:assert/strict";
import { auditSummaryLine, hasDetectedLegacyStack } from "../src/lib/server/audit.ts";
import { canonicalRedirectUrl } from "../src/lib/hosts.ts";
import { parsePublicHttpUrl } from "../src/lib/server/urlSafety.ts";

function baseResult(evidence = {}) {
  return {
    url: "https://example.com/",
    domain: "example.com",
    reachable: true,
    status: 200,
    finalUrl: "https://example.com/",
    isSocialOnly: false,
    isParked: false,
    redirectedDomain: "",
    health: 80,
    needsRehab: false,
    loadMs: 200,
    title: "Example",
    blocked: false,
    servesOtherBusiness: "",
    findings: [],
    evidence,
    error: null,
  };
}

test("legacy stack label requires actual legacy markers and no modern markers", () => {
  assert.equal(hasDetectedLegacyStack({ legacy_stack: [], modern_stack: [] }), false);
  assert.equal(hasDetectedLegacyStack({ legacy_stack: ["jquery.min.js"], modern_stack: ["astro-island"] }), false);
  assert.equal(hasDetectedLegacyStack({ legacy_stack: ["jquery.min.js"], modern_stack: [] }), true);

  assert.equal(auditSummaryLine(baseResult({ legacy_stack: [], modern_stack: [] })), "live, no major issues detected");
  assert.match(auditSummaryLine(baseResult({ legacy_stack: ["jquery.min.js"], modern_stack: [] })), /legacy stack/);
  assert.doesNotMatch(
    auditSummaryLine(baseResult({ legacy_stack: ["jquery.min.js"], modern_stack: ["wp-json"] })),
    /legacy stack/,
  );
});

test("canonical redirects send alias hosts to https://webrehabstl.com", () => {
  assert.equal(canonicalRedirectUrl(new URL("https://www.webrehabstl.com/about?x=1")), "https://webrehabstl.com/about?x=1");
  assert.equal(canonicalRedirectUrl(new URL("https://webrehabstl.info/work")), "https://webrehabstl.com/work");
  assert.equal(canonicalRedirectUrl(new URL("https://www.webrehabstl.info/")), "https://webrehabstl.com/");
  assert.equal(canonicalRedirectUrl(new URL("https://webrehabstl.com/")), null);
});

test("private and credentialed URLs are rejected", () => {
  assert.equal(parsePublicHttpUrl("http://127.0.0.1").ok, false);
  assert.equal(parsePublicHttpUrl("https://user:pass@example.com").ok, false);
  assert.equal(parsePublicHttpUrl("example.com").ok, true);
});
