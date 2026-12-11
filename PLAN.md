# 24-Hour News Website — Build Plan

**Target:** live public news site + ≤15-min automated ingestion (incl. X) + dedup/summarization + admin analytics.
**Date:** 2026-12-11

---

## 0. The four things being graded

| Requirement | How it is judged | Our answer |
|---|---|---|
| Live site, no sign-in wall | They open the URL | Vercel, SSR, public |
| Ingest ≤15 min, incl. X | They refresh and check timestamps | 5-min pipeline + visible "ingested Xm ago" + public `/status` page |
| Dedup + summarize, link back | They look for repeated stories / blue-link dumps | Cluster-first UI: one card per *story*, N sources listed |
| Admin analytics | They open the dashboard | First-party analytics + operator/pipeline metrics |

Everything else is taste. Two deliberate taste choices below: a **focused beat** and an **operator dashboard**, not just a user dashboard.

---

## 1. Key research findings that constrain the design

1. **Nitter and xcancel are dead.** X Corp sent a cease-and-desist around 24 Aug 2026; xcancel returns 451, `nitter.net` RSS returns 410, the repo is archived. Surviving community instances are unreliable. *Any plan built on Nitter will break during the demo.*
2. **Vercel Hobby cron runs once per day**, with up to an hour of jitter. It cannot satisfy the ≤15-min requirement. Scheduling must live elsewhere.
3. **X data without the official API is a paid-but-cheap market in 2026**: twitterapi.io ≈ $0.15/1k tweets, SocialData ≈ $0.20/1k, vs. official X API ≈ $0.005/post (25–33× more). The brief explicitly permits this. ~$5 covers the entire build and demo.
4. **Dedup wants two layers, not one.** Benchmarks (RETSim; the 2025 paywalled-news near-dup paper; NDD-MAC) agree: MinHash/SimHash wins on near-identical syndicated copy and cheap filtering, embeddings win on paraphrase, and the final grouping should be graph/centroid clustering rather than a single global threshold.
5. **GDELT is keyless, free, and updates on a ~15-min cadence** — perfect discovery layer. GNews/NewsAPI free tiers are delayed 12h and non-commercial; don't depend on them.
6. **Chrome now recommends `fetchLater()` over `sendBeacon()`** for full-session telemetry, with `visibilitychange` as the flush trigger and `sendBeacon` as the polyfill. Avoid keep-alive pings — they inflate session duration ("zombie sessions").
7. **Claude Haiku 5.5 is $0.10/$0.50 per MTok** — summarization cost is a rounding error (~$0.35/day at 500 stories/day).

---

## 2. Architecture

```
                 ┌─────────────── schedulers (redundant) ───────────────┐
   Supabase pg_cron (*/5)  ──┐                                          │
   cron-job.org (*/5)        ├──► POST /api/pipeline/tick  (Bearer CRON_SECRET)
   GitHub Actions (*/10)   ──┘            │
                                          ▼
              ┌───────────── pipeline stages (idempotent, resumable) ─────────────┐
              │ 1 collect → 2 normalize+hash → 3 embed → 4 cluster → 5 summarize  │
              └──────────────────────────────┬────────────────────────────────────┘
                                             ▼
                        Supabase Postgres + pgvector (HNSW)
                     articles · stories · story_articles · events
                                             ▼
              Next.js App Router (RSC, ISR 60s)  ──►  public site  /  /status
              /api/collect  ◄── first-party beacon from the page
              /admin  (basic-auth + signed access link)
```

**Stack:** Next.js (App Router, RSC, Tailwind v4) on Vercel · Supabase Postgres + pgvector · Claude Haiku 5.5 for summaries, Opus 5.5 for the daily top-5 brief · voyage-4-lite embeddings (200M tokens free) · Drizzle or plain SQL.

**Why the pipeline is staged:** Vercel functions have a hard duration cap. Each stage drains a bounded work queue under a wall-clock budget (~45s) and exits; the next tick resumes. Nothing is lost on timeout, and a single slow source cannot stall ingestion.

### Scheduling (the sharpest trap in this brief)
- **Primary:** Supabase `pg_cron` + `pg_net` → `*/5 * * * *` POST to `/api/pipeline/tick`. In-DB, free, no external account.
- **Secondary:** cron-job.org (free, 1-min floor) on the same endpoint. Ticks are idempotent, so double-firing is harmless.
- **Tertiary:** GitHub Actions `*/10` in the public repo — also serves as visible proof of automation to the reviewer.
- **Watchdog:** `/status` (public) and `/admin` show last successful tick, per-source last-success, and go red past 20 minutes. Honest instrumentation beats a silent cron.

---

## 3. Sourcing

Topic scope: **a focused beat — Tech, AI & Startups.** Rationale: clustering quality and summary quality are visibly better on a dense beat than on "all world news," the source list is small enough to curate, and X is genuinely where that beat breaks first. Breadth is easy to claim; depth is what reads as product judgment.

