import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { sql, fromVector } from "../src/lib/db";
import { cosine } from "../src/lib/embed";
import { entityOverlap } from "../src/lib/ingest/entities";

const labels = new Map<string, boolean>(
  JSON.parse(readFileSync("eval/pairs.labelled.json", "utf8")).map((p: any) => [p.pairId, p.sameStory]));
const rows = await sql<any[]>`select canonical_url, entities, embedding::text as embedding from articles where embedding is not null`;
const v = rows.map((r) => ({ ...r, vec: fromVector(r.embedding) }));
const scored: { sim: number; eo: number; same: boolean }[] = [];
for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
  const id = createHash("sha1").update([v[i].canonical_url, v[j].canonical_url].sort().join("|")).digest("hex").slice(0, 12);
  const l = labels.get(id); if (l === undefined) continue;
  scored.push({ sim: cosine(v[i].vec, v[j].vec), eo: entityOverlap(v[i].entities, v[j].entities), same: l });
}
const sc = (s: number, e: number) => {
  let tp=0,fp=0,fn=0; for (const p of scored) { const pr = p.sim>=s && p.eo>=e;
    if (pr&&p.same) tp++; else if (pr&&!p.same) fp++; else if (!pr&&p.same) fn++; }
  const P=tp+fp?tp/(tp+fp):1, R=tp+fn?tp/(tp+fn):1;
  return { P, R, F: P+R?2*P*R/(P+R):0, tp, fp, fn };
};
console.log("sim    ent    P      R      F1     tp fp fn");
for (const s of [0.90, 0.91, 0.92, 0.93, 0.94]) for (const e of [0, 0.1, 0.15, 0.2]) {
  const m = sc(s, e);
  console.log(`${s.toFixed(2)}  ${e.toFixed(2)}  ${m.P.toFixed(3)}  ${m.R.toFixed(3)}  ${m.F.toFixed(3)}  ${m.tp} ${m.fp} ${m.fn}`);
}
await sql.end();
