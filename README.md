# Wire

**A technology news site where the unit is the story, not the article.**

When a dozen outlets cover one event, Wire shows one card — not twelve blue
links. Overlapping coverage is deduplicated and merged into a single account in
which every claim is traceable to the outlet that reported it.

### → **[wire-3ggq.onrender.com](https://wire-3ggq.onrender.com)**

| | |
|---|---|
| **Live site** | https://wire-3ggq.onrender.com |
| **Pipeline status** (public) | https://wire-3ggq.onrender.com/status — proves the ≤15-min ingestion claim |
| **Live ingest feed** | https://wire-3ggq.onrender.com/live — raw items as they arrive |
| **Admin console** | `/admin` — access link and credentials are in the submission note, not this public repo |

Two numbers this project is willing to be held to, both reproducible from this
repository:

| what | measured | how |
|---|---|---|
| **Clustering** — is this the same story? | precision **1.000**, recall **0.775**, F1 **0.873** | `npm run eval:clustering` against 74 hand-labelled pairs |
| **Groundedness** — does the cited source actually say this? | **59/62** claims fully supported, **0 unsupported** | `npm run eval:groundedness`, judged by a different provider than wrote it |

---

## What it does

**Ingests continuously from 29 live sources** — wire desks, trade press,
company newsrooms and X — on a 5-minute cycle.

**Deduplicates in three layers**, cheapest first:

1. **Canonical URL hash** — tracking params stripped, AMP and redirect wrappers
   unwrapped, query sorted. Exact, free, and catches the bulk of duplicates.
2. **64-bit SimHash** over bigram shingles — catches wire syndication, where a
   dozen outlets run near-identical AP/Reuters copy under different URLs.
3. **Embeddings + an entity guard** — for paraphrase, where the first two
   layers are known to fail.

