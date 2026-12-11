import { fetchRss } from "../src/lib/ingest/adapters/rss";
import { extractXPostUrls } from "../src/lib/ingest/url";
import { politeFetch } from "../src/lib/ingest/http";

const feeds = [
  ["verge", "https://www.theverge.com/rss/index.xml"],
  ["404media", "https://www.404media.co/rss/"],
  ["techcrunch", "https://techcrunch.com/feed/"],
  ["arstechnica", "https://feeds.arstechnica.com/arstechnica/index"],
  ["engadget", "https://www.engadget.com/rss.xml"],
  ["theregister", "https://www.theregister.com/headlines.atom"],
];

const found: { handle: string; id: string; url: string; from: string }[] = [];

for (const [name, url] of feeds) {
  try {
    const res = await politeFetch(url);
    const xml = await res.text();
    const posts = extractXPostUrls(xml);
    console.log(`${name.padEnd(13)} rss-bytes=${String(xml.length).padStart(7)}  x-posts-embedded=${posts.length}`);
    posts.forEach((p) => found.push({ ...p, from: name }));
  } catch (e) {
    console.log(`${name.padEnd(13)} ERR ${(e as Error).message.slice(0, 40)}`);
  }
}

console.log(`\nTotal distinct X posts discovered in RSS payloads: ${found.length}`);
found.slice(0, 8).forEach((p) => console.log(`  @${p.handle.padEnd(18)} ${p.url}  (via ${p.from})`));

// Can we hydrate a real post with zero credentials?
if (found.length) {
  const sample = found[0];
  const oe = `https://publish.twitter.com/oembed?url=${encodeURIComponent(sample.url)}&omit_script=1&dnt=true`;
  const r = await politeFetch(oe);
  console.log(`\noembed hydrate @${sample.handle}: HTTP ${r.status}`);
  if (r.ok) {
    const j = (await r.json()) as Record<string, unknown>;
    console.log("  author_name:", j.author_name);
    console.log("  html len:", String(j.html ?? "").length);
    console.log("  text:", String(j.html ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180));
  } else {
    console.log("  body:", (await r.text()).slice(0, 120));
  }
}
