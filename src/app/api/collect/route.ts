import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const BOT = /bot|crawler|spider|crawling|headless|lighthouse|pingdom|curl|wget|python-requests|facebookexternalhit|slackbot|bingpreview/i;

const ALLOWED = new Set(["pageview", "story_open", "source_click", "dwell", "scroll", "filter", "search", "share"]);

/** Rough in-memory rate limit per visitor. Analytics is a write endpoint open
 *  to the internet; it should be cheap to ignore abuse, not expensive. */
const seen = new Map<string, { n: number; windowStart: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 120;

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = seen.get(key);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    seen.set(key, { n: 1, windowStart: now });
    if (seen.size > 5000) seen.clear();
    return false;
  }
  entry.n++;
  return entry.n > MAX_PER_WINDOW;
}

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
  if (rateLimited(visitorId)) return NextResponse.json({ ok: true, dropped: true });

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

  await sql`
    insert into events (visitor_id, session_id, name, path, story_id, target, value, referrer, device, country, is_bot)
    values (${visitorId}, ${sessionId}, ${name},
            ${String(body.path ?? "/").slice(0, 300)}, ${storyId},
            ${body.target ? String(body.target).slice(0, 200) : null},
            ${value}, ${referrer},
            ${device(Number(body.screenW ?? 1280))},
            ${req.headers.get("x-vercel-ip-country") ?? null},
            ${isBot})
  `;

  // Engagement feeds back into ranking, so the front page reflects what
  // readers actually open rather than only what arrived most recently.
  if (!isBot && storyId && (name === "story_open" || name === "dwell")) {
    const weight = name === "story_open" ? 1 : Math.min((value ?? 0) / 30_000, 2);
    await sql`update stories set heat = heat + ${weight} where id = ${storyId}`;
  }

  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
