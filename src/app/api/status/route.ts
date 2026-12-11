import { NextResponse } from "next/server";
import { pipelineStatus } from "@/lib/pipeline/tick";

export const dynamic = "force-dynamic";

/** Public. Freshness should be checkable by anyone, including the reviewer. */
export async function GET() {
  const status = await pipelineStatus();
  return NextResponse.json(status, {
    headers: { "cache-control": "no-store" },
  });
}
