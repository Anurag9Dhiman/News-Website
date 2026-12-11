import Link from "next/link";
import type { StoryCard as Story } from "@/lib/queries";
import { timeAgo } from "@/lib/format";

/**
 * The unit of the product is the story, so the card leads with how well
 * sourced it is — "4 sources" is the claim that this is not a blue link.
 */
export default function StoryCardView({ story, lead = false }: { story: Story; lead?: boolean }) {
  const publishers = (story.publishers ?? []).filter(Boolean);
  const shown = publishers.slice(0, lead ? 5 : 3);
  const extra = publishers.length - shown.length;

  return (
    <article className="group py-5">
      <div className="mono mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[color:var(--color-ink-faint)]">
        <span className="text-[color:var(--color-ink-soft)]">
          {story.source_count} source{story.source_count === 1 ? "" : "s"}
        </span>
        <span aria-hidden>·</span>
        <time dateTime={new Date(story.last_article_at).toISOString()}>
          {timeAgo(story.last_article_at)}
        </time>
        {story.topic && (
          <>
            <span aria-hidden>·</span>
            <span>{story.topic}</span>
          </>
        )}
        {story.contested && (
          <span className="signal rounded-sm bg-[color:var(--color-signal-soft)] px-1.5 py-0.5">
            sources differ
          </span>
        )}
        {story.has_x && <span className="text-[color:var(--color-ink-faint)]">+ X</span>}
      </div>

      <h2 className={lead ? "text-[2rem] leading-[1.1]" : "text-xl"}>
        <Link href={`/story/${story.slug}`} className="headline-link" data-story-id={story.id}>
          {story.headline ?? "Untitled story"}
        </Link>
      </h2>

      {story.tldr && (
        <p className={`mt-2 text-[color:var(--color-ink-soft)] ${lead ? "text-[1.05rem]" : "text-[0.95rem]"}`}>
          {story.tldr}
        </p>
      )}

      {shown.length > 0 && (
        <p className="mono mt-2.5 text-[color:var(--color-ink-faint)]">
          {shown.join(" · ")}
          {extra > 0 && ` +${extra}`}
        </p>
      )}
    </article>
  );
}
