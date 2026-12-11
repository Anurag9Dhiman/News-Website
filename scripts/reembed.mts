import { embedPending } from "../src/lib/pipeline/cluster";
import { getEmbedder } from "../src/lib/embed";
import { sql } from "../src/lib/db";
console.log("embedder:", getEmbedder().id);
const t0 = Date.now();
let total = 0, r;
do { r = await embedPending(200); total += r.embedded; if (r.embedded) process.stdout.write(`${total} `); } while (r.embedded > 0);
console.log(`\nembedded ${total} in ${((Date.now()-t0)/1000).toFixed(1)}s`);
await sql.end();
