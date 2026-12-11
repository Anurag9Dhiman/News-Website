/**
 * Measure the clustering decision against hand-labelled pairs, and sweep the
 * two thresholds to show where the operating point sits on the tradeoff.
 */
import { readFileSync } from "node:fs";

interface Pair { pairId: string; sim: number; entityOverlap: number; sameStory: boolean;
                 a: { publisher: string; title: string }; b: { publisher: string; title: string }; }

const pairs: Pair[] = JSON.parse(readFileSync("eval/pairs.labelled.json", "utf8"));

function score(minSim: number, minEnt: number) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const p of pairs) {
    const predicted = p.sim >= minSim && p.entityOverlap >= minEnt;
    if (predicted && p.sameStory) tp++;
    else if (predicted && !p.sameStory) fp++;
    else if (!predicted && p.sameStory) fn++;
    else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 1;
  const recall = tp + fn ? tp / (tp + fn) : 1;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { tp, fp, fn, tn, precision, recall, f1 };
}

const sims = [0.18, 0.2, 0.22, 0.24, 0.25, 0.26, 0.28, 0.3, 0.33];
const ents = [0, 0.1, 0.2, 0.25, 0.3, 0.34, 0.4, 0.5];

let best = { f1: -1, minSim: 0, minEnt: 0, m: score(0, 0) };
const grid: string[] = [];
for (const s of sims) {
  const row: string[] = [];
  for (const e of ents) {
    const m = score(s, e);
    row.push(m.f1.toFixed(2));
    // Precision is the one that must not slip: a wrong merge is visible to
    // every reader of the front page, a missed merge only costs a duplicate.
    if (m.precision >= 0.9 && m.f1 > best.f1) best = { f1: m.f1, minSim: s, minEnt: e, m };
  }
  grid.push(`sim>=${s.toFixed(2)}  ${row.join("  ")}`);
}

console.log(`labelled pairs: ${pairs.length} (${pairs.filter((p) => p.sameStory).length} same-story)\n`);
console.log("F1 grid — columns are entityOverlap >= " + ents.map((e) => e.toFixed(2)).join(", ") + "\n");
grid.forEach((g) => console.log("  " + g));

const envSim = Number(process.env.CLUSTER_MIN_SIMILARITY ?? 0.25);
const envEnt = Number(process.env.CLUSTER_MIN_ENTITY_OVERLAP ?? 0.34);
const current = score(envSim, envEnt);

console.log(`\n── shipped thresholds (sim>=${envSim}, entity>=${envEnt}) ──`);
report(current);
console.log(`\n── best F1 at precision >= 0.90 (sim>=${best.minSim}, entity>=${best.minEnt}) ──`);
report(best.m);

function report(m: ReturnType<typeof score>) {
  console.log(`  precision ${m.precision.toFixed(3)}   recall ${m.recall.toFixed(3)}   F1 ${m.f1.toFixed(3)}`);
  console.log(`  tp=${m.tp} fp=${m.fp} fn=${m.fn} tn=${m.tn}`);
}

if (process.env.SHOW_ERRORS) {
  console.log("\n── false positives (wrongly merged) ──");
  for (const p of pairs.filter((p) => !p.sameStory && p.sim >= envSim && p.entityOverlap >= envEnt))
    console.log(`  s=${p.sim.toFixed(3)} e=${p.entityOverlap.toFixed(2)}\n    ${p.a.title.slice(0,80)}\n    ${p.b.title.slice(0,80)}`);
  console.log("\n── false negatives (missed merges) ──");
  for (const p of pairs.filter((p) => p.sameStory && !(p.sim >= envSim && p.entityOverlap >= envEnt)))
    console.log(`  s=${p.sim.toFixed(3)} e=${p.entityOverlap.toFixed(2)}\n    ${p.a.title.slice(0,80)}\n    ${p.b.title.slice(0,80)}`);
}
