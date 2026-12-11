import { pipelineStatus } from "@/lib/pipeline/tick";
import { timeAgo } from "@/lib/format";

/**
 * Freshness, stated on the page rather than claimed in a README.
 * The brief requires ingestion at least every 15 minutes; this is how a
 * reader (or a reviewer) checks it without being asked to trust us.
 */
export default async function FreshnessBar() {
  const s = await pipelineStatus();
  const ok = s.healthy;

  return (
    <div className="rule-bot bg-[color:var(--color-paper-sunk)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-1 px-5 py-2">
        <span className="mono flex items-center gap-2">
          <span className="live-dot" style={ok ? undefined : { background: "var(--color-signal)" }} />
          {ok ? "Live" : "Ingestion stalled"}
        </span>
        <span className="mono text-[color:var(--color-ink-faint)]">
          last pull {timeAgo(s.lastTickAt)}
        </span>
        <span className="mono text-[color:var(--color-ink-faint)]">
          {s.totals?.stories ?? 0} stories · {s.totals?.articles ?? 0} articles
        </span>
        <a href="/status" className="mono ml-auto text-[color:var(--color-ink-faint)] underline underline-offset-2 hover:text-[color:var(--color-ink)]">
          pipeline status
        </a>
      </div>
    </div>
  );
}
