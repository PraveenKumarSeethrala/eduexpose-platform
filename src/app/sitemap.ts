import type { MetadataRoute } from "next";
import { domains } from "@/data/site-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/domains`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const domainRoutes: MetadataRoute.Sitemap = domains.map((d) => ({
    url: `${base}/domains/${d.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...domainRoutes];
}
