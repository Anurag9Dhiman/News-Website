/**
 * Measure whether cited sources actually support each rendered claim.
 * Writes eval/groundedness.json and stores the headline rate for the admin UI.
 */
import { writeFileSync } from "node:fs";
import { measureGroundedness } from "../src/lib/eval/groundedness";
import { sql } from "../src/lib/db";

const limit = Number(process.argv[2] ?? 20);
const t0 = Date.now();
const r = await measureGroundedness(limit);

const rate = r.judged ? r.supported / r.judged : 0;
const strict = r.judged ? (r.supported + r.partial) / r.judged : 0;

console.log(`\njudge: ${r.judgeModel}   generators: ${r.generatorModels.join(", ")}`);
console.log(`sampled ${r.storiesSampled} stories, judged ${r.judged} claims in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log(`  supported   ${r.supported}  (${(rate * 100).toFixed(1)}%)`);
console.log(`  partial     ${r.partial}`);
console.log(`  unsupported ${r.unsupported}`);
console.log(`  errors      ${r.errors}`);
console.log(`\nfully or partially supported: ${(strict * 100).toFixed(1)}%`);

if (r.failures.length) {
  console.log(`\n── claims that did not fully check out ──`);
  for (const f of r.failures.slice(0, 12)) {
    console.log(`[${f.verdict}] ${f.claim.slice(0, 110)}`);
    console.log(`   cited: ${f.citedPublishers.join(", ")}`);
    console.log(`   why:   ${f.reason.slice(0, 140)}`);
  }
}

writeFileSync("eval/groundedness.json", JSON.stringify({ measuredAt: new Date().toISOString(), ...r }, null, 1) + "\n");

await sql`
  insert into kv (k, v, updated_at) values ('groundedness', ${sql.json({
    measuredAt: new Date().toISOString(),
    judged: r.judged, supported: r.supported, partial: r.partial,
    unsupported: r.unsupported, rate, judgeModel: r.judgeModel,
  })}, now())
  on conflict (k) do update set v = excluded.v, updated_at = now()
`;
console.log("\nwrote eval/groundedness.json and kv['groundedness']");
await sql.end();
