import Link from "next/link";
import { getTopics } from "@/lib/queries";
import { ENABLED_SOURCE_COUNT } from "@/lib/sources";
import { topicSlug } from "@/lib/format";

export default async function Masthead({ activeTopic }: { activeTopic?: string }) {
  const topics = await getTopics();

  return (
    <header className="rule-bot">
      <div className="mx-auto max-w-5xl px-5 pt-7 pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <Link href="/" className="display text-3xl tracking-tight">
            Wire
          </Link>
          <nav className="mono flex items-center gap-4 text-[color:var(--color-ink-faint)]">
            <Link href="/live" className="hover:text-[color:var(--color-ink)]">Live</Link>
            <Link href="/status" className="hover:text-[color:var(--color-ink)]">Status</Link>
            <Link href="/about" className="hover:text-[color:var(--color-ink)]">About</Link>
          </nav>
        </div>
        <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
          Technology · AI · Chips — coverage merged across {" "}
          <span className="text-[color:var(--color-ink-soft)]">{ENABLED_SOURCE_COUNT} sources</span>
        </p>

        {topics.length > 0 && (
          <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
            <Link
              href="/"
              className={`mono ${!activeTopic ? "text-[color:var(--color-signal)]" : "text-[color:var(--color-ink-faint)] hover:text-[color:var(--color-ink)]"}`}
            >
              All
            </Link>
            {topics.map((t) => (
              <Link
                key={t.topic}
                href={`/topic/${topicSlug(t.topic)}`}
                className={`mono ${activeTopic === t.topic ? "text-[color:var(--color-signal)]" : "text-[color:var(--color-ink-faint)] hover:text-[color:var(--color-ink)]"}`}
              >
                {t.topic} <span className="opacity-50">{t.n}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
