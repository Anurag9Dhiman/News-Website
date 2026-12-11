import { sql } from "@/lib/db";

/**
 * Analytics queries for the admin console.
 *
 * Bots are excluded everywhere (`is_bot = false`). A dashboard that counts
 * crawlers as readers is worse than no dashboard, because it is confidently
 * wrong — and this one has to be trustworthy enough to make decisions from.
 */

export interface Overview {
  visitors: number;
  sessions: number;
  pageviews: number;
  storyOpens: number;
  sourceClicks: number;
  avgSessionSec: number;
  medianDwellSec: number;
  bounceRate: number;
  returningPct: number;
  activeNow: number;
  botShare: number;
}

/** Raw aggregate rows: Postgres returns numerics as strings over the wire. */
type Num = string | number;
interface OverviewRow {
  visitors: Num; sessions: Num; pageviews: Num; story_opens: Num; source_clicks: Num;
  avg_session_sec: Num; median_dwell_ms: Num; session_total: Num;
  single_view_sessions: Num; active_now: Num; all_events: Num; bot_events: Num;
}
interface ReturningRow { total: Num; returning: Num }

export async function getOverview(hours = 24): Promise<Overview> {
  const since = sql`now() - ${`${hours} hours`}::interval`;

  const [row] = await sql<OverviewRow[]>`
    with live as (
      select * from events where ts > ${since} and is_bot = false
    ),
    session_spans as (
      select session_id,
             extract(epoch from (max(ts) - min(ts))) as span_sec,
             count(*) filter (where name = 'pageview')  as views
        from live group by session_id
    )
    select
      (select count(distinct visitor_id) from live)                                      as visitors,
      (select count(distinct session_id) from live)                                      as sessions,
      (select count(*) from live where name = 'pageview')                                as pageviews,
      (select count(*) from live where name = 'story_open')                              as story_opens,
      (select count(*) from live where name = 'source_click')                            as source_clicks,
      coalesce((select avg(span_sec) from session_spans), 0)                             as avg_session_sec,
      coalesce((select percentile_cont(0.5) within group (order by value)
                  from live where name = 'dwell' and value is not null), 0)              as median_dwell_ms,
      coalesce((select count(*)::float / nullif(count(*) over (), 0)
                  from session_spans where views <= 1 limit 1), 0)                       as bounce_raw,
      (select count(*) from session_spans)                                               as session_total,
      (select count(*) from session_spans where views <= 1)                              as single_view_sessions,
      (select count(distinct session_id) from live where ts > now() - interval '5 minutes') as active_now,
      (select count(*) from events where ts > ${since})                                  as all_events,
      (select count(*) from events where ts > ${since} and is_bot = true)                as bot_events
  `;

  // Returning = a visitor seen before this window as well.
  const [ret] = await sql<ReturningRow[]>`
    with current_visitors as (
      select distinct visitor_id from events where ts > ${since} and is_bot = false
    )
    select
      (select count(*) from current_visitors) as total,
      (select count(*) from current_visitors c
        where exists (select 1 from events e
                       where e.visitor_id = c.visitor_id and e.ts <= ${since} and e.is_bot = false)) as returning
  `;

  const sessionTotal = Number(row.session_total) || 0;

  return {
    visitors: Number(row.visitors),
    sessions: Number(row.sessions),
    pageviews: Number(row.pageviews),
    storyOpens: Number(row.story_opens),
    sourceClicks: Number(row.source_clicks),
    avgSessionSec: Math.round(Number(row.avg_session_sec)),
    medianDwellSec: Math.round(Number(row.median_dwell_ms) / 1000),
    bounceRate: sessionTotal ? Number(row.single_view_sessions) / sessionTotal : 0,
    returningPct: Number(ret.total) ? Number(ret.returning) / Number(ret.total) : 0,
    activeNow: Number(row.active_now),
    botShare: Number(row.all_events) ? Number(row.bot_events) / Number(row.all_events) : 0,
  };
}

export async function getTopStoriesByEngagement(hours = 24, limit = 15) {
  return sql<{ story_id: string; headline: string | null; slug: string | null; opens: number;
               median_dwell_sec: number; source_clicks: number; source_count: number }[]>`
    select e.story_id,
           s.headline, s.slug, s.source_count,
           count(*) filter (where e.name = 'story_open')                       ::int as opens,
           coalesce(percentile_cont(0.5) within group (
             order by e.value) filter (where e.name = 'dwell'), 0)::int / 1000  as median_dwell_sec,
           count(*) filter (where e.name = 'source_click')                     ::int as source_clicks
      from events e join stories s on s.id = e.story_id
     where e.ts > now() - ${`${hours} hours`}::interval and e.is_bot = false
     group by e.story_id, s.headline, s.slug, s.source_count
     having count(*) filter (where e.name = 'story_open') > 0
     order by opens desc, median_dwell_sec desc
     limit ${limit}
  `;
}

/**
 * Where we send readers. For an aggregator this is the number that says
 * whether the product is a good citizen or a dead end for publishers.
 */
export async function getOutboundByPublisher(hours = 24, limit = 15) {
  return sql<{ publisher: string; clicks: number }[]>`
    select coalesce(target, 'unknown') as publisher, count(*)::int as clicks
      from events
     where name = 'source_click' and is_bot = false
       and ts > now() - ${`${hours} hours`}::interval
     group by 1 order by 2 desc limit ${limit}
  `;
}

