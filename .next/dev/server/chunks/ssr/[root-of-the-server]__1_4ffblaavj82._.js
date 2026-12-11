module.exports=["[project]/src/components/Analytics.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Analytics
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
"use client";
;
;
/**
 * First-party, cookieless analytics.
 *
 * No third-party script, no cookie banner: the session id lives in
 * sessionStorage and the visitor id is a random id rotated daily, so nothing
 * follows a reader across days or sites. The server never needs to store an
 * IP to count a person.
 *
 * Dwell time follows Chrome's current guidance for full-session telemetry:
 * flush on `visibilitychange` via `fetchLater()` where available, falling
 * back to `sendBeacon`. Deliberately no keep-alive ping loop — that inflates
 * average session duration with "zombie sessions" rather than measuring
 * anything real.
 */ const DAY = 86_400_000;
function visitorId() {
    try {
        const raw = localStorage.getItem("w_vid");
        if (raw) {
            const { id, day } = JSON.parse(raw);
            if (Date.now() - day < DAY) return id;
        }
        const id = crypto.randomUUID();
        localStorage.setItem("w_vid", JSON.stringify({
            id,
            day: Date.now()
        }));
        return id;
    } catch  {
        return "anon";
    }
}
function sessionId() {
    try {
        const existing = sessionStorage.getItem("w_sid");
        if (existing) return existing;
        const id = crypto.randomUUID();
        sessionStorage.setItem("w_sid", id);
        return id;
    } catch  {
        return "anon";
    }
}
function send(payload, opts = {}) {
    const body = JSON.stringify({
        ...payload,
        visitorId: visitorId(),
        sessionId: sessionId(),
        referrer: document.referrer || null,
        screenW: window.innerWidth
    });
    // On page-hide, the request must outlive the document.
    if (opts.flush) {
        const fetchLater = window.fetchLater;
        if (typeof fetchLater === "function") {
            try {
                fetchLater("/api/collect", {
                    method: "POST",
                    body,
                    headers: {
                        "content-type": "application/json"
                    }
                });
                return;
            } catch  {}
        }
        if (navigator.sendBeacon) {
            navigator.sendBeacon("/api/collect", new Blob([
                body
            ], {
                type: "application/json"
            }));
            return;
        }
    }
    fetch("/api/collect", {
        method: "POST",
        body,
        headers: {
            "content-type": "application/json"
        },
        keepalive: true
    }).catch(()=>{});
}
function Analytics() {
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    // Initialised to 0, not Date.now(): calling an impure function in useRef
    // runs it on every render and is non-deterministic under concurrent
    // rendering. The real value is set when the effect runs.
    const visibleMs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const lastResume = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const maxScroll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const flushed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const storyId = document.querySelector("[data-page-story-id]")?.dataset.pageStoryId ?? null;
        visibleMs.current = 0;
        lastResume.current = Date.now();
        maxScroll.current = 0;
        flushed.current = false;
        send({
            name: "pageview",
            path: pathname,
            storyId
        });
        const onScroll = ()=>{
            const h = document.documentElement;
            const denom = h.scrollHeight - h.clientHeight;
            const pct = denom <= 0 ? 100 : Math.round((h.scrollTop + h.clientHeight) / h.scrollHeight * 100);
            if (pct > maxScroll.current) maxScroll.current = Math.min(100, pct);
        };
        // Outbound clicks are the measure that matters most here: a news
        // aggregator that never sends traffic back to its sources is a problem,
        // so we track it as a first-class metric rather than an afterthought.
        const onClick = (e)=>{
            const link = e.target?.closest?.("a");
            if (!link) return;
            const href = link.getAttribute("href") ?? "";
            if (link.dataset.outbound === "true" || /^https?:\/\//.test(href)) {
                try {
                    const host = new URL(href, location.href).hostname;
                    if (host !== location.hostname) {
                        send({
                            name: "source_click",
                            path: pathname,
                            storyId,
                            target: link.dataset.publisher ?? host,
                            value: null
                        }, {
                            flush: true
                        });
                    }
                } catch  {}
                return;
            }
            if (link.dataset.storyId) {
                send({
                    name: "story_open",
                    path: pathname,
                    storyId: link.dataset.storyId,
                    target: href
                });
            }
        };
        const flush = ()=>{
            if (flushed.current) return;
            flushed.current = true;
            if (document.visibilityState !== "hidden") visibleMs.current += Date.now() - lastResume.current;
            const dwell = Math.min(visibleMs.current, 30 * 60_000);
            if (dwell > 800) send({
                name: "dwell",
                path: pathname,
                storyId,
                value: Math.round(dwell)
            }, {
                flush: true
            });
            if (maxScroll.current > 0) send({
                name: "scroll",
                path: pathname,
                storyId,
                value: maxScroll.current
            }, {
                flush: true
            });
        };
        const onVisibility = ()=>{
            if (document.visibilityState === "hidden") {
                visibleMs.current += Date.now() - lastResume.current;
                flush();
            } else {
                lastResume.current = Date.now();
                flushed.current = false;
            }
        };
        window.addEventListener("scroll", onScroll, {
            passive: true
        });
        document.addEventListener("click", onClick, true);
        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener("pagehide", flush);
        return ()=>{
            flush();
            window.removeEventListener("scroll", onScroll);
            document.removeEventListener("click", onClick, true);
            document.removeEventListener("visibilitychange", onVisibility);
            window.removeEventListener("pagehide", flush);
        };
    }, [
        pathname
    ]);
    return null;
}
}),"[project]/src/components/WebVitals.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WebVitals
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$web$2d$vitals$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/web-vitals.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
"use client";
;
;
function WebVitals() {
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$web$2d$vitals$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReportWebVitals"])((metric)=>{
        if (![
            "LCP",
            "INP",
            "CLS",
            "TTFB",
            "FCP"
        ].includes(metric.name)) return;
        // CLS is a unitless ratio; storing it as an integer would round it to 0.
        const value = metric.name === "CLS" ? Math.round(metric.value * 1000) : Math.round(metric.value);
        const body = JSON.stringify({
            name: "web_vital",
            path: routeGroup(pathname),
            target: metric.name,
            value,
            visitorId: read("w_vid"),
            sessionId: read("w_sid", true),
            screenW: window.innerWidth
        });
        if (navigator.sendBeacon) {
            navigator.sendBeacon("/api/collect", new Blob([
                body
            ], {
                type: "application/json"
            }));
        } else {
            fetch("/api/collect", {
                method: "POST",
                body,
                headers: {
                    "content-type": "application/json"
                },
                keepalive: true
            }).catch(()=>{});
        }
    });
    return null;
}
function routeGroup(pathname) {
    if (pathname === "/") return "/";
    if (pathname.startsWith("/story/")) return "/story/[slug]";
    if (pathname.startsWith("/topic/")) return "/topic/[slug]";
    return pathname;
}
function read(key, session = false) {
    try {
        const store = session ? sessionStorage : localStorage;
        const raw = store.getItem(key);
        if (!raw) return "anon";
        return session ? raw : JSON.parse(raw).id;
    } catch  {
        return "anon";
    }
}
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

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
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1_4ffblaavj82._.js.map