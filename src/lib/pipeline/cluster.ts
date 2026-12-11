import { sql, toVector, fromVector } from "@/lib/db";
import { cosine, EmbedRateLimited, getEmbedder } from "@/lib/embed";
import { entityOverlap } from "@/lib/ingest/entities";
import { fromSigned64, hammingDistance } from "@/lib/ingest/simhash";

/**
 * Clustering thresholds.
 *
 * These are the product's most consequential numbers, so they are named,
 * tunable, and measured (see scripts/eval-clustering.mts) rather than buried.
 */
export const CLUSTER = {
  /** Hamming distance at or below which two articles are the same text. */
  simhashMaxDistance: Number(process.env.SIMHASH_MAX_DISTANCE ?? 4),
  /** Only cluster against stories still live in this window. */
  windowHours: Number(process.env.CLUSTER_WINDOW_HOURS ?? 48),
  /** Candidates pulled from pgvector before the entity guard is applied. */
  candidates: 12,
};

/**
 * Similarity thresholds come from the active embedder (their cosine scales
 * differ), and env vars override for tuning runs.
 */
export function thresholds() {
  const base = getEmbedder().thresholds;
  return {
    minSimilarity: Number(process.env.CLUSTER_MIN_SIMILARITY ?? base.minSimilarity),
    minEntityOverlap: Number(process.env.CLUSTER_MIN_ENTITY_OVERLAP ?? base.minEntityOverlap),
  };
}

interface PendingArticle {
  id: string;
  title: string | null;
  lede: string | null;
  entities: string[];
  simhash: string | null;
  published_at: Date | null;
  source_id: string;
  publisher: string | null;
  kind: string;
}

/** Stage 2: embed everything that has been collected but not yet vectorised. */
export async function embedPending(
  limit = 300,
  deadline?: number,
): Promise<{ embedded: number; embedder: string; hitDeadline: boolean }> {
  const embedder = getEmbedder();

  const rows = await sql<PendingArticle[]>`
    select id, title, lede, entities, simhash, published_at, source_id, publisher, kind
      from articles
     where state = 'new'
     order by coalesce(published_at, fetched_at) asc
     limit ${limit}
  `;
  if (!rows.length) return { embedded: 0, embedder: embedder.id, hitDeadline: false };

  // Title carries most of the clustering signal; the lede disambiguates.
  const texts = rows.map((r) => `${r.title ?? ""}\n\n${(r.lede ?? "").slice(0, 1200)}`.trim());

  // Embed in chunks and persist each chunk: if the provider rate-limits
  // part-way through, the work already done is kept and the remainder stays
  // queued as 'new' for the next tick.
  const CHUNK = 20;
  let embedded = 0;
  let hitDeadline = false;

  for (let i = 0; i < rows.length; i += CHUNK) {
    // Stop with time to spare. On a cold start there are hundreds of articles
    // to embed, and a free-tier embedder is slow enough to consume the whole
    // tick — which leaves clustering and summarization unrun and the site
    // showing nothing at all. Embedding fewer articles but finishing the
    // pipeline puts real stories on the page from the first tick.
    if (deadline && Date.now() > deadline) {
      hitDeadline = true;
      break;
    }
    const slice = rows.slice(i, i + CHUNK);
    let vectors: number[][];
    try {
      vectors = await embedder.embed(texts.slice(i, i + CHUNK));
    } catch (err) {
      if (err instanceof EmbedRateLimited) break;
      throw err;
    }
    for (let k = 0; k < slice.length; k++) {
      await sql`
        update articles
           set embedding = ${toVector(vectors[k])}::vector, state = 'embedded'
         where id = ${slice[k].id}
      `;
      embedded++;
    }
  }

  return { embedded, embedder: embedder.id, hitDeadline };
}

export interface ClusterResult {
  processed: number;
  joined: number;
  created: number;
  nearDuplicates: number;
}

/** Stage 3: assign each embedded article to a story, creating one if needed. */
export async function clusterPending(limit = 300): Promise<ClusterResult> {
  const rows = await sql<(PendingArticle & { embedding: string })[]>`
    select id, title, lede, entities, simhash, published_at, source_id, publisher, kind,
           embedding::text as embedding
      from articles
     where state = 'embedded' and embedding is not null
     order by coalesce(published_at, fetched_at) asc
     limit ${limit}
  `;

  const result: ClusterResult = { processed: 0, joined: 0, created: 0, nearDuplicates: 0 };
  const { minSimilarity, minEntityOverlap } = thresholds();

  for (const article of rows) {
    result.processed++;
    const vec = fromVector(article.embedding);

    // ── Layer 2: near-identical text (wire syndication) ──────────────────
    const nearDup = article.simhash ? await findNearDuplicate(article) : null;
    if (nearDup) {
      await sql`
        update articles
           set story_id = ${nearDup.story_id}, dup_of = ${nearDup.id}, state = 'clustered'
         where id = ${article.id}
      `;
      if (nearDup.story_id) await attachToStory(nearDup.story_id, article, vec, "new_source");
      result.nearDuplicates++;
      continue;
    }

    // ── Layer 3: semantic match against live story centroids ─────────────
    const candidates = await sql<{ id: string; sim: number; entities: string[] }[]>`
      select id,
             1 - (centroid <=> ${toVector(vec)}::vector) as sim,
             entities
        from stories
       where centroid is not null
         and last_article_at > now() - ${`${CLUSTER.windowHours} hours`}::interval
       order by centroid <=> ${toVector(vec)}::vector
       limit ${CLUSTER.candidates}
    `;

    let match: { id: string } | undefined;
    for (const c of candidates) {
      if (c.sim < minSimilarity) break; // candidates are ordered by distance
      if (entityOverlap(article.entities, c.entities) < minEntityOverlap) continue;
      if (await passesLinkage(c.id, vec, minSimilarity)) {
        match = c;
        break;
      }
    }

    if (match) {
      await sql`update articles set story_id = ${match.id}, state = 'clustered' where id = ${article.id}`;
      await attachToStory(match.id, article, vec, "new_source");
      result.joined++;
    } else {
      await createStory(article, vec);
      result.created++;
    }
  }

  return result;
}

