import assert from "node:assert/strict";
import test from "node:test";
import { fetchPaidTimelines } from "../src/lib/ingest/adapters/x";

test("missing reader credentials skip only the paid tier", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  delete process.env.TWITTERAPI_IO_KEY;
  delete process.env.BLIPBIRD_API_KEY;
  const result = await fetchPaidTimelines();
  assert.equal(result.skipped, true);
  assert.equal(upstream.mock.callCount(), 0);
});

test("nested pages retain source attribution and are limited per handle", async (t) => {
  process.env.TWITTERAPI_IO_KEY = "old";
  process.env.BLIPBIRD_API_KEY = "new";
  const posts = Array.from({ length: 12 }, (_, i) => ({ id: String(i), text: "test" }));
  const upstream = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { tweets: posts }, has_next_page: true, next_cursor: "more" }));
  const result = await fetchPaidTimelines();
  assert.equal(result.ok, true);
  assert.equal(result.tier, "blipbird");
  assert.equal(result.items.length, 10 * upstream.mock.callCount());
  assert.ok(result.items.length > 0);
  for (const { arguments: [url, options] } of upstream.mock.calls) {
    assert.equal(new URL(String(url)).host, "api.blipbird.com");
    assert.equal(new Headers(options?.headers).get("x-api-key"), "new");
    assert.equal(options?.redirect, "error");
  }
});

test("a 410 is a failed tier, not twenty successful empty timelines", async (t) => {
  delete process.env.BLIPBIRD_API_KEY;
  process.env.TWITTERAPI_IO_KEY = "legacy";
  const upstream = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 410 }));
  const result = await fetchPaidTimelines();
  assert.equal(result.ok, false);
  assert.equal(result.error, "HTTP 410");
  assert.equal(upstream.mock.callCount(), 1);
  assert.equal(new URL(String(upstream.mock.calls[0].arguments[0])).host, "api.twitterapi.io");
});
