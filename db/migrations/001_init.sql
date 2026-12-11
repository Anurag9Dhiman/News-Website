-- Wire — initial schema
-- Postgres 17 + pgvector. Works identically on Supabase.

create extension if not exists vector;
create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ─────────────────────────────── sources ───────────────────────────────

create table if not exists sources (
  id            text primary key,              -- 'rss:theverge', 'x:twitterapi'
  kind          text not null,                 -- rss | gdelt | hn | reddit | x | newsroom
  name          text not null,
  url           text,
  weight        real not null default 1.0,     -- editorial trust / ranking weight
  enabled       boolean not null default true,
  config        jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

-- One row per fetch attempt. Powers the per-adapter health panel and /status.
create table if not exists source_health (
  id            bigserial primary key,
  source_id     text not null references sources(id) on delete cascade,
  ts            timestamptz not null default now(),
  ok            boolean not null,
  items         int not null default 0,
  new_items     int not null default 0,
  latency_ms    int,
  error         text
);
create index if not exists source_health_source_ts_idx on source_health (source_id, ts desc);

-- ─────────────────────────────── stories ───────────────────────────────
-- A story is a cluster of articles covering the same event. This is the
-- unit of the product; articles are evidence for it.

create table if not exists stories (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text unique,
  headline             text,                   -- synthesized, not copied from any one source
  tldr                 text,
  bullets              jsonb not null default '[]'::jsonb,  -- [{text, source_ids:[uuid]}]
  topic                text,
  entities             text[] not null default '{}',
  contested            boolean not null default false,
  disagreements        jsonb not null default '[]'::jsonb,  -- [{claim, positions:[{source_id,says}]}]
  centroid             vector(1024),
  article_count        int not null default 0,
  source_count         int not null default 0,
  first_seen_at        timestamptz not null default now(),
  last_article_at      timestamptz not null default now(),
  summarized_at        timestamptz,
  summary_version      int not null default 0,
  articles_at_summary  int not null default 0,
  heat                 real not null default 0,   -- engagement + velocity ranking signal
  status               text not null default 'pending'  -- pending | summarized | failed
);
create index if not exists stories_last_article_idx on stories (last_article_at desc);
create index if not exists stories_heat_idx on stories (heat desc, last_article_at desc);
create index if not exists stories_status_idx on stories (status) where status = 'pending';
create index if not exists stories_topic_idx on stories (topic, last_article_at desc);

-- ─────────────────────────────── articles ──────────────────────────────

create table if not exists articles (
  id             uuid primary key default gen_random_uuid(),
  source_id      text not null references sources(id) on delete cascade,
  kind           text not null default 'article',   -- article | post (X/social)
  url            text not null,
  canonical_url  text not null,
  url_hash       text not null unique,              -- sha256 of canonical_url
  title          text,
  lede           text,
  body_excerpt   text,
  author         text,
  publisher      text,
  image_url      text,
  lang           text default 'en',
  published_at   timestamptz,
  fetched_at     timestamptz not null default now(),

  -- dedup layers
  simhash        bigint,                            -- 64-bit, layer 2
  embedding      vector(1024),                      -- layer 3
  dup_of         uuid references articles(id) on delete set null,

  -- clustering
  story_id       uuid references stories(id) on delete set null,
  is_seed        boolean not null default false,    -- first report for its story
  contribution   text,                              -- what this source added (LLM, one line)

  entities       text[] not null default '{}',
  social         jsonb not null default '{}'::jsonb, -- hn points, reposts, likes
  raw            jsonb not null default '{}'::jsonb,
  state          text not null default 'new'        -- new | embedded | clustered | skipped
);
create index if not exists articles_state_idx on articles (state) where state <> 'clustered';
create index if not exists articles_story_idx on articles (story_id, published_at);
create index if not exists articles_published_idx on articles (published_at desc);
create index if not exists articles_simhash_idx on articles (simhash) where simhash is not null;
create index if not exists articles_source_idx on articles (source_id, fetched_at desc);
-- No ANN index: the clustering window is ~48h / low thousands of rows, where an
-- exact scan beats HNSW on both latency and recall. Revisit past ~100k live rows.

-- ───────────────────────── story timeline ──────────────────────────────
-- "How this story developed" — the product's signature view.

create table if not exists story_events (
  id          bigserial primary key,
  story_id    uuid not null references stories(id) on delete cascade,
  article_id  uuid references articles(id) on delete cascade,
  kind        text not null,        -- first_report | new_source | development | correction
  note        text,
  at          timestamptz not null default now()
);
create index if not exists story_events_story_idx on story_events (story_id, at);

-- ───────────────────────────── analytics ───────────────────────────────
-- First-party, cookieless. visitor_id is a daily-rotating salted hash.

create table if not exists events (
  id          bigserial primary key,
  ts          timestamptz not null default now(),
  visitor_id  text not null,
  session_id  text not null,
  name        text not null,        -- pageview | story_open | source_click | dwell | scroll | filter | search | share
  path        text,
  story_id    uuid,
  target      text,                 -- outbound url, publisher, filter value
  value       int,                  -- ms for dwell, percent for scroll
  referrer    text,
  device      text,                 -- mobile | tablet | desktop
  country     text,
  is_bot      boolean not null default false
);
create index if not exists events_ts_idx on events (ts desc);
create index if not exists events_name_ts_idx on events (name, ts desc) where is_bot = false;
create index if not exists events_story_idx on events (story_id, ts desc) where story_id is not null;
create index if not exists events_session_idx on events (session_id, ts);
create index if not exists events_visitor_idx on events (visitor_id, ts desc);

-- ──────────────────────── pipeline observability ───────────────────────

create table if not exists pipeline_runs (
  id           bigserial primary key,
  stage        text not null,       -- collect | embed | cluster | summarize | tick
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  ok           boolean,
  counts       jsonb not null default '{}'::jsonb,
  error        text,
  trigger      text                 -- pg_cron | cron-job.org | github-actions | manual
);
create index if not exists pipeline_runs_stage_idx on pipeline_runs (stage, started_at desc);

create table if not exists llm_calls (
  id             bigserial primary key,
  ts             timestamptz not null default now(),
  model          text not null,
  purpose        text not null,     -- summarize | brief | contribution | embed
  input_tokens   int not null default 0,
  output_tokens  int not null default 0,
  cost_usd       numeric(12,6) not null default 0,
  story_id       uuid,
  ok             boolean not null default true
);
create index if not exists llm_calls_ts_idx on llm_calls (ts desc);

-- Key/value for pipeline cursors, salts, feature flags.
create table if not exists kv (
  k          text primary key,
  v          jsonb not null,
  updated_at timestamptz not null default now()
);
