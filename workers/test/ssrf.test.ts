import { describe, expect, it } from "vitest";
import { isBlockedHostname, isPrivateIpv4, isPrivateIpv6 } from "../src/ssrf";

describe("SSRF guards", () => {
  it("blocks loopback and private IPv4", () => {
    expect(isPrivateIpv4("127.0.0.1")).toBe(true);
    expect(isPrivateIpv4("10.0.0.8")).toBe(true);
    expect(isPrivateIpv4("192.168.1.20")).toBe(true);
    expect(isPrivateIpv4("169.254.169.254")).toBe(true);
    expect(isPrivateIpv4("8.8.8.8")).toBe(false);
  });

  it("blocks local IPv6", () => {
    expect(isPrivateIpv6("::1")).toBe(true);
    expect(isPrivateIpv6("fe80::1")).toBe(true);
  });

  it("blocks localhost hostnames", () => {
    expect(isBlockedHostname("localhost")).toBe(true);
    expect(isBlockedHostname("foo.internal")).toBe(true);
    expect(isBlockedHostname("example.com")).toBe(false);
  });
});
