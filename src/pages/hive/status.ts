import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = () => {
  return new Response(
    JSON.stringify({
      service: "webrehabstl-hunt",
      hint: "The last note is in the hunt page source, marked REFLECTION.",
      next: "/hive/hunt",
    }),
    {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "x-rehab-hint": "Read the hunt page source.",
        "cache-control": "no-store",
      },
    },
  );
};
