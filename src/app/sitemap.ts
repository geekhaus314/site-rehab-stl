import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = "https://webrehabstl.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${base}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