**Tier A — open web (free, keyless, legal, always works)**
- GDELT 2.0 Doc API (keyless, ~15-min cadence) for discovery
- Publisher RSS: The Verge, Ars Technica, TechCrunch, Reuters Tech, BBC Tech, Bloomberg Tech (via Google News RSS), Wired, 404 Media
- Hacker News Algolia API (front-page + points velocity = a free salience signal)
- Reddit `.json` endpoints for r/technology, r/artificial
- Company/newsroom feeds: OpenAI, Anthropic, Google, Meta AI blogs

**Tier B — X (pluggable adapter chain, tried in priority order, health-tracked)**
```ts
interface XAdapter { id: string; fetch(q: XQuery): Promise<XPost[]>; health(): Health }
```
1. `twitterapi.io` — paid-but-cheap read API (~$0.15/1k). Primary. Deterministic, survives the demo.
2. `syndication` — `cdn.syndication.twimg.com/timeline/profile` unauthenticated endpoint. **Must be probed in hour 1**; treat as unverified until proven.
3. `rsshub-self-hosted` — RSSHub X routes on our own host (public `rsshub.app` is failing; self-host only).
4. `nitter-mirror` — surviving community instances, last resort, expected to fail.

Query set: ~40 curated handles (reporters, labs, founders) + keyword searches. Each adapter's success rate, latency and last-success are surfaced on the admin dashboard. **Graceful degradation is the feature**: if X is down the site says so rather than quietly shipping stale content.

X posts are first-class: they can seed a story (breaking before coverage exists) or attach to an existing cluster as "what people are saying," always with a link to the original post.

---

## 4. Deduplication & clustering

Four cheap layers before any LLM call:

1. **Canonicalize** — strip `utm_*`/`ref`/fragments, resolve AMP + redirects, prefer `og:url`. SHA-256 → unique index. Kills the bulk of duplicates for free.
2. **Near-duplicate** — SimHash (64-bit) over normalized title + first 400 chars; Hamming distance ≤ 3 = same article (catches wire syndication: AP/Reuters reprints).
3. **Semantic candidate generation** — voyage-4-lite embedding of `title + lede`, stored in pgvector with an HNSW index. Candidates = cosine ≥ 0.82 within a rolling 48h window.
4. **Online clustering** — single-pass centroid assignment with time decay: compare to cluster centroid, not just one member; require **entity overlap** (names/orgs/tickers extracted from the title) as a guard so "OpenAI raises round" and "Anthropic raises round" never merge. No match → new story. Cluster centroid is updated incrementally.

Reviewable thresholds live in one config block, and the admin dashboard shows the dedup ratio (raw items → stories) and a cluster-size histogram, so the behaviour is inspectable rather than asserted.

---

## 5. Summarization

- **Model:** Claude Haiku 5.5 per story; Claude Opus 5.5 once an hour for a "Top 5 right now" editor's brief on the front page.
- **Structured output** (`output_config.format`) → `{ headline, tldr (≤2 sentences), bullets[3] {text, source_ids[]}, topic, entities[], contested: bool }`.
- **Grounding rule, enforced in code:** every bullet must cite ≥1 source index; bullets citing nothing are dropped before render. Where sources disagree, `contested: true` renders a "sources differ" chip. This is the honest-journalism posture and it is cheap to implement.
- **Re-summarization is event-driven**, not per-tick: only when a cluster gains ≥2 new articles or a significantly different one. Keeps cost and churn down.
- Prompt caching on the shared system prompt; batch API not used (incompatible with 15-min freshness).
- Every story page lists all sources with publisher, timestamp and outbound link. Summary carries a visible "AI-summarized — read the sources" label.

---

## 6. The website

Server-rendered, no auth, ISR 60s + on-demand revalidate after each tick.

- **Front page:** "Top 5 right now" brief, then story cards — headline, TL;DR, `N sources`, publisher favicons, "updated 4m ago", topic chip, velocity indicator for fast-moving stories.
- **Story page:** summary with per-bullet source links, full source list sorted by time (first-to-report highlighted), X posts section, related stories.
- **Live feed** of raw incoming items for the "is this really running?" check, with a timestamp that moves while the reviewer watches.
- **/status** (public): last tick, per-source health, items/hour sparkline. Costs nothing and directly answers requirement #2.
- Fast, accessible, dark/light, good Core Web Vitals. No infinite scroll of blue links — that's the anti-pattern the brief calls out by name.

---

## 7. Admin analytics dashboard

`/admin`, protected by basic auth **plus** a signed `?key=` access link so reviewers can open it in one click. Credentials go in the submission note.

