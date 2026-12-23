import type { MetadataRoute } from "next";
import { servicePages } from "@/lib/seo";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, priority: 1 }, ...servicePages.map((s) => ({ url: `${site.url}${s.path}`, priority: 0.8 }))];
}
