import { embedPending, clusterPending, CLUSTER } from "../src/lib/pipeline/cluster";
import { sql } from "../src/lib/db";

console.log("thresholds:", JSON.stringify(CLUSTER));
let e = await embedPending(1000);
console.log(`embedded ${e.embedded} with ${e.embedder}`);
while (e.embedded > 0) { e = await embedPending(1000); if (e.embedded) console.log(`  +${e.embedded}`); }

const t0 = Date.now();
let total = { processed: 0, joined: 0, created: 0, nearDuplicates: 0 };
let r;
do {
  r = await clusterPending(500);
  total = {
    processed: total.processed + r.processed, joined: total.joined + r.joined,
    created: total.created + r.created, nearDuplicates: total.nearDuplicates + r.nearDuplicates,
  };
} while (r.processed > 0);

console.log(`\nclustered in ${((Date.now()-t0)/1000).toFixed(1)}s:`, JSON.stringify(total));

const [stats] = await sql<any[]>`
  select (select count(*) from articles)                              as articles,
         (select count(*) from stories)                               as stories,
         (select count(*) from articles where dup_of is not null)     as near_dups,
         (select round(avg(article_count),2) from stories)            as avg_cluster,
         (select max(article_count) from stories)                     as max_cluster,
         (select count(*) from stories where article_count > 1)       as multi_source`;
console.log("\n", stats);

const top = await sql<any[]>`
  select s.headline, s.article_count, s.source_count,
         (select string_agg(distinct a.publisher, ', ') from articles a where a.story_id = s.id) as publishers
    from stories s where s.article_count > 1
   order by s.article_count desc, s.source_count desc limit 12`;
console.log("\n── biggest clusters ──");
for (const t of top) {
  console.log(`[${t.article_count}a/${t.source_count}s] ${String(t.headline).slice(0, 78)}`);
  console.log(`      ${String(t.publishers).slice(0, 110)}`);
}
await sql.end();
