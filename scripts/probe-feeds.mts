/** Verify every configured feed actually responds, before trusting the list. */
import { SOURCES } from "../src/lib/sources";
import { fetchRss } from "../src/lib/ingest/adapters/rss";

const feeds = SOURCES.filter((s) => s.url && (s.kind === "rss" || s.kind === "newsroom"));

const results = await Promise.all(
  feeds.map(async (s) => {
    const t0 = Date.now();
    try {
      const items = await fetchRss(s);
      const withDates = items.filter((i) => i.publishedAt).length;
      const newest = items
        .map((i) => i.publishedAt?.getTime() ?? 0)
        .reduce((a, b) => Math.max(a, b), 0);
      const ageH = newest ? ((Date.now() - newest) / 3.6e6).toFixed(1) : "?";
      return { id: s.id, ok: true, n: items.length, withDates, ageH, ms: Date.now() - t0 };
    } catch (e) {
      return { id: s.id, ok: false, n: 0, withDates: 0, ageH: "-", ms: Date.now() - t0,
               err: (e as Error).message.slice(0, 60) };
    }
  }),
);

results.sort((a, b) => Number(b.ok) - Number(a.ok) || b.n - a.n);
for (const r of results) {
  console.log(
    `${r.ok ? "✓" : "✗"} ${r.id.padEnd(24)} items=${String(r.n).padStart(3)} dated=${String(r.withDates).padStart(3)} newest=${String(r.ageH).padStart(5)}h ${String(r.ms).padStart(5)}ms ${("err" in r && r.err) || ""}`,
  );
}
const ok = results.filter((r) => r.ok).length;
console.log(`\n${ok}/${results.length} feeds live, ${results.reduce((a, r) => a + r.n, 0)} items total`);
