import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { collect } from "./collect";
import { clusterPending, embedPending } from "./cluster";
import { summarizePending } from "./summarize";

/**
 * One pipeline tick: collect → embed → cluster → summarize.
 *
 * Every stage is bounded and resumable. Serverless functions have a hard
 * duration cap, so a tick does as much as it can inside its budget and
 * leaves the rest in a queue the next tick picks up. Nothing is lost on
 * timeout, and one slow source cannot stall ingestion.
 */

/**
 * Below the platform's function ceiling (60s on Vercel), with room to write
 * the run record and return a response. A tick that is killed mid-flight
 * leaves pipeline_runs without a finished_at, which makes /status look
 * stalled when ingestion is actually fine.
 */
const TICK_BUDGET_MS = Number(process.env.TICK_BUDGET_MS ?? 45_000);

export interface TickResult {
  ok: boolean;
  trigger: string;
  durationMs: number;
  stages: Record<string, unknown>;
  budgetExhausted: boolean;
}

export async function runTick(trigger: string): Promise<TickResult> {
  const started = Date.now();
  const left = () => TICK_BUDGET_MS - (Date.now() - started);
  const stages: Record<string, unknown> = {};
  let budgetExhausted = false;

  const [run] = await sql<{ id: number }[]>`
    insert into pipeline_runs (stage, trigger) values ('tick', ${trigger}) returning id
  `;

  try {
    stages.collect = await collect(trigger);

    // Reserve time for the stages that actually produce visible output.
    // Embedding is the slow one and will happily consume the entire budget
    // on a cold start, leaving nothing clustered and an empty front page.
    const RESERVE_MS = 18_000;
    if (left() > 8_000) {
      const embedDeadline = Date.now() + Math.max(4_000, left() - RESERVE_MS);
      stages.embed = await embedPending(400, embedDeadline);
    } else {
      budgetExhausted = true;
    }

    if (left() > 4_000) stages.cluster = await clusterPending(400);
    else budgetExhausted = true;

    // Summarization is the only stage that costs money, so it goes last and
    // takes whatever budget is left rather than competing for it.
    if (left() > 10_000) {
      const perStory = 2_500;
      stages.summarize = await summarizePending(Math.max(1, Math.min(14, Math.floor(left() / perStory))));
    } else {
      budgetExhausted = true;
    }

    const durationMs = Date.now() - started;
    await sql`
      update pipeline_runs
         set finished_at = now(), ok = true,
             counts = ${sql.json({ ...stages, durationMs, budgetExhausted })}
       where id = ${run.id}
    `;

    // Push the new stories out immediately instead of waiting for the ISR
    // window. Without this a fresh deploy keeps serving the empty page that
    // was pre-rendered at build time, when the database had no rows yet —
    // the site looks broken while the pipeline is in fact working.
    try {
      revalidatePath("/");
      revalidatePath("/topic/[slug]", "page");
    } catch {
      // Outside a request context (CLI runs) there is nothing to revalidate.
    }

    return { ok: true, trigger, durationMs, stages, budgetExhausted };
  } catch (err) {
    const durationMs = Date.now() - started;
    await sql`
      update pipeline_runs
         set finished_at = now(), ok = false, error = ${(err as Error).message},
             counts = ${sql.json({ ...stages, durationMs })}
       where id = ${run.id}
    `;
    throw err;
  }
}

/** Freshness, per source and overall. Powers /status and the admin panel. */
export async function pipelineStatus() {
  try {
    return await readStatus();
  } catch (err) {
    if ((err as { code?: string }).code === "42P01") {
      return {
        lastTickAt: null, lastTickOk: null, lastTickTrigger: null,
        minutesSinceLastTick: null, healthy: false,
        totals: { articles: "0", stories: "0", summarized: "0", last_article: null },
        sources: [] as unknown as Awaited<ReturnType<typeof readStatus>>["sources"],
      };
    }
    throw err;
  }
}

async function readStatus() {
  const [last] = await sql<{ at: Date | null; ok: boolean | null; counts: unknown; trigger: string | null }[]>`
    select finished_at as at, ok, counts, trigger
      from pipeline_runs
     where stage = 'tick' and finished_at is not null
     order by finished_at desc limit 1
  `;

  // Only sources we actually run. A source that is disabled on purpose, or
  // that has been removed from the config and left a stale health row behind,
  // is not "degraded" — showing it red makes the page cry wolf and trains
  // the reader to ignore a real outage.
  const sources = await sql<{ source_id: string; name: string; at: Date; ok: boolean; items: number; new_items: number; error: string | null }[]>`
    select distinct on (h.source_id)
           h.source_id, s.name, h.ts as at, h.ok, h.items, h.new_items, h.error
      from source_health h
      join sources s on s.id = h.source_id
     where s.enabled = true
     order by h.source_id, h.ts desc
  `;

  const [totals] = await sql<{ articles: string; stories: string; summarized: string; last_article: Date | null }[]>`
    select (select count(*)::text from articles)                            as articles,
           (select count(*)::text from stories)                             as stories,
           (select count(*)::text from stories where status = 'summarized') as summarized,
           (select max(fetched_at) from articles)                           as last_article
  `;

  const ageMinutes = last?.at ? (Date.now() - new Date(last.at).getTime()) / 60_000 : null;

  return {
    lastTickAt: last?.at ?? null,
    lastTickOk: last?.ok ?? null,
    lastTickTrigger: last?.trigger ?? null,
    minutesSinceLastTick: ageMinutes === null ? null : +ageMinutes.toFixed(1),
    // The requirement is ingestion at least every 15 minutes. Anything past
    // 20 is a failure we show rather than hide.
    healthy: ageMinutes !== null && ageMinutes <= 20,
    totals,
    sources,
  };
}