**Clusters with average linkage**, not centroid-only matching — see
[Things that broke](#things-that-broke).

**Summarizes across sources**, with the grounding rule enforced in code: every
bullet must cite source indices that resolve, and bullets that don't are
dropped before render. Where outlets report conflicting facts, the story is
marked contested and each position is shown beside the outlet that holds it,
rather than averaged into a single confident sentence.

**Measures itself, including its own summaries.** On the latest full run: 454 articles from 29 sources
collapsed into 415 stories, 26 of them multi-source, largest cluster 8
independent outlets on one event. Every rendered summary bullet (32/32)
carried at least one resolvable source. See [Measured quality](#measured-quality).

---

## Measured quality

Clustering thresholds are swept against a hand-labelled set, not chosen by eye.

```
npm run eval:clustering
```

`eval/pairs.labelled.json` holds 74 candidate pairs from a real ingestion run,
each labelled by hand as same-story or different-story. The set deliberately
over-samples hard cases — pairs the system already finds plausible — so the
numbers are pessimistic relative to production traffic.

| embedder | similarity | entity overlap | precision | recall | F1 |
|---|---|---|---|---|---|
| hashed lexical (no-key fallback) | ≥ 0.22 | ≥ 0.20 | 0.929 | 0.650 | 0.765 |
| **gemini-embedding-001** | **≥ 0.93** | **≥ 0.15** | **1.000** | **0.775** | **0.873** |

Both thresholds are swept over the full cosine range for each embedder,
because they put their decision boundaries in completely different places —
0.22 for the hash, 0.93 for Gemini. A sweep range tuned to one finds nothing
for the other, which is a mistake this repo made before it was caught.

With real embeddings the entity guard stops carrying the decision: at sim
0.93, entity thresholds of 0.00, 0.10 and 0.15 score identically. It is kept
at 0.15 as near-free insurance against the "same template, different company"
case the labelled set may not cover.

The hardest discrimination in the set: the corpus contains four separate
Nvidia/Huang events from one day (congressional testimony, the chip-ownership
plan, the CEO pay cut, market commentary). They are labelled as four distinct
stories, which is exactly what a topic-similarity model gets wrong.

Precision is weighted above recall on purpose. A wrong merge is a visible
editorial error on the front page; a missed merge is only a duplicate card.

---

## Architecture

```
  pg_cron (5m) ─┐
  cron-job.org ─┼─► POST /api/pipeline/tick ─► collect ─► embed ─► cluster ─► summarize
  GH Actions ───┘                                  │
                                                   ▼
                              Postgres + pgvector (articles · stories · events)
                                                   ▼
                        Next.js 16 (App Router, RSC) ─► site · /status · /admin
```

Every stage is bounded and resumable. Serverless functions have a hard duration
cap, so a tick does what it can inside its budget and leaves the rest queued;
nothing is lost to a timeout, and one slow source cannot stall ingestion.

**Stack:** Next.js 16 · React 19 · Tailwind 4 · Postgres 17 + pgvector ·
Groq (`gpt-oss-20b`) and Gemini (`flash-lite`, `embedding-001`).

---

## Key decisions

**Scheduling lives outside Vercel.** The Hobby plan runs cron at most once a
day, which cannot satisfy "at least every 15 minutes" at all. Three independent
triggers hit one idempotent endpoint, and `/status` is public so the claim is
checkable rather than asserted.

**X without an API key.** Every free path to X is dead as of Dec 2026 — probed
and recorded in [`docs/x-sourcing-probe.md`](docs/x-sourcing-probe.md): nitter
410, xcancel 451, mirrors bot-walled, syndication hard-throttled. So Wire
extracts the X posts reporters already embed in their copy — present in the RSS
payload we fetch anyway, costing no extra requests — and hydrates them through
public oEmbed. Editorially this is also better than a handle firehose: these are
the posts reporters judged newsworthy. To add paid timeline reads, set `BLIPBIRD_API_KEY`
in the server's collection environment. This overrides `TWITTERAPI_IO_KEY`,
which points to a discontinued service. The collector requests one page per
watched handle per run. All returned posts are billable, even if only the
first ten are considered locally. Leave both unset for embedded posts only.

**Model choice was benchmarked, not assumed.** `gemini-flash-latest` — the
obvious pick — takes 47–62s on a real summarization prompt and would consume an
entire tick budget by itself. Groq's `gpt-oss-20b` does the same work in 1.1s.
Full table in [`src/lib/llm/index.ts`](src/lib/llm/index.ts).

**Thresholds belong to the embedder.** The cosine scale of a hashed lexical
vector and a trained model are different quantities, so a single global constant
silently mis-clusters whenever the embedder changes.

**Licensing posture: a public feed is not a republication licence.** Wire stores headlines, a
short opening excerpt and metadata — enough to cluster and summarize — and never republishes an
outlet's article text. Every claim links out. Summaries carry machine-readable AI disclosure
(IPTC `digitalsourcetype`, the vocabulary C2PA uses) plus `isBasedOn` provenance to every source,
so the disclosure required from August 2026 is data rather than only a visible label.

**Sources are disabled with reasons, not deleted.** Reddit returns 403 to
non-browser clients; reading it would mean spoofing a browser to defeat
deliberate bot protection, so it stays off. Google News was dropped because its
opaque redirect URLs defeat "link back to the original source."

---

## Things that broke

**Centroid drift merged three stories into one.** Matching new articles against
a story's centroid alone chained three distinct Nvidia stories into a single
16-article blob, because A~B and B~C each passed while A~C never would. Fixed by
replacing single-link chaining with average linkage plus a minimum-link floor.
Max cluster size went 16 → 3 while multi-source stories went *up*.

**The first thresholds missed half of all true merges** (recall 0.425). Only
visible because the eval existed.

**The eval itself had a bug.** Its sweep only searched similarity up to 0.80 —
below where Gemini's boundary actually sits — and when no operating point met
the precision floor it printed an uninitialised placeholder instead of saying
so, reporting "precision 0.492" under a "precision >= 0.90" heading. A
measurement harness is code, and needs the same scepticism as the code it
measures.

**Topic classification was quietly wrong** — a BioShock announcement filed under
"Business & Funding" — until the enum was given explicit guidance.

**Gemini's free embedding tier is tighter than it looks.** Batches of 20 return
429; batches of 5 pass. The 429 carries a `retryDelay`, which the client now
obeys instead of guessing a backoff.

---

## Running locally

```bash
createdb wire_dev
npm install
npm run db:migrate
cp .env.example .env.local        # add GROQ_API_KEY and GEMINI_API_KEY
npm run pipeline:collect          # ingest
npm run pipeline:cluster          # embed + cluster
npm run dev
```

| script | what it does |
|---|---|
| `npm run pipeline:collect` | one ingestion pass across all sources |
| `npm run pipeline:cluster` | embed and cluster what was collected |
| `npm run eval:clustering` | threshold sweep against the labelled pair set |
| `npm run eval:judge` | calibrate the groundedness judge (exits non-zero if it fails) |
| `npm run eval:groundedness` | measure whether cited sources support each claim |
| `npm run probe:feeds` | check every configured feed is alive |
| `npm run lint` | eslint; `src/` is clean with no suppressions |

Deployment, including the three schedulers: [`docs/deploy.md`](docs/deploy.md).
