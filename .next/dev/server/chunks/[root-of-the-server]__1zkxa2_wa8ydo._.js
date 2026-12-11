module.exports=["[project]/src/app/api/collect/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-route] (ecmascript)");
;
;
const dynamic = "force-dynamic";
const BOT = /bot|crawler|spider|crawling|headless|lighthouse|pingdom|curl|wget|python-requests|facebookexternalhit|slackbot|bingpreview/i;
const ALLOWED = new Set([
    "pageview",
    "story_open",
    "source_click",
    "dwell",
    "scroll",
    "filter",
    "search",
    "share",
    "web_vital"
]);
/**
 * Rate limiting happens inside the insert itself.
 *
 * The previous version kept counters in a module-level Map. On a serverless
 * platform every instance has its own memory, so a caller spread across N
 * instances got N times the quota, and a cold start reset it entirely — the
 * limiter mostly measured luck. Doing it as a conditional insert costs no
 * extra round trip and is actually enforced.
 */ const MAX_EVENTS_PER_MINUTE = Number(process.env.COLLECT_RATE_LIMIT ?? 120);
const device = (w)=>w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop";
async function POST(req) {
    let body;
    try {
        body = await req.json();
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: false
        }, {
            status: 400
        });
    }
    const name = String(body.name ?? "");
    if (!ALLOWED.has(name)) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        ok: false
    }, {
        status: 400
    });
    const visitorId = String(body.visitorId ?? "anon").slice(0, 64);
    const sessionId = String(body.sessionId ?? "anon").slice(0, 64);
    const ua = req.headers.get("user-agent") ?? "";
    const isBot = BOT.test(ua) || !ua;
    const value = Number.isFinite(Number(body.value)) ? Math.trunc(Number(body.value)) : null;
    const storyId = typeof body.storyId === "string" && /^[0-9a-f-]{36}$/i.test(body.storyId) ? body.storyId : null;
    // Referrer is reduced to a hostname: we want to know where readers come
    // from, not to keep the full URL of wherever they were.
    let referrer = null;
    try {
        const r = String(body.referrer ?? "");
        referrer = r ? new URL(r).hostname : null;
    } catch  {
        referrer = null;
    }
    const inserted = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sql"]`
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
    if (!inserted.length) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        ok: true,
        dropped: true
    });
    // Engagement feeds back into ranking, so the front page reflects what
    // readers actually open rather than only what arrived most recently.
    if (!isBot && storyId && (name === "story_open" || name === "dwell")) {
        const weight = name === "story_open" ? 1 : Math.min((value ?? 0) / 30_000, 2);
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sql"]`update stories set heat = heat + ${weight} where id = ${storyId}`;
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        ok: true
    }, {
        headers: {
            "cache-control": "no-store"
        }
    });
}
}),"[project]/src/lib/db.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fromVector",
    ()=>fromVector,
    "sql",
    ()=>sql,
    "toVector",
    ()=>toVector
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$postgres$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/postgres/src/index.js [app-route] (ecmascript) <locals>");
;
const connectionString = process.env.DATABASE_URL ?? "postgres://localhost:5432/wire_dev";
const sql = /*TURBOPACK member replacement*/ __turbopack_context__.g.__wire_sql ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$postgres$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["default"])(connectionString, {
    max: Number(process.env.PG_POOL_MAX ?? 5),
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    ssl: connectionString.includes("localhost") ? false : "require"
});
if ("TURBOPACK compile-time truthy", 1) /*TURBOPACK member replacement*/ __turbopack_context__.g.__wire_sql = sql;
const toVector = (v)=>`[${v.map((x)=>x.toFixed(6)).join(",")}]`;
const fromVector = (v)=>Array.isArray(v) ? v : v.slice(1, -1).split(",").map(Number);
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/diagnostics_channel [external] (diagnostics_channel, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("diagnostics_channel", () => require("diagnostics_channel"));

module.exports = mod;
}),"[externals]/fs [external] (fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),"[externals]/net [external] (net, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/os [external] (os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),"[externals]/stream [external] (stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),"[externals]/tls [external] (tls, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),"[externals]/util [external] (util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1zkxa2_wa8ydo._.js.map