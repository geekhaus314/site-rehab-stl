import type { APIRoute } from "astro";

export const prerender = false;

function encodeZeroWidth(message: string): string {
  return [...message]
    .map((char) => char.charCodeAt(0).toString(2).padStart(8, "0"))
    .join("")
    .replace(/0/g, "\u200b")
    .replace(/1/g, "\u200c");
}

export const GET: APIRoute = () => {
  const visible = "The web is empty. Nothing to see here.";
  const hidden = encodeZeroWidth("You found the web. Next door: /hive/status");
  return new Response(visible + hidden, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-rehab-hint": "Invisible, but not absent.",
      "cache-control": "no-store",
    },
  });
};
