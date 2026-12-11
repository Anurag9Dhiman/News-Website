import type { SourceConfig } from "./ingest/types";

/**
 * The beat: technology, AI and startups.
 *
 * Deliberately narrow. A dense beat gives the clustering real overlapping
 * coverage to merge — which is the whole point of the product — where a
 * general world-news firehose would give thin, unrelated singletons.
 *
 * `weight` is editorial trust: it breaks ties when choosing which outlet's
 * framing leads a story, and feeds the ranking prior.
 */
export const SOURCES: SourceConfig[] = [
  // ── wire + major desks ────────────────────────────────────────────────
  { id: "rss:bloomberg-tech", kind: "rss", name: "Bloomberg Technology", weight: 1.0,
    url: "https://feeds.bloomberg.com/technology/news.rss" },
  { id: "rss:ft-tech", kind: "rss", name: "Financial Times Technology", weight: 0.95,
    url: "https://www.ft.com/technology?format=rss" },
  { id: "rss:cnbc-tech", kind: "rss", name: "CNBC Technology", weight: 0.8,
    url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=19854910" },
  { id: "rss:theinformation", kind: "rss", name: "The Information", weight: 0.95,
    url: "https://www.theinformation.com/feed" },
  { id: "rss:bbc-tech", kind: "rss", name: "BBC Technology", weight: 0.95,
    url: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
  { id: "rss:guardian-tech", kind: "rss", name: "The Guardian Technology", weight: 0.9,
    url: "https://www.theguardian.com/uk/technology/rss" },
  { id: "rss:nyt-tech", kind: "rss", name: "New York Times Technology", weight: 0.95,
    url: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml" },

  // ── tech trade press ──────────────────────────────────────────────────
  { id: "rss:verge", kind: "rss", name: "The Verge", weight: 0.9,
    url: "https://www.theverge.com/rss/index.xml" },
  { id: "rss:arstechnica", kind: "rss", name: "Ars Technica", weight: 0.9,
    url: "https://feeds.arstechnica.com/arstechnica/index" },
  { id: "rss:techcrunch", kind: "rss", name: "TechCrunch", weight: 0.85,
    url: "https://techcrunch.com/feed/" },
  { id: "rss:wired", kind: "rss", name: "WIRED", weight: 0.85,
    url: "https://www.wired.com/feed/rss" },
  { id: "rss:engadget", kind: "rss", name: "Engadget", weight: 0.75,
    url: "https://www.engadget.com/rss.xml" },
  { id: "rss:404media", kind: "rss", name: "404 Media", weight: 0.85,
    url: "https://www.404media.co/rss/" },
  { id: "rss:techmeme", kind: "rss", name: "Techmeme", weight: 0.7,
    url: "https://www.techmeme.com/feed.xml" },
  { id: "rss:mittr", kind: "rss", name: "MIT Technology Review", weight: 0.9,
    url: "https://www.technologyreview.com/feed/" },
  { id: "rss:restofworld", kind: "rss", name: "Rest of World", weight: 0.8,
    url: "https://restofworld.org/feed/latest/" },
  { id: "rss:stratechery", kind: "rss", name: "Stratechery", weight: 0.8,
    url: "https://stratechery.com/feed/" },
  { id: "rss:theregister", kind: "rss", name: "The Register", weight: 0.75,
    url: "https://www.theregister.com/headlines.atom" },
  { id: "rss:zdnet", kind: "rss", name: "ZDNET", weight: 0.65,
    url: "https://www.zdnet.com/news/rss.xml" },
  { id: "rss:semianalysis", kind: "rss", name: "SemiAnalysis", weight: 0.8,
    url: "https://semianalysis.com/feed/" },

  // ── primary sources: labs and companies speaking for themselves ───────
  { id: "newsroom:openai", kind: "newsroom", name: "OpenAI", weight: 1.0,
    url: "https://openai.com/news/rss.xml" },
  { id: "newsroom:googleblog", kind: "newsroom", name: "Google Blog", weight: 0.9,
    url: "https://blog.google/rss/" },
  { id: "newsroom:deepmind", kind: "newsroom", name: "Google DeepMind", weight: 0.95,
    url: "https://deepmind.google/blog/rss.xml" },
  { id: "newsroom:aws", kind: "newsroom", name: "AWS News", weight: 0.8,
    url: "https://aws.amazon.com/blogs/aws/feed/" },
  { id: "newsroom:meta", kind: "newsroom", name: "Meta Newsroom", weight: 0.9,
    url: "https://about.fb.com/news/feed/" },
  { id: "newsroom:microsoft", kind: "newsroom", name: "Microsoft Source", weight: 0.85,
    url: "https://news.microsoft.com/source/feed/" },
  { id: "newsroom:nvidia", kind: "newsroom", name: "NVIDIA Blog", weight: 0.85,
    url: "https://blogs.nvidia.com/feed/" },

  // ── social signal (salience, not reporting) ───────────────────────────
  { id: "hn:frontpage", kind: "hn", name: "Hacker News", weight: 0.6 },

  // Reddit's public JSON refuses non-browser clients (HTTP 403). Reading it
  // would mean spoofing a browser to defeat deliberate bot protection, so the
  // adapter stays and the source stays off. Not a signal worth that.
  { id: "reddit:technology", kind: "reddit", name: "r/technology", weight: 0.4,
    enabled: false, config: { subreddit: "technology" } },

  // GDELT is keyless and global, but from this network it alternates between
  // HTTP 429 (its documented 1-req/5s policy) and empty 200s, at 10-16s
  // latency - too slow and too unreliable for a 5-minute tick. Adapter kept,
  // source off; re-enable if it behaves from the deploy's egress IPs.
  { id: "gdelt:tech", kind: "gdelt", name: "GDELT", weight: 0.5, enabled: false },

  // ── X ─────────────────────────────────────────────────────────────────
  { id: "x:chain", kind: "x", name: "X", weight: 0.7 },
];

export const sourceById = new Map(SOURCES.map((s) => [s.id, s]));

export const ENABLED_SOURCES = SOURCES.filter((s) => s.enabled !== false);

/** Derived, never hand-written: a hardcoded count silently goes stale. */
export const ENABLED_SOURCE_COUNT = ENABLED_SOURCES.length;