export async function getTrafficByHour(hours = 24) {
  return sql<{ hour: Date; pageviews: number; visitors: number }[]>`
    select date_trunc('hour', ts) as hour,
           count(*) filter (where name = 'pageview')::int as pageviews,
           count(distinct visitor_id)::int                as visitors
      from events
     where ts > now() - ${`${hours} hours`}::interval and is_bot = false
     group by 1 order by 1
  `;
}

export async function getBreakdown(field: "referrer" | "device" | "country", hours = 24, limit = 8) {
  return sql<{ label: string; n: number }[]>`
    select coalesce(${sql(field)}, 'direct')::text as label, count(distinct session_id)::int as n
      from events
     where ts > now() - ${`${hours} hours`}::interval and is_bot = false
     group by 1 order by 2 desc limit ${limit}
  `;
}

/** Stories nobody opens, despite being shown. The editorial dead-weight list. */
export async function getDeadStories(limit = 8) {
  return sql<{ headline: string | null; slug: string | null; source_count: number; last_article_at: Date }[]>`
    select s.headline, s.slug, s.source_count, s.last_article_at
      from stories s
     where s.last_article_at > now() - interval '24 hours'
       and s.headline is not null
       and not exists (select 1 from events e
                        where e.story_id = s.id and e.name = 'story_open' and e.is_bot = false)
     order by s.source_count desc, s.last_article_at desc
     limit ${limit}
  `;
}

// ── operator panel ────────────────────────────────────────────────────────

export interface PipelineMetrics {
  ingested: number; near_dupes: number; stories: number; multi_source: number;
  avg_cluster: string | null; max_cluster: number | null;
  summarized: number; pending: number; failed: number;
}

export async function getPipelineMetrics(hours = 24): Promise<PipelineMetrics> {
  const [row] = await sql<PipelineMetrics[]>`
    select
      (select count(*) from articles where fetched_at > now() - ${`${hours} hours`}::interval)::int as ingested,
      (select count(*) from articles where dup_of is not null)::int                                 as near_dupes,
      (select count(*) from stories where last_article_at > now() - ${`${hours} hours`}::interval)::int as stories,
      (select count(*) from stories where article_count > 1
         and last_article_at > now() - ${`${hours} hours`}::interval)::int                          as multi_source,
      (select round(avg(article_count)::numeric, 2) from stories
        where last_article_at > now() - ${`${hours} hours`}::interval)                              as avg_cluster,
      (select max(article_count) from stories
        where last_article_at > now() - ${`${hours} hours`}::interval)                              as max_cluster,
      (select count(*) from stories where status = 'summarized')::int                               as summarized,
      (select count(*) from stories where status = 'pending')::int                                  as pending,
      (select count(*) from stories where status = 'failed')::int                                   as failed
  `;
  return row;
}

export async function getLlmUsage(hours = 24) {
  return sql<{ model: string; calls: number; input_tokens: number; output_tokens: number;
               cost_usd: string; failures: number }[]>`
    select model,
           count(*) filter (where ok)::int          as calls,
           coalesce(sum(input_tokens), 0)::int      as input_tokens,
           coalesce(sum(output_tokens), 0)::int     as output_tokens,
           coalesce(sum(cost_usd), 0)::text         as cost_usd,
           count(*) filter (where not ok)::int      as failures
      from llm_calls
     where ts > now() - ${`${hours} hours`}::interval
     group by model order by calls desc
  `;
}

export interface GroundednessSnapshot {
  measuredAt: string; judged: number; supported: number;
  partial: number; unsupported: number; rate: number; judgeModel: string;
}

/** Last recorded semantic-groundedness measurement, if one has been run. */
export async function getGroundedness(): Promise<GroundednessSnapshot | null> {
  const [row] = await sql<{ v: GroundednessSnapshot }[]>`select v from kv where k = 'groundedness'`;
  return row?.v ?? null;
}

/**
 * Core Web Vitals at p75 — the percentile the thresholds are defined against,
 * grouped by route template so a regression in one page type is visible
 * instead of averaged away across hundreds of story URLs.
 */
const CWV_GOOD: Record<string, number> = { LCP: 2500, INP: 200, CLS: 100, TTFB: 800, FCP: 1800 };

export async function getWebVitals(hours = 24) {
  const rows = await sql<{ path: string; metric: string; p75: number; samples: number }[]>`
    select path,
           target                                                        as metric,
           percentile_cont(0.75) within group (order by value)::int      as p75,
           count(*)::int                                                 as samples
      from events
     where name = 'web_vital' and is_bot = false and value is not null
       and ts > now() - ${`${hours} hours`}::interval
     group by path, target
     having count(*) >= 3
     order by path, target
  `;
  return rows.map((r) => ({ ...r, good: r.p75 <= (CWV_GOOD[r.metric] ?? Infinity) }));
}

export async function getRecentTicks(limit = 12) {
  return sql<{ id: number; started_at: Date; finished_at: Date | null; ok: boolean | null;
               trigger: string | null; counts: Record<string, unknown> }[]>`
    select id, started_at, finished_at, ok, trigger, counts
      from pipeline_runs where stage = 'tick'
     order by started_at desc limit ${limit}
  `;
}