**Collection:** first-party `/api/collect`, cookieless. Visitor id = daily-rotating HMAC(ip + ua + salt). Session = 30-min inactivity window. Dwell via `fetchLater()` with a `sendBeacon` + `visibilitychange` polyfill, per Chrome's current guidance — no keep-alive pings, so session duration isn't inflated. Bot UA filtering. Events: `pageview`, `story_open`, `source_click` (outbound), `scroll_depth`, `dwell_heartbeat`, `topic_filter`, `search`, `share`.

**Audience panel:** unique visitors, sessions, pageviews, active-now, avg + median session duration, bounce, returning %, referrers, device/country, hourly traffic.
**Content panel:** top stories by opens, median dwell per story, **outbound click-through by publisher** (are we actually sending traffic back to sources?), topic engagement, scroll-depth distribution, dead stories (impressions, no opens).
**Operator panel — the differentiator:** items ingested per source per hour, ingest lag, per-adapter health incl. X, dedup ratio, avg cluster size, re-summarization count, LLM tokens + $ spent today, error log, cron tick history.

An operator of a news site needs the third panel to run the thing; most submissions will only build the first.

---

## 8. 24-hour timeline

| Hours | Work | Done =|
|---|---|---|
| 0–1 | Repo, Next.js + Tailwind, Supabase project, deploy a hello-world to Vercel. **Probe all X adapters now.** | Live URL exists |
| 1–3 | Schema + migrations; RSS/GDELT/HN collectors; canonicalize + SimHash; `/api/pipeline/tick` | Raw articles landing in DB |
| 3–4 | Wire pg_cron + cron-job.org + GH Action; `/status` page | Ingest provably ≤5 min |
| 4–6 | Embeddings + pgvector HNSW + clustering + entity guard | Stories forming, dedup ratio visible |
| 6–8 | Summarization with structured output + grounding enforcement | Real summaries on real clusters |
| 8–10 | X adapters wired into the pipeline, health tracking | X posts in stories |
| 10–14 | Front page, story page, live feed, polish | Site is genuinely usable |
| 14–17 | Analytics collection + `/admin` dashboard | Dashboard shows real traffic |
| 17–19 | Operator panel, cost tracking, error log | Full dashboard |
| 19–21 | Hardening: rate limits on `/api/collect`, retries, timeouts, empty states, OG images, SEO | Won't fall over |
| 21–23 | Soak test — let it run unattended, watch `/status` | 2h of clean ticks |
| 23–24 | Write the 1-page note, README, seed data, submit | Submitted |

**Ship-first rule:** deploy to production in hour 1 and keep it green. Commit in small, honest increments — the brief asks for real commit history, so the log should read like a build, not one 3am dump.

---

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Every X adapter fails | Paid cheap API as primary; adapter chain; site degrades visibly rather than lying |
| Cron silently stops | Three independent schedulers + public `/status` + red watchdog |
| Clustering over-merges | Entity-overlap guard, conservative threshold, visible cluster sizes, manual split tool in admin |
| LLM hallucinates | Structured output, per-bullet source enforcement, drop uncited bullets, "AI-summarized" label |
| Serverless timeout | Staged, resumable, bounded-budget pipeline |
| Scraping blocks / 429s | Per-source backoff + jitter, polite UA, respect robots, cache ETags |
| Cost blowout | Haiku + caching + event-driven re-summarization; live $ counter in admin with a hard daily cap |
| Vercel free limits | Lean ISR, no heavy images, cheap analytics writes (batched inserts) |

---

## 10. Open decisions

1. **Beat:** Tech/AI (recommended, above) vs. general world news vs. India-focused.
2. **X budget:** ~$5 on twitterapi.io for a reliable X path, vs. free-only adapters with a real chance of showing zero X content during review.
3. **Supabase vs. Neon** for Postgres — Supabase chosen for pg_cron; Neon is the alternative if a different scheduler is preferred.

---

## 11. How we win against ~100 other Claude-built submissions

### 11.1 What the median submission will look like

Predictable, because everyone is prompting the same models with the same brief:

Next.js + Vercel + Supabase · RSS from 10 feeds · "summarize this article" per item · a grid of rounded-corner shadcn cards · dark mode toggle · a Recharts dashboard with four stat tiles and a line chart · a README that says "AI-powered news aggregator." Cron half-works. X is missing or faked. Summaries are one-article summaries, not merged coverage.

**We do not beat that with more features.** At volume, feature count is the one axis where 100 Claude users are all strong. We beat it on four axes where almost all of them will be weak: *the requirements actually working*, *a product idea they didn't have*, *measured quality*, and *finish*.

### 11.2 Design for the 5-minute evaluation path

A reviewer grading 100 submissions does roughly this, in this order:

1. Opens the URL → **3 seconds to decide if this looks like a real product or a bootcamp project**
2. Looks for proof it's live and fresh → timestamps
3. Clicks one story → is this actually deduplicated and synthesized, or a summarized blue link?
4. Opens the admin dashboard → is it real data or seeded demo numbers?
5. Skims the repo + commit history
6. Reads the 1-page note

