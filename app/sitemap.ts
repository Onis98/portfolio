import type { MetadataRoute } from "next";
import { caseStudies } from "@/lib/caseStudies";
import { siteUrl } from "@/lib/site";

/** /sitemap.xml: Home and every case study. Regenerated on each build. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...caseStudies.map(({ slug }) => ({
      url: `${siteUrl}/work/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
