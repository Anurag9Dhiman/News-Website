import Link from "next/link";
import { Bars, Panel, Stat } from "@/components/admin/Stat";
import { pipelineStatus } from "@/lib/pipeline/tick";
import { timeAgo } from "@/lib/format";
import {
  getBreakdown, getDeadStories, getGroundedness, getLlmUsage, getOutboundByPublisher,
  getOverview, getPipelineMetrics, getRecentTicks, getTopStoriesByEngagement, getTrafficByHour,
  getWebVitals,
} from "@/lib/analytics";

export const dynamic = "force-dynamic";

/** Shape of the per-stage counters runTick() writes into pipeline_runs. */
interface TickCounts {
  collect?: { inserted?: number };
  cluster?: { created?: number };
  summarize?: { summarized?: number };
  durationMs?: number;
}

const pct = (n: number) => `${Math.round(n * 100)}%`;
const dur = (sec: number) => (sec >= 60 ? `${Math.floor(sec / 60)}m ${sec % 60}s` : `${sec}s`);

export default async function AdminPage({
  searchParams,
}: { searchParams: Promise<{ h?: string }> }) {
  const { h } = await searchParams;
  const hours = Math.min(Math.max(Number(h ?? 24) || 24, 1), 168);

  const [overview, topStories, outbound, traffic, referrers, devices, dead, pipeline, llm, ticks, status, grounding, vitals] =
    await Promise.all([
      getOverview(hours), getTopStoriesByEngagement(hours), getOutboundByPublisher(hours),
      getTrafficByHour(hours), getBreakdown("referrer", hours), getBreakdown("device", hours),
      getDeadStories(), getPipelineMetrics(hours), getLlmUsage(hours), getRecentTicks(), pipelineStatus(),
      getGroundedness(), getWebVitals(hours),
    ]);

  const maxTraffic = Math.max(1, ...traffic.map((t) => t.pageviews));
  const ctr = overview.storyOpens ? overview.sourceClicks / overview.storyOpens : 0;

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <header className="rule-bot pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="display text-2xl">Wire — operator console</h1>
          <nav className="mono flex gap-3 text-[color:var(--color-ink-faint)]">
            {[1, 24, 72, 168].map((n) => (
              <a key={n} href={`/admin?h=${n}`} className={hours === n ? "signal" : "hover:text-[color:var(--color-ink)]"}>
                {n === 1 ? "1h" : n === 168 ? "7d" : `${n}h`}
              </a>
            ))}
            <Link href="/" className="hover:text-[color:var(--color-ink)]">site →</Link>
          </nav>
        </div>
        <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
          last {hours}h · all figures exclude bots ({pct(overview.botShare)} of raw events filtered)
        </p>
      </header>

      {/* ── audience ─────────────────────────────────────────────────── */}
      <Panel title="Audience" note="first-party, cookieless — no third-party script, no cross-site identifier">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          <Stat label="visitors" value={overview.visitors} sub={`${pct(overview.returningPct)} returning`} />
          <Stat label="sessions" value={overview.sessions} sub={`${pct(overview.bounceRate)} single-page`} />
          <Stat label="pageviews" value={overview.pageviews} />
          <Stat label="active now" value={overview.activeNow} sub="last 5 min" />
          <Stat label="avg session" value={dur(overview.avgSessionSec)} />
          <Stat label="median dwell" value={dur(overview.medianDwellSec)} sub="per story, visible time" />
          <Stat label="story opens" value={overview.storyOpens} />
          <Stat label="outbound clicks" value={overview.sourceClicks} sub={`${pct(ctr)} of opens`} />
        </div>
      </Panel>

      <Panel title="Traffic by hour">
        {traffic.length === 0 ? (
          <p className="text-[color:var(--color-ink-faint)]">No traffic recorded yet.</p>
        ) : (
          <div className="flex h-24 items-end gap-[3px]">
            {traffic.map((t) => (
              <div key={String(t.hour)} className="flex-1 bg-[color:var(--color-rule-strong)]"
                   style={{ height: `${Math.max(2, (t.pageviews / maxTraffic) * 100)}%` }}
                   title={`${new Date(t.hour).toLocaleString()} — ${t.pageviews} views, ${t.visitors} visitors`} />
            ))}
          </div>
        )}
      </Panel>

      {/* ── content ──────────────────────────────────────────────────── */}
      <Panel title="What readers opened" note="ranked by opens; dwell is median visible time on the story page">
        {topStories.length === 0 ? (
          <p className="text-[color:var(--color-ink-faint)]">No story opens recorded yet.</p>
        ) : (
          <table className="w-full text-[0.9rem]">
            <thead>
              <tr className="mono text-left text-[color:var(--color-ink-faint)]">
                <th className="pb-2 font-normal">story</th>
                <th className="pb-2 text-right font-normal">src</th>
                <th className="pb-2 text-right font-normal">opens</th>
                <th className="pb-2 text-right font-normal">dwell</th>
                <th className="pb-2 text-right font-normal">out</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--color-rule)]">
              {topStories.map((s) => (
                <tr key={s.story_id}>
                  <td className="py-2 pr-3">
                    <a href={`/story/${s.slug}`} className="headline-link">{s.headline}</a>
                  </td>
                  <td className="mono py-2 text-right tabular-nums">{s.source_count}</td>
                  <td className="mono py-2 text-right tabular-nums">{s.opens}</td>
                  <td className="mono py-2 text-right tabular-nums">{dur(s.median_dwell_sec)}</td>
                  <td className="mono py-2 text-right tabular-nums">{s.source_clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <div className="grid gap-x-10 md:grid-cols-2">
        <Panel title="Traffic we sent back" note="an aggregator that never returns readers to publishers is a dead end">
          <Bars rows={outbound.map((o) => ({ label: o.publisher, n: o.clicks }))} />
        </Panel>
        <Panel title="Where readers came from">
          <Bars rows={referrers.map((r) => ({ label: r.label, n: r.n }))} />
        </Panel>
      </div>

      <div className="grid gap-x-10 md:grid-cols-2">
        <Panel title="Devices">
          <Bars rows={devices.map((d) => ({ label: d.label, n: d.n }))} />
        </Panel>
        <Panel title="Published but unread" note="well-sourced stories nobody opened — editorial dead weight">
          {dead.length === 0 ? <p className="text-[color:var(--color-ink-faint)]">None.</p> : (
            <ul className="space-y-2 text-[0.9rem]">
              {dead.map((d) => (
                <li key={d.slug}>
                  <a href={`/story/${d.slug}`} className="headline-link">{d.headline}</a>
                  <span className="mono ml-2 text-[color:var(--color-ink-faint)]">{d.source_count} src</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* ── operator ─────────────────────────────────────────────────── */}
      <Panel title="Pipeline" note="the half of a news operation that readers never see">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="last tick" value={timeAgo(status.lastTickAt)}
                sub={status.healthy ? "healthy" : "STALLED > 20m"} />
          <Stat label="ingested" value={pipeline.ingested} sub={`last ${hours}h`} />
          <Stat label="stories" value={pipeline.stories} sub={`${pipeline.multi_source} multi-source`} />
          <Stat label="avg cluster" value={pipeline.avg_cluster ?? "—"} sub={`max ${pipeline.max_cluster ?? 0}`} />
          <Stat label="near-dupes" value={pipeline.near_dupes} sub="caught by SimHash" />
          <Stat label="summarized" value={pipeline.summarized} />
          <Stat label="pending" value={pipeline.pending} />
          <Stat label="failed" value={pipeline.failed} />
        </div>
      </Panel>

      <Panel
        title="Editorial quality"
        note="does a cited source actually support the claim? judged by a different model from the one that wrote it"
      >
        {!grounding ? (
          <p className="text-[color:var(--color-ink-faint)]">
            Not measured yet — run <code className="mono">npm run eval:groundedness</code>.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            <Stat label="fully supported" value={pct(grounding.rate)}
                  sub={`${grounding.supported}/${grounding.judged} claims`} />
            <Stat label="partial" value={grounding.partial} sub="gist right, detail off" />
            <Stat label="unsupported" value={grounding.unsupported} sub="not in cited source" />
            <Stat label="judged by" value={grounding.judgeModel.split("/")[0]}
                  sub={timeAgo(grounding.measuredAt)} />
          </div>
        )}
      </Panel>

      <Panel title="Core Web Vitals" note="real users, p75 by route group — field data, not a lab score">
        {vitals.length === 0 ? (
          <p className="text-[color:var(--color-ink-faint)]">No field data yet.</p>
        ) : (
          <table className="w-full text-[0.85rem]">
            <thead>
              <tr className="mono text-left text-[color:var(--color-ink-faint)]">
                <th className="pb-2 font-normal">route</th>
                <th className="pb-2 font-normal">metric</th>
                <th className="pb-2 text-right font-normal">p75</th>
                <th className="pb-2 text-right font-normal">samples</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--color-rule)]">
              {vitals.map((v) => (
                <tr key={`${v.path}-${v.metric}`}>
                  <td className="mono py-1.5">{v.path}</td>
                  <td className="mono py-1.5">{v.metric}</td>
                  <td className={`mono py-1.5 text-right tabular-nums ${v.good ? "" : "signal"}`}>
                    {v.metric === "CLS" ? (v.p75 / 1000).toFixed(3) : `${v.p75}ms`}
                  </td>
                  <td className="mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]">{v.samples}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title="Source health" note="per-adapter, most recent fetch">
        <table className="w-full text-[0.85rem]">
          <tbody className="divide-y divide-[color:var(--color-rule)]">
            {status.sources.map((s) => (
              <tr key={s.source_id} className={s.ok ? "" : "bg-[color:var(--color-signal-soft)]"}>
                <td className="py-1.5 pr-3">
                  <span className={s.ok ? "" : "signal"}>{s.ok ? "●" : "▲"}</span>{" "}
                  <span className="mono">{s.source_id}</span>
                </td>
                <td className="mono py-1.5 text-right tabular-nums">{s.items}</td>
                <td className="mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]">+{s.new_items}</td>
                <td className="mono py-1.5 pl-3 text-[color:var(--color-ink-faint)]">{timeAgo(s.at)}</td>
                <td className="mono py-1.5 pl-3 text-[color:var(--color-ink-faint)]">{s.error ? s.error.slice(0, 60) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <div className="grid gap-x-10 md:grid-cols-2">
        <Panel title="Model usage" note="tokens and failures by provider">
          {llm.length === 0 ? <p className="text-[color:var(--color-ink-faint)]">No calls yet.</p> : (
            <table className="w-full text-[0.85rem]">
              <tbody className="divide-y divide-[color:var(--color-rule)]">
                {llm.map((m) => (
                  <tr key={m.model}>
                    <td className="mono py-1.5">{m.model}</td>
                    <td className="mono py-1.5 text-right tabular-nums">{m.calls}</td>
                    <td className="mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]">
                      {(m.input_tokens / 1000).toFixed(1)}k in / {(m.output_tokens / 1000).toFixed(1)}k out
                    </td>
                    <td className={`mono py-1.5 text-right tabular-nums ${m.failures ? "signal" : "text-[color:var(--color-ink-faint)]"}`}>
                      {m.failures} fail
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="Recent ticks">
          <ul className="space-y-1 text-[0.85rem]">
            {ticks.map((t) => {
              const c = (t.counts ?? {}) as TickCounts;
              return (
                <li key={t.id} className="flex flex-wrap gap-x-3">
                  <span className={t.ok ? "" : "signal"}>{t.ok ? "●" : "▲"}</span>
                  <span className="mono text-[color:var(--color-ink-faint)]">{timeAgo(t.started_at)}</span>
                  <span className="mono text-[color:var(--color-ink-faint)]">{t.trigger}</span>
                  <span className="mono text-[color:var(--color-ink-faint)]">
                    +{c.collect?.inserted ?? 0} new · {c.cluster?.created ?? 0} stories · {c.summarize?.summarized ?? 0} summarized
                    {c.durationMs ? ` · ${(c.durationMs / 1000).toFixed(1)}s` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </main>
  );
}
