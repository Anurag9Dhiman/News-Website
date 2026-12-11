import { geminiProvider, groqProvider, type JsonSchema, type LlmProvider } from "@/lib/llm";
import { sql } from "@/lib/db";

/**
 * Semantic groundedness.
 *
 * The pipeline already enforces that every rendered bullet cites a source id
 * that resolves. That is a *structural* guarantee: it proves a citation
 * exists, not that the cited article supports the claim. The 2026 literature
 * on summarization faithfulness is blunt that the second question is the hard
 * one, and that citation presence is a weak proxy for it.
 *
 * So this measures entailment directly: given only the text of the cited
 * sources, is the claim supported?
 *
 * Two deliberate choices:
 *
 * 1. The judge is a *different provider* from the generator. Groq writes the
 *    summaries, Gemini grades them. An LLM grading its own output is a known
 *    source of self-preference bias, and here it is free to avoid.
 * 2. The judge sees only the cited sources, never the headline or the rest of
 *    the story. If a claim is only supportable from context the citation does
 *    not include, that is exactly the failure being looked for.
 */

export type Verdict = "supported" | "partial" | "unsupported";

const VERDICT_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    verdict: {
      type: "string",
      enum: ["supported", "partial", "unsupported"],
      description:
        "supported: every factual element of the claim appears in the source text. " +
        "partial: the gist is present but a specific detail (a number, name, date, or attribution) is not. " +
        "unsupported: the claim is absent from, or contradicted by, the source text.",
    },
    reason: { type: "string", description: "One short sentence. Quote the deciding words if unsupported." },
  },
  required: ["verdict", "reason"],
};

const JUDGE_SYSTEM = `You check whether a claim is supported by source text, and nothing else.

You are not judging whether the claim is true in the world, well written, or important. You are judging one thing: can this claim be read off the source text provided?

Be strict about specifics. If the claim says "$189 million" and the source says "about $190 million", that is partial, not supported. If the claim attributes a statement to someone the source does not name, that is unsupported. Outside knowledge is not evidence — if the source text does not contain it, it is not supported.`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Google returns `retryDelay: "27s"` inside error.details on a 429. */
function retryDelayMs(message: string): number | null {
  const m = message.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
  return m ? Math.ceil(parseFloat(m[1]) * 1000) : null;
}

/**
 * The judge runs on a free tier with a recovering per-minute quota, so a
 * bare loop turns into a wall of 429s and the measurement silently shrinks
 * to whatever got through — which looks like a clean result rather than a
 * broken one. Pace it, and obey the server's own retry hint.
 */
export const JUDGE_PACE_MS = Number(process.env.JUDGE_PACE_MS ?? 1500);

async function judgeWithRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      const msg = (err as Error).message;
      if (!/429|503|overloaded/i.test(msg)) throw err;
      await sleep(Math.min(retryDelayMs(msg) ?? 8000 * (i + 1), 30_000));
    }
  }
  throw last;
}

export interface BulletJudgement {
  storyId: string;
  bulletIndex: number;
  claim: string;
  verdict: Verdict;
  reason: string;
  citedPublishers: string[];
}

/** Judge one claim against the text of the sources it cites. */
export async function judgeClaim(
  claim: string,
  sources: { publisher: string | null; title: string | null; lede: string | null }[],
  judge: LlmProvider,
): Promise<{ verdict: Verdict; reason: string }> {
  const sourceBlock = sources
    .map((s, i) =>
      `<source index="${i}" outlet="${s.publisher ?? "unknown"}">\n${s.title ?? ""}\n${(s.lede ?? "").slice(0, 1800)}\n</source>`,
    )
    .join("\n\n");

  const prompt = `${sourceBlock}\n\nCLAIM: ${claim}\n\nIs the claim supported by the source text above?`;

  const res = await judgeWithRetry(() =>
    judge.generate<{ verdict: Verdict; reason: string }>({
      system: JUDGE_SYSTEM,
      prompt,
      schema: VERDICT_SCHEMA,
      schemaName: "groundedness_verdict",
      maxTokens: 400,
    }),
  );
  return res.data;
}

export interface GroundednessReport {
  judged: number;
  supported: number;
  partial: number;
  unsupported: number;
  errors: number;
  storiesSampled: number;
  judgeModel: string;
  generatorModels: string[];
  failures: BulletJudgement[];
}

/**
 * Sample recently summarized stories and grade every bullet in them.
 * Returns the report; the caller decides whether to persist or print it.
 */
export async function measureGroundedness(storyLimit = 20): Promise<GroundednessReport> {
  // Cross-provider by default: whoever did not write the summary grades it.
  // Note: deliberately not generateJson(). That chain falls back to whichever
  // provider is up, which could land the judge on the generator and silently
  // reintroduce self-preference bias mid-run.
  const judge = geminiProvider.available() ? geminiProvider : groqProvider;

  const stories = await sql<{ id: string; bullets: { text: string; source_ids: string[] }[] }[]>`
    select id, bullets
      from stories
     where status = 'summarized' and jsonb_array_length(bullets) > 0
     order by summarized_at desc
     limit ${storyLimit}
  `;

  const report: GroundednessReport = {
    judged: 0, supported: 0, partial: 0, unsupported: 0, errors: 0,
    storiesSampled: stories.length,
    judgeModel: `${judge.id}/${judge.model}`,
    generatorModels: [],
    failures: [],
  };

  const models = await sql<{ model: string }[]>`
    select distinct model from llm_calls where purpose = 'summarize' and ok = true
  `;
  report.generatorModels = models.map((m) => m.model);

  for (const story of stories) {
    for (const [i, bullet] of story.bullets.entries()) {
      if (!bullet.source_ids?.length) continue;

      const sources = await sql<{ publisher: string | null; title: string | null; lede: string | null }[]>`
        select publisher, title, lede from articles where id in ${sql(bullet.source_ids)}
      `;
      if (!sources.length) continue;

      try {
        const { verdict, reason } = await judgeClaim(bullet.text, sources, judge);
        report.judged++;
        report[verdict]++;
        if (verdict !== "supported") {
          report.failures.push({
            storyId: story.id, bulletIndex: i, claim: bullet.text, verdict, reason,
            citedPublishers: sources.map((s) => s.publisher ?? "?"),
          });
        }
      } catch {
        report.errors++;
      }
      await sleep(JUDGE_PACE_MS);
    }
  }

  return report;
}
