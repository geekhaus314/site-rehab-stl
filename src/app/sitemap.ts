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
    {
      url: `${base}/website-audit`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/st-louis-small-business-websites`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
