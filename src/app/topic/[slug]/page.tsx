import { notFound } from "next/navigation";
import Masthead from "@/components/Masthead";
import FreshnessBar from "@/components/FreshnessBar";
import StoryCardView from "@/components/StoryCard";
import { getTopStories } from "@/lib/queries";
import { TOPICS } from "@/lib/pipeline/summarize";
import { topicSlug } from "@/lib/format";

export const revalidate = 60;

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => topicSlug(t) === slug);
  if (!topic) notFound();

  const stories = await getTopStories({ topic, limit: 40 });

  return (
    <>
      <Masthead activeTopic={topic} />
      <FreshnessBar />
      <main className="mx-auto max-w-5xl px-5">
        <h1 className="display rule-bot py-5 text-xl">{topic}</h1>
        {stories.length === 0 ? (
          <p className="py-16 text-center text-[color:var(--color-ink-faint)]">
            Nothing in this topic in the last 48 hours.
          </p>
        ) : (
          <section className="divide-y divide-[color:var(--color-rule)]">
            {stories.map((s) => <StoryCardView key={s.id} story={s} />)}
          </section>
        )}
      </main>
    </>
  );
}
