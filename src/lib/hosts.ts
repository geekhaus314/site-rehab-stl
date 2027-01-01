const CANONICAL_ORIGIN = "https://webrehabstl.com";
const ALIAS_HOSTS = new Set(["www.webrehabstl.com", "webrehabstl.info", "www.webrehabstl.info"]);

export function canonicalRedirectUrl(url: URL): string | null {
  const host = url.hostname.toLowerCase().replace(/\.+$/, "");
  if (!ALIAS_HOSTS.has(host)) return null;
  return new URL(url.pathname + url.search, CANONICAL_ORIGIN).toString();
}