Every hour of the build should be aimed at one of those six moments. Anything that doesn't show up in that path is a luxury.

### 11.3 The three differentiators (and only three)

**A. The unit of the product is the *story*, not the article.**
This is the brief's real test, hidden in requirement #3, and most people will miss it. Everyone will summarize articles. We synthesize *coverage*:

- **Developing timeline** — each story shows how it broke and evolved: first report → each new source that added something → corrections. A story is a living object with a history, not a card. No one else will build this.
- **Claim-level attribution** — every sentence in the summary carries a source chip. Hover/tap shows which outlet backs it. This is enforced in code (uncited claims are dropped), not just prompted.
- **Disagreement surfacing** — when sources conflict, we say so: *"Reuters reports 400 layoffs; Bloomberg says 600."* A news product that admits uncertainty reads as editorially serious. Nothing else in the pile will do this.
- **First-to-report credit** — the outlet that broke it is marked. It's a one-line feature that signals you've thought about news as an industry, not just as text.

**B. Analytics that feeds the product, not just a dashboard.**
The brief asks for analytics. Everyone builds a read-only dashboard. We close the loop:

- **"What changed since you were last here"** — returning visitors get a diff: new stories, and *updated* stories they already read. Powered by the same first-party analytics the dashboard uses.
- **Live engagement ranks the front page** — opens + dwell (not just recency) decide what's on top, with a visible "why this is trending" explanation.
- The admin dashboard then has a story the operator can act on, not just numbers: which publishers we send traffic back to, which stories die unread, where ingestion is degrading.

**C. Measured quality — the engineering flex nobody else will have.**
Claude will write everyone a clustering function. Almost no one will *measure* it.

- Hand-label ~120 article pairs (same story / different story) in a 20-minute sitting → report clustering precision/recall/F1 in the README and on `/admin`.
- Hand-check ~40 summary bullets for source support → report a grounding rate.
- A tiny `npm run eval` that reproduces both numbers.

A single line in the note — *"clustering: 0.93 precision / 0.88 recall on 120 hand-labeled pairs; 100% of rendered bullets are source-attributed by construction"* — is worth more than any feature. It converts a claim into evidence, and it is the thing an IITM evaluation panel is trained to respect.

### 11.4 Finish: the 3-second test

Most AI-built sites are identifiable at a glance — shadcn defaults, rounded cards, violet accents, emoji headers, gradient hero. Looking generic is an active penalty here.

Direction: **a wire-service / newsroom aesthetic.** Serif or high-contrast display headlines, hairline rules instead of card borders, a monospace accent face for timestamps, source counts and tickers, dense information hierarchy, a restrained two-colour accent, generous whitespace in the right places. Reference the visual language of a terminal and a broadsheet, not a SaaS dashboard. One opinionated design system applied consistently to the site *and* the admin dashboard.

Non-negotiables: sub-second TTFB, zero layout shift, real empty/error/loading states, per-story OG images, keyboard navigation, working on a phone. Polish is legible at a glance and almost nobody at hour 23 will have it — which is exactly why we ship in hour 1 and polish continuously instead of once at the end.

### 11.5 Hygiene that quietly decides close calls

- **Commit history** — they asked for it explicitly, which means they will read it. ~40–60 small, honestly-messaged commits over the day, including the `fix:` commits where things actually broke. One giant 3am dump reads as either AI-dumped or dishonest.
- **The 1-page note** — most will write marketing copy. We write the opposite: what we built, the three trade-offs we actually made and why, the measured quality numbers, **and a frank "what's rough" section** (adapter fragility, cold-start clustering, dwell-time measurement limits). Candour at the end of 100 identical notes is memorable, and it signals senior judgment.
- **README** — architecture diagram, one-command local setup, the eval numbers, a section on what we'd do with another week.
- **No fake data anywhere.** If the dashboard has 11 users, it shows 11. Seeded demo numbers are the single easiest way to look dishonest.

### 11.6 Priority order — non-negotiable

Differentiators are worth zero if a requirement is broken. Build strictly in this order:

1. The four core requirements, genuinely working end-to-end (hours 0–14)
2. **A** — story-as-living-object (hours 10–14, overlaps the UI build)
3. Admin dashboard, real data (hours 14–19)
4. **C** — the eval numbers (hours 19–20, cheap and high-leverage)
5. **B** — "what changed since your last visit" (hour 20, cut first if time is short)
6. Polish, soak test, note (hours 21–24)

If at hour 18 the X adapter is unreliable or clustering is over-merging, **fix that and cut B**. A submission with three dazzling features and a dead cron finishes below a boring one that does all four things properly. The way to lose this is to out-build ourselves.
