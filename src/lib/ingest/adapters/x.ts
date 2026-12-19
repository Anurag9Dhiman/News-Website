import { politeFetch } from "../http";
import type { RawItem, SourceConfig } from "../types";

/**
 * X ingestion is a ranked chain of adapters, not a single integration.
 *
 * Empirically (see docs/x-sourcing-probe.md, 2026-12-11) every free
 * unauthenticated path to X is dead or bot-walled: nitter.net 410,
 * xcancel 451, mirrors behind Cloudflare/Anubis, syndication 429.
 * So the chain is explicit, each tier reports its own health, and the
 * product degrades visibly rather than silently showing nothing.
 */

export interface XPostRef {
  handle: string;
  id: string;
  url: string;
  citedBy?: string;      // article id that embedded it
  citedByTitle?: string;
}

export interface XTierResult {
  tier: string;
  /** The tier ran and did not error. Finding nothing new is not a failure. */
  ok: boolean;
  /** The tier is not configured, so it was never attempted. Not a failure either. */
  skipped?: boolean;
  items: RawItem[];
  latencyMs: number;
  error?: string;
}

// ── Tier 2 (always available): posts journalists embedded in their copy ────

/**
 * Hydrate a known post id through X's public oEmbed endpoint.
 * No key, no login, documented and intended for public embedding — it
 * returns author name, post text and timestamp.
 */
export async function hydrateViaOEmbed(ref: XPostRef): Promise<RawItem | null> {
  const endpoint =
    `https://publish.twitter.com/oembed?url=${encodeURIComponent(ref.url)}&omit_script=1&dnt=true&hide_thread=true`;

  const res = await politeFetch(endpoint, { headers: { accept: "application/json" }, retries: 1 });
  if (!res.ok) return null;

  const j = (await res.json()) as { author_name?: string; author_url?: string; html?: string };
  const html = j.html ?? "";

  // The embed HTML is <blockquote><p>text</p>&mdash; Name (@handle) Date</blockquote>
  const inner = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
  const text = decodeEntities(inner.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  const dateStr = html.match(/\)\s*<a[^>]*>([^<]+)<\/a>/)?.[1];
  const published = dateStr ? new Date(dateStr) : undefined;

  if (!text) return null;

  return {
    sourceId: "x:chain",
    kind: "post",
    url: ref.url,
    title: text.slice(0, 180),
    lede: text,
    author: j.author_name ? `${j.author_name} (@${ref.handle})` : `@${ref.handle}`,
    publisher: "X",
    publishedAt: published && !Number.isNaN(published.getTime()) ? published : undefined,
    raw: {
      tier: "embedded-oembed",
      handle: ref.handle,
      postId: ref.id,
      citedBy: ref.citedBy,
      citedByTitle: ref.citedByTitle,
    },
  };
}

export async function fetchEmbeddedPosts(refs: XPostRef[], limit = 40): Promise<XTierResult> {
  const t0 = Date.now();
  const slice = refs.slice(0, limit);
  const items: RawItem[] = [];
  let failures = 0;

  // Small concurrency: polite to a public endpoint, fast enough for a tick.
  const CONCURRENCY = 4;
  for (let i = 0; i < slice.length; i += CONCURRENCY) {
    const batch = slice.slice(i, i + CONCURRENCY);
    const settled = await Promise.allSettled(batch.map(hydrateViaOEmbed));
    for (const r of settled) {
      if (r.status === "fulfilled" && r.value) items.push(r.value);
      else failures++;
    }
  }

  return {
    tier: "embedded-oembed",
    // Hydrating zero posts because there were none to hydrate is success.
    ok: slice.length === 0 || items.length > 0,
    items,
    latencyMs: Date.now() - t0,
    error: failures ? `${failures}/${slice.length} posts failed to hydrate` : undefined,
  };
}

// ── Tier 1 (preferred when funded): third-party read API ──────────────────

const WATCHED_HANDLES = [
  "OpenAI", "AnthropicAI", "GoogleDeepMind", "sama", "demishassabis",
  "karpathy", "ylecun", "satyanadella", "elonmusk", "tim_cook",
  "verge", "TechCrunch", "arstechnica", "WIRED", "Techmeme",
  "emilychangtv", "reckless", "steph_palazzolo", "amir", "kateclarktweets",
];

interface ApiTweet {
  id?: string | number; text?: string; full_text?: string; url?: string;
  createdAt?: string; author?: { name?: string };
  likeCount?: number; retweetCount?: number; replyCount?: number;
}

