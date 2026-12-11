import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Masthead from "@/components/Masthead";
import { getStoryBySlug, getStorySources, getStoryTimeline } from "@/lib/queries";
import { clockTime, timeAgo } from "@/lib/format";
import StoryJsonLd from "@/components/StoryJsonLd";
import { siteOrigin } from "@/lib/site";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) return { title: "Story not found — Wire" };
  return {
    title: `${story.headline} — Wire`,
    description: story.tldr ?? undefined,
    openGraph: { title: story.headline ?? "Wire", description: story.tldr ?? undefined, type: "article" },
  };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) notFound();

  const [sources, timeline, origin] = await Promise.all([
    getStorySources(story.id),
    getStoryTimeline(story.id),
    siteOrigin(),
  ]);

  const byId = new Map(sources.map((s) => [s.id, s]));
  const posts = sources.filter((s) => s.kind === "post");
  const articles = sources.filter((s) => s.kind !== "post");

  return (
    <div data-page-story-id={story.id}>
      <StoryJsonLd story={story} sources={sources} origin={origin} />
      <Masthead />

      <main className="mx-auto max-w-3xl px-5 py-8">
        <div className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[color:var(--color-ink-faint)]">
          <span className="text-[color:var(--color-ink-soft)]">
            {story.source_count} source{story.source_count === 1 ? "" : "s"}
          </span>
          <span aria-hidden>·</span>
          <span>first reported {timeAgo(story.first_seen_at)}</span>
          <span aria-hidden>·</span>
          <span>updated {timeAgo(story.last_article_at)}</span>
          {story.topic && <><span aria-hidden>·</span><span>{story.topic}</span></>}
        </div>

        <h1 className="mt-3 text-[2.4rem] leading-[1.08]">{story.headline}</h1>
        {story.tldr && (
          <p className="mt-4 text-lg text-[color:var(--color-ink-soft)]">{story.tldr}</p>
        )}

        {/* Every bullet carries the outlets that support it. A claim without a
            resolvable source never reaches this page. */}
        {story.bullets?.length > 0 && (
          <section className="rule mt-7 pt-6">
            <p className="mono mb-4 text-[color:var(--color-ink-faint)]">
              Summary generated from the {sources.length} source{sources.length === 1 ? "" : "s"} below.
              Each point lists the outlets that support it.
            </p>
            <ul className="space-y-4">
              {story.bullets.map((b, i) => (
                <li key={i}>
                  <p>{b.text}</p>
                  <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
                    {b.source_ids
                      .map((id) => byId.get(id)?.publisher ?? byId.get(id)?.author ?? "source")
                      .filter((v, idx, arr) => arr.indexOf(v) === idx)
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {story.contested && story.disagreements?.length > 0 && (
          <section className="mt-7 border-l-2 border-[color:var(--color-signal)] bg-[color:var(--color-signal-soft)] px-4 py-3">
            <h2 className="mono signal">Sources differ</h2>
            {story.disagreements.map((d, i) => (
              <div key={i} className="mt-2">
                <p className="text-[0.95rem]">{d.claim}</p>
                <ul className="mt-1 space-y-1">
                  {d.positions.map((p, j) => (
                    <li key={j} className="text-[0.9rem] text-[color:var(--color-ink-soft)]">
                      <span className="mono">{p.publisher ?? "source"}</span> — {p.says}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {/* How the story developed — the signature view. */}
        {timeline.length > 1 && (
          <section className="rule mt-9 pt-6">
            <h2 className="mono text-[color:var(--color-ink-faint)]">How this developed</h2>
            <ol className="mt-4 border-l border-[color:var(--color-rule)] pl-5">
              {timeline.map((t, i) => (
                <li key={i} className="relative pb-5 last:pb-0">
                  <span
                    className="absolute -left-[23px] top-[6px] h-2 w-2 rounded-full"
                    style={{ background: i === 0 ? "var(--color-signal)" : "var(--color-rule-strong)" }}
                  />
                  <div className="mono text-[color:var(--color-ink-faint)]">
                    {clockTime(t.at)} · {t.publisher ?? "—"}
                    {i === 0 && <span className="signal"> · first report</span>}
                    {t.article_kind === "post" && <span> · X</span>}
                  </div>
                  <p className="mt-0.5 text-[0.95rem]">
                    {t.url ? (
                      <a href={t.url} target="_blank" rel="noopener noreferrer nofollow"
                         data-outbound="true" data-publisher={t.publisher ?? ""}
                         className="headline-link">
                        {t.title}
                      </a>
                    ) : t.title}
                  </p>
                  {t.contribution && (
                    <p className="mono mt-0.5 text-[color:var(--color-ink-faint)]">added: {t.contribution}</p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {posts.length > 0 && (
          <section className="rule mt-9 pt-6">
            <h2 className="mono text-[color:var(--color-ink-faint)]">On X</h2>
            <ul className="mt-3 space-y-4">
              {posts.map((p) => (
                <li key={p.id} className="border-l border-[color:var(--color-rule-strong)] pl-4">
                  <p className="mono text-[color:var(--color-ink-faint)]">{p.author}</p>
                  <p className="mt-1 text-[0.95rem]">{p.lede}</p>
                  <a href={p.url} target="_blank" rel="noopener noreferrer nofollow"
                     data-outbound="true" data-publisher="X"
                     className="mono mt-1 inline-block text-[color:var(--color-ink-faint)] underline underline-offset-2">
                    view on X
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="rule mt-9 pt-6">
          <h2 className="mono text-[color:var(--color-ink-faint)]">
            All {articles.length} source{articles.length === 1 ? "" : "s"}
          </h2>
          <ul className="mt-3 divide-y divide-[color:var(--color-rule)]">
            {articles.map((a) => (
              <li key={a.id} className="py-3">
                <a href={a.url} target="_blank" rel="noopener noreferrer nofollow"
                   data-outbound="true" data-publisher={a.publisher ?? ""}
                   className="headline-link">
                  {a.title}
                </a>
                <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
                  {a.publisher} · {timeAgo(a.published_at)}
                  {a.is_seed && <span className="signal"> · broke it</span>}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
