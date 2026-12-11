import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const BOT = /bot|crawler|spider|crawling|headless|lighthouse|pingdom|curl|wget|python-requests|facebookexternalhit|slackbot|bingpreview/i;

const ALLOWED = new Set([
  "pageview", "story_open", "source_click", "dwell", "scroll",
  "filter", "search", "share", "web_vital",
]);

/**
 * Rate limiting happens inside the insert itself.
 *
 * The previous version kept counters in a module-level Map. On a serverless
 * platform every instance has its own memory, so a caller spread across N
 * instances got N times the quota, and a cold start reset it entirely — the
 * limiter mostly measured luck. Doing it as a conditional insert costs no
 * extra round trip and is actually enforced.
 */
const MAX_EVENTS_PER_MINUTE = Number(process.env.COLLECT_RATE_LIMIT ?? 120);

const device = (w: number) => (w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop");

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const name = String(body.name ?? "");
  if (!ALLOWED.has(name)) return NextResponse.json({ ok: false }, { status: 400 });

  const visitorId = String(body.visitorId ?? "anon").slice(0, 64);
  const sessionId = String(body.sessionId ?? "anon").slice(0, 64);

  const ua = req.headers.get("user-agent") ?? "";
  const isBot = BOT.test(ua) || !ua;

  const value = Number.isFinite(Number(body.value)) ? Math.trunc(Number(body.value)) : null;
  const storyId = typeof body.storyId === "string" && /^[0-9a-f-]{36}$/i.test(body.storyId) ? body.storyId : null;

  // Referrer is reduced to a hostname: we want to know where readers come
  // from, not to keep the full URL of wherever they were.
  let referrer: string | null = null;
  try {
    const r = String(body.referrer ?? "");
    referrer = r ? new URL(r).hostname : null;
  } catch { referrer = null; }

  const inserted = await sql<{ id: string }[]>`
    insert into events (visitor_id, session_id, name, path, story_id, target, value, referrer, device, country, is_bot)
    select ${visitorId}, ${sessionId}, ${name},
           ${String(body.path ?? "/").slice(0, 300)}, ${storyId},
           ${body.target ? String(body.target).slice(0, 200) : null},
           ${value}, ${referrer},
           ${device(Number(body.screenW ?? 1280))},
           ${req.headers.get("x-vercel-ip-country") ?? null},
           ${isBot}
     where (select count(*) from events
             where visitor_id = ${visitorId} and ts > now() - interval '1 minute')
           < ${MAX_EVENTS_PER_MINUTE}
    returning id
  `;

  if (!inserted.length) return NextResponse.json({ ok: true, dropped: true });

  // Engagement feeds back into ranking, so the front page reflects what
  // readers actually open rather than only what arrived most recently.
  if (!isBot && storyId && (name === "story_open" || name === "dwell")) {
    const weight = name === "story_open" ? 1 : Math.min((value ?? 0) / 30_000, 2);
    await sql`update stories set heat = heat + ${weight} where id = ${storyId}`;
  }

  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
