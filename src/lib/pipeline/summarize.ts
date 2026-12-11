import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { sql } from "@/lib/db";

export const TOPICS = [
  "AI", "Chips & Hardware", "Policy & Regulation", "Security",
  "Business & Funding", "Consumer Tech", "Science", "Other",
] as const;

/**
 * The output contract.
 *
 * `source_ids` on every bullet is the load-bearing field: it is what turns a
 * summary into something a reader can check. Bullets that come back without
 * a usable citation are dropped before render — the grounding rule is
 * enforced in code, not merely requested in the prompt.
 */
const StorySummary = z.object({
  headline: z.string().describe("One synthesized headline, under 90 characters. Not copied from any single source."),
  tldr: z.string().describe("At most two sentences stating what happened and why it matters."),
  bullets: z.array(
    z.object({
      text: z.string().describe("One specific, factual sentence."),
      source_ids: z.array(z.number().int()).describe("Indices of the sources supporting this exact claim. Never empty."),
    }),
  ).describe("Two to four bullets: what is new, why it matters, what is still unresolved."),
  topic: z.enum(TOPICS),
  contested: z.boolean().describe("True only if sources state materially conflicting facts."),
  disagreements: z.array(
    z.object({
      claim: z.string().describe("The point sources disagree on."),
      positions: z.array(z.object({
        source_id: z.number().int(),
        says: z.string().describe("What that source specifically claims."),
      })),
    }),
  ).describe("Empty unless contested is true."),
  contributions: z.array(
    z.object({
      source_id: z.number().int(),
      added: z.string().describe("Six words or fewer: what this source added that earlier ones did not."),
    }),
  ).describe("One entry per source, in the order they appear."),
});

export type StorySummaryShape = z.infer<typeof StorySummary>;

const MODEL = process.env.SUMMARY_MODEL ?? "claude-haiku-5-5";
const PRICING: Record<string, { in: number; out: number }> = {
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-opus-5-5": { in: 4, out: 20 },
};

const SYSTEM = `You are a wire editor. You merge several outlets' coverage of one event into a single clear account.

Rules, in order of importance:
1. Never state anything that is not supported by the supplied sources. No outside knowledge, no inference presented as fact.
2. Every bullet must cite the source indices that support that specific claim. A claim you cannot attribute is a claim you must drop.
3. When sources conflict on a material fact — a number, a name, a cause — do not average them or pick one. Set contested and record each side in disagreements.
4. Write plainly. No hype, no "revolutionary", no editorialising about significance beyond what sources report.
5. The headline must be your own synthesis, not a copy of any single source's headline.`;

interface SourceRow {
  id: string;
  title: string | null;
  lede: string | null;
  publisher: string | null;
  author: string | null;
  url: string;
  published_at: Date | null;
  kind: string;
}

