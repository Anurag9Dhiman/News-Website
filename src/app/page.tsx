import Masthead from "@/components/Masthead";
import FreshnessBar from "@/components/FreshnessBar";
import StoryCardView from "@/components/StoryCard";
import { getTopStories } from "@/lib/queries";

// Rebuilt at most once a minute; the pipeline also revalidates on demand.
export const revalidate = 60;

export default async function HomePage() {
  const stories = await getTopStories({ limit: 40 });
  const [lead, ...rest] = stories;

  return (
    <>
      <Masthead />
      <FreshnessBar />

      <main className="mx-auto max-w-5xl px-5">
        {stories.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <section className="rule-bot pb-2 pt-4">
              <StoryCardView story={lead} lead />
            </section>
            <section className="divide-y divide-[color:var(--color-rule)]">
              {rest.map((s) => (
                <StoryCardView key={s.id} story={s} />
              ))}
            </section>
          </>
        )}
      </main>
    </>
  );
}

function EmptyState() {
  return (
    <div className="py-20 text-center">
      <h2 className="text-xl">Nothing ingested yet</h2>
      <p className="mt-2 text-[color:var(--color-ink-soft)]">
        The pipeline has not completed a run. Trigger one at{" "}
        <code className="mono">/api/pipeline/tick</code>, or check{" "}
        <a href="/status" className="underline underline-offset-2">status</a>.
      </p>
    </div>
  );
}
