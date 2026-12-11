import { generateJson, llmAvailable, type JsonSchema } from "@/lib/llm";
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
 *
 * Expressed as plain JSON Schema so one definition drives both providers;
 * the LLM layer translates it to each dialect.
 */
const SUMMARY_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    headline: { type: "string", description: "One synthesized headline under 90 characters. Not copied from any single source." },
    tldr: { type: "string", description: "At most two sentences: what happened and why it matters." },
    bullets: {
      type: "array",
      description: "Two to four bullets: what is new, why it matters, what is unresolved.",
      items: {
        type: "object",
        properties: {
          text: { type: "string", description: "One specific, factual sentence." },
          source_ids: { type: "array", description: "Indices of sources supporting this exact claim. Never empty.", items: { type: "integer" } },
        },
        required: ["text", "source_ids"],
      },
    },
    topic: { type: "string", enum: [...TOPICS] },
    contested: { type: "boolean", description: "True only if sources state materially conflicting facts." },
    disagreements: {
      type: "array",
      description: "Empty unless contested is true.",
      items: {
        type: "object",
        properties: {
          claim: { type: "string", description: "The point sources disagree on." },
          positions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                source_id: { type: "integer" },
                says: { type: "string", description: "What that source specifically claims." },
              },
              required: ["source_id", "says"],
            },
          },
        },
        required: ["claim", "positions"],
      },
    },
    contributions: {
      type: "array",
      description: "One entry per source: what it added that earlier ones did not.",
      items: {
        type: "object",
        properties: {
          source_id: { type: "integer" },
          added: { type: "string", description: "Six words or fewer." },
        },
        required: ["source_id", "added"],
      },
    },
  },
  required: ["headline", "tldr", "bullets", "topic", "contested", "disagreements", "contributions"],
};

export interface StorySummaryShape {
  headline: string;
  tldr: string;
  bullets: { text: string; source_ids: number[] }[];
  topic: string;
  contested: boolean;
  disagreements: { claim: string; positions: { source_id: number; says: string }[] }[];
  contributions: { source_id: number; added: string }[];
}

const SYSTEM = `You are a wire editor. You merge several outlets' coverage of one event into a single clear account.

Rules, in order of importance:
1. Never state anything that is not supported by the supplied sources. No outside knowledge, no inference presented as fact.
2. Every bullet must cite the source indices that support that specific claim. A claim you cannot attribute is a claim you must drop.
3. When sources conflict on a material fact — a number, a name, a cause — do not average them or pick one. Set contested and record each side in disagreements.
4. Write plainly. No hype, no "revolutionary", no editorialising about significance beyond what sources report.
5. The headline must be your own synthesis, not a copy of any single source's headline.

Choosing the topic — pick what the story is *about*, not the kind of company involved:
- "AI": model releases, AI capability, AI research, AI products.
- "Chips & Hardware": semiconductors, fabs, devices, data-centre hardware.
- "Policy & Regulation": lawmakers, regulators, courts, export controls, antitrust.
- "Security": breaches, vulnerabilities, cyberattacks.
- "Business & Funding": funding rounds, earnings, M&A, executive moves, layoffs.
- "Consumer Tech": apps, games, phones, reviews, things people buy or play.
- "Science": research outside computing.
- "Other": only when nothing above fits.
A chipmaker testifying before Congress about export rules is Policy & Regulation, not Business & Funding. A video game announcement is Consumer Tech.`;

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

/** How long a failed story waits before the pipeline tries it again. */
const FAILED_RETRY_MINUTES = Number(process.env.SUMMARY_RETRY_MINUTES ?? 10);

/**
 * Tokens-per-minute ceiling of the free tiers in play (Groq gpt-oss-20b is
 * 8000 TPM). Summarizing more stories than this per tick guarantees 429s, so
 * the stage stops when its own estimate says it is close rather than firing
 * requests it knows will be refused.
 */
const TPM_BUDGET = Number(process.env.SUMMARY_TPM_BUDGET ?? 7000);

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

  if (!llmAvailable()) {
    return { ...result, skipped: -1 };
  }

  // Stories needing a summary: never summarized, materially changed since the
  // last one, or previously failed and now due a retry.
  //
  // The retry clause matters: free-tier rate limits make transient failure
  // normal, and without it a story that failed once stayed unsummarized
  // forever — which is exactly what happened before this was added.
  const stories = await sql<{ id: string; article_count: number }[]>`
    select s.id, s.article_count
      from stories s
     where s.headline is not null
       and (
             s.status = 'pending'
          or (s.status = 'summarized' and s.article_count >= s.articles_at_summary + 2)
          or (s.status = 'failed' and not exists (
                select 1 from llm_calls l
                 where l.story_id = s.id and l.ok = false
                   and l.ts > now() - ${`${FAILED_RETRY_MINUTES} minutes`}::interval))
         )
     -- Deliberately no "failed last" sort key: with hundreds of pending
     -- stories that buries a retry behind a queue it never reaches, which
     -- made the retry clause above dead code. A story due a retry competes
     -- on the same terms as everything else, and the backoff caps the cost.
     order by s.article_count desc, s.last_article_at desc
     limit ${limit}
  `;

  let tokensUsed = 0;

  for (const story of stories) {
    if (tokensUsed > TPM_BUDGET) {
      result.skipped += 1;
      continue; // leave it for the next tick rather than earn a 429
    }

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
      const res = await generateJson<StorySummaryShape>({
        system: SYSTEM,
        prompt: buildPrompt(sources),
        schema: SUMMARY_SCHEMA,
        schemaName: "story_summary",
        // A well-sourced story returns a contribution note per source on top
        // of the bullets and any disagreements. At 2000 the response could be
        // cut off mid-object, and strict schema validation then rejects the
        // whole thing with a 400 that reads like a prompt problem rather than
        // a length one. Observed on an 8-source story.
        maxTokens: 3500,
      });

      await persistSummary(story.id, res.data, sources);
      result.summarized++;
      tokensUsed += res.inputTokens + res.outputTokens;

      await sql`
        insert into llm_calls (model, purpose, input_tokens, output_tokens, cost_usd, story_id, ok)
        values (${res.provider + "/" + res.model}, 'summarize', ${res.inputTokens}, ${res.outputTokens},
                0, ${story.id}, true)
      `;
    } catch (err) {
      result.failed++;
      await sql`update stories set status = 'failed' where id = ${story.id}`;
      await sql`
        insert into llm_calls (model, purpose, story_id, ok) values ('unavailable', 'summarize', ${story.id}, false)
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
