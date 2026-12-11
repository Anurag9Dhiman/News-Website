import { sql } from "@/lib/db";
import { SOURCES } from "@/lib/sources";
import { fetchRss } from "@/lib/ingest/adapters/rss";
import { fetchGdelt, fetchHackerNews, fetchReddit } from "@/lib/ingest/adapters/social";
import { fetchEmbeddedPosts, fetchViaTwitterApiIo, type XPostRef } from "@/lib/ingest/adapters/x";
import { extractEntities } from "@/lib/ingest/entities";
import { simhash, toSigned64 } from "@/lib/ingest/simhash";
import type { RawItem, SourceConfig } from "@/lib/ingest/types";
import { canonicalizeUrl, publisherFromUrl, urlHash } from "@/lib/ingest/url";

const MAX_AGE_HOURS = Number(process.env.MAX_ARTICLE_AGE_HOURS ?? 48);
const MAX_PER_SOURCE = Number(process.env.MAX_ITEMS_PER_SOURCE ?? 40);

export interface CollectResult {
  fetched: number;
  inserted: number;
  duplicates: number;
  xPosts: number;
  sources: { id: string; ok: boolean; items: number; newItems: number; ms: number; error?: string }[];
}

/**
 * Keep the source registry in the DB in step with the config file, in both
 * directions: a source deleted from config is deleted here too, otherwise it
 * lingers as a stale health row and shows up as a phantom outage.
 */
export async function syncSources(): Promise<void> {
  const ids = SOURCES.map((s) => s.id);
  await sql`delete from sources where id <> all(${ids})`;

  for (const s of SOURCES) {
    await sql`
      insert into sources (id, kind, name, url, weight, enabled, config)
      values (${s.id}, ${s.kind}, ${s.name}, ${s.url ?? null},
              ${s.weight ?? 1}, ${s.enabled ?? true}, ${sql.json(s.config ?? {})})
      on conflict (id) do update
        set kind = excluded.kind, name = excluded.name, url = excluded.url,
            weight = excluded.weight, enabled = excluded.enabled, config = excluded.config
    `;
  }
}

function adapterFor(s: SourceConfig): (s: SourceConfig) => Promise<RawItem[]> {
  switch (s.kind) {
    case "rss":
    case "newsroom":
      return fetchRss;
    case "hn":
      return fetchHackerNews;
    case "reddit":
      return fetchReddit;
    case "gdelt":
      return fetchGdelt;
    default:
      return async () => [];
  }
}

/** Drop stale and malformed items, cap volume per source. */
function normalize(items: RawItem[]): RawItem[] {
  const cutoff = Date.now() - MAX_AGE_HOURS * 3600_000;
  const soon = Date.now() + 2 * 3600_000; // guard against bad future dates

  return items
    .filter((i) => i.url && i.title && i.title.length > 12)
    .filter((i) => {
      const t = i.publishedAt?.getTime();
      if (t === undefined) return true;       // undated: let clustering judge it
      return t >= cutoff && t <= soon;
    })
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .slice(0, MAX_PER_SOURCE);
}

async function insertItems(items: RawItem[]): Promise<{ inserted: number; ids: string[]; duplicates: number }> {
  let inserted = 0;
  const ids: string[] = [];

  for (const item of items) {
    const canonical = canonicalizeUrl(item.url);
    const hash = urlHash(canonical);
    const hashText = `${item.title ?? ""} ${item.lede ?? ""}`.trim();
    const sh = hashText ? toSigned64(simhash(hashText)) : null;
    const entities = extractEntities(item.title, item.lede);

    const rows = await sql<{ id: string }[]>`
      insert into articles (
        source_id, kind, url, canonical_url, url_hash, title, lede,
        author, publisher, image_url, lang, published_at,
        simhash, entities, social, raw, state
      ) values (
        ${item.sourceId}, ${item.kind}, ${item.url}, ${canonical}, ${hash},
        ${item.title ?? null}, ${item.lede ?? null}, ${item.author ?? null},
        ${item.publisher ?? publisherFromUrl(item.url)}, ${item.imageUrl ?? null},
        ${item.lang ?? "en"}, ${item.publishedAt ?? null},
        ${sh !== null ? sh.toString() : null}, ${entities},
        ${sql.json(item.social ?? {})}, ${sql.json(item.raw ?? {})}, 'new'
      )
      on conflict (url_hash) do nothing
      returning id
    `;

    if (rows.length) {
      inserted++;
      ids.push(rows[0].id);
    }
  }
  return { inserted, ids, duplicates: items.length - inserted };
}

