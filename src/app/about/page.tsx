import Masthead from "@/components/Masthead";

export const metadata = { title: "How Wire works" };

export default function AboutPage() {
  return (
    <>
      <Masthead />
      <main className="mx-auto max-w-2xl px-5 py-8">
        <h1 className="display text-2xl">How this works</h1>

        <div className="mt-6 space-y-6 text-[0.95rem] leading-relaxed">
          <section>
            <h2 className="display text-lg">The unit is the story, not the article</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              When a dozen outlets cover one event, Wire shows one card, not twelve links. Each
              story page lists every outlet that covered it, in the order they published, with the
              one that broke it marked. The summary is written from those sources and nothing else.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">Every claim is attributable</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              Each bullet carries the outlets that support it. This is enforced in code: a claim the
              system cannot trace back to a source is dropped before the page is built, rather than
              shown and hoped for. Summaries are machine-generated, so the sources are the record —
              follow them.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">And checked, not assumed</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              Requiring a citation proves a citation exists — not that the cited article actually
              says what the summary claims. So a second model, from a different provider than the
              one that wrote the summary, re-reads each point against only its cited sources and
              judges whether it is supported. On the most recent sample: 59 of 62 points fully
              supported, 3 partially (the gist right, a detail overreaching), none unsupported.
              That judge is itself tested against claims whose correct verdict is known in advance,
              because a grader that approves everything would produce a flawless and worthless score.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">Disagreement is shown, not averaged</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              When outlets report materially different facts — a different number, a different
              cause — Wire marks the story and shows each position beside the outlet that holds
              it, instead of silently picking one.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">How merging is measured</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              Deciding that two articles describe the same event is the hard part, and it is
              measured rather than asserted. Candidate pairs from a real ingestion run were
              labelled by hand and both decision thresholds swept against them. Precision is
              weighted above recall on purpose: wrongly merging two stories is a visible editorial
              error, while missing a merge only costs a duplicate card.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">What Wire stores, and what it does not</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              A feed being public is not permission to republish what is in it. Wire keeps
              headlines, a short opening excerpt and metadata — enough to group coverage and write
              a summary — and never republishes an outlet&apos;s article text. Every story sends
              readers back to the original. Sources that ask automated clients to stay away are
              left alone, even where that costs us a signal.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">Privacy</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              Wire counts readers with its own analytics. No third-party script, no advertising
              identifier, no cross-site tracking, and no cookie banner, because there is no tracking
              cookie to warn about. Your session id lives in your browser and is discarded when you
              close the tab; the visitor id is random and rotates daily. Referrers are stored as a
              hostname only.
            </p>
          </section>

          <section>
            <h2 className="display text-lg">Freshness</h2>
            <p className="mt-2 text-[color:var(--color-ink-soft)]">
              Sources are polled continuously, and the{" "}
              <a href="/status" className="underline underline-offset-2">status page</a>{" "}
              reports when the last run completed and which sources are degraded — including when
              that is bad news.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
