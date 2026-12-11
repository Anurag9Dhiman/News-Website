import { sql, fromVector } from "../src/lib/db";
import { cosine } from "../src/lib/embed";
import { entityOverlap } from "../src/lib/ingest/entities";

const rows = await sql<any[]>`
  select id, title, publisher, entities, embedding::text as embedding
    from articles where embedding is not null and kind = 'article'
   order by coalesce(published_at, fetched_at) desc limit 400`;

const vecs = rows.map((r) => ({ ...r, v: fromVector(r.embedding) }));
const pairs: { sim: number; eo: number; a: any; b: any }[] = [];

for (let i = 0; i < vecs.length; i++) {
  for (let j = i + 1; j < vecs.length; j++) {
    const sim = cosine(vecs[i].v, vecs[j].v);
    if (sim > 0.2) pairs.push({ sim, eo: entityOverlap(vecs[i].entities, vecs[j].entities), a: vecs[i], b: vecs[j] });
  }
}
pairs.sort((x, y) => y.sim - x.sim);

const buckets = [0.9, 0.8, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.3, 0.25];
console.log(`pairs compared: ${(vecs.length * (vecs.length - 1)) / 2}, above 0.2: ${pairs.length}`);
console.log("\ncosine distribution (cumulative count >= t):");
for (const b of buckets) console.log(`  >=${b.toFixed(2)}  ${pairs.filter((p) => p.sim >= b).length}`);

console.log("\n── top 22 most-similar pairs (do these look like the same story?) ──");
for (const p of pairs.slice(0, 22)) {
  console.log(`sim=${p.sim.toFixed(3)} eo=${p.eo.toFixed(2)}`);
  console.log(`   A(${String(p.a.publisher).slice(0,18)}) ${String(p.a.title).slice(0, 86)}`);
  console.log(`   B(${String(p.b.publisher).slice(0,18)}) ${String(p.b.title).slice(0, 86)}`);
}
await sql.end();
