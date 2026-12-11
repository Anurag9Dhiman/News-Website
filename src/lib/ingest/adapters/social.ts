import { politeFetch } from "../http";
import type { RawItem, SourceConfig } from "../types";
import { publisherFromUrl } from "../url";

/**
 * Hacker News via the public Algolia index.
 * Treated as a *salience* signal, not reporting: points and comment counts
 * tell us a story matters, while the link itself usually points at an
 * article we also see from a publisher feed. The clustering merges the two.
 */
export async function fetchHackerNews(source: SourceConfig): Promise<RawItem[]> {
  const since = Math.floor(Date.now() / 1000) - 24 * 3600;
  const url =
    `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=created_at_i>${since},points>30&hitsPerPage=100`;

  const res = await politeFetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { hits: any[] };

  return (json.hits ?? [])
    .filter((h) => h.url && /^https?:/.test(h.url))
    .map((h) => ({
      sourceId: source.id,
      kind: "article" as const,
      url: h.url as string,
      title: h.title as string,
      lede: undefined,
      publisher: publisherFromUrl(h.url),
      publishedAt: new Date((h.created_at_i as number) * 1000),
      social: {
        hnPoints: h.points ?? 0,
        hnComments: h.num_comments ?? 0,
        hnId: h.objectID,
      },
      raw: { hn: true },
    }));
}

/** Reddit public JSON. Same role as HN: salience, plus occasional primary links. */
export async function fetchReddit(source: SourceConfig): Promise<RawItem[]> {
  const sub = (source.config?.subreddit as string) ?? "technology";
  const res = await politeFetch(`https://www.reddit.com/r/${sub}/hot.json?limit=50`, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { data?: { children?: any[] } };

  return (json.data?.children ?? [])
    .map((c) => c.data)
    .filter((d) => d && !d.is_self && d.url && /^https?:/.test(d.url) && !/redd\.it|reddit\.com/.test(d.url))
    .filter((d) => (d.score ?? 0) >= 50)
    .map((d) => ({
      sourceId: source.id,
      kind: "article" as const,
      url: d.url as string,
      title: d.title as string,
      publisher: publisherFromUrl(d.url),
      publishedAt: new Date((d.created_utc as number) * 1000),
      social: { redditScore: d.score ?? 0, redditComments: d.num_comments ?? 0 },
      raw: { subreddit: sub },
    }));
}

/**
 * GDELT 2.0 Doc API — keyless, global, ~15-minute cadence.
 * Used for breadth: catches coverage from outlets we do not have a feed for,
 * which is exactly what makes a cluster look well-sourced.
 */
export async function fetchGdelt(source: SourceConfig): Promise<RawItem[]> {
  const query = (source.config?.query as string) ??
    '(artificial intelligence OR semiconductor OR "tech layoffs" OR OpenAI OR Anthropic OR Nvidia) sourcelang:english';
  const url =
    `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}` +
    `&mode=ArtList&maxrecords=75&timespan=2h&format=json&sort=datedesc`;

  const res = await politeFetch(url, {
    headers: { accept: "application/json" },
    timeoutMs: 10_000,  // GDELT is slow; never let it eat the tick budget
    retries: 0,         // its rate limit is 1 req / 5s - retrying makes it worse
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const body = await res.text();
  if (!body.trim().startsWith("{")) throw new Error(`non-JSON: ${body.slice(0, 60)}`);
  const json = JSON.parse(body) as { articles?: any[] };

  return (json.articles ?? [])
    .filter((a) => a.url && /^https?:/.test(a.url))
    .map((a) => ({
      sourceId: source.id,
      kind: "article" as const,
      url: a.url as string,
      title: a.title as string,
      publisher: (a.domain as string) ?? publisherFromUrl(a.url),
      imageUrl: a.socialimage || undefined,
      publishedAt: parseGdeltDate(a.seendate),
      lang: a.language?.toLowerCase?.() ?? "english",
      raw: { gdelt: true, domain: a.domain },
    }));
}

/** GDELT stamps are `YYYYMMDDTHHMMSSZ`, which `new Date()` misparses. */
function parseGdeltDate(s?: string): Date | undefined {
  if (!s) return undefined;
  const m = s.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!m) {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  const [, y, mo, d, h, mi, sec] = m;
  return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +sec));
}
