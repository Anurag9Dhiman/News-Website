module.exports=[(()=>{"use strict";return["[project]/src/app/admin/page.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>AdminPage,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/admin/Stat.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$tick$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/pipeline/tick.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/analytics.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
const dynamic = "force-dynamic";
const pct = (n)=>`${Math.round(n * 100)}%`;
const dur = (sec)=>sec >= 60 ? `${Math.floor(sec / 60)}m ${sec % 60}s` : `${sec}s`;
async function AdminPage({ searchParams }) {
    const { h } = await searchParams;
    const hours = Math.min(Math.max(Number(h ?? 24) || 24, 1), 168);
    const [overview, topStories, outbound, traffic, referrers, devices, dead, pipeline, llm, ticks, status, grounding, vitals] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getOverview"])(hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getTopStoriesByEngagement"])(hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getOutboundByPublisher"])(hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getTrafficByHour"])(hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getBreakdown"])("referrer", hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getBreakdown"])("device", hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDeadStories"])(),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getPipelineMetrics"])(hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getLlmUsage"])(hours),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getRecentTicks"])(),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$tick$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pipelineStatus"])(),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getGroundedness"])(),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getWebVitals"])(hours)
    ]);
    const maxTraffic = Math.max(1, ...traffic.map((t)=>t.pageviews));
    const ctr = overview.storyOpens ? overview.sourceClicks / overview.storyOpens : 0;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "mx-auto max-w-5xl px-5 py-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "rule-bot pb-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-baseline justify-between gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "display text-2xl",
                                children: "Wire — operator console"
                            }, void 0, false, {
                                fileName: "[project]/src/app/admin/page.tsx",
                                lineNumber: 45,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                                className: "mono flex gap-3 text-[color:var(--color-ink-faint)]",
                                children: [
                                    [
                                        1,
                                        24,
                                        72,
                                        168
                                    ].map((n)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                            href: `/admin?h=${n}`,
                                            className: hours === n ? "signal" : "hover:text-[color:var(--color-ink)]",
                                            children: n === 1 ? "1h" : n === 168 ? "7d" : `${n}h`
                                        }, n, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 48,
                                            columnNumber: 15
                                        }, this)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                        href: "/",
                                        className: "hover:text-[color:var(--color-ink)]",
                                        children: "site →"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 52,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/admin/page.tsx",
                                lineNumber: 46,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 44,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mono mt-1 text-[color:var(--color-ink-faint)]",
                        children: [
                            "last ",
                            hours,
                            "h · all figures exclude bots (",
                            pct(overview.botShare),
                            " of raw events filtered)"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 55,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 43,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Audience",
                note: "first-party, cookieless — no third-party script, no cross-site identifier",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "visitors",
                            value: overview.visitors,
                            sub: `${pct(overview.returningPct)} returning`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 63,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "sessions",
                            value: overview.sessions,
                            sub: `${pct(overview.bounceRate)} single-page`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 64,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "pageviews",
                            value: overview.pageviews
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 65,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "active now",
                            value: overview.activeNow,
                            sub: "last 5 min"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 66,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "avg session",
                            value: dur(overview.avgSessionSec)
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 67,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "median dwell",
                            value: dur(overview.medianDwellSec),
                            sub: "per story, visible time"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 68,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "story opens",
                            value: overview.storyOpens
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 69,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "outbound clicks",
                            value: overview.sourceClicks,
                            sub: `${pct(ctr)} of opens`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 70,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 62,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 61,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Traffic by hour",
                children: traffic.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-[color:var(--color-ink-faint)]",
                    children: "No traffic recorded yet."
                }, void 0, false, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 76,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex h-24 items-end gap-[3px]",
                    children: traffic.map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex-1 bg-[color:var(--color-rule-strong)]",
                            style: {
                                height: `${Math.max(2, t.pageviews / maxTraffic * 100)}%`
                            },
                            title: `${new Date(t.hour).toLocaleString()} — ${t.pageviews} views, ${t.visitors} visitors`
                        }, String(t.hour), false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 80,
                            columnNumber: 15
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 78,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 74,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "What readers opened",
                note: "ranked by opens; dwell is median visible time on the story page",
                children: topStories.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-[color:var(--color-ink-faint)]",
                    children: "No story opens recorded yet."
                }, void 0, false, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 91,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "w-full text-[0.9rem]",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "mono text-left text-[color:var(--color-ink-faint)]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 font-normal",
                                        children: "story"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 96,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 text-right font-normal",
                                        children: "src"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 97,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 text-right font-normal",
                                        children: "opens"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 98,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 text-right font-normal",
                                        children: "dwell"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 99,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 text-right font-normal",
                                        children: "out"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 100,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/admin/page.tsx",
                                lineNumber: 95,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 94,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[color:var(--color-rule)]",
                            children: topStories.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "py-2 pr-3",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                href: `/story/${s.slug}`,
                                                className: "headline-link",
                                                children: s.headline
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 107,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 106,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-2 text-right tabular-nums",
                                            children: s.source_count
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 109,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-2 text-right tabular-nums",
                                            children: s.opens
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 110,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-2 text-right tabular-nums",
                                            children: dur(s.median_dwell_sec)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 111,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-2 text-right tabular-nums",
                                            children: s.source_clicks
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 112,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, s.story_id, true, {
                                    fileName: "[project]/src/app/admin/page.tsx",
                                    lineNumber: 105,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 103,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 93,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 89,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-x-10 md:grid-cols-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                        title: "Traffic we sent back",
                        note: "an aggregator that never returns readers to publishers is a dead end",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Bars"], {
                            rows: outbound.map((o)=>({
                                    label: o.publisher,
                                    n: o.clicks
                                }))
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 122,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 121,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                        title: "Where readers came from",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Bars"], {
                            rows: referrers.map((r)=>({
                                    label: r.label,
                                    n: r.n
                                }))
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 125,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 124,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 120,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-x-10 md:grid-cols-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                        title: "Devices",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Bars"], {
                            rows: devices.map((d)=>({
                                    label: d.label,
                                    n: d.n
                                }))
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 131,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 130,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                        title: "Published but unread",
                        note: "well-sourced stories nobody opened — editorial dead weight",
                        children: dead.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-[color:var(--color-ink-faint)]",
                            children: "None."
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 134,
                            columnNumber: 32
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                            className: "space-y-2 text-[0.9rem]",
                            children: dead.map((d)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                            href: `/story/${d.slug}`,
                                            className: "headline-link",
                                            children: d.headline
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 138,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mono ml-2 text-[color:var(--color-ink-faint)]",
                                            children: [
                                                d.source_count,
                                                " src"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 139,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, d.slug, true, {
                                    fileName: "[project]/src/app/admin/page.tsx",
                                    lineNumber: 137,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 135,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 133,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 129,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Pipeline",
                note: "the half of a news operation that readers never see",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "last tick",
                            value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["timeAgo"])(status.lastTickAt),
                            sub: status.healthy ? "healthy" : "STALLED > 20m"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 150,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "ingested",
                            value: pipeline.ingested,
                            sub: `last ${hours}h`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 152,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "stories",
                            value: pipeline.stories,
                            sub: `${pipeline.multi_source} multi-source`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 153,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "avg cluster",
                            value: pipeline.avg_cluster ?? "—",
                            sub: `max ${pipeline.max_cluster ?? 0}`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 154,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "near-dupes",
                            value: pipeline.near_dupes,
                            sub: "caught by SimHash"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 155,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "summarized",
                            value: pipeline.summarized
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 156,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "pending",
                            value: pipeline.pending
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 157,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "failed",
                            value: pipeline.failed
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 158,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 149,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 148,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Editorial quality",
                note: "does a cited source actually support the claim? judged by a different model from the one that wrote it",
                children: !grounding ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-[color:var(--color-ink-faint)]",
                    children: [
                        "Not measured yet — run ",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                            className: "mono",
                            children: "npm run eval:groundedness"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 168,
                            columnNumber: 36
                        }, this),
                        "."
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 167,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-2 gap-5 sm:grid-cols-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "fully supported",
                            value: pct(grounding.rate),
                            sub: `${grounding.supported}/${grounding.judged} claims`
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 172,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "partial",
                            value: grounding.partial,
                            sub: "gist right, detail off"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 174,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "unsupported",
                            value: grounding.unsupported,
                            sub: "not in cited source"
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 175,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Stat"], {
                            label: "judged by",
                            value: grounding.judgeModel.split("/")[0],
                            sub: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["timeAgo"])(grounding.measuredAt)
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 176,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 171,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 162,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Core Web Vitals",
                note: "real users, p75 by route group — field data, not a lab score",
                children: vitals.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-[color:var(--color-ink-faint)]",
                    children: "No field data yet."
                }, void 0, false, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 184,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "w-full text-[0.85rem]",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "mono text-left text-[color:var(--color-ink-faint)]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 font-normal",
                                        children: "route"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 189,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 font-normal",
                                        children: "metric"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 190,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 text-right font-normal",
                                        children: "p75"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 191,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: "pb-2 text-right font-normal",
                                        children: "samples"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 192,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/admin/page.tsx",
                                lineNumber: 188,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 187,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-[color:var(--color-rule)]",
                            children: vitals.map((v)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-1.5",
                                            children: v.path
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 198,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-1.5",
                                            children: v.metric
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 199,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: `mono py-1.5 text-right tabular-nums ${v.good ? "" : "signal"}`,
                                            children: v.metric === "CLS" ? (v.p75 / 1000).toFixed(3) : `${v.p75}ms`
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 200,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]",
                                            children: v.samples
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 203,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, `${v.path}-${v.metric}`, true, {
                                    fileName: "[project]/src/app/admin/page.tsx",
                                    lineNumber: 197,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 195,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 186,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 182,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                title: "Source health",
                note: "per-adapter, most recent fetch",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "w-full text-[0.85rem]",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                        className: "divide-y divide-[color:var(--color-rule)]",
                        children: status.sources.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: s.ok ? "" : "bg-[color:var(--color-signal-soft)]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "py-1.5 pr-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: s.ok ? "" : "signal",
                                                children: s.ok ? "●" : "▲"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 217,
                                                columnNumber: 19
                                            }, this),
                                            " ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "mono",
                                                children: s.source_id
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 218,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 216,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "mono py-1.5 text-right tabular-nums",
                                        children: s.items
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 220,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]",
                                        children: [
                                            "+",
                                            s.new_items
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 221,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "mono py-1.5 pl-3 text-[color:var(--color-ink-faint)]",
                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["timeAgo"])(s.at)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 222,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "mono py-1.5 pl-3 text-[color:var(--color-ink-faint)]",
                                        children: s.error ? s.error.slice(0, 60) : ""
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 223,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, s.source_id, true, {
                                fileName: "[project]/src/app/admin/page.tsx",
                                lineNumber: 215,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 213,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/admin/page.tsx",
                    lineNumber: 212,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 211,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-x-10 md:grid-cols-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                        title: "Model usage",
                        note: "tokens and failures by provider",
                        children: llm.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-[color:var(--color-ink-faint)]",
                            children: "No calls yet."
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 232,
                            columnNumber: 31
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            className: "w-full text-[0.85rem]",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                className: "divide-y divide-[color:var(--color-rule)]",
                                children: llm.map((m)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "mono py-1.5",
                                                children: m.model
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 237,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "mono py-1.5 text-right tabular-nums",
                                                children: m.calls
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 238,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: "mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]",
                                                children: [
                                                    (m.input_tokens / 1000).toFixed(1),
                                                    "k in / ",
                                                    (m.output_tokens / 1000).toFixed(1),
                                                    "k out"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 239,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                className: `mono py-1.5 text-right tabular-nums ${m.failures ? "signal" : "text-[color:var(--color-ink-faint)]"}`,
                                                children: [
                                                    m.failures,
                                                    " fail"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/admin/page.tsx",
                                                lineNumber: 242,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, m.model, true, {
                                        fileName: "[project]/src/app/admin/page.tsx",
                                        lineNumber: 236,
                                        columnNumber: 19
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/src/app/admin/page.tsx",
                                lineNumber: 234,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 233,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 231,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$admin$2f$Stat$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Panel"], {
                        title: "Recent ticks",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                            className: "space-y-1 text-[0.85rem]",
                            children: ticks.map((t)=>{
                                const c = t.counts ?? {};
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    className: "flex flex-wrap gap-x-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: t.ok ? "" : "signal",
                                            children: t.ok ? "●" : "▲"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 258,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mono text-[color:var(--color-ink-faint)]",
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["timeAgo"])(t.started_at)
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 259,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mono text-[color:var(--color-ink-faint)]",
                                            children: t.trigger
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 260,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mono text-[color:var(--color-ink-faint)]",
                                            children: [
                                                "+",
                                                c.collect?.inserted ?? 0,
                                                " new · ",
                                                c.cluster?.created ?? 0,
                                                " stories · ",
                                                c.summarize?.summarized ?? 0,
                                                " summarized",
                                                c.durationMs ? ` · ${(c.durationMs / 1000).toFixed(1)}s` : ""
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/admin/page.tsx",
                                            lineNumber: 261,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, t.id, true, {
                                    fileName: "[project]/src/app/admin/page.tsx",
                                    lineNumber: 257,
                                    columnNumber: 17
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/src/app/admin/page.tsx",
                            lineNumber: 253,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/admin/page.tsx",
                        lineNumber: 252,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/admin/page.tsx",
                lineNumber: 230,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/admin/page.tsx",
        lineNumber: 42,
        columnNumber: 5
    }, this);
}
}),"[project]/src/app/favicon.ico.mjs { IMAGE => \"[project]/src/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$favicon$2e$ico__$28$static__in__ecmascript$2c$__tag__client$29$__ = __turbopack_context__.i("[project]/src/app/favicon.ico (static in ecmascript, tag client)");
;
const __TURBOPACK__default__export__ = {
    src: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$favicon$2e$ico__$28$static__in__ecmascript$2c$__tag__client$29$__["default"],
    width: 48,
    height: 48
};
}),"[project]/src/components/admin/Stat.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Bars",
    ()=>Bars,
    "Panel",
    ()=>Panel,
    "Stat",
    ()=>Stat
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
;
function Stat({ label, value, sub }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "border-l border-[color:var(--color-rule-strong)] pl-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mono text-[color:var(--color-ink-faint)]",
                children: label
            }, void 0, false, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 4,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "display mt-0.5 text-2xl tabular-nums",
                children: value
            }, void 0, false, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 5,
                columnNumber: 7
            }, this),
            sub && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mono mt-0.5 text-[color:var(--color-ink-faint)]",
                children: sub
            }, void 0, false, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 6,
                columnNumber: 15
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/admin/Stat.tsx",
        lineNumber: 3,
        columnNumber: 5
    }, this);
}
function Panel({ title, note, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "rule mt-10 pt-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                className: "display text-lg",
                children: title
            }, void 0, false, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 14,
                columnNumber: 7
            }, this),
            note && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "mono mt-1 text-[color:var(--color-ink-faint)]",
                children: note
            }, void 0, false, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 15,
                columnNumber: 16
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4",
                children: children
            }, void 0, false, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 16,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/admin/Stat.tsx",
        lineNumber: 13,
        columnNumber: 5
    }, this);
}
function Bars({ rows, unit }) {
    const max = Math.max(1, ...rows.map((r)=>r.n));
    if (!rows.length) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        className: "text-[color:var(--color-ink-faint)]",
        children: "No data yet."
    }, void 0, false, {
        fileName: "[project]/src/components/admin/Stat.tsx",
        lineNumber: 23,
        columnNumber: 28
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
        className: "space-y-1.5",
        children: rows.map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                className: "grid grid-cols-[minmax(7rem,14rem)_1fr_3.5rem] items-center gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "truncate text-[0.9rem]",
                        children: r.label
                    }, void 0, false, {
                        fileName: "[project]/src/components/admin/Stat.tsx",
                        lineNumber: 28,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "h-2 bg-[color:var(--color-paper-sunk)]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "block h-2 bg-[color:var(--color-rule-strong)]",
                            style: {
                                width: `${r.n / max * 100}%`
                            }
                        }, void 0, false, {
                            fileName: "[project]/src/components/admin/Stat.tsx",
                            lineNumber: 30,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/admin/Stat.tsx",
                        lineNumber: 29,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "mono text-right tabular-nums",
                        children: [
                            r.n,
                            unit ?? ""
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/admin/Stat.tsx",
                        lineNumber: 32,
                        columnNumber: 11
                    }, this)
                ]
            }, r.label, true, {
                fileName: "[project]/src/components/admin/Stat.tsx",
                lineNumber: 27,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/src/components/admin/Stat.tsx",
        lineNumber: 25,
        columnNumber: 5
    }, this);
}
}),"[project]/src/lib/analytics.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getBreakdown",
    ()=>getBreakdown,
    "getDeadStories",
    ()=>getDeadStories,
    "getGroundedness",
    ()=>getGroundedness,
    "getLlmUsage",
    ()=>getLlmUsage,
    "getOutboundByPublisher",
    ()=>getOutboundByPublisher,
    "getOverview",
    ()=>getOverview,
    "getPipelineMetrics",
    ()=>getPipelineMetrics,
    "getRecentTicks",
    ()=>getRecentTicks,
    "getTopStoriesByEngagement",
    ()=>getTopStoriesByEngagement,
    "getTrafficByHour",
    ()=>getTrafficByHour,
    "getWebVitals",
    ()=>getWebVitals
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
;
async function getOverview(hours = 24) {
    const since = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`now() - ${`${hours} hours`}::interval`;
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    with live as (
      select * from events where ts > ${since} and is_bot = false
    ),
    session_spans as (
      select session_id,
             extract(epoch from (max(ts) - min(ts))) as span_sec,
             count(*) filter (where name = 'pageview')  as views
        from live group by session_id
    )
    select
      (select count(distinct visitor_id) from live)                                      as visitors,
      (select count(distinct session_id) from live)                                      as sessions,
      (select count(*) from live where name = 'pageview')                                as pageviews,
      (select count(*) from live where name = 'story_open')                              as story_opens,
      (select count(*) from live where name = 'source_click')                            as source_clicks,
      coalesce((select avg(span_sec) from session_spans), 0)                             as avg_session_sec,
      coalesce((select percentile_cont(0.5) within group (order by value)
                  from live where name = 'dwell' and value is not null), 0)              as median_dwell_ms,
      coalesce((select count(*)::float / nullif(count(*) over (), 0)
                  from session_spans where views <= 1 limit 1), 0)                       as bounce_raw,
      (select count(*) from session_spans)                                               as session_total,
      (select count(*) from session_spans where views <= 1)                              as single_view_sessions,
      (select count(distinct session_id) from live where ts > now() - interval '5 minutes') as active_now,
      (select count(*) from events where ts > ${since})                                  as all_events,
      (select count(*) from events where ts > ${since} and is_bot = true)                as bot_events
  `;
    // Returning = a visitor seen before this window as well.
    const [ret] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    with current_visitors as (
      select distinct visitor_id from events where ts > ${since} and is_bot = false
    )
    select
      (select count(*) from current_visitors) as total,
      (select count(*) from current_visitors c
        where exists (select 1 from events e
                       where e.visitor_id = c.visitor_id and e.ts <= ${since} and e.is_bot = false)) as returning
  `;
    const sessionTotal = Number(row.session_total) || 0;
    return {
        visitors: Number(row.visitors),
        sessions: Number(row.sessions),
        pageviews: Number(row.pageviews),
        storyOpens: Number(row.story_opens),
        sourceClicks: Number(row.source_clicks),
        avgSessionSec: Math.round(Number(row.avg_session_sec)),
        medianDwellSec: Math.round(Number(row.median_dwell_ms) / 1000),
        bounceRate: sessionTotal ? Number(row.single_view_sessions) / sessionTotal : 0,
        returningPct: Number(ret.total) ? Number(ret.returning) / Number(ret.total) : 0,
        activeNow: Number(row.active_now),
        botShare: Number(row.all_events) ? Number(row.bot_events) / Number(row.all_events) : 0
    };
}
async function getTopStoriesByEngagement(hours = 24, limit = 15) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select e.story_id,
           s.headline, s.slug, s.source_count,
           count(*) filter (where e.name = 'story_open')                       ::int as opens,
           coalesce(percentile_cont(0.5) within group (
             order by e.value) filter (where e.name = 'dwell'), 0)::int / 1000  as median_dwell_sec,
           count(*) filter (where e.name = 'source_click')                     ::int as source_clicks
      from events e join stories s on s.id = e.story_id
     where e.ts > now() - ${`${hours} hours`}::interval and e.is_bot = false
     group by e.story_id, s.headline, s.slug, s.source_count
     having count(*) filter (where e.name = 'story_open') > 0
     order by opens desc, median_dwell_sec desc
     limit ${limit}
  `;
}
async function getOutboundByPublisher(hours = 24, limit = 15) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select coalesce(target, 'unknown') as publisher, count(*)::int as clicks
      from events
     where name = 'source_click' and is_bot = false
       and ts > now() - ${`${hours} hours`}::interval
     group by 1 order by 2 desc limit ${limit}
  `;
}
async function getTrafficByHour(hours = 24) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select date_trunc('hour', ts) as hour,
           count(*) filter (where name = 'pageview')::int as pageviews,
           count(distinct visitor_id)::int                as visitors
      from events
     where ts > now() - ${`${hours} hours`}::interval and is_bot = false
     group by 1 order by 1
  `;
}
async function getBreakdown(field, hours = 24, limit = 8) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select coalesce(${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"])(field)}, 'direct')::text as label, count(distinct session_id)::int as n
      from events
     where ts > now() - ${`${hours} hours`}::interval and is_bot = false
     group by 1 order by 2 desc limit ${limit}
  `;
}
async function getDeadStories(limit = 8) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select s.headline, s.slug, s.source_count, s.last_article_at
      from stories s
     where s.last_article_at > now() - interval '24 hours'
       and s.headline is not null
       and not exists (select 1 from events e
                        where e.story_id = s.id and e.name = 'story_open' and e.is_bot = false)
     order by s.source_count desc, s.last_article_at desc
     limit ${limit}
  `;
}
async function getPipelineMetrics(hours = 24) {
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select
      (select count(*) from articles where fetched_at > now() - ${`${hours} hours`}::interval)::int as ingested,
      (select count(*) from articles where dup_of is not null)::int                                 as near_dupes,
      (select count(*) from stories where last_article_at > now() - ${`${hours} hours`}::interval)::int as stories,
      (select count(*) from stories where article_count > 1
         and last_article_at > now() - ${`${hours} hours`}::interval)::int                          as multi_source,
      (select round(avg(article_count)::numeric, 2) from stories
        where last_article_at > now() - ${`${hours} hours`}::interval)                              as avg_cluster,
      (select max(article_count) from stories
        where last_article_at > now() - ${`${hours} hours`}::interval)                              as max_cluster,
      (select count(*) from stories where status = 'summarized')::int                               as summarized,
      (select count(*) from stories where status = 'pending')::int                                  as pending,
      (select count(*) from stories where status = 'failed')::int                                   as failed
  `;
    return row;
}
async function getLlmUsage(hours = 24) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select model,
           count(*) filter (where ok)::int          as calls,
           coalesce(sum(input_tokens), 0)::int      as input_tokens,
           coalesce(sum(output_tokens), 0)::int     as output_tokens,
           coalesce(sum(cost_usd), 0)::text         as cost_usd,
           count(*) filter (where not ok)::int      as failures
      from llm_calls
     where ts > now() - ${`${hours} hours`}::interval
     group by model order by calls desc
  `;
}
async function getGroundedness() {
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`select v from kv where k = 'groundedness'`;
    return row?.v ?? null;
}
/**
 * Core Web Vitals at p75 — the percentile the thresholds are defined against,
 * grouped by route template so a regression in one page type is visible
 * instead of averaged away across hundreds of story URLs.
 */ const CWV_GOOD = {
    LCP: 2500,
    INP: 200,
    CLS: 100,
    TTFB: 800,
    FCP: 1800
};
async function getWebVitals(hours = 24) {
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select path,
           target                                                        as metric,
           percentile_cont(0.75) within group (order by value)::int      as p75,
           count(*)::int                                                 as samples
      from events
     where name = 'web_vital' and is_bot = false and value is not null
       and ts > now() - ${`${hours} hours`}::interval
     group by path, target
     having count(*) >= 3
     order by path, target
  `;
    return rows.map((r)=>({
            ...r,
            good: r.p75 <= (CWV_GOOD[r.metric] ?? Infinity)
        }));
}
async function getRecentTicks(limit = 12) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select id, started_at, finished_at, ok, trigger, counts
      from pipeline_runs where stage = 'tick'
     order by started_at desc limit ${limit}
  `;
}
}),"[project]/src/lib/db.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "fromVector",
    ()=>fromVector,
    "sql",
    ()=>sql,
    "toVector",
    ()=>toVector
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$postgres$2f$src$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/postgres/src/index.js [app-rsc] (ecmascript) <locals>");
;
const connectionString = process.env.DATABASE_URL ?? "postgres://localhost:5432/wire_dev";
const sql = /*TURBOPACK member replacement*/ __turbopack_context__.g.__wire_sql ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$postgres$2f$src$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["default"])(connectionString, {
    max: Number(process.env.PG_POOL_MAX ?? 5),
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    ssl: connectionString.includes("localhost") ? false : "require"
});
if ("TURBOPACK compile-time truthy", 1) /*TURBOPACK member replacement*/ __turbopack_context__.g.__wire_sql = sql;
const toVector = (v)=>`[${v.map((x)=>x.toFixed(6)).join(",")}]`;
const fromVector = (v)=>Array.isArray(v) ? v : v.slice(1, -1).split(",").map(Number);
}),"[project]/src/lib/embed/index.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "EMBED_DIM",
    ()=>EMBED_DIM,
    "EmbedRateLimited",
    ()=>EmbedRateLimited,
    "cosine",
    ()=>cosine,
    "geminiEmbedder",
    ()=>geminiEmbedder,
    "getEmbedder",
    ()=>getEmbedder,
    "lexicalEmbedder",
    ()=>lexicalEmbedder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/simhash.ts [app-rsc] (ecmascript)");
;
const EMBED_DIM = 1024;
// ── Lexical fallback ──────────────────────────────────────────────────────
// A deterministic hashed bag-of-bigrams, L2-normalised. No model, no network,
// no key — so clustering always works, including in CI and on a cold box.
// It handles shared-vocabulary coverage well and paraphrase poorly, which is
// exactly why a real model takes over when one is configured.
const FNV_OFFSET = 2166136261;
function hash32(s) {
    let h = FNV_OFFSET;
    for(let i = 0; i < s.length; i++){
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
const lexicalEmbedder = {
    id: "lexical-hash-v1",
    dim: EMBED_DIM,
    // Chosen by sweeping both thresholds against 74 hand-labelled pairs
    // (npm run eval:clustering), not by eye. At this operating point:
    // precision 0.93, recall 0.65, F1 0.77. Higher-F1 points exist at looser
    // similarity, but they cost precision, and the costs are asymmetric: a
    // wrong merge is a visible editorial error on the front page, a missed
    // merge is only a duplicate card.
    thresholds: {
        minSimilarity: 0.22,
        minEntityOverlap: 0.2
    },
    async embed (texts) {
        return texts.map((text)=>{
            const tokens = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["tokenize"])(text);
            const vec = new Float64Array(EMBED_DIM);
            if (!tokens.length) return Array.from(vec);
            const push = (term, weight)=>{
                const h = hash32(term);
                const idx = h % EMBED_DIM;
                // Sign from a different bit range, so collisions cancel rather than pile up.
                const sign = h >>> 16 & 1 ? 1 : -1;
                vec[idx] += sign * weight;
            };
            const seen = new Map();
            for (const t of tokens)seen.set(t, (seen.get(t) ?? 0) + 1);
            for (const [term, tf] of seen){
                // Sublinear tf, the standard damping for repeated terms.
                push(term, 1 + Math.log(tf));
            }
            for(let i = 0; i < tokens.length - 1; i++){
                push(`${tokens[i]}~${tokens[i + 1]}`, 1.5); // order matters more than counts
            }
            let norm = 0;
            for (const v of vec)norm += v * v;
            norm = Math.sqrt(norm) || 1;
            return Array.from(vec, (v)=>v / norm);
        });
    }
};
// ── Gemini ────────────────────────────────────────────────────────────────
// gemini-embedding-001 at 1024 dims (Matryoshka truncation), taskType
// CLUSTERING — which is literally the job here, and is a different objective
// from the retrieval-tuned default.
const GEMINI_EMBED_MODEL = process.env.GEMINI_EMBED_MODEL ?? "gemini-embedding-001";
/**
 * Batch size is 5 by measurement, not by preference.
 *
 * The free tier enforces a recovering per-minute quota: batches of 20 and
 * even single requests in quick succession return 429, batches of 5 with
 * pacing succeed. The 429 body carries a `retryDelay`, so we obey the
 * server's own hint instead of inventing a backoff curve.
 */ const GEMINI_EMBED_BATCH = Number(process.env.GEMINI_EMBED_BATCH ?? 5);
const GEMINI_EMBED_PACE_MS = Number(process.env.GEMINI_EMBED_PACE_MS ?? 900);
class EmbedRateLimited extends Error {
    retryAfterMs;
    constructor(retryAfterMs){
        super(`embedding provider rate-limited; retry in ${Math.round(retryAfterMs / 1000)}s`), this.retryAfterMs = retryAfterMs;
        this.name = "EmbedRateLimited";
    }
}
const sleep = (ms)=>new Promise((r)=>setTimeout(r, ms));
/** Google returns `retryDelay: "27s"` inside error.details. */ function parseRetryDelay(body) {
    try {
        const j = JSON.parse(body);
        for (const d of j?.error?.details ?? []){
            const m = String(d.retryDelay ?? "").match(/^(\d+(?:\.\d+)?)s$/);
            if (m) return Math.ceil(parseFloat(m[1]) * 1000);
        }
    } catch  {}
    return null;
}
async function geminiEmbed(texts) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY not set");
    const out = [];
    for(let i = 0; i < texts.length; i += GEMINI_EMBED_BATCH){
        const batch = texts.slice(i, i + GEMINI_EMBED_BATCH);
        let attempt = 0;
        for(;;){
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_EMBED_MODEL}:batchEmbedContents?key=${key}`, {
                method: "POST",
                headers: {
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    requests: batch.map((t)=>({
                            model: `models/${GEMINI_EMBED_MODEL}`,
                            content: {
                                parts: [
                                    {
                                        text: t.slice(0, 8000) || " "
                                    }
                                ]
                            },
                            taskType: "CLUSTERING",
                            outputDimensionality: EMBED_DIM
                        }))
                }),
                signal: AbortSignal.timeout(45_000)
            });
            if (res.status === 429) {
                const body = await res.text();
                const wait = parseRetryDelay(body) ?? 20_000;
                // Two waits is already most of a tick; hand the rest to the next one
                // rather than blocking. The pipeline is resumable by design.
                if (++attempt > 2) throw new EmbedRateLimited(wait);
                await sleep(Math.min(wait, 30_000));
                continue;
            }
            if (!res.ok) throw new Error(`gemini embed HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);
            const json = await res.json();
            // Truncated Matryoshka vectors are no longer unit length; cosine needs
            // renormalising or every downstream threshold shifts.
            out.push(...json.embeddings.map((e)=>normalize(e.values)));
            break;
        }
        if (i + GEMINI_EMBED_BATCH < texts.length) await sleep(GEMINI_EMBED_PACE_MS);
    }
    return out;
}
function normalize(v) {
    let n = 0;
    for (const x of v)n += x * x;
    n = Math.sqrt(n) || 1;
    return v.map((x)=>x / n);
}
const geminiEmbedder = {
    id: "gemini-embedding-001",
    dim: EMBED_DIM,
    // Swept against the same 74 hand-labelled pairs as the lexical embedder
    // (npm run eval:clustering): precision 1.000, recall 0.775, F1 0.873,
    // versus 0.929 / 0.650 / 0.765 for the lexical hash.
    //
    // The entity guard is near-free here: at sim 0.93, thresholds of 0.00,
    // 0.10 and 0.15 score identically, so it is kept as insurance against the
    // "same template, different company" case these pairs may not cover —
    // it simply stops carrying the decision the way it did for the hash.
    //
    // 0.93 sits just before a cliff: 0.94 holds precision but drops recall
    // 0.775 -> 0.525. The cliff costs recall, not precision, which is the
    // right way round for a news front page.
    thresholds: {
        minSimilarity: 0.93,
        minEntityOverlap: 0.15
    },
    embed: geminiEmbed
};
function getEmbedder() {
    if (process.env.EMBEDDER === "lexical") return lexicalEmbedder;
    if (process.env.GEMINI_API_KEY) return geminiEmbedder;
    return lexicalEmbedder;
}
function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for(let i = 0; i < a.length; i++){
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
}),"[project]/src/lib/format.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "clockTime",
    ()=>clockTime,
    "timeAgo",
    ()=>timeAgo,
    "topicSlug",
    ()=>topicSlug
]);
function timeAgo(date) {
    if (!date) return "—";
    const d = typeof date === "string" ? new Date(date) : date;
    const mins = Math.floor((Date.now() - d.getTime()) / 60_000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return days === 1 ? "yesterday" : `${days}d ago`;
}
function clockTime(date) {
    if (!date) return "";
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
    });
}
const topicSlug = (t)=>t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}),"[project]/src/lib/ingest/adapters/rss.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "fetchRss",
    ()=>fetchRss
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$fast$2d$xml$2d$parser$2f$src$2f$xmlparser$2f$XMLParser$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__XMLParser$3e$__ = __turbopack_context__.i("[project]/node_modules/fast-xml-parser/src/xmlparser/XMLParser.js [app-rsc] (ecmascript) <export default as XMLParser>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/http.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/url.ts [app-rsc] (ecmascript)");
;
;
;
/** Reach into a parsed node without pretending to know more than the parser returned. */ const pick = (node, key)=>node && typeof node === "object" ? node[key] : undefined;
const parser = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$fast$2d$xml$2d$parser$2f$src$2f$xmlparser$2f$XMLParser$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__XMLParser$3e$__["XMLParser"]({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    trimValues: true
});
const asArray = (v)=>v === undefined ? [] : Array.isArray(v) ? v : [
        v
    ];
const text = (v)=>{
    if (v == null) return undefined;
    if (typeof v === "string") return v.trim() || undefined;
    if (typeof v === "object") {
        const o = v;
        const inner = o["#text"] ?? o["_"] ?? o["@_href"] ?? o["@_url"];
        return typeof inner === "string" ? inner.trim() || undefined : undefined;
    }
    return String(v);
};
const stripHtml = (html)=>html?.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
function parseDate(...candidates) {
    for (const c of candidates){
        const s = text(c);
        if (!s) continue;
        const d = new Date(s);
        if (!Number.isNaN(d.getTime())) return d;
    }
    return undefined;
}
function firstImage(entry, html) {
    const media = entry["media:content"] ?? entry["media:thumbnail"];
    const fromMedia = asArray(media)[0]?.["@_url"];
    if (typeof fromMedia === "string") return fromMedia;
    const enclosure = asArray(entry.enclosure)[0];
    const encUrl = enclosure?.["@_url"];
    if (typeof encUrl === "string" && /image|\.(jpg|jpeg|png|webp)/i.test(String(enclosure?.["@_type"] ?? encUrl))) {
        return encUrl;
    }
    return html?.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
}
async function fetchRss(source) {
    if (!source.url) throw new Error(`source ${source.id} has no url`);
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(source.url, {
        headers: {
            accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*"
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const doc = parser.parse(xml);
    const channel = pick(pick(doc, "rss"), "channel") ?? pick(doc, "rdf:RDF") ?? pick(doc, "feed") ?? {};
    const entries = [
        ...asArray(pick(channel, "item")),
        ...asArray(pick(channel, "entry")),
        ...asArray(pick(pick(doc, "feed"), "entry"))
    ];
    const items = [];
    for (const entry of entries){
        // Atom <link> is an attribute; RSS <link> is text.
        const linkCandidates = asArray(entry.link);
        const alternate = linkCandidates.find((l)=>{
            if (typeof l !== "object" || l === null) return false;
            const rel = l["@_rel"];
            return rel === "alternate" || rel === undefined;
        });
        const url = text(alternate) ?? text(linkCandidates[0]) ?? text(entry.guid) ?? text(entry.id);
        if (!url || !/^https?:/i.test(url)) continue;
        const bodyHtml = text(entry["content:encoded"]) ?? text(entry.content) ?? text(entry.description) ?? text(entry.summary);
        items.push({
            sourceId: source.id,
            kind: "article",
            url,
            title: stripHtml(text(entry.title)) || undefined,
            lede: stripHtml(bodyHtml)?.slice(0, 600),
            author: text(entry["dc:creator"]) ?? // Atom nests the name; RSS puts it inline.
            text(pick(entry, "author") && pick(pick(entry, "author"), "name") ? pick(pick(entry, "author"), "name") : entry.author) ?? undefined,
            publisher: source.name || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publisherFromUrl"])(url),
            imageUrl: firstImage(entry, bodyHtml),
            publishedAt: parseDate(entry.pubDate, entry.published, entry.updated, entry["dc:date"]),
            // X posts the reporter embedded in the piece. Free, credential-less
            // discovery of the posts that are actually part of the story.
            raw: {
                feed: source.id,
                xPosts: bodyHtml ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["extractXPostUrls"])(bodyHtml) : []
            }
        });
    }
    return items;
}
}),"[project]/src/lib/ingest/adapters/social.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "fetchGdelt",
    ()=>fetchGdelt,
    "fetchHackerNews",
    ()=>fetchHackerNews,
    "fetchReddit",
    ()=>fetchReddit
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/http.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/url.ts [app-rsc] (ecmascript)");
;
;
async function fetchHackerNews(source) {
    const since = Math.floor(Date.now() / 1000) - 24 * 3600;
    const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=created_at_i>${since},points>30&hitsPerPage=100`;
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return (json.hits ?? []).filter((h)=>!!h.url && /^https?:/.test(h.url)).map((h)=>({
            sourceId: source.id,
            kind: "article",
            url: h.url,
            title: h.title,
            lede: undefined,
            publisher: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publisherFromUrl"])(h.url),
            publishedAt: h.created_at_i ? new Date(h.created_at_i * 1000) : undefined,
            social: {
                hnPoints: h.points ?? 0,
                hnComments: h.num_comments ?? 0,
                hnId: h.objectID ?? ""
            },
            raw: {
                hn: true
            }
        }));
}
async function fetchReddit(source) {
    const sub = source.config?.subreddit ?? "technology";
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(`https://www.reddit.com/r/${sub}/hot.json?limit=50`, {
        headers: {
            accept: "application/json"
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return (json.data?.children ?? []).map((c)=>c.data).filter((d)=>!!d && !d.is_self && !!d.url && /^https?:/.test(d.url) && !/redd\.it|reddit\.com/.test(d.url)).filter((d)=>(d.score ?? 0) >= 50).map((d)=>({
            sourceId: source.id,
            kind: "article",
            url: d.url,
            title: d.title,
            publisher: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publisherFromUrl"])(d.url),
            publishedAt: d.created_utc ? new Date(d.created_utc * 1000) : undefined,
            social: {
                redditScore: d.score ?? 0,
                redditComments: d.num_comments ?? 0
            },
            raw: {
                subreddit: sub
            }
        }));
}
async function fetchGdelt(source) {
    const query = source.config?.query ?? '(artificial intelligence OR semiconductor OR "tech layoffs" OR OpenAI OR Anthropic OR Nvidia) sourcelang:english';
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}` + `&mode=ArtList&maxrecords=75&timespan=2h&format=json&sort=datedesc`;
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(url, {
        headers: {
            accept: "application/json"
        },
        timeoutMs: 10_000,
        retries: 0
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.text();
    if (!body.trim().startsWith("{")) throw new Error(`non-JSON: ${body.slice(0, 60)}`);
    const json = JSON.parse(body);
    return (json.articles ?? []).filter((a)=>!!a.url && /^https?:/.test(a.url)).map((a)=>({
            sourceId: source.id,
            kind: "article",
            url: a.url,
            title: a.title,
            publisher: a.domain ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publisherFromUrl"])(a.url),
            imageUrl: a.socialimage || undefined,
            publishedAt: parseGdeltDate(a.seendate),
            lang: a.language?.toLowerCase() ?? "english",
            raw: {
                gdelt: true,
                domain: a.domain ?? null
            }
        }));
}
/** GDELT stamps are `YYYYMMDDTHHMMSSZ`, which `new Date()` misparses. */ function parseGdeltDate(s) {
    if (!s) return undefined;
    const m = s.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
    if (!m) {
        const d = new Date(s);
        return Number.isNaN(d.getTime()) ? undefined : d;
    }
    const [, y, mo, d, h, mi, sec] = m;
    return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +sec));
}
}),"[project]/src/lib/ingest/adapters/x.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "X_SOURCE",
    ()=>X_SOURCE,
    "fetchEmbeddedPosts",
    ()=>fetchEmbeddedPosts,
    "fetchViaSyndication",
    ()=>fetchViaSyndication,
    "fetchViaTwitterApiIo",
    ()=>fetchViaTwitterApiIo,
    "hydrateViaOEmbed",
    ()=>hydrateViaOEmbed
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/http.ts [app-rsc] (ecmascript)");
;
async function hydrateViaOEmbed(ref) {
    const endpoint = `https://publish.twitter.com/oembed?url=${encodeURIComponent(ref.url)}&omit_script=1&dnt=true&hide_thread=true`;
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(endpoint, {
        headers: {
            accept: "application/json"
        },
        retries: 1
    });
    if (!res.ok) return null;
    const j = await res.json();
    const html = j.html ?? "";
    // The embed HTML is <blockquote><p>text</p>&mdash; Name (@handle) Date</blockquote>
    const inner = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
    const text = decodeEntities(inner.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    const dateStr = html.match(/\)\s*<a[^>]*>([^<]+)<\/a>/)?.[1];
    const published = dateStr ? new Date(dateStr) : undefined;
    if (!text) return null;
    return {
        sourceId: "x:chain",
        kind: "post",
        url: ref.url,
        title: text.slice(0, 180),
        lede: text,
        author: j.author_name ? `${j.author_name} (@${ref.handle})` : `@${ref.handle}`,
        publisher: "X",
        publishedAt: published && !Number.isNaN(published.getTime()) ? published : undefined,
        raw: {
            tier: "embedded-oembed",
            handle: ref.handle,
            postId: ref.id,
            citedBy: ref.citedBy,
            citedByTitle: ref.citedByTitle
        }
    };
}
async function fetchEmbeddedPosts(refs, limit = 40) {
    const t0 = Date.now();
    const slice = refs.slice(0, limit);
    const items = [];
    let failures = 0;
    // Small concurrency: polite to a public endpoint, fast enough for a tick.
    const CONCURRENCY = 4;
    for(let i = 0; i < slice.length; i += CONCURRENCY){
        const batch = slice.slice(i, i + CONCURRENCY);
        const settled = await Promise.allSettled(batch.map(hydrateViaOEmbed));
        for (const r of settled){
            if (r.status === "fulfilled" && r.value) items.push(r.value);
            else failures++;
        }
    }
    return {
        tier: "embedded-oembed",
        // Hydrating zero posts because there were none to hydrate is success.
        ok: slice.length === 0 || items.length > 0,
        items,
        latencyMs: Date.now() - t0,
        error: failures ? `${failures}/${slice.length} posts failed to hydrate` : undefined
    };
}
// ── Tier 1 (preferred when funded): third-party read API ──────────────────
const WATCHED_HANDLES = [
    "OpenAI",
    "AnthropicAI",
    "GoogleDeepMind",
    "sama",
    "demishassabis",
    "karpathy",
    "ylecun",
    "satyanadella",
    "elonmusk",
    "tim_cook",
    "verge",
    "TechCrunch",
    "arstechnica",
    "WIRED",
    "Techmeme",
    "emilychangtv",
    "reckless",
    "steph_palazzolo",
    "amir",
    "kateclarktweets"
];
async function fetchViaTwitterApiIo() {
    const t0 = Date.now();
    const key = process.env.TWITTERAPI_IO_KEY;
    if (!key) {
        // Unconfigured, not broken: this tier is optional by design.
        return {
            tier: "twitterapi.io",
            ok: true,
            skipped: true,
            items: [],
            latencyMs: 0
        };
    }
    const items = [];
    try {
        for (const handle of WATCHED_HANDLES){
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(`https://api.twitterapi.io/twitter/user/last_tweets?userName=${encodeURIComponent(handle)}&count=10`, {
                headers: {
                    "x-api-key": key,
                    accept: "application/json"
                },
                retries: 1
            });
            if (!res.ok) continue;
            const j = await res.json();
            const tweets = j.data?.tweets ?? j.tweets ?? [];
            for (const t of tweets){
                const text = t.text ?? t.full_text ?? "";
                if (!text) continue;
                items.push({
                    sourceId: "x:chain",
                    kind: "post",
                    url: t.url ?? `https://x.com/${handle}/status/${t.id}`,
                    title: text.slice(0, 180),
                    lede: text,
                    author: `${t.author?.name ?? handle} (@${handle})`,
                    publisher: "X",
                    publishedAt: t.createdAt ? new Date(t.createdAt) : undefined,
                    social: {
                        likes: t.likeCount ?? 0,
                        reposts: t.retweetCount ?? 0,
                        replies: t.replyCount ?? 0
                    },
                    raw: {
                        tier: "twitterapi.io",
                        handle,
                        postId: String(t.id ?? "")
                    }
                });
            }
        }
        return {
            tier: "twitterapi.io",
            ok: true,
            items,
            latencyMs: Date.now() - t0
        };
    } catch (e) {
        return {
            tier: "twitterapi.io",
            ok: false,
            items,
            latencyMs: Date.now() - t0,
            error: e.message
        };
    }
}
async function fetchViaSyndication(handle) {
    const t0 = Date.now();
    try {
        const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$http$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["politeFetch"])(`https://syndication.twitter.com/srv/timeline-profile/screen-name/${encodeURIComponent(handle)}`, {
            headers: {
                accept: "text/html"
            },
            retries: 0,
            timeoutMs: 8000
        });
        if (!res.ok) {
            return {
                tier: "syndication",
                ok: false,
                items: [],
                latencyMs: Date.now() - t0,
                error: `HTTP ${res.status}`
            };
        }
        const html = await res.text();
        const payload = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
        if (!payload) {
            return {
                tier: "syndication",
                ok: false,
                items: [],
                latencyMs: Date.now() - t0,
                error: "no embedded payload"
            };
        }
        const data = JSON.parse(payload);
        const entries = data?.props?.pageProps?.timeline?.entries ?? [];
        const items = entries.map((e)=>e?.content?.tweet).filter((t)=>!!t).map((t)=>({
                sourceId: "x:chain",
                kind: "post",
                url: `https://x.com/${handle}/status/${t.id_str}`,
                title: String(t.full_text ?? t.text ?? "").slice(0, 180),
                lede: String(t.full_text ?? t.text ?? ""),
                author: `${t.user?.name ?? handle} (@${handle})`,
                publisher: "X",
                publishedAt: t.created_at ? new Date(t.created_at) : undefined,
                raw: {
                    tier: "syndication",
                    handle,
                    postId: t.id_str
                }
            })).filter((i)=>i.lede);
        return {
            tier: "syndication",
            ok: items.length > 0,
            items,
            latencyMs: Date.now() - t0
        };
    } catch (e) {
        return {
            tier: "syndication",
            ok: false,
            items: [],
            latencyMs: Date.now() - t0,
            error: e.message
        };
    }
}
function decodeEntities(s) {
    return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&mdash;/g, "—").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, d)=>String.fromCodePoint(Number(d)));
}
const X_SOURCE = {
    id: "x:chain",
    kind: "x",
    name: "X"
};
}),"[project]/src/lib/ingest/entities.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "entityOverlap",
    ()=>entityOverlap,
    "extractEntities",
    ()=>extractEntities
]);
/**
 * Cheap named-entity extraction.
 *
 * Purpose is narrow: a *merge guard* for clustering. Two stories can be
 * textually near-identical ("X raises $500m at a $10b valuation") and still be
 * different events. Requiring entity overlap before merging stops the single
 * most embarrassing failure mode of a news aggregator.
 *
 * A model would do this better, but this runs on every article for free and
 * only needs to be right about proper nouns.
 */ const KNOWN = [
    "OpenAI",
    "Anthropic",
    "Google",
    "DeepMind",
    "Meta",
    "Microsoft",
    "Apple",
    "Amazon",
    "AWS",
    "Nvidia",
    "AMD",
    "Intel",
    "TSMC",
    "Samsung",
    "Tesla",
    "SpaceX",
    "xAI",
    "Mistral",
    "Cohere",
    "Hugging Face",
    "Databricks",
    "Salesforce",
    "Oracle",
    "IBM",
    "Qualcomm",
    "Broadcom",
    "ARM",
    "Netflix",
    "Uber",
    "Airbnb",
    "Stripe",
    "Coinbase",
    "Figma",
    "Canva",
    "Shopify",
    "TikTok",
    "ByteDance",
    "Alibaba",
    "Tencent",
    "Baidu",
    "DeepSeek",
    "Qwen",
    "Reddit",
    "Discord",
    "Spotify",
    "Snap",
    "Pinterest",
    "LinkedIn",
    "GitHub",
    "Claude",
    "ChatGPT",
    "Gemini",
    "Llama",
    "Copilot",
    "Sora",
    "Midjourney",
    "EU",
    "FTC",
    "SEC",
    "DOJ",
    "FCC",
    "Congress",
    "Senate",
    "Parliament",
    "China",
    "India",
    "Taiwan",
    "Ukraine",
    "Russia",
    "Japan",
    "Korea"
];
const KNOWN_LC = new Map(KNOWN.map((k)=>[
        k.toLowerCase(),
        k
    ]));
