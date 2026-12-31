import type { APIRoute } from "astro";

export const prerender = true;

const paths = ["/", "/services", "/work", "/about", "/designs", "/trust", "/contact", "/privacy", "/hive/hunt"];

export const GET: APIRoute = () => {
  const urls = paths
    .map((path) => `  <url><loc>https://webrehabstl.com${path === "/" ? "/" : path}</loc></url>`)
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};
