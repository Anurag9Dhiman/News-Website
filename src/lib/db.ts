import postgres from "postgres";

declare global {
  // eslint-disable-next-line no-var
  var __wire_sql: ReturnType<typeof postgres> | undefined;
}

const connectionString =
  process.env.DATABASE_URL ?? "postgres://localhost:5432/wire_dev";

/**
 * Single pooled client, cached across hot reloads and warm lambda invocations.
 * `prepare: false` keeps this compatible with Supabase's transaction pooler.
 */
export const sql =
  global.__wire_sql ??
  postgres(connectionString, {
    max: Number(process.env.PG_POOL_MAX ?? 5),
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    types: {
      // pgvector round-trips as a bracketed string, not a Postgres array.
      vector: {
        to: 0,
        from: [],
        serialize: (v: number[]) => `[${v.join(",")}]`,
        parse: (v: string) => v.slice(1, -1).split(",").map(Number),
      },
    },
  });

if (process.env.NODE_ENV !== "production") global.__wire_sql = sql;

export const toVector = (v: number[]) => `[${v.join(",")}]`;
