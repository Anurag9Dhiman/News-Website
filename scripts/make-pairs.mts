/** Emit candidate pairs for hand-labelling. Deterministic ids so labels survive re-runs. */
import { sql, fromVector } from "../src/lib/db";
import { cosine } from "../src/lib/embed";
import { entityOverlap } from "../src/lib/ingest/entities";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

const rows = await sql<any[]>`
  select id, title, publisher, canonical_url, entities, embedding::text as embedding
    from articles
   where embedding is not null and source_id <> 'rss:arxiv-ai'
   order by coalesce(published_at, fetched_at) desc limit 420`;

const v = rows.map((r) => ({ ...r, vec: fromVector(r.embedding) }));
const out: any[] = [];
for (let i = 0; i < v.length; i++) {
  for (let j = i + 1; j < v.length; j++) {
    const sim = cosine(v[i].vec, v[j].vec);
    if (sim < 0.18) continue;
    out.push({
      pairId: createHash("sha1").update([v[i].canonical_url, v[j].canonical_url].sort().join("|")).digest("hex").slice(0, 12),
      sim: +sim.toFixed(4),
      entityOverlap: +entityOverlap(v[i].entities, v[j].entities).toFixed(3),
      a: { publisher: v[i].publisher, title: v[i].title },
      b: { publisher: v[j].publisher, title: v[j].title },
      sameStory: null as boolean | null,
    });
  }
}
out.sort((x, y) => y.sim - x.sim);
const top = out.slice(0, 120);
writeFileSync("eval/pairs.unlabelled.json", JSON.stringify(top, null, 1));
console.log(`wrote ${top.length} candidate pairs (sim ${top.at(-1)!.sim} .. ${top[0].sim})`);
for (const [i, p] of top.entries()) {
  console.log(`${String(i).padStart(3)} ${p.pairId} s=${p.sim.toFixed(3)} e=${p.entityOverlap.toFixed(2)}`);
  console.log(`    A ${String(p.a.title).slice(0, 92)}`);
  console.log(`    B ${String(p.b.title).slice(0, 92)}`);
}
await sql.end();