const LEADING_STOP = new Set(("the a an this that these those and or but if when while after before new " + "why how what who where report exclusive opinion analysis review update").split(" "));
function extractEntities(...parts) {
    const text = parts.filter(Boolean).join(" . ");
    if (!text) return [];
    const found = new Set();
    for (const [lc, canonical] of KNOWN_LC){
        const re = new RegExp(`\\b${lc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        if (re.test(text)) found.add(canonical);
    }
    // Capitalised runs: "Sam Altman", "European Commission".
    for (const m of text.matchAll(/\b([A-Z][\w'’&.-]*(?:\s+[A-Z][\w'’&.-]*){0,3})\b/g)){
        const phrase = m[1].trim();
        const first = phrase.split(/\s+/)[0].toLowerCase();
        if (LEADING_STOP.has(first)) continue;
        if (phrase.length < 3 || phrase.length > 48) continue;
        if (/^[A-Z]+$/.test(phrase) && phrase.length <= 2) continue;
        found.add(KNOWN_LC.get(phrase.toLowerCase()) ?? phrase);
    }
    // Money and scale figures distinguish otherwise identical funding stories.
    for (const m of text.matchAll(/\$\s?\d[\d.,]*\s?(?:billion|bn|million|m|trillion|tn)\b/gi)){
        found.add(m[0].replace(/\s+/g, "").toLowerCase());
    }
    return [
        ...found
    ].slice(0, 24);
}
function entityOverlap(a, b) {
    if (!a.length || !b.length) return 0;
    const A = new Set(a.map((s)=>s.toLowerCase()));
    const B = new Set(b.map((s)=>s.toLowerCase()));
    let inter = 0;
    for (const x of A)if (B.has(x)) inter++;
    return inter / Math.min(A.size, B.size);
}
}),"[project]/src/lib/ingest/http.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "politeFetch",
    ()=>politeFetch,
    "withBudget",
    ()=>withBudget
]);
const UA = "WireNewsBot/1.0 (+https://wire-news.vercel.app/about; news aggregator; respects robots.txt)";
async function politeFetch(url, opts = {}) {
    const { timeoutMs = 12_000, headers = {}, retries = 2 } = opts;
    let lastErr;
    for(let attempt = 0; attempt <= retries; attempt++){
        const ctrl = new AbortController();
        const timer = setTimeout(()=>ctrl.abort(), timeoutMs);
        try {
            const res = await fetch(url, {
                headers: {
                    "user-agent": UA,
                    accept: "*/*",
                    ...headers
                },
                signal: ctrl.signal,
                redirect: "follow"
            });
            clearTimeout(timer);
            // Retry only what can plausibly succeed next time.
            if (res.status >= 500 || res.status === 429) {
                if (attempt === retries) return res;
                await sleep(backoff(attempt));
                continue;
            }
            return res;
        } catch (err) {
            clearTimeout(timer);
            lastErr = err;
            if (attempt === retries) throw err;
            await sleep(backoff(attempt));
        }
    }
    throw lastErr;
}
const backoff = (attempt)=>400 * 2 ** attempt + Math.random() * 300;
const sleep = (ms)=>new Promise((r)=>setTimeout(r, ms));
async function withBudget(label, ms, work) {
    let timer;
    const guard = new Promise((_, reject)=>{
        timer = setTimeout(()=>reject(new Error(`${label} exceeded ${ms}ms budget`)), ms);
    });
    try {
        return await Promise.race([
            work,
            guard
        ]);
    } finally{
        clearTimeout(timer);
    }
}
}),"[project]/src/lib/ingest/simhash.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "fromSigned64",
    ()=>fromSigned64,
    "hammingDistance",
    ()=>hammingDistance,
    "simhash",
    ()=>simhash,
    "toSigned64",
    ()=>toSigned64,
    "tokenize",
    ()=>tokenize
]);
/**
 * 64-bit SimHash over word shingles.
 *
 * Layer 2 of dedup: catches wire-service syndication, where a dozen outlets
 * publish near-identical AP/Reuters copy under different URLs. Benchmarks
 * (RETSim; the 2025 paywalled-news near-dup study) consistently find
 * SimHash/MinHash strongest on exactly this near-identical case and weakest on
 * paraphrase — which is why layer 3 is embeddings rather than a bigger hash.
 */ const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK64 = (1n << 64n) - 1n;
function fnv1a64(s) {
    let h = FNV_OFFSET;
    for(let i = 0; i < s.length; i++){
        h ^= BigInt(s.charCodeAt(i));
        h = h * FNV_PRIME & MASK64;
    }
    return h;
}
const STOP = new Set(("a an the and or but if of to in on at by for with from as is are was were be been it its this that " + "will would can could has have had not no new says said after over into about more than").split(" "));
function tokenize(text) {
    return text.toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((t)=>t.length > 2 && !STOP.has(t));
}
function simhash(text) {
    const tokens = tokenize(text);
    if (tokens.length === 0) return 0n;
    // Bigram shingles preserve word order, which unigrams throw away.
    const shingles = tokens.length > 1 ? tokens.slice(0, -1).map((t, i)=>`${t} ${tokens[i + 1]}`) : tokens;
    const weights = new Map();
    for (const s of shingles)weights.set(s, (weights.get(s) ?? 0) + 1);
    const v = new Array(64).fill(0);
    for (const [shingle, w] of weights){
        const h = fnv1a64(shingle);
        for(let bit = 0; bit < 64; bit++){
            v[bit] += (h >> BigInt(bit) & 1n) === 1n ? w : -w;
        }
    }
    let out = 0n;
    for(let bit = 0; bit < 64; bit++)if (v[bit] > 0) out |= 1n << BigInt(bit);
    return out;
}
function hammingDistance(a, b) {
    let x = a ^ b;
    let count = 0;
    while(x){
        x &= x - 1n;
        count++;
    }
    return count;
}
const toSigned64 = (v)=>BigInt.asIntN(64, v);
const fromSigned64 = (v)=>BigInt.asUintN(64, BigInt(v));
}),"[project]/src/lib/ingest/url.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "canonicalizeUrl",
    ()=>canonicalizeUrl,
    "extractXPostUrls",
    ()=>extractXPostUrls,
    "publisherFromUrl",
    ()=>publisherFromUrl,
    "urlHash",
    ()=>urlHash
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
/** Params that identify a campaign, not a document. */ const TRACKING = [
    /^utm_/i,
    /^ga_/i,
    /^mc_/i,
    /^pk_/i,
    /^hsa_/i,
    /^vero_/i,
    /^(fbclid|gclid|dclid|gbraid|wbraid|msclkid|igshid|twclid|yclid|ttclid)$/i,
    /^(ref|ref_src|ref_url|referrer|source|src|cmpid|campaign_id|sh|si)$/i,
    /^(ito|at_medium|at_campaign|at_custom\d|ncid|smid|partner|spm|sref)$/i,
    /^(__twitter_impression|guccounter|guce_referrer(_sig)?|_ga)$/i
];
const AMP_PATH = /(^|\/)amp(\/|$)|\.amp$|\/amp\.html$/i;
function canonicalizeUrl(input) {
    let u;
    try {
        u = new URL(input.trim());
    } catch  {
        return input.trim();
    }
    u.protocol = "https:";
    u.hash = "";
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, "");
    // Google News and other interstitials wrap the real URL in a param.
    for (const key of [
        "url",
        "u",
        "q",
        "target"
    ]){
        const wrapped = u.searchParams.get(key);
        if (wrapped?.startsWith("http") && /news\.google|redirect|outbound/i.test(u.hostname)) {
            return canonicalizeUrl(wrapped);
        }
    }
    // Google AMP cache: cdn.ampproject.org/c/s/<real-host>/<path>
    if (u.hostname.endsWith("cdn.ampproject.org")) {
        const m = u.pathname.match(/^\/[cv]\/(?:s\/)?(.+)$/);
        if (m) return canonicalizeUrl(`https://${m[1]}`);
    }
    if (u.hostname.startsWith("amp.")) u.hostname = u.hostname.slice(4);
    if (AMP_PATH.test(u.pathname)) {
        u.pathname = u.pathname.replace(AMP_PATH, "/").replace(/\/{2,}/g, "/");
    }
    for (const key of [
        ...u.searchParams.keys()
    ]){
        if (TRACKING.some((re)=>re.test(key))) u.searchParams.delete(key);
    }
    u.searchParams.sort();
    if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "");
    return u.toString().replace(/\?$/, "");
}
const urlHash = (canonical)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])("sha256").update(canonical).digest("hex");
function publisherFromUrl(input) {
    try {
        const h = new URL(input).hostname.replace(/^www\./, "");
        return h.replace(/\.(com|org|net|co\.uk|io|ai|news|co)$/, "");
    } catch  {
        return "unknown";
    }
}
/** X/Twitter post URLs embedded or quoted inside article HTML. */ const X_POST = /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{10,25})/gi;
function extractXPostUrls(html) {
    const seen = new Map();
    for (const m of html.matchAll(X_POST)){
        const [, handle, id] = m;
        if (handle.toLowerCase() === "i" || handle.toLowerCase() === "intent") continue;
        if (!seen.has(id)) seen.set(id, {
            handle,
            id,
            url: `https://x.com/${handle}/status/${id}`
        });
    }
    return [
        ...seen.values()
    ];
}
}),"[project]/src/lib/llm/index.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Provider-agnostic structured generation.
 *
 * Two providers behind one interface, tried in order. Summarization is the
 * only part of the pipeline that depends on a third party being up, so it is
 * also the only part with a failover: if Gemini rate-limits or errors, Groq
 * serves the same request against the same schema rather than the story
 * silently staying unsummarized.
 *
 * Both free tiers are generous enough for this workload, so the real currency
 * here is latency and rate limits, not dollars — which is why every call
 * records its provider, tokens and duration.
 */ __turbopack_context__.s([
    "geminiProvider",
    ()=>geminiProvider,
    "generateJson",
    ()=>generateJson,
    "groqProvider",
    ()=>groqProvider,
    "llmAvailable",
    ()=>llmAvailable
]);
/** Gemini wants OpenAPI-style upper-case type names and rejects extras. */ function toGeminiSchema(s) {
    const out = {
        type: s.type.toUpperCase()
    };
    if (s.description) out.description = s.description;
    if (s.enum) out.enum = s.enum;
    if (s.properties) {
        out.properties = Object.fromEntries(Object.entries(s.properties).map(([k, v])=>[
                k,
                toGeminiSchema(v)
            ]));
    }
    if (s.items) out.items = toGeminiSchema(s.items);
    if (s.required) out.required = s.required;
    return out;
}
// Benchmarked on a real 3-source summarization prompt, warm (scripts/probe-llm.mts):
//   groq gpt-oss-20b        1.1s   schema ok   ← primary
//   gemini flash-lite       2.6s   schema ok   ← fallback
//   gemini 3-flash-preview  3.2s   schema ok
//   groq gpt-oss-120b       6.6s   schema ok
//   gemini flash-latest    47-62s  schema ok   ← the obvious pick, and unusable
//   qwen3.8-27b             0.4s   fails JSON
// A tick has ~55s total for every stage, so latency is the binding constraint
// here, not quality-per-token: flash-latest alone would eat the whole budget.
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-flash-lite-latest";
const geminiProvider = {
    id: "gemini",
    model: GEMINI_MODEL,
    available: ()=>!!process.env.GEMINI_API_KEY,
    async generate (opts) {
        const t0 = Date.now();
        const key = process.env.GEMINI_API_KEY;
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`, {
            method: "POST",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [
                        {
                            text: opts.system
                        }
                    ]
                },
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                text: opts.prompt
                            }
                        ]
                    }
                ],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: toGeminiSchema(opts.schema),
                    maxOutputTokens: opts.maxTokens ?? 2000,
                    temperature: 0.2
                }
            }),
            signal: AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS ?? 30_000))
        });
        if (!res.ok) throw new Error(`gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
        const json = await res.json();
        const finish = json.candidates?.[0]?.finishReason;
        if (finish && finish !== "STOP") throw new Error(`gemini finishReason=${finish}`);
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error("gemini returned no content");
        return {
            data: JSON.parse(text),
            provider: "gemini",
            model: GEMINI_MODEL,
            inputTokens: json.usageMetadata?.promptTokenCount ?? 0,
            outputTokens: json.usageMetadata?.candidatesTokenCount ?? 0,
            latencyMs: Date.now() - t0
        };
    }
};
const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";
const groqProvider = {
    id: "groq",
    model: GROQ_MODEL,
    available: ()=>!!process.env.GROQ_API_KEY,
    async generate (opts) {
        const t0 = Date.now();
        // Groq's strict json_schema mode requires additionalProperties:false on
        // every object node and all keys listed in required.
        const strict = (s)=>{
            const copy = {
                ...s
            };
            if (copy.type === "object" && copy.properties) {
                copy.additionalProperties = false;
                copy.properties = Object.fromEntries(Object.entries(copy.properties).map(([k, v])=>[
                        k,
                        strict(v)
                    ]));
                copy.required = Object.keys(copy.properties);
            }
            if (copy.items) copy.items = strict(copy.items);
            return copy;
        };
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                "content-type": "application/json"
            },
            body: JSON.stringify({
                model: GROQ_MODEL,
                max_tokens: opts.maxTokens ?? 2000,
                temperature: 0.2,
                messages: [
                    {
                        role: "system",
                        content: opts.system
                    },
                    {
                        role: "user",
                        content: opts.prompt
                    }
                ],
                response_format: {
                    type: "json_schema",
                    json_schema: {
                        name: opts.schemaName,
                        strict: true,
                        schema: strict(opts.schema)
                    }
                }
            }),
            signal: AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS ?? 30_000))
        });
        if (!res.ok) throw new Error(`groq HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
        const json = await res.json();
        const text = json.choices?.[0]?.message?.content;
        if (!text) throw new Error("groq returned no content");
        return {
            data: JSON.parse(text),
            provider: "groq",
            model: GROQ_MODEL,
            inputTokens: json.usage?.prompt_tokens ?? 0,
            outputTokens: json.usage?.completion_tokens ?? 0,
            latencyMs: Date.now() - t0
        };
    }
};
function chain() {
    // Groq first on measured latency; Gemini is the failover when Groq
    // rate-limits, which on a free tier is the likeliest failure mode.
    const order = (process.env.LLM_PROVIDERS ?? "groq,gemini").split(",").map((s)=>s.trim());
    const all = {
        gemini: geminiProvider,
        groq: groqProvider
    };
    return order.map((id)=>all[id]).filter((p)=>!!p && p.available());
}
function llmAvailable() {
    return chain().length > 0;
}
async function generateJson(opts) {
    const providers = chain();
    if (!providers.length) throw new Error("no LLM provider configured");
    const errors = [];
    // Two passes. Rate limits and 503s are both transient and both common on
    // free tiers, and they can land on every provider at once — a single pass
    // turns a two-second blip into a story that never gets summarized.
    for(let pass = 0; pass < 2; pass++){
        for (const p of providers){
            try {
                return await p.generate(opts);
            } catch (err) {
                errors.push(`${p.id}: ${err.message.slice(0, 120)}`);
            }
        }
        if (pass === 0) await new Promise((r)=>setTimeout(r, 1500));
    }
    throw new Error(`all providers failed — ${errors.join(" | ")}`);
}
}),"[project]/src/lib/pipeline/cluster.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "CLUSTER",
    ()=>CLUSTER,
    "clusterPending",
    ()=>clusterPending,
    "embedPending",
    ()=>embedPending,
    "thresholds",
    ()=>thresholds
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$embed$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/embed/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$entities$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/entities.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/simhash.ts [app-rsc] (ecmascript)");
;
;
;
;
const CLUSTER = {
    /** Hamming distance at or below which two articles are the same text. */ simhashMaxDistance: Number(process.env.SIMHASH_MAX_DISTANCE ?? 4),
    /** Only cluster against stories still live in this window. */ windowHours: Number(process.env.CLUSTER_WINDOW_HOURS ?? 48),
    /** Candidates pulled from pgvector before the entity guard is applied. */ candidates: 12
};
function thresholds() {
    const base = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$embed$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEmbedder"])().thresholds;
    return {
        minSimilarity: Number(process.env.CLUSTER_MIN_SIMILARITY ?? base.minSimilarity),
        minEntityOverlap: Number(process.env.CLUSTER_MIN_ENTITY_OVERLAP ?? base.minEntityOverlap)
    };
}
async function embedPending(limit = 300) {
    const embedder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$embed$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEmbedder"])();
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select id, title, lede, entities, simhash, published_at, source_id, publisher, kind
      from articles
     where state = 'new'
     order by coalesce(published_at, fetched_at) asc
     limit ${limit}
  `;
    if (!rows.length) return {
        embedded: 0,
        embedder: embedder.id
    };
    // Title carries most of the clustering signal; the lede disambiguates.
    const texts = rows.map((r)=>`${r.title ?? ""}\n\n${(r.lede ?? "").slice(0, 1200)}`.trim());
    // Embed in chunks and persist each chunk: if the provider rate-limits
    // part-way through, the work already done is kept and the remainder stays
    // queued as 'new' for the next tick.
    const CHUNK = 20;
    let embedded = 0;
    for(let i = 0; i < rows.length; i += CHUNK){
        const slice = rows.slice(i, i + CHUNK);
        let vectors;
        try {
            vectors = await embedder.embed(texts.slice(i, i + CHUNK));
        } catch (err) {
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$embed$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EmbedRateLimited"]) break;
            throw err;
        }
        for(let k = 0; k < slice.length; k++){
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
        update articles
           set embedding = ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toVector"])(vectors[k])}::vector, state = 'embedded'
         where id = ${slice[k].id}
      `;
            embedded++;
        }
    }
    return {
        embedded,
        embedder: embedder.id
    };
}
async function clusterPending(limit = 300) {
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select id, title, lede, entities, simhash, published_at, source_id, publisher, kind,
           embedding::text as embedding
      from articles
     where state = 'embedded' and embedding is not null
     order by coalesce(published_at, fetched_at) asc
     limit ${limit}
  `;
    const result = {
        processed: 0,
        joined: 0,
        created: 0,
        nearDuplicates: 0
    };
    const { minSimilarity, minEntityOverlap } = thresholds();
    for (const article of rows){
        result.processed++;
        const vec = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromVector"])(article.embedding);
        // ── Layer 2: near-identical text (wire syndication) ──────────────────
        const nearDup = article.simhash ? await findNearDuplicate(article) : null;
        if (nearDup) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
        update articles
           set story_id = ${nearDup.story_id}, dup_of = ${nearDup.id}, state = 'clustered'
         where id = ${article.id}
      `;
            if (nearDup.story_id) await attachToStory(nearDup.story_id, article, vec, "new_source");
            result.nearDuplicates++;
            continue;
        }
        // ── Layer 3: semantic match against live story centroids ─────────────
        const candidates = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      select id,
             1 - (centroid <=> ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toVector"])(vec)}::vector) as sim,
             entities
        from stories
       where centroid is not null
         and last_article_at > now() - ${`${CLUSTER.windowHours} hours`}::interval
       order by centroid <=> ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toVector"])(vec)}::vector
       limit ${CLUSTER.candidates}
    `;
        let match;
        for (const c of candidates){
            if (c.sim < minSimilarity) break; // candidates are ordered by distance
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$entities$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["entityOverlap"])(article.entities, c.entities) < minEntityOverlap) continue;
            if (await passesLinkage(c.id, vec, minSimilarity)) {
                match = c;
                break;
            }
        }
        if (match) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`update articles set story_id = ${match.id}, state = 'clustered' where id = ${article.id}`;
            await attachToStory(match.id, article, vec, "new_source");
            result.joined++;
        } else {
            await createStory(article, vec);
            result.created++;
        }
    }
    return result;
}
/**
 * Average linkage with a minimum-link floor.
 *
 * Matching the centroid alone is not enough. Centroids drift: once a story has
 * absorbed a dozen articles about one company, its centroid becomes a generic
 * vector for that company and starts attracting every adjacent event. On the
 * first real run this merged three distinct Nvidia stories — the congressional
 * testimony, the CEO pay cut and the chip-ownership plan — into one 16-article
 * blob, because A~B and B~C each passed even though A~C never would.
 *
 * So a candidate must also look like the articles already in the story: close
 * to them on average, and not wildly far from any single one. That turns a
 * single-link chain into something closer to average linkage, which is what
 * stops the drift.
 */ async function passesLinkage(storyId, vec, minSimilarity) {
    const members = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select embedding::text as embedding
      from articles
     where story_id = ${storyId} and embedding is not null
     order by coalesce(published_at, fetched_at) desc
     limit 25
  `;
    if (!members.length) return true;
    const sims = members.map((m)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$embed$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cosine"])(vec, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromVector"])(m.embedding)));
    const mean = sims.reduce((a, b)=>a + b, 0) / sims.length;
    const min = Math.min(...sims);
    return mean >= minSimilarity && min >= minSimilarity * LINKAGE_MIN_RATIO;
}
/** How far the loosest member may fall below the join threshold. */ const LINKAGE_MIN_RATIO = Number(process.env.CLUSTER_LINKAGE_MIN_RATIO ?? 0.6);
async function findNearDuplicate(article) {
    const target = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromSigned64"])(article.simhash);
    // Compare only against the live window; SimHash is cheap but not free.
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select id, story_id, simhash
      from articles
     where simhash is not null
       and id <> ${article.id}
       and coalesce(published_at, fetched_at) > now() - ${`${CLUSTER.windowHours} hours`}::interval
     limit 4000
  `;
    for (const r of rows){
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["hammingDistance"])(target, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromSigned64"])(r.simhash)) <= CLUSTER.simhashMaxDistance) return r;
    }
    return null;
}
async function createStory(article, vec) {
    const slug = makeSlug(article.title ?? "untitled");
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    insert into stories (slug, headline, topic, entities, centroid,
                         article_count, source_count, first_seen_at, last_article_at, status)
    values (${slug}, ${article.title}, null, ${article.entities},
            ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toVector"])(vec)}::vector, 1, 1,
            ${article.published_at ?? new Date()}, ${article.published_at ?? new Date()}, 'pending')
    returning id
  `;
    const storyId = rows[0].id;
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`update articles set story_id = ${storyId}, state = 'clustered', is_seed = true where id = ${article.id}`;
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    insert into story_events (story_id, article_id, kind, at)
    values (${storyId}, ${article.id}, 'first_report', ${article.published_at ?? new Date()})
  `;
}
/**
 * Incremental centroid update, plus the timeline entry that powers the
 * "how this story developed" view.
 */ async function attachToStory(storyId, article, vec, kind) {
    const [story] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select centroid::text as centroid, article_count, entities from stories where id = ${storyId}
  `;
    if (!story) return;
    const n = story.article_count || 1;
    const centroid = story.centroid ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromVector"])(story.centroid) : vec;
    const updated = centroid.map((c, i)=>(c * n + vec[i]) / (n + 1));
    const mergedEntities = [
        ...new Set([
            ...story.entities,
            ...article.entities
        ])
    ].slice(0, 32);
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    update stories
       set centroid        = ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toVector"])(updated)}::vector,
           article_count   = (select count(*) from articles where story_id = ${storyId}),
           source_count    = (select count(distinct coalesce(publisher, source_id))
                                from articles where story_id = ${storyId}),
           entities        = ${mergedEntities},
           last_article_at = greatest(last_article_at, ${article.published_at ?? new Date()}),
           status          = case when status = 'summarized' then 'pending' else status end
     where id = ${storyId}
  `;
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    insert into story_events (story_id, article_id, kind, at)
    values (${storyId}, ${article.id}, ${kind}, ${article.published_at ?? new Date()})
  `;
}
function makeSlug(title) {
    const base = title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").trim().split(/\s+/).slice(0, 9).join("-").slice(0, 80);
    return `${base || "story"}-${Math.random().toString(36).slice(2, 7)}`;
}
}),"[project]/src/lib/pipeline/collect.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "collect",
    ()=>collect,
    "syncSources",
    ()=>syncSources
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sources$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/sources.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$rss$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/adapters/rss.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$social$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/adapters/social.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$x$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/adapters/x.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$entities$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/entities.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/simhash.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ingest/url.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
const MAX_AGE_HOURS = Number(process.env.MAX_ARTICLE_AGE_HOURS ?? 48);
const MAX_PER_SOURCE = Number(process.env.MAX_ITEMS_PER_SOURCE ?? 40);
async function syncSources() {
    const ids = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sources$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SOURCES"].map((s)=>s.id);
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`delete from sources where id <> all(${ids})`;
    for (const s of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sources$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SOURCES"]){
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      insert into sources (id, kind, name, url, weight, enabled, config)
      values (${s.id}, ${s.kind}, ${s.name}, ${s.url ?? null},
              ${s.weight ?? 1}, ${s.enabled ?? true}, ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json(s.config ?? {})})
      on conflict (id) do update
        set kind = excluded.kind, name = excluded.name, url = excluded.url,
            weight = excluded.weight, enabled = excluded.enabled, config = excluded.config
    `;
    }
}
function adapterFor(s) {
    switch(s.kind){
        case "rss":
        case "newsroom":
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$rss$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchRss"];
        case "hn":
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$social$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchHackerNews"];
        case "reddit":
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$social$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchReddit"];
        case "gdelt":
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$social$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchGdelt"];
        default:
            return async ()=>[];
    }
}
/** Drop stale and malformed items, cap volume per source. */ function normalize(items) {
    const cutoff = Date.now() - MAX_AGE_HOURS * 3600_000;
    const soon = Date.now() + 2 * 3600_000; // guard against bad future dates
    return items.filter((i)=>i.url && i.title && i.title.length > 12).filter((i)=>{
        const t = i.publishedAt?.getTime();
        if (t === undefined) return true; // undated: let clustering judge it
        return t >= cutoff && t <= soon;
    }).sort((a, b)=>(b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0)).slice(0, MAX_PER_SOURCE);
}
async function insertItems(items) {
    let inserted = 0;
    const ids = [];
    for (const item of items){
        const canonical = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["canonicalizeUrl"])(item.url);
        const hash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["urlHash"])(canonical);
        const hashText = `${item.title ?? ""} ${item.lede ?? ""}`.trim();
        const sh = hashText ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toSigned64"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$simhash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["simhash"])(hashText)) : null;
        const entities = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$entities$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["extractEntities"])(item.title, item.lede);
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      insert into articles (
        source_id, kind, url, canonical_url, url_hash, title, lede,
        author, publisher, image_url, lang, published_at,
        simhash, entities, social, raw, state
      ) values (
        ${item.sourceId}, ${item.kind}, ${item.url}, ${canonical}, ${hash},
        ${item.title ?? null}, ${item.lede ?? null}, ${item.author ?? null},
        ${item.publisher ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publisherFromUrl"])(item.url)}, ${item.imageUrl ?? null},
        ${item.lang ?? "en"}, ${item.publishedAt ?? null},
        ${sh !== null ? sh.toString() : null}, ${entities},
        ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json(item.social ?? {})}, ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json(item.raw ?? {})}, 'new'
      )
      on conflict (url_hash) do nothing
      returning id
    `;
        if (rows.length) {
            inserted++;
            ids.push(rows[0].id);
        }
    }
    return {
        inserted,
        ids,
        duplicates: items.length - inserted
    };
}
async function collect(trigger = "manual") {
    await syncSources();
    const run = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    insert into pipeline_runs (stage, trigger) values ('collect', ${trigger}) returning id
  `;
    const runId = run[0].id;
    const feeds = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sources$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SOURCES"].filter((s)=>s.enabled !== false && s.kind !== "x");
    const report = [];
    let fetched = 0;
    let inserted = 0;
    let duplicates = 0;
    const xRefs = [];
    // Sources are independent; fetch them together and never let one block the rest.
    const settled = await Promise.allSettled(feeds.map(async (s)=>{
        const t0 = Date.now();
        try {
            const raw = await adapterFor(s)(s);
            return {
                s,
                raw,
                ms: Date.now() - t0,
                error: undefined
            };
        } catch (e) {
            return {
                s,
                raw: [],
                ms: Date.now() - t0,
                error: e.message
            };
        }
    }));
    for (const r of settled){
        if (r.status !== "fulfilled") continue;
        const { s, raw, ms, error } = r.value;
        const items = normalize(raw);
        fetched += items.length;
        const res = await insertItems(items);
        inserted += res.inserted;
        duplicates += res.duplicates;
        // Harvest X posts the reporters themselves embedded.
        for (const item of items){
            const posts = item.raw?.xPosts ?? [];
            for (const p of posts)xRefs.push({
                ...p,
                citedByTitle: item.title
            });
        }
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      insert into source_health (source_id, ok, items, new_items, latency_ms, error)
      values (${s.id}, ${!error}, ${items.length}, ${res.inserted}, ${ms}, ${error ?? null})
    `;
        report.push({
            id: s.id,
            ok: !error,
            items: items.length,
            newItems: res.inserted,
            ms,
            error
        });
    }
    // ── X chain ────────────────────────────────────────────────────────────
    const xItems = [];
    const xHealth = [];
    const paid = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$x$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchViaTwitterApiIo"])();
    xHealth.push({
        tier: paid.tier,
        ok: paid.ok,
        skipped: paid.skipped,
        n: paid.items.length,
        ms: paid.latencyMs,
        error: paid.error
    });
    xItems.push(...paid.items);
    const unseen = await filterUnseenPosts(xRefs);
    const embedded = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$adapters$2f$x$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchEmbeddedPosts"])(unseen);
    xHealth.push({
        tier: embedded.tier,
        ok: embedded.ok,
        n: embedded.items.length,
        ms: embedded.latencyMs,
        error: embedded.error
    });
    // The chain is healthy when a tier ran without erroring. Finding no *new*
    // posts is the normal steady state once dedup is doing its job, and
    // reporting that as a failure makes the status page cry wolf.
    const xOk = xHealth.some((h)=>h.ok && !h.skipped);
    const xErrors = xHealth.filter((h)=>!h.ok).map((h)=>`${h.tier}: ${h.error ?? "no items"}`);
    xItems.push(...embedded.items);
    const xRes = await insertItems(xItems);
    inserted += xRes.inserted;
    const xMs = xHealth.reduce((a, h)=>a + h.ms, 0);
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    insert into source_health (source_id, ok, items, new_items, latency_ms, error)
    values ('x:chain', ${xOk}, ${xItems.length}, ${xRes.inserted}, ${xMs},
            ${xErrors.join("; ") || null})
  `;
    report.push({
        id: "x:chain",
        ok: xOk,
        items: xItems.length,
        newItems: xRes.inserted,
        ms: xMs,
        error: xErrors.join("; ") || undefined
    });
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    update pipeline_runs
       set finished_at = now(), ok = true,
           counts = ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json({
        fetched,
        inserted,
        duplicates,
        xPosts: xRes.inserted,
        tiers: xHealth
    })}
     where id = ${runId}
  `;
    return {
        fetched,
        inserted,
        duplicates,
        xPosts: xRes.inserted,
        sources: report
    };
}
/** Don't re-hydrate posts we already stored — oEmbed calls are the slow part. */ async function filterUnseenPosts(refs) {
    const unique = new Map(refs.map((r)=>[
            r.id,
            r
        ]));
    if (!unique.size) return [];
    const urls = [
        ...unique.values()
    ].map((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["urlHash"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["canonicalizeUrl"])(r.url)));
    const existing = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select url_hash from articles where url_hash in ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"])(urls)}
  `;
    const seen = new Set(existing.map((e)=>e.url_hash));
    return [
        ...unique.values()
    ].filter((r)=>!seen.has((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["urlHash"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ingest$2f$url$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["canonicalizeUrl"])(r.url))));
}
}),"[project]/src/lib/pipeline/summarize.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "TOPICS",
    ()=>TOPICS,
    "summarizePending",
    ()=>summarizePending
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/llm/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
;
;
const TOPICS = [
    "AI",
    "Chips & Hardware",
    "Policy & Regulation",
    "Security",
    "Business & Funding",
    "Consumer Tech",
    "Science",
    "Other"
];
/**
 * The output contract.
 *
 * `source_ids` on every bullet is the load-bearing field: it is what turns a
 * summary into something a reader can check. Bullets that come back without
 * a usable citation are dropped before render — the grounding rule is
 * enforced in code, not merely requested in the prompt.
 *
 * Expressed as plain JSON Schema so one definition drives both providers;
 * the LLM layer translates it to each dialect.
 */ const SUMMARY_SCHEMA = {
    type: "object",
    properties: {
        headline: {
            type: "string",
            description: "One synthesized headline under 90 characters. Not copied from any single source."
        },
        tldr: {
            type: "string",
            description: "At most two sentences: what happened and why it matters."
        },
        bullets: {
            type: "array",
            description: "Two to four bullets: what is new, why it matters, what is unresolved.",
            items: {
                type: "object",
                properties: {
                    text: {
                        type: "string",
                        description: "One specific, factual sentence."
                    },
                    source_ids: {
                        type: "array",
                        description: "Indices of sources supporting this exact claim. Never empty.",
                        items: {
                            type: "integer"
                        }
                    }
                },
                required: [
                    "text",
                    "source_ids"
                ]
            }
        },
        topic: {
            type: "string",
            enum: [
                ...TOPICS
            ]
        },
        contested: {
            type: "boolean",
            description: "True only if sources state materially conflicting facts."
        },
        disagreements: {
            type: "array",
            description: "Empty unless contested is true.",
            items: {
                type: "object",
                properties: {
                    claim: {
                        type: "string",
                        description: "The point sources disagree on."
                    },
                    positions: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                source_id: {
                                    type: "integer"
                                },
                                says: {
                                    type: "string",
                                    description: "What that source specifically claims."
                                }
                            },
                            required: [
                                "source_id",
                                "says"
                            ]
                        }
                    }
                },
                required: [
                    "claim",
                    "positions"
                ]
            }
        },
        contributions: {
            type: "array",
            description: "One entry per source: what it added that earlier ones did not.",
            items: {
                type: "object",
                properties: {
                    source_id: {
                        type: "integer"
                    },
                    added: {
                        type: "string",
                        description: "Six words or fewer."
                    }
                },
                required: [
                    "source_id",
                    "added"
                ]
            }
        }
    },
    required: [
        "headline",
        "tldr",
        "bullets",
        "topic",
        "contested",
        "disagreements",
        "contributions"
    ]
};
const SYSTEM = `You are a wire editor. You merge several outlets' coverage of one event into a single clear account.

Rules, in order of importance:
1. Never state anything that is not supported by the supplied sources. No outside knowledge, no inference presented as fact.
2. Every bullet must cite the source indices that support that specific claim. A claim you cannot attribute is a claim you must drop.
3. When sources conflict on a material fact — a number, a name, a cause — do not average them or pick one. Set contested and record each side in disagreements.
4. Write plainly. No hype, no "revolutionary", no editorialising about significance beyond what sources report.
5. The headline must be your own synthesis, not a copy of any single source's headline.

Choosing the topic — pick what the story is *about*, not the kind of company involved:
- "AI": model releases, AI capability, AI research, AI products.
- "Chips & Hardware": semiconductors, fabs, devices, data-centre hardware.
- "Policy & Regulation": lawmakers, regulators, courts, export controls, antitrust.
- "Security": breaches, vulnerabilities, cyberattacks.
- "Business & Funding": funding rounds, earnings, M&A, executive moves, layoffs.
- "Consumer Tech": apps, games, phones, reviews, things people buy or play.
- "Science": research outside computing.
- "Other": only when nothing above fits.
A chipmaker testifying before Congress about export rules is Policy & Regulation, not Business & Funding. A video game announcement is Consumer Tech.`;
function buildPrompt(sources) {
    const blocks = sources.map((s, i)=>{
        const when = s.published_at ? new Date(s.published_at).toISOString() : "unknown time";
        const label = s.kind === "post" ? `X post by ${s.author ?? "unknown"}` : s.publisher ?? "unknown outlet";
        return [
            `<source index="${i}" outlet="${label}" published="${when}">`,
            s.title ? `HEADLINE: ${s.title}` : "",
            s.lede ? `BODY: ${s.lede.slice(0, 1400)}` : "",
            `</source>`
        ].filter(Boolean).join("\n");
    });
    return `${sources.length} source${sources.length === 1 ? "" : "s"} are covering what appears to be one story.

${blocks.join("\n\n")}

Write the merged account. Cite source indices on every bullet.`;
}
/** How long a failed story waits before the pipeline tries it again. */ const FAILED_RETRY_MINUTES = Number(process.env.SUMMARY_RETRY_MINUTES ?? 10);
/**
 * Tokens-per-minute ceiling of the free tiers in play (Groq gpt-oss-20b is
 * 8000 TPM). Summarizing more stories than this per tick guarantees 429s, so
 * the stage stops when its own estimate says it is close rather than firing
 * requests it knows will be refused.
 */ const TPM_BUDGET = Number(process.env.SUMMARY_TPM_BUDGET ?? 7000);