export async function fetchPaidTimelines(): Promise<XTierResult> {
  const t0 = Date.now();
  const blipbird = process.env.BLIPBIRD_API_KEY?.trim();
  const key = blipbird || process.env.TWITTERAPI_IO_KEY?.trim();
  const tier = blipbird ? "blipbird" : "twitterapi.io";
  const host = blipbird ? "api.blipbird.com" : "api.twitterapi.io";
  if (!key) {
    // Unconfigured, not broken: this tier is optional by design.
    return { tier, ok: true, skipped: true, items: [], latencyMs: 0 };
  }

  let failures = 0;
  const items: RawItem[] = [];
  try {
    for (const handle of WATCHED_HANDLES) {
      const res = await politeFetch(
        `https://${host}/twitter/user/last_tweets?userName=${encodeURIComponent(handle)}&count=10`,
        { headers: { "x-api-key": key, accept: "application/json" }, retries: 1, redirect: "error" },
      );
      // Credentials, quota and shutdown affect every handle. Don't repeat the same failure.
      if ([401, 402, 403, 410, 429].includes(res.status)) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) {
        failures++;
        continue;
      }
      const j = (await res.json()) as { status?: string; data?: { tweets?: ApiTweet[] }; tweets?: ApiTweet[] };
      const tweets = j.data?.tweets ?? j.tweets;
      if (j.status === "error" || !Array.isArray(tweets)) {
        failures++;
        continue;
      }
      for (const t of tweets.slice(0, 10)) {
        const text: string = t.text ?? t.full_text ?? "";
        if (!text) continue;
        items.push({
          sourceId: "x:chain",
          kind: "post",
          url: t.url ?? `https://x.com/${handle}/status/${t.id}`,
          title: text.slice(0, 180),
          lede: text,
          author: `${t.author?.name ?? handle} (@${handle})`,
          publisher: "X",
          publishedAt: t.createdAt ? new Date(t.createdAt) : undefined,
          social: { likes: t.likeCount ?? 0, reposts: t.retweetCount ?? 0, replies: t.replyCount ?? 0 },
          raw: { tier, handle, postId: String(t.id ?? "") },
        });
      }
    }
    return {
      tier, ok: failures === 0, items, latencyMs: Date.now() - t0,
      error: failures ? `${failures}/${WATCHED_HANDLES.length} timelines failed` : undefined,
    };
  } catch (e) {
    return { tier, ok: false, items, latencyMs: Date.now() - t0, error: (e as Error).message };
  }
}

// ── Tier 3 (opportunistic): syndication timeline ──────────────────────────

interface SyndicationTweet {
  id_str?: string; full_text?: string; text?: string;
  created_at?: string; user?: { name?: string };
}
interface SyndicationPayload {
  props?: { pageProps?: { timeline?: { entries?: { content?: { tweet?: SyndicationTweet } }[] } } };
}

export async function fetchViaSyndication(handle: string): Promise<XTierResult> {
  const t0 = Date.now();
  try {
    const res = await politeFetch(
      `https://syndication.twitter.com/srv/timeline-profile/screen-name/${encodeURIComponent(handle)}`,
      { headers: { accept: "text/html" }, retries: 0, timeoutMs: 8000 },
    );
    if (!res.ok) {
      return { tier: "syndication", ok: false, items: [], latencyMs: Date.now() - t0, error: `HTTP ${res.status}` };
    }
    const html = await res.text();
    const payload = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    if (!payload) {
      return { tier: "syndication", ok: false, items: [], latencyMs: Date.now() - t0, error: "no embedded payload" };
    }
    const data = JSON.parse(payload) as SyndicationPayload;
    const entries = data?.props?.pageProps?.timeline?.entries ?? [];
    const items: RawItem[] = entries
      .map((e) => e?.content?.tweet)
      .filter((t): t is SyndicationTweet => !!t)
      .map((t) => ({
        sourceId: "x:chain",
        kind: "post" as const,
        url: `https://x.com/${handle}/status/${t.id_str}`,
        title: String(t.full_text ?? t.text ?? "").slice(0, 180),
        lede: String(t.full_text ?? t.text ?? ""),
        author: `${t.user?.name ?? handle} (@${handle})`,
        publisher: "X",
        publishedAt: t.created_at ? new Date(t.created_at) : undefined,
        raw: { tier: "syndication", handle, postId: t.id_str },
      }))
      .filter((i: RawItem) => i.lede);
    return { tier: "syndication", ok: items.length > 0, items, latencyMs: Date.now() - t0 };
  } catch (e) {
    return { tier: "syndication", ok: false, items: [], latencyMs: Date.now() - t0, error: (e as Error).message };
  }
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&mdash;/g, "—")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
}

export const X_SOURCE: SourceConfig = { id: "x:chain", kind: "x", name: "X" };
