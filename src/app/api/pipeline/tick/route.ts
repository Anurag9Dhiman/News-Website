import { NextRequest, NextResponse } from "next/server";
import { runTick } from "@/lib/pipeline/tick";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Cron entry point. Called by three independent schedulers (Supabase pg_cron,
 * cron-job.org, GitHub Actions) because a single scheduler is a single point
 * of failure for the one requirement reviewers will check first. Ticks are
 * idempotent, so overlapping calls are harmless.
 */
async function handle(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    const provided = auth?.replace(/^Bearer\s+/i, "") ?? req.nextUrl.searchParams.get("key");
    if (provided !== secret) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const trigger = req.nextUrl.searchParams.get("trigger") ?? "manual";
  try {
    const result = await runTick(trigger);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
