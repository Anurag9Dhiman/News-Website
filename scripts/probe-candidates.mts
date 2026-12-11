import { fetchRss } from "../src/lib/ingest/adapters/rss";
const cands: [string, string][] = [
  ["anthropic-a", "https://www.anthropic.com/rss.xml"],
  ["anthropic-b", "https://www.anthropic.com/news/rss"],
  ["anthropic-c", "https://rsshub.app/anthropic/news"],
  ["meta-ai-b",   "https://ai.meta.com/blog/rss.xml"],
  ["meta-news",   "https://about.fb.com/news/feed/"],
  ["ap-tech",     "https://rsshub.app/apnews/topics/technology"],
  ["gnews-site",  "https://news.google.com/rss/search?q=site:reuters.com%20technology%20when:1d&hl=en-US&gl=US&ceid=US:en"],
  ["gnews-topic", "https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-US&gl=US&ceid=US:en"],
  ["cnbc-tech",   "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=19854910"],
  ["ft-tech",     "https://www.ft.com/technology?format=rss"],
  ["bloomberg-tech","https://feeds.bloomberg.com/technology/news.rss"],
  ["axios-tech",  "https://api.axios.com/feed/technology"],
  ["semafor-tech","https://www.semafor.com/rss/technology.xml"],
  ["theinfo",     "https://www.theinformation.com/feed"],
  ["restofworld", "https://restofworld.org/feed/latest/"],
  ["platformer",  "https://www.platformer.news/rss/"],
  ["stratechery", "https://stratechery.com/feed/"],
  ["venturebeat2","https://venturebeat.com/category/ai/feed/"],
];
for (const [name, url] of cands) {
  try {
    const items = await fetchRss({ id: name, kind: "rss", name, url });
    const newest = Math.max(0, ...items.map((i) => i.publishedAt?.getTime() ?? 0));
    const age = newest ? ((Date.now() - newest) / 3.6e6).toFixed(1) + "h" : "?";
    const sampleUrl = items[0]?.url?.slice(0, 70) ?? "";
    console.log(`✓ ${name.padEnd(15)} n=${String(items.length).padStart(4)} newest=${age.padStart(7)}  ${sampleUrl}`);
  } catch (e) {
    console.log(`✗ ${name.padEnd(15)} ${(e as Error).message.slice(0, 50)}`);
  }
}
