const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata.google.com",
]);

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map((part) => Number(part));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((nums[0] << 24) >>> 0) + (nums[1] << 16) + (nums[2] << 8) + nums[3];
}

function inCidr(ip: number, base: string, bits: number): boolean {
  const baseInt = ipv4ToInt(base);
  if (baseInt === null) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ip & mask) === (baseInt & mask);
}

export function isPrivateIpv4(ip: string): boolean {
  const value = ipv4ToInt(ip);
  if (value === null) return false;
  return (
    inCidr(value, "0.0.0.0", 8) ||
    inCidr(value, "10.0.0.0", 8) ||
    inCidr(value, "100.64.0.0", 10) ||
    inCidr(value, "127.0.0.0", 8) ||
    inCidr(value, "169.254.0.0", 16) ||
    inCidr(value, "172.16.0.0", 12) ||
    inCidr(value, "192.168.0.0", 16) ||
    inCidr(value, "192.0.0.0", 24) ||
    inCidr(value, "192.0.2.0", 24) ||
    inCidr(value, "198.51.100.0", 24) ||
    inCidr(value, "203.0.113.0", 24) ||
    inCidr(value, "224.0.0.0", 4) ||
    inCidr(value, "240.0.0.0", 4)
  );
}

export function isPrivateIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::") return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  if (normalized.startsWith("fe80:")) return true;
  if (normalized.startsWith("::ffff:")) {
    const mapped = normalized.slice("::ffff:".length);
    return isPrivateIpv4(mapped);
  }
  return false;
}

export function isBlockedHostname(hostname: string): boolean {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  if (!host) return true;
  if (BLOCKED_HOSTS.has(host)) return true;
  if (host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (host === "0.0.0.0") return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) && isPrivateIpv4(host)) return true;
  if (host.includes(":") && isPrivateIpv6(host)) return true;
  return false;
}

type DnsAnswer = { type?: number; data?: string };

async function resolveRecords(hostname: string, type: "A" | "AAAA"): Promise<string[]> {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(hostname)}&type=${type}`;
  const response = await fetch(url, {
    headers: { accept: "application/dns-json" },
  });
  if (!response.ok) {
    throw new Error(`DNS lookup failed for ${hostname}`);
  }
  const payload = (await response.json()) as { Answer?: DnsAnswer[] };
  const wanted = type === "A" ? 1 : 28;
  return (payload.Answer || [])
    .filter((answer) => answer.type === wanted && typeof answer.data === "string")
    .map((answer) => answer.data as string);
}

export async function assertPublicHttpUrl(raw: string): Promise<URL> {
  const parsed = new URL(raw);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http and https URLs can be audited");
  }
  if (parsed.username || parsed.password) {
    throw new Error("URLs with credentials are not allowed");
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error("That host cannot be audited");
  }

  if (/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname) || parsed.hostname.includes(":")) {
    return parsed;
  }

  const [aRecords, aaaaRecords] = await Promise.all([
    resolveRecords(parsed.hostname, "A"),
    resolveRecords(parsed.hostname, "AAAA"),
  ]);
  const addresses = [...aRecords, ...aaaaRecords];
  if (!addresses.length) {
    throw new Error("That host did not resolve");
  }
  for (const address of addresses) {
    if (address.includes(":") ? isPrivateIpv6(address) : isPrivateIpv4(address)) {
      throw new Error("That host resolves to a private address");
    }
  }
  return parsed;
}
