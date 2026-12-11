/** One-off backfill. Respects the free-tier quota by waiting it out between passes. */
import { embedPending } from "../src/lib/pipeline/cluster";
import { getEmbedder } from "../src/lib/embed";
import { sql } from "../src/lib/db";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
console.log("embedder:", getEmbedder().id);

let total = 0;
for (let pass = 1; pass <= 30; pass++) {
  const [{ left }] = await sql<{ left: string }[]>`select count(*)::text as left from articles where state = 'new'`;
  if (Number(left) === 0) { console.log("all embedded"); break; }
  const r = await embedPending(200);
  total += r.embedded;
  console.log(`pass ${pass}: +${r.embedded} (total ${total}, ${left} were outstanding)`);
  if (r.embedded === 0) await sleep(45_000); else await sleep(20_000);
}
const [{ done }] = await sql<{ done: string }[]>`select count(*)::text as done from articles where embedding is not null`;
console.log(`embedded rows in db: ${done}`);
await sql.end();