export async function collect(trigger = "manual"): Promise<CollectResult> {
  await syncSources();

  const run = await sql<{ id: number }[]>`
    insert into pipeline_runs (stage, trigger) values ('collect', ${trigger}) returning id
  `;
  const runId = run[0].id;

  const feeds = SOURCES.filter((s) => s.enabled !== false && s.kind !== "x");
  const report: CollectResult["sources"] = [];
  let fetched = 0;
  let inserted = 0;
  let duplicates = 0;
  const xRefs: XPostRef[] = [];

  // Sources are independent; fetch them together and never let one block the rest.
  const settled = await Promise.allSettled(
    feeds.map(async (s) => {
      const t0 = Date.now();
      try {
        const raw = await adapterFor(s)(s);
        return { s, raw, ms: Date.now() - t0, error: undefined as string | undefined };
      } catch (e) {
        return { s, raw: [] as RawItem[], ms: Date.now() - t0, error: (e as Error).message };
      }
    }),
  );

  for (const r of settled) {
    if (r.status !== "fulfilled") continue;
    const { s, raw, ms, error } = r.value;
    const items = normalize(raw);
    fetched += items.length;

    const res = await insertItems(items);
    inserted += res.inserted;
    duplicates += res.duplicates;

    // Harvest X posts the reporters themselves embedded.
    for (const item of items) {
      const posts = (item.raw?.xPosts ?? []) as XPostRef[];
      for (const p of posts) xRefs.push({ ...p, citedByTitle: item.title });
    }

    await sql`
      insert into source_health (source_id, ok, items, new_items, latency_ms, error)
      values (${s.id}, ${!error}, ${items.length}, ${res.inserted}, ${ms}, ${error ?? null})
    `;
    report.push({ id: s.id, ok: !error, items: items.length, newItems: res.inserted, ms, error });
  }

  // ── X chain ────────────────────────────────────────────────────────────
  const xItems: RawItem[] = [];
  const xHealth: { tier: string; ok: boolean; skipped?: boolean; n: number; ms: number; error?: string }[] = [];

  const paid = await fetchViaTwitterApiIo();
  xHealth.push({ tier: paid.tier, ok: paid.ok, skipped: paid.skipped, n: paid.items.length, ms: paid.latencyMs, error: paid.error });
  xItems.push(...paid.items);

  const unseen = await filterUnseenPosts(xRefs);
  const embedded = await fetchEmbeddedPosts(unseen);
  xHealth.push({ tier: embedded.tier, ok: embedded.ok, n: embedded.items.length, ms: embedded.latencyMs, error: embedded.error });

  // The chain is healthy when a tier ran without erroring. Finding no *new*
  // posts is the normal steady state once dedup is doing its job, and
  // reporting that as a failure makes the status page cry wolf.
  const xOk = xHealth.some((h) => h.ok && !h.skipped);
  const xErrors = xHealth.filter((h) => !h.ok).map((h) => `${h.tier}: ${h.error ?? "no items"}`);
  xItems.push(...embedded.items);

  const xRes = await insertItems(xItems);
  inserted += xRes.inserted;

  const xMs = xHealth.reduce((a, h) => a + h.ms, 0);
  await sql`
    insert into source_health (source_id, ok, items, new_items, latency_ms, error)
    values ('x:chain', ${xOk}, ${xItems.length}, ${xRes.inserted}, ${xMs},
            ${xErrors.join("; ") || null})
  `;
  report.push({
    id: "x:chain",
    ok: xOk,
    items: xItems.length,
    newItems: xRes.inserted,
    ms: xMs,
    error: xErrors.join("; ") || undefined,
  });

  await sql`
    update pipeline_runs
       set finished_at = now(), ok = true,
           counts = ${sql.json({ fetched, inserted, duplicates, xPosts: xRes.inserted, tiers: xHealth })}
     where id = ${runId}
  `;

  return { fetched, inserted, duplicates, xPosts: xRes.inserted, sources: report };
}

/** Don't re-hydrate posts we already stored — oEmbed calls are the slow part. */
async function filterUnseenPosts(refs: XPostRef[]): Promise<XPostRef[]> {
  const unique = new Map(refs.map((r) => [r.id, r]));
  if (!unique.size) return [];
  const urls = [...unique.values()].map((r) => urlHash(canonicalizeUrl(r.url)));
  const existing = await sql<{ url_hash: string }[]>`
    select url_hash from articles where url_hash in ${sql(urls)}
  `;
  const seen = new Set(existing.map((e) => e.url_hash));
  return [...unique.values()].filter((r) => !seen.has(urlHash(canonicalizeUrl(r.url))));
}
