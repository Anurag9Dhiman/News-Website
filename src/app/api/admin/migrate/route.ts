import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Run the schema migration over HTTP, guarded by CRON_SECRET.
 *
 * Managed hosts do not always give you a usable database shell, and pasting
 * a schema into a web console under time pressure is where deploys go wrong.
 * The migration is written entirely with IF NOT EXISTS, so calling this twice
 * is a no-op rather than a disaster.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not set; refusing to run DDL" }, { status: 400 });
  }

  const provided =
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? req.nextUrl.searchParams.get("key");
  if (provided !== secret) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  // Switching embedder requires clearing existing vectors: cosine similarity
  // between a hashed lexical vector and a trained model's is meaningless, so
  // a half-migrated corpus clusters worse than either space alone.
  if (req.nextUrl.searchParams.get("reset") === "embeddings") {
    await sql`delete from story_events`;
    await sql`delete from stories`;
    await sql`update articles set embedding = null, story_id = null, dup_of = null,
                                  is_seed = false, contribution = null, state = 'new'`;
    const [{ n }] = await sql<{ n: string }[]>`select count(*)::text as n from articles`;
    return NextResponse.json({ ok: true, reset: "embeddings", articlesRequeued: n });
  }

  try {
    const path = join(process.cwd(), "db", "migrations", "001_init.sql");
    const ddl = readFileSync(path, "utf8");

    await sql.unsafe(ddl);

    const tables = await sql<{ tablename: string }[]>`
      select tablename from pg_tables where schemaname = 'public' order by 1
    `;
    const [ext] = await sql<{ has_vector: boolean }[]>`
      select exists(select 1 from pg_extension where extname = 'vector') as has_vector
    `;

    return NextResponse.json({
      ok: true,
      tables: tables.map((t) => t.tablename),
      pgvector: ext.has_vector,
      // Without pgvector the schema cannot store embeddings at all, so say so
      // loudly rather than letting clustering fail later for unclear reasons.
      note: ext.has_vector
        ? "schema ready"
        : "pgvector missing — set EMBEDDER=lexical and use a host that provides it for full quality",
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}