/**
 * Average linkage with a minimum-link floor.
 *
 * Matching the centroid alone is not enough. Centroids drift: once a story has
 * absorbed a dozen articles about one company, its centroid becomes a generic
 * vector for that company and starts attracting every adjacent event. On the
 * first real run this merged three distinct Nvidia stories — the congressional
 * testimony, the CEO pay cut and the chip-ownership plan — into one 16-article
 * blob, because A~B and B~C each passed even though A~C never would.
 *
 * So a candidate must also look like the articles already in the story: close
 * to them on average, and not wildly far from any single one. That turns a
 * single-link chain into something closer to average linkage, which is what
 * stops the drift.
 */
async function passesLinkage(storyId: string, vec: number[], minSimilarity: number): Promise<boolean> {
  const members = await sql<{ embedding: string }[]>`
    select embedding::text as embedding
      from articles
     where story_id = ${storyId} and embedding is not null
     order by coalesce(published_at, fetched_at) desc
     limit 25
  `;
  if (!members.length) return true;

  const sims = members.map((m) => cosine(vec, fromVector(m.embedding)));
  const mean = sims.reduce((a, b) => a + b, 0) / sims.length;
  const min = Math.min(...sims);

  return mean >= minSimilarity && min >= minSimilarity * LINKAGE_MIN_RATIO;
}

/** How far the loosest member may fall below the join threshold. */
const LINKAGE_MIN_RATIO = Number(process.env.CLUSTER_LINKAGE_MIN_RATIO ?? 0.6);

async function findNearDuplicate(article: PendingArticle) {
  const target = fromSigned64(article.simhash!);

  // Compare only against the live window; SimHash is cheap but not free.
  const rows = await sql<{ id: string; story_id: string | null; simhash: string }[]>`
    select id, story_id, simhash
      from articles
     where simhash is not null
       and id <> ${article.id}
       and coalesce(published_at, fetched_at) > now() - ${`${CLUSTER.windowHours} hours`}::interval
     limit 4000
  `;

  for (const r of rows) {
    if (hammingDistance(target, fromSigned64(r.simhash)) <= CLUSTER.simhashMaxDistance) return r;
  }
  return null;
}

async function createStory(article: PendingArticle, vec: number[]) {
  const slug = makeSlug(article.title ?? "untitled");
  const rows = await sql<{ id: string }[]>`
    insert into stories (slug, headline, topic, entities, centroid,
                         article_count, source_count, first_seen_at, last_article_at, status)
    values (${slug}, ${article.title}, null, ${article.entities},
            ${toVector(vec)}::vector, 1, 1,
            ${article.published_at ?? new Date()}, ${article.published_at ?? new Date()}, 'pending')
    returning id
  `;
  const storyId = rows[0].id;

  await sql`update articles set story_id = ${storyId}, state = 'clustered', is_seed = true where id = ${article.id}`;
  await sql`
    insert into story_events (story_id, article_id, kind, at)
    values (${storyId}, ${article.id}, 'first_report', ${article.published_at ?? new Date()})
  `;
}

/**
 * Incremental centroid update, plus the timeline entry that powers the
 * "how this story developed" view.
 */
async function attachToStory(storyId: string, article: PendingArticle, vec: number[], kind: string) {
  const [story] = await sql<{ centroid: string | null; article_count: number; entities: string[] }[]>`
    select centroid::text as centroid, article_count, entities from stories where id = ${storyId}
  `;
  if (!story) return;

  const n = story.article_count || 1;
  const centroid = story.centroid ? fromVector(story.centroid) : vec;
  const updated = centroid.map((c, i) => (c * n + vec[i]) / (n + 1));

  const mergedEntities = [...new Set([...story.entities, ...article.entities])].slice(0, 32);

  await sql`
    update stories
       set centroid        = ${toVector(updated)}::vector,
           article_count   = (select count(*) from articles where story_id = ${storyId}),
           source_count    = (select count(distinct coalesce(publisher, source_id))
                                from articles where story_id = ${storyId}),
           entities        = ${mergedEntities},
           last_article_at = greatest(last_article_at, ${article.published_at ?? new Date()}),
           status          = case when status = 'summarized' then 'pending' else status end
     where id = ${storyId}
  `;

  await sql`
    insert into story_events (story_id, article_id, kind, at)
    values (${storyId}, ${article.id}, ${kind}, ${article.published_at ?? new Date()})
  `;
}

function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .split(/\s+/)
    .slice(0, 9)
    .join("-")
    .slice(0, 80);
  return `${base || "story"}-${Math.random().toString(36).slice(2, 7)}`;
}
