import { summarizePending } from "../src/lib/pipeline/summarize";
import { sql } from "../src/lib/db";

const limit = Number(process.argv[2] ?? 5);
const t0 = Date.now();
const r = await summarizePending(limit);
console.log(`summarize in ${((Date.now() - t0) / 1000).toFixed(1)}s:`, JSON.stringify(r));

const rows = await sql<any[]>`
  select headline, tldr, topic, contested, bullets, disagreements, article_count, source_count
    from stories where status = 'summarized'
   order by summarized_at desc limit ${limit}`;

for (const s of rows) {
  console.log(`\n━━ [${s.article_count}a/${s.source_count}s] ${s.topic}${s.contested ? " · CONTESTED" : ""}`);
  console.log(`H: ${s.headline}`);
  console.log(`T: ${s.tldr}`);
  for (const b of s.bullets) console.log(`   • ${b.text}  [${b.source_ids.length} src]`);
  for (const d of s.disagreements ?? []) console.log(`   ! ${d.claim} → ${d.positions.map((p: any) => p.publisher).join(" vs ")}`);
}

const [u] = await sql<any[]>`
  select model, count(*)::int as calls, sum(input_tokens)::int as inp, sum(output_tokens)::int as outp
    from llm_calls where purpose='summarize' and ok group by model order by calls desc limit 1`;
console.log("\nusage:", u);

const [g] = await sql<any[]>`
  select count(*)::int as total_bullets,
         count(*) filter (where jsonb_array_length(b->'source_ids') > 0)::int as grounded
    from stories s, jsonb_array_elements(s.bullets) b where s.status='summarized'`;
console.log(`grounding: ${g.grounded}/${g.total_bullets} rendered bullets carry >=1 source`);
await sql.end();
