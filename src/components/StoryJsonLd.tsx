import type { SourceArticle, StoryCard } from "@/lib/queries";

/**
 * Machine-readable provenance and AI disclosure.
 *
 * A visible "AI-summarized" label is the 2024 standard. From 2 August 2026,
 * EU AI Act Article 50 requires AI-generated content to be labelled in a
 * machine-readable form, and C2PA 2.4 added machine-readable AI-disclosure
 * assertions for the same reason. So the disclosure is emitted as data, not
 * only as text:
 *
 * - `digitalSourceType` uses the IPTC vocabulary term C2PA itself references
 *   for algorithmically produced text. `trainedAlgorithmicMedia` is the term
 *   for synthesis from a model, which is what a generated summary is.
 * - `isBasedOn` lists every source article the summary was derived from, so
 *   the provenance chain is traversable by a machine, not just a reader.
 *
 * Worth being precise about what this does and does not claim: it asserts who
 * produced the text and what it was derived from. It asserts nothing about
 * whether the underlying reporting is accurate.
 */
export default function StoryJsonLd({
  story,
  sources,
  origin,
}: {
  story: StoryCard & { bullets?: { text: string }[] };
  sources: SourceArticle[];
  origin: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${origin}/story/${story.slug}`,
    headline: story.headline ?? undefined,
    description: story.tldr ?? undefined,
    datePublished: new Date(story.first_seen_at).toISOString(),
    dateModified: new Date(story.last_article_at).toISOString(),
    articleSection: story.topic ?? undefined,
    url: `${origin}/story/${story.slug}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${origin}/story/${story.slug}` },

    // AI disclosure, machine-readable.
    digitalSourceType: "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia",
    creator: {
      "@type": "SoftwareApplication",
      name: "Wire summarizer",
      applicationCategory: "AutomatedContentGeneration",
    },
    publisher: { "@type": "Organization", name: "Wire", url: origin },

    // Provenance: every source this summary was derived from.
    isBasedOn: sources.map((s) => ({
      "@type": s.kind === "post" ? "SocialMediaPosting" : "NewsArticle",
      url: s.url,
      headline: s.title ?? undefined,
      ...(s.publisher ? { publisher: { "@type": "Organization", name: s.publisher } } : {}),
      ...(s.published_at ? { datePublished: new Date(s.published_at).toISOString() } : {}),
    })),

    citation: sources.map((s) => s.url),
  };

  return (
    <script
      type="application/ld+json"
      // Server-rendered from our own data; no user input reaches this string.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
