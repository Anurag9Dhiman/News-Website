import { XMLParser } from "fast-xml-parser";
import { politeFetch } from "../http";
import type { RawItem, SourceConfig } from "../types";
import { extractXPostUrls, publisherFromUrl } from "../url";

/**
 * Parsed feed nodes are genuinely heterogeneous — RSS, RDF and Atom disagree
 * on whether a field is text, an attribute or a list, and feeds in the wild
 * disagree further. One named loose type is more honest than a fake-precise
 * interface that every real feed violates.
 */
type FeedNode = Record<string, unknown>;

/** Reach into a parsed node without pretending to know more than the parser returned. */
const pick = (node: unknown, key: string): FeedNode | FeedNode[] | undefined =>
  node && typeof node === "object" ? ((node as FeedNode)[key] as FeedNode | FeedNode[] | undefined) : undefined;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
});

const asArray = <T>(v: T | T[] | undefined): T[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

const text = (v: unknown): string | undefined => {
  if (v == null) return undefined;
  if (typeof v === "string") return v.trim() || undefined;
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    const inner = o["#text"] ?? o["_"] ?? o["@_href"] ?? o["@_url"];
    return typeof inner === "string" ? inner.trim() || undefined : undefined;
  }
  return String(v);
};

const stripHtml = (html?: string) =>
  html
    ?.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

function parseDate(...candidates: unknown[]): Date | undefined {
  for (const c of candidates) {
    const s = text(c);
    if (!s) continue;
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return undefined;
}

function firstImage(entry: FeedNode, html?: string): string | undefined {
  const media = (entry["media:content"] ?? entry["media:thumbnail"]) as FeedNode | FeedNode[] | undefined;
  const fromMedia = asArray<FeedNode>(media)[0]?.["@_url"];
  if (typeof fromMedia === "string") return fromMedia;

  const enclosure = asArray<FeedNode>(entry.enclosure as FeedNode | FeedNode[] | undefined)[0];
  const encUrl = enclosure?.["@_url"];
  if (typeof encUrl === "string" && /image|\.(jpg|jpeg|png|webp)/i.test(String(enclosure?.["@_type"] ?? encUrl))) {
    return encUrl;
  }
  return html?.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
}

/** Handles RSS 2.0, RDF and Atom from one code path. */
export async function fetchRss(source: SourceConfig): Promise<RawItem[]> {
  if (!source.url) throw new Error(`source ${source.id} has no url`);

  const res = await politeFetch(source.url, {
    headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const xml = await res.text();
  const doc = parser.parse(xml) as FeedNode;

  const channel =
    pick(pick(doc, "rss"), "channel") ?? pick(doc, "rdf:RDF") ?? pick(doc, "feed") ?? {};

  const entries: FeedNode[] = [
    ...asArray(pick(channel, "item")),
    ...asArray(pick(channel, "entry")),
    ...asArray(pick(pick(doc, "feed"), "entry")),
  ];

  const items: RawItem[] = [];
  for (const entry of entries as FeedNode[]) {
    // Atom <link> is an attribute; RSS <link> is text.
    const linkCandidates = asArray(entry.link as FeedNode | FeedNode[] | undefined);
    const alternate = linkCandidates.find((l) => {
      if (typeof l !== "object" || l === null) return false;
      const rel = (l as FeedNode)["@_rel"];
      return rel === "alternate" || rel === undefined;
    });
    const url =
      text(alternate) ?? text(linkCandidates[0]) ?? text(entry.guid) ?? text(entry.id);
    if (!url || !/^https?:/i.test(url)) continue;

    const bodyHtml =
      text(entry["content:encoded"]) ?? text(entry.content) ?? text(entry.description) ?? text(entry.summary);

    items.push({
      sourceId: source.id,
      kind: "article",
      url,
      title: stripHtml(text(entry.title)) || undefined,
      lede: stripHtml(bodyHtml)?.slice(0, 600),
      author:
        text(entry["dc:creator"]) ??
        // Atom nests the name; RSS puts it inline.
        text(pick(entry, "author") && pick(pick(entry, "author"), "name") ? pick(pick(entry, "author"), "name") : entry.author) ??
        undefined,
      publisher: source.name || publisherFromUrl(url),
      imageUrl: firstImage(entry, bodyHtml),
      publishedAt: parseDate(entry.pubDate, entry.published, entry.updated, entry["dc:date"]),
      // X posts the reporter embedded in the piece. Free, credential-less
      // discovery of the posts that are actually part of the story.
      raw: { feed: source.id, xPosts: bodyHtml ? extractXPostUrls(bodyHtml) : [] },
    });
  }
  return items;
}
