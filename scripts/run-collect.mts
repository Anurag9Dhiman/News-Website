import { collect } from "../src/lib/pipeline/collect";
import { sql } from "../src/lib/db";

const t0 = Date.now();
const r = await collect("manual");

console.log(`\n── collect finished in ${((Date.now() - t0) / 1000).toFixed(1)}s ──`);
console.log(`fetched=${r.fetched}  inserted=${r.inserted}  dup-by-url=${r.duplicates}  x-posts=${r.xPosts}\n`);

for (const s of r.sources.sort((a, b) => b.newItems - a.newItems)) {
  console.log(
    `${s.ok ? "✓" : "✗"} ${s.id.padEnd(24)} items=${String(s.items).padStart(3)} new=${String(s.newItems).padStart(3)} ${String(s.ms).padStart(5)}ms ${s.error ? s.error.slice(0, 70) : ""}`,
  );
}

const [{ total }] = await sql<{ total: string }[]>`select count(*)::text as total from articles`;
const [{ posts }] = await sql<{ posts: string }[]>`select count(*)::text as posts from articles where kind = 'post'`;
const pubs = await sql<{ publisher: string; n: string }[]>`
  select publisher, count(*)::text as n from articles group by 1 order by count(*) desc limit 8`;
console.log(`\narticles in db: ${total} (X posts: ${posts})`);
console.log("top publishers:", pubs.map((p) => `${p.publisher}=${p.n}`).join(", "));
await sql.end();
