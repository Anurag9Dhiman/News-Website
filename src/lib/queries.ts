import { sql } from "@/lib/db";

/**
 * Survive a database that has no schema yet.
 *
 * On a fresh deploy the build runs before any migration, and the homepage is
 * pre-rendered — so a missing table takes down the whole build, leaving no
 * running app from which to migrate. That deadlock is worse than an empty
 * page, so a missing relation degrades to "no stories" and the real empty
 * state renders. Any other database error still throws.
 */
export async function tolerateMissingSchema<T>(work: Promise<readonly T[]>, fallback: T[] = []): Promise<readonly T[]> {
  try {
    return await work;
  } catch (err) {
    const e = err as { code?: string; message?: string };
    // 42P01 undefined_table, 42704 undefined_object (the vector type)
    if (e.code === "42P01" || e.code === "42704") {
      console.warn("[wire] schema not initialised yet — run POST /api/admin/migrate");
      return fallback;
    }
    throw err;
  }
}

export interface Bullet { text: string; source_ids: string[] }
export interface Disagreement {
  claim: string;
  positions: { article_id: string; publisher: string | null; says: string }[];
}

export interface StoryCard {
  id: string;
  slug: string;
  headline: string | null;
  tldr: string | null;
  topic: string | null;
  contested: boolean;
  article_count: number;
  source_count: number;
  first_seen_at: Date;
  last_article_at: Date;
  status: string;
  publishers: string[];
  has_x: boolean;
  image_url: string | null;
}

const CARD_FIELDS = sql`
  s.id, s.slug, s.headline, s.tldr, s.topic, s.contested,
  s.article_count, s.source_count, s.first_seen_at, s.last_article_at, s.status,
  coalesce((select array_agg(distinct a.publisher) from articles a
             where a.story_id = s.id and a.publisher is not null), '{}') as publishers,
  exists(select 1 from articles a where a.story_id = s.id and a.kind = 'post') as has_x,
  (select a.image_url from articles a
    where a.story_id = s.id and a.image_url is not null
    order by a.published_at desc limit 1) as image_url
`;

/**
 * Front page ranking.
 *
 * Recency alone makes a news site a firehose; engagement alone makes it a
 * popularity contest that never updates. This blends three signals: how
 * recently the story moved, how many independent outlets picked it up
 * (the clearest objective proxy for importance), and how readers actually
 * engaged with it. Readers can see why a story is ranked where it is.
 */
export async function getTopStories(opts: { limit?: number; topic?: string } = {}) {
  const { limit = 40, topic } = opts;
  return tolerateMissingSchema<StoryCard>(sql<StoryCard[]>`
    select ${CARD_FIELDS}
      from stories s
     where s.last_article_at > now() - interval '48 hours'
       ${topic ? sql`and s.topic = ${topic}` : sql``}
       and s.headline is not null
     order by (
       -- recency: full credit for the last hour, halving every 6h after
       exp(-extract(epoch from (now() - s.last_article_at)) / 21600.0) * 3.0
       -- corroboration
       + least(s.source_count, 8) * 0.55
       -- measured engagement, damped
       + ln(1 + s.heat) * 0.8
     ) desc
     limit ${limit}
  `);
}

export async function getStoryBySlug(slug: string) {
  const [story] = await sql<(StoryCard & { bullets: Bullet[]; disagreements: Disagreement[]; entities: string[] })[]>`
    select ${CARD_FIELDS}, s.bullets, s.disagreements, s.entities
      from stories s where s.slug = ${slug} limit 1
  `;
  return story ?? null;
}

export interface SourceArticle {
  id: string;
  title: string | null;
  url: string;
  publisher: string | null;
  author: string | null;
  published_at: Date | null;
  kind: string;
  contribution: string | null;
  is_seed: boolean;
  lede: string | null;
}

export async function getStorySources(storyId: string) {
  return sql<SourceArticle[]>`
    select id, title, url, publisher, author, published_at, kind, contribution, is_seed, lede
      from articles
     where story_id = ${storyId} and dup_of is null
     order by published_at asc nulls last
  `;
}

/** The developing timeline: who reported what, when, and what they added. */
export async function getStoryTimeline(storyId: string) {
  return sql<{ kind: string; at: Date; title: string | null; publisher: string | null;
               url: string | null; contribution: string | null; article_kind: string | null }[]>`
    select e.kind, e.at, a.title, a.publisher, a.url, a.contribution, a.kind as article_kind
      from story_events e
      left join articles a on a.id = e.article_id
     where e.story_id = ${storyId}
     order by e.at asc
  `;
}

export async function getLiveFeed(limit = 30) {
  return tolerateMissingSchema(sql<{ title: string | null; publisher: string | null; url: string; fetched_at: Date;
               kind: string; slug: string | null }[]>`
    select a.title, a.publisher, a.url, a.fetched_at, a.kind, s.slug
      from articles a left join stories s on s.id = a.story_id
     order by a.fetched_at desc
     limit ${limit}
  `);
}

export async function getTopics() {
  return tolerateMissingSchema<{ topic: string; n: number }>(sql<{ topic: string; n: number }[]>`
    select topic, count(*)::int as n
      from stories
     where topic is not null and last_article_at > now() - interval '48 hours'
     group by topic order by count(*) desc
  `);
}