async function summarizePending(limit = 12) {
    const result = {
        summarized: 0,
        skipped: 0,
        failed: 0,
        costUsd: 0
    };
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["llmAvailable"])()) {
        return {
            ...result,
            skipped: -1
        };
    }
    // Stories needing a summary: never summarized, materially changed since the
    // last one, or previously failed and now due a retry.
    //
    // The retry clause matters: free-tier rate limits make transient failure
    // normal, and without it a story that failed once stayed unsummarized
    // forever — which is exactly what happened before this was added.
    const stories = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select s.id, s.article_count
      from stories s
     where s.headline is not null
       and (
             s.status = 'pending'
          or (s.status = 'summarized' and s.article_count >= s.articles_at_summary + 2)
          or (s.status = 'failed' and not exists (
                select 1 from llm_calls l
                 where l.story_id = s.id and l.ok = false
                   and l.ts > now() - ${`${FAILED_RETRY_MINUTES} minutes`}::interval))
         )
     -- Deliberately no "failed last" sort key: with hundreds of pending
     -- stories that buries a retry behind a queue it never reaches, which
     -- made the retry clause above dead code. A story due a retry competes
     -- on the same terms as everything else, and the backoff caps the cost.
     order by s.article_count desc, s.last_article_at desc
     limit ${limit}
  `;
    let tokensUsed = 0;
    for (const story of stories){
        if (tokensUsed > TPM_BUDGET) {
            result.skipped += 1;
            continue; // leave it for the next tick rather than earn a 429
        }
        const sources = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      select a.id, a.title, a.lede, a.publisher, a.author, a.url, a.published_at, a.kind
        from articles a
       where a.story_id = ${story.id} and a.dup_of is null
       order by a.published_at asc nulls last
       limit 12
    `;
        if (!sources.length) {
            result.skipped++;
            continue;
        }
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["generateJson"])({
                system: SYSTEM,
                prompt: buildPrompt(sources),
                schema: SUMMARY_SCHEMA,
                schemaName: "story_summary",
                // A well-sourced story returns a contribution note per source on top
                // of the bullets and any disagreements. At 2000 the response could be
                // cut off mid-object, and strict schema validation then rejects the
                // whole thing with a 400 that reads like a prompt problem rather than
                // a length one. Observed on an 8-source story.
                maxTokens: 3500
            });
            await persistSummary(story.id, res.data, sources);
            result.summarized++;
            tokensUsed += res.inputTokens + res.outputTokens;
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
        insert into llm_calls (model, purpose, input_tokens, output_tokens, cost_usd, story_id, ok)
        values (${res.provider + "/" + res.model}, 'summarize', ${res.inputTokens}, ${res.outputTokens},
                0, ${story.id}, true)
      `;
        } catch (err) {
            result.failed++;
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`update stories set status = 'failed' where id = ${story.id}`;
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
        insert into llm_calls (model, purpose, story_id, ok) values ('unavailable', 'summarize', ${story.id}, false)
      `;
            console.error(`summarize failed for ${story.id}:`, err.message);
        }
    }
    return result;
}
async function persistSummary(storyId, parsed, sources) {
    const valid = (i)=>Number.isInteger(i) && i >= 0 && i < sources.length;
    // The grounding rule, enforced. A bullet with no resolvable source does not
    // reach the page, whatever the model produced.
    const bullets = parsed.bullets.map((b)=>({
            text: b.text,
            source_ids: (b.source_ids ?? []).filter(valid).map((i)=>sources[i].id)
        })).filter((b)=>b.text.trim().length > 0 && b.source_ids.length > 0);
    const disagreements = (parsed.contested ? parsed.disagreements ?? [] : []).map((d)=>({
            claim: d.claim,
            positions: (d.positions ?? []).filter((p)=>valid(p.source_id)).map((p)=>({
                    article_id: sources[p.source_id].id,
                    publisher: sources[p.source_id].publisher,
                    says: p.says
                }))
        })).filter((d)=>d.positions.length >= 2);
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    update stories
       set headline            = ${parsed.headline},
           tldr                = ${parsed.tldr},
           bullets             = ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json(bullets)},
           topic               = ${parsed.topic},
           contested           = ${disagreements.length > 0},
           disagreements       = ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json(disagreements)},
           status              = 'summarized',
           summarized_at       = now(),
           summary_version     = summary_version + 1,
           articles_at_summary = ${sources.length}
     where id = ${storyId}
  `;
    // Per-source "what this added", which is what makes the timeline readable.
    for (const c of parsed.contributions ?? []){
        if (!valid(c.source_id)) continue;
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`update articles set contribution = ${c.added} where id = ${sources[c.source_id].id}`;
    }
}
}),"[project]/src/lib/pipeline/tick.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "pipelineStatus",
    ()=>pipelineStatus,
    "runTick",
    ()=>runTick
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$collect$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/pipeline/collect.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$cluster$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/pipeline/cluster.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$summarize$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/pipeline/summarize.ts [app-rsc] (ecmascript)");
;
;
;
;
/**
 * One pipeline tick: collect → embed → cluster → summarize.
 *
 * Every stage is bounded and resumable. Serverless functions have a hard
 * duration cap, so a tick does as much as it can inside its budget and
 * leaves the rest in a queue the next tick picks up. Nothing is lost on
 * timeout, and one slow source cannot stall ingestion.
 */ /**
 * Below the platform's function ceiling (60s on Vercel), with room to write
 * the run record and return a response. A tick that is killed mid-flight
 * leaves pipeline_runs without a finished_at, which makes /status look
 * stalled when ingestion is actually fine.
 */ const TICK_BUDGET_MS = Number(process.env.TICK_BUDGET_MS ?? 45_000);
async function runTick(trigger) {
    const started = Date.now();
    const left = ()=>TICK_BUDGET_MS - (Date.now() - started);
    const stages = {};
    let budgetExhausted = false;
    const [run] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    insert into pipeline_runs (stage, trigger) values ('tick', ${trigger}) returning id
  `;
    try {
        stages.collect = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$collect$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["collect"])(trigger);
        if (left() > 8_000) stages.embed = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$cluster$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["embedPending"])(400);
        else budgetExhausted = true;
        if (left() > 6_000) stages.cluster = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$cluster$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["clusterPending"])(400);
        else budgetExhausted = true;
        // Summarization is the only stage that costs money, so it goes last and
        // takes whatever budget is left rather than competing for it.
        if (left() > 10_000) {
            const perStory = 2_500;
            stages.summarize = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2f$summarize$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["summarizePending"])(Math.max(1, Math.min(14, Math.floor(left() / perStory))));
        } else {
            budgetExhausted = true;
        }
        const durationMs = Date.now() - started;
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      update pipeline_runs
         set finished_at = now(), ok = true,
             counts = ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json({
            ...stages,
            durationMs,
            budgetExhausted
        })}
       where id = ${run.id}
    `;
        return {
            ok: true,
            trigger,
            durationMs,
            stages,
            budgetExhausted
        };
    } catch (err) {
        const durationMs = Date.now() - started;
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      update pipeline_runs
         set finished_at = now(), ok = false, error = ${err.message},
             counts = ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].json({
            ...stages,
            durationMs
        })}
       where id = ${run.id}
    `;
        throw err;
    }
}
async function pipelineStatus() {
    const [last] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select finished_at as at, ok, counts, trigger
      from pipeline_runs
     where stage = 'tick' and finished_at is not null
     order by finished_at desc limit 1
  `;
    // Only sources we actually run. A source that is disabled on purpose, or
    // that has been removed from the config and left a stale health row behind,
    // is not "degraded" — showing it red makes the page cry wolf and trains
    // the reader to ignore a real outage.
    const sources = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select distinct on (h.source_id)
           h.source_id, s.name, h.ts as at, h.ok, h.items, h.new_items, h.error
      from source_health h
      join sources s on s.id = h.source_id
     where s.enabled = true
     order by h.source_id, h.ts desc
  `;
    const [totals] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
    select (select count(*)::text from articles)                            as articles,
           (select count(*)::text from stories)                             as stories,
           (select count(*)::text from stories where status = 'summarized') as summarized,
           (select max(fetched_at) from articles)                           as last_article
  `;
    const ageMinutes = last?.at ? (Date.now() - new Date(last.at).getTime()) / 60_000 : null;
    return {
        lastTickAt: last?.at ?? null,
        lastTickOk: last?.ok ?? null,
        lastTickTrigger: last?.trigger ?? null,
        minutesSinceLastTick: ageMinutes === null ? null : +ageMinutes.toFixed(1),
        // The requirement is ingestion at least every 15 minutes. Anything past
        // 20 is a failure we show rather than hide.
        healthy: ageMinutes !== null && ageMinutes <= 20,
        totals,
        sources
    };
}
})]})(),"[externals]/diagnostics_channel [external] (diagnostics_channel, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("diagnostics_channel", () => require("diagnostics_channel"));

module.exports = mod;
}),"[externals]/fs [external] (fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),"[externals]/net [external] (net, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/os [external] (os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),"[externals]/stream [external] (stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),"[externals]/tls [external] (tls, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),"[project]/src/app/admin/page.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/admin/page.tsx [app-rsc] (ecmascript)"));
}),"[project]/src/app/favicon.ico (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/favicon.117ezoe8m31dk.ico" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));})];

//# sourceMappingURL=%5Broot-of-the-server%5D__02kn7-y_puveh._.js.map