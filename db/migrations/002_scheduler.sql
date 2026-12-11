-- Scheduler 1 of 3 — Supabase pg_cron + pg_net.
--
-- Vercel's Hobby plan runs cron at most once a day, which cannot satisfy the
-- "at least every 15 minutes" requirement at all. Scheduling therefore lives
-- in the database, where it is free, in-region and has no third-party
-- dependency. cron-job.org and a GitHub Action cover the same endpoint;
-- ticks are idempotent, so overlapping fires are harmless.
--
-- Run this in the Supabase SQL editor after setting the two settings below.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Store deploy URL + shared secret once, so the job body carries no literals.
-- (Supabase: Project Settings → Database → Custom Postgres config, or set
--  them here as database-level settings.)
--   alter database postgres set app.site_url  = 'https://<your-deploy>';
--   alter database postgres set app.cron_secret = '<CRON_SECRET>';

select cron.unschedule('wire-ingest') where exists (
  select 1 from cron.job where jobname = 'wire-ingest'
);

select cron.schedule(
  'wire-ingest',
  '*/5 * * * *',
  $$
  select net.http_post(
    url     := current_setting('app.site_url') || '/api/pipeline/tick?trigger=pg_cron',
    headers := jsonb_build_object(
                 'Content-Type',  'application/json',
                 'Authorization', 'Bearer ' || current_setting('app.cron_secret')
               ),
    timeout_milliseconds := 120000
  );
  $$
);

-- Inspect:  select * from cron.job;
--           select * from cron.job_run_details order by start_time desc limit 10;
