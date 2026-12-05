import type { MetadataRoute } from "next";

import { getPublishedProjects } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl() ?? "";
  const now = new Date();
  const projects = isSupabaseConfigured ? await getPublishedProjects().catch(() => []) : [];
  return [
    { url: `${site}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/portfolio`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({
      url: `${site}/portfolio/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