function buildPrompt(sources: SourceRow[]): string {
  const blocks = sources.map((s, i) => {
    const when = s.published_at ? new Date(s.published_at).toISOString() : "unknown time";
    const label = s.kind === "post" ? `X post by ${s.author ?? "unknown"}` : (s.publisher ?? "unknown outlet");
    return [
      `<source index="${i}" outlet="${label}" published="${when}">`,
      s.title ? `HEADLINE: ${s.title}` : "",
      s.lede ? `BODY: ${s.lede.slice(0, 1400)}` : "",
      `</source>`,
    ].filter(Boolean).join("\n");
  });

  return `${sources.length} source${sources.length === 1 ? "" : "s"} are covering what appears to be one story.

${blocks.join("\n\n")}

Write the merged account. Cite source indices on every bullet.`;
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

export interface SummarizeResult {
  summarized: number;
  skipped: number;
  failed: number;
  costUsd: number;
}

/**
 * Stage 4. Only stories whose evidence has actually changed are re-summarized:
 * re-running every story every tick would be the single largest cost in the
 * system and would churn the front page for no editorial gain.
 */
export async function summarizePending(limit = 12): Promise<SummarizeResult> {
  const result: SummarizeResult = { summarized: 0, skipped: 0, failed: 0, costUsd: 0 };

  if (!process.env.ANTHROPIC_API_KEY) {
    return { ...result, skipped: -1 };
  }

  const stories = await sql<{ id: string; article_count: number }[]>`
    select id, article_count
      from stories
     where status = 'pending'
        or (summarized_at is not null and article_count >= articles_at_summary + 2)
     order by article_count desc, last_article_at desc
     limit ${limit}
  `;

  for (const story of stories) {
    const sources = await sql<SourceRow[]>`
      select a.id, a.title, a.lede, a.publisher, a.author, a.url, a.published_at, a.kind
        from articles a
       where a.story_id = ${story.id} and a.dup_of is null
       order by a.published_at asc nulls last
       limit 12
    `;
    if (!sources.length) {
      result.skipped++;
      continue;
    }

    try {
      const res = await getClient().messages.parse({
        model: MODEL,
        max_tokens: 4000,
        system: SYSTEM,
        messages: [{ role: "user", content: buildPrompt(sources) }],
        output_config: {
          format: zodOutputFormat(StorySummary),
          effort: "low", // summarizing supplied text needs no deliberation
        },
      });

      const parsed = res.parsed_output;
      if (!parsed) throw new Error("model returned unparseable output");

      await persistSummary(story.id, parsed, sources);

      const price = PRICING[MODEL] ?? PRICING["claude-haiku-5-5"];
      const cost =
        (res.usage.input_tokens / 1e6) * price.in + (res.usage.output_tokens / 1e6) * price.out;
      result.costUsd += cost;
      result.summarized++;

      await sql`
        insert into llm_calls (model, purpose, input_tokens, output_tokens, cost_usd, story_id, ok)
        values (${MODEL}, 'summarize', ${res.usage.input_tokens}, ${res.usage.output_tokens},
                ${cost.toFixed(6)}, ${story.id}, true)
      `;
    } catch (err) {
      result.failed++;
      await sql`update stories set status = 'failed' where id = ${story.id}`;
      await sql`
        insert into llm_calls (model, purpose, story_id, ok) values (${MODEL}, 'summarize', ${story.id}, false)
      `;
      console.error(`summarize failed for ${story.id}:`, (err as Error).message);
    }
  }

  return result;
}

async function persistSummary(storyId: string, parsed: StorySummaryShape, sources: SourceRow[]) {
  const valid = (i: number) => Number.isInteger(i) && i >= 0 && i < sources.length;

  // The grounding rule, enforced. A bullet with no resolvable source does not
  // reach the page, whatever the model produced.
  const bullets = parsed.bullets
    .map((b) => ({
      text: b.text,
      source_ids: (b.source_ids ?? []).filter(valid).map((i) => sources[i].id),
    }))
    .filter((b) => b.text.trim().length > 0 && b.source_ids.length > 0);

  const disagreements = (parsed.contested ? parsed.disagreements ?? [] : [])
    .map((d) => ({
      claim: d.claim,
      positions: (d.positions ?? []).filter((p) => valid(p.source_id)).map((p) => ({
        article_id: sources[p.source_id].id,
        publisher: sources[p.source_id].publisher,
        says: p.says,
      })),
    }))
    .filter((d) => d.positions.length >= 2);

  await sql`
    update stories
       set headline            = ${parsed.headline},
           tldr                = ${parsed.tldr},
           bullets             = ${sql.json(bullets)},
           topic               = ${parsed.topic},
           contested           = ${disagreements.length > 0},
           disagreements       = ${sql.json(disagreements)},
           status              = 'summarized',
           summarized_at       = now(),
           summary_version     = summary_version + 1,
           articles_at_summary = ${sources.length}
     where id = ${storyId}
  `;

  // Per-source "what this added", which is what makes the timeline readable.
  for (const c of parsed.contributions ?? []) {
    if (!valid(c.source_id)) continue;
    await sql`update articles set contribution = ${c.added} where id = ${sources[c.source_id].id}`;
  }
}
