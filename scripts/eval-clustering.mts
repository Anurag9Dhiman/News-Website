/**
 * Score whatever embeddings are currently in the DB against the hand-labelled
 * pairs. pairId is derived from canonical URLs, so labels stay valid across
 * embedder changes and the two runs are directly comparable.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { sql, fromVector } from "../src/lib/db";
import { cosine } from "../src/lib/embed";
import { entityOverlap } from "../src/lib/ingest/entities";

interface LabelledPair {
  pairId: string;
  sameStory: boolean;
  a: { publisher: string | null; title: string | null };
  b: { publisher: string | null; title: string | null };
}

const labelled = JSON.parse(readFileSync("eval/pairs.labelled.json", "utf8")) as LabelledPair[];
const labels = new Map<string, boolean>(labelled.map((p) => [p.pairId, p.sameStory]));

interface ArticleRow { canonical_url: string; entities: string[]; embedding: string }

const rows = await sql<ArticleRow[]>`
  select canonical_url, entities, embedding::text as embedding
    from articles where embedding is not null`;
const v = rows.map((r) => ({ ...r, vec: fromVector(r.embedding) }));

const scored: { sim: number; eo: number; same: boolean }[] = [];
for (let i = 0; i < v.length; i++) {
  for (let j = i + 1; j < v.length; j++) {
    const id = createHash("sha1")
      .update([v[i].canonical_url, v[j].canonical_url].sort().join("|"))
      .digest("hex").slice(0, 12);
    const label = labels.get(id);
    if (label === undefined) continue;
    scored.push({ sim: cosine(v[i].vec, v[j].vec), eo: entityOverlap(v[i].entities, v[j].entities), same: label });
  }
}

function score(minSim: number, minEnt: number) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const p of scored) {
    const pred = p.sim >= minSim && p.eo >= minEnt;
    if (pred && p.same) tp++; else if (pred && !p.same) fp++;
    else if (!pred && p.same) fn++; else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 1;
  const recall = tp + fn ? tp / (tp + fn) : 1;
  return { tp, fp, fn, tn, precision, recall, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0 };
}

// Sweep the whole usable cosine range. Embedders put their decision boundary
// in very different places - the lexical hash decides around 0.22, Gemini
// around 0.93 - so a range tuned to one silently finds nothing for the other.
const sims = Array.from({ length: 90 }, (_, i) => +(0.10 + i * 0.01).toFixed(2));
const ents = [0, 0.1, 0.15, 0.2, 0.25, 0.3, 0.34, 0.4];

console.log(`matched ${scored.length}/${labels.size} labelled pairs`);
const trueSims = scored.filter((s) => s.same).map((s) => s.sim).sort((a, b) => a - b);
const falseSims = scored.filter((s) => !s.same).map((s) => s.sim).sort((a, b) => a - b);
const pct = (a: number[], q: number) => a.length ? a[Math.floor((a.length - 1) * q)].toFixed(3) : "-";
console.log(`same-story  sim p10=${pct(trueSims, .1)} p50=${pct(trueSims, .5)} p90=${pct(trueSims, .9)}`);
console.log(`diff-story  sim p10=${pct(falseSims, .1)} p50=${pct(falseSims, .5)} p90=${pct(falseSims, .9)}`);

let best: { f1: number; s: number; e: number; m: ReturnType<typeof score> } | null = null;
for (const s of sims) for (const e of ents) {
  const m = score(s, e);
  if (m.precision >= 0.9 && (!best || m.f1 > best.f1)) best = { f1: m.f1, s, e, m };
}
if (!best) {
  // Report the absence rather than an uninitialised placeholder: "no
  // operating point reaches the precision floor" is itself a finding.
  console.log(`\nno threshold pair reaches precision >= 0.90 on this set`);
} else {
  console.log(`\nbest at precision>=0.90 → sim>=${best.s} entity>=${best.e}`);
  console.log(`  precision ${best.m.precision.toFixed(3)}  recall ${best.m.recall.toFixed(3)}  F1 ${best.m.f1.toFixed(3)}  (tp=${best.m.tp} fp=${best.m.fp} fn=${best.m.fn})`);
}

let bestAny = { f1: -1, s: 0, e: 0, m: score(0, 0) };
for (const s of sims) for (const e of ents) {
  const m = score(s, e);
  if (m.f1 > bestAny.f1) bestAny = { f1: m.f1, s, e, m };
}
console.log(`best F1 overall    → sim>=${bestAny.s} entity>=${bestAny.e}  P ${bestAny.m.precision.toFixed(3)} R ${bestAny.m.recall.toFixed(3)} F1 ${bestAny.m.f1.toFixed(3)}`);
await sql.end();
