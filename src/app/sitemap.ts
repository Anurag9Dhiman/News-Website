import type { MetadataRoute } from "next";
import { sql } from "@/lib/db";
import { getTopics, tolerateMissingSchema } from "@/lib/queries";
import { siteOrigin } from "@/lib/site";
import { topicSlug } from "@/lib/format";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();

  // Same reason as the homepage: this renders at build time, before any
  // migration has run, so a missing table must not take down the build.
  const stories = await tolerateMissingSchema<{ slug: string; last_article_at: Date }>(sql`
    select slug, last_article_at from stories
     where slug is not null and headline is not null
       and last_article_at > now() - interval '30 days'
     order by last_article_at desc limit 2000
  `);
  const topics = await getTopics();

  return [
    { url: origin, changeFrequency: "hourly", priority: 1 },
    { url: `${origin}/live`, changeFrequency: "hourly", priority: 0.5 },
    { url: `${origin}/about`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${origin}/status`, changeFrequency: "hourly", priority: 0.2 },
    ...topics.map((t) => ({
      url: `${origin}/topic/${topicSlug(t.topic)}`,
      changeFrequency: "hourly" as const,
      priority: 0.6,
    })),
    ...stories.map((s) => ({
      url: `${origin}/story/${s.slug}`,
      lastModified: s.last_article_at,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
