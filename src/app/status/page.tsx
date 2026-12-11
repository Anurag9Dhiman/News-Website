import Masthead from "@/components/Masthead";
import { pipelineStatus } from "@/lib/pipeline/tick";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Public, deliberately. The brief requires ingestion at least every 15
 * minutes; this is how anyone checks that claim without being asked to
 * take our word for it — including when it is failing.
 */
export default async function StatusPage() {
  const s = await pipelineStatus();
  const healthy = s.healthy;
  const failing = s.sources.filter((x) => !x.ok);
  const working = s.sources.filter((x) => x.ok);

  return (
    <>
      <Masthead />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <h1 className="display text-2xl">Pipeline status</h1>

        <div className={`mt-5 border-l-2 px-4 py-3 ${healthy ? "border-[color:var(--color-live)]" : "border-[color:var(--color-signal)] bg-[color:var(--color-signal-soft)]"}`}>
          <p className="display text-lg">
            {healthy ? "Ingesting normally" : "Ingestion is stalled"}
          </p>
          <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
            last completed run {timeAgo(s.lastTickAt)}
            {s.lastTickTrigger ? ` · triggered by ${s.lastTickTrigger}` : ""}
            {s.minutesSinceLastTick !== null ? ` · ${s.minutesSinceLastTick}m ago` : ""}
          </p>
          <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
            target: a run at least every 15 minutes. This page reports unhealthy past 20.
          </p>
        </div>

        <dl className="mono mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><dt className="text-[color:var(--color-ink-faint)]">articles</dt><dd className="display text-xl">{s.totals?.articles ?? 0}</dd></div>
          <div><dt className="text-[color:var(--color-ink-faint)]">stories</dt><dd className="display text-xl">{s.totals?.stories ?? 0}</dd></div>
          <div><dt className="text-[color:var(--color-ink-faint)]">summarized</dt><dd className="display text-xl">{s.totals?.summarized ?? 0}</dd></div>
          <div><dt className="text-[color:var(--color-ink-faint)]">sources ok</dt><dd className="display text-xl">{working.length}/{s.sources.length}</dd></div>
        </dl>

        {failing.length > 0 && (
          <section className="rule mt-8 pt-5">
            <h2 className="mono signal">Degraded sources</h2>
            <ul className="mt-2 space-y-1 text-[0.9rem]">
              {failing.map((f) => (
                <li key={f.source_id}>
                  <span className="mono">{f.source_id}</span>{" "}
                  <span className="text-[color:var(--color-ink-faint)]">{f.error?.slice(0, 90)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="rule mt-8 pt-5">
          <h2 className="mono text-[color:var(--color-ink-faint)]">All sources</h2>
          <table className="mt-3 w-full text-[0.85rem]">
            <tbody className="divide-y divide-[color:var(--color-rule)]">
              {s.sources.map((x) => (
                <tr key={x.source_id}>
                  <td className="py-1.5"><span className={x.ok ? "" : "signal"}>{x.ok ? "●" : "▲"}</span> <span className="mono">{x.source_id}</span></td>
                  <td className="mono py-1.5 text-right tabular-nums">{x.items}</td>
                  <td className="mono py-1.5 pl-4 text-[color:var(--color-ink-faint)]">{timeAgo(x.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
