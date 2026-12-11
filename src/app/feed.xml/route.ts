import { getTopStories } from "@/lib/queries";
import { siteOrigin, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const revalidate = 300;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Wire reads feeds, so it publishes one. Items carry the summary and a link
 * to the story page, never the publishers' article text — see the licensing
 * note in README.
 */
export async function GET() {
  const [stories, origin] = await Promise.all([getTopStories({ limit: 50 }), siteOrigin()]);

  const items = stories.map((s) => `    <item>
      <title>${esc(s.headline ?? "Untitled")}</title>
      <link>${origin}/story/${s.slug}</link>
      <guid isPermaLink="true">${origin}/story/${s.slug}</guid>
      <pubDate>${new Date(s.last_article_at).toUTCString()}</pubDate>
      ${s.topic ? `<category>${esc(s.topic)}</category>` : ""}
      <description>${esc(s.tldr ?? "")}${s.source_count > 1 ? esc(` (merged from ${s.source_count} sources)`) : ""}</description>
    </item>`).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${origin}</link>
    <description>${esc(SITE_DESCRIPTION)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=300, s-maxage=300",
    },
  });
}
