module.exports=[25657,a=>{"use strict";var b=a.i(7997),c=a.i(95936);function d({label:a,value:c,sub:e}){return(0,b.jsxs)("div",{className:"border-l border-[color:var(--color-rule-strong)] pl-3",children:[(0,b.jsx)("div",{className:"mono text-[color:var(--color-ink-faint)]",children:a}),(0,b.jsx)("div",{className:"display mt-0.5 text-2xl tabular-nums",children:c}),e&&(0,b.jsx)("div",{className:"mono mt-0.5 text-[color:var(--color-ink-faint)]",children:e})]})}function e({title:a,note:c,children:d}){return(0,b.jsxs)("section",{className:"rule mt-10 pt-6",children:[(0,b.jsx)("h2",{className:"display text-lg",children:a}),c&&(0,b.jsx)("p",{className:"mono mt-1 text-[color:var(--color-ink-faint)]",children:c}),(0,b.jsx)("div",{className:"mt-4",children:d})]})}function f({rows:a,unit:c}){let d=Math.max(1,...a.map(a=>a.n));return a.length?(0,b.jsx)("ul",{className:"space-y-1.5",children:a.map(a=>(0,b.jsxs)("li",{className:"grid grid-cols-[minmax(7rem,14rem)_1fr_3.5rem] items-center gap-3",children:[(0,b.jsx)("span",{className:"truncate text-[0.9rem]",children:a.label}),(0,b.jsx)("span",{className:"h-2 bg-[color:var(--color-paper-sunk)]",children:(0,b.jsx)("span",{className:"block h-2 bg-[color:var(--color-rule-strong)]",style:{width:`${a.n/d*100}%`}})}),(0,b.jsxs)("span",{className:"mono text-right tabular-nums",children:[a.n,c??""]})]},a.label))}):(0,b.jsx)("p",{className:"text-[color:var(--color-ink-faint)]",children:"No data yet."})}var g=a.i(54665),h=a.i(43116),i=a.i(61469);async function j(a,b=24,c=8){return i.f`
    select coalesce(${(0,i.f)(a)}, 'direct')::text as label, count(distinct session_id)::int as n
      from events
     where ts > now() - ${`${b} hours`}::interval and is_bot = false
     group by 1 order by 2 desc limit ${c}
  `}let k={LCP:2500,INP:200,CLS:100,TTFB:800,FCP:1800},l=a=>`${Math.round(100*a)}%`,m=a=>a>=60?`${Math.floor(a/60)}m ${a%60}s`:`${a}s`;a.s(["default",0,async function({searchParams:a}){let{h:n}=await a,o=Math.min(Math.max(Number(n??24)||24,1),168),[p,q,r,s,t,u,v,w,x,y,z,A,B]=await Promise.all([async function(a=24){let b=i.f`now() - ${`${a} hours`}::interval`,[c]=await i.f`
    with live as (
      select * from events where ts > ${b} and is_bot = false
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
      (select count(*) from events where ts > ${b})                                  as all_events,
      (select count(*) from events where ts > ${b} and is_bot = true)                as bot_events
  `,[d]=await i.f`
    with current_visitors as (
      select distinct visitor_id from events where ts > ${b} and is_bot = false
    )
    select
      (select count(*) from current_visitors) as total,
      (select count(*) from current_visitors c
        where exists (select 1 from events e
                       where e.visitor_id = c.visitor_id and e.ts <= ${b} and e.is_bot = false)) as returning
  `,e=Number(c.session_total)||0;return{visitors:Number(c.visitors),sessions:Number(c.sessions),pageviews:Number(c.pageviews),storyOpens:Number(c.story_opens),sourceClicks:Number(c.source_clicks),avgSessionSec:Math.round(Number(c.avg_session_sec)),medianDwellSec:Math.round(Number(c.median_dwell_ms)/1e3),bounceRate:e?Number(c.single_view_sessions)/e:0,returningPct:Number(d.total)?Number(d.returning)/Number(d.total):0,activeNow:Number(c.active_now),botShare:Number(c.all_events)?Number(c.bot_events)/Number(c.all_events):0}}(o),async function(a=24,b=15){return i.f`
    select e.story_id,
           s.headline, s.slug, s.source_count,
           count(*) filter (where e.name = 'story_open')                       ::int as opens,
           coalesce(percentile_cont(0.5) within group (
             order by e.value) filter (where e.name = 'dwell'), 0)::int / 1000  as median_dwell_sec,
           count(*) filter (where e.name = 'source_click')                     ::int as source_clicks
      from events e join stories s on s.id = e.story_id
     where e.ts > now() - ${`${a} hours`}::interval and e.is_bot = false
     group by e.story_id, s.headline, s.slug, s.source_count
     having count(*) filter (where e.name = 'story_open') > 0
     order by opens desc, median_dwell_sec desc
     limit ${b}
  `}(o),async function(a=24,b=15){return i.f`
    select coalesce(target, 'unknown') as publisher, count(*)::int as clicks
      from events
     where name = 'source_click' and is_bot = false
       and ts > now() - ${`${a} hours`}::interval
     group by 1 order by 2 desc limit ${b}
  `}(o),async function(a=24){return i.f`
    select date_trunc('hour', ts) as hour,
           count(*) filter (where name = 'pageview')::int as pageviews,
           count(distinct visitor_id)::int                as visitors
      from events
     where ts > now() - ${`${a} hours`}::interval and is_bot = false
     group by 1 order by 1
  `}(o),j("referrer",o),j("device",o),async function(a=8){return i.f`
    select s.headline, s.slug, s.source_count, s.last_article_at
      from stories s
     where s.last_article_at > now() - interval '24 hours'
       and s.headline is not null
       and not exists (select 1 from events e
                        where e.story_id = s.id and e.name = 'story_open' and e.is_bot = false)
     order by s.source_count desc, s.last_article_at desc
     limit ${a}
  `}(),async function(a=24){let[b]=await i.f`
    select
      (select count(*) from articles where fetched_at > now() - ${`${a} hours`}::interval)::int as ingested,
      (select count(*) from articles where dup_of is not null)::int                                 as near_dupes,
      (select count(*) from stories where last_article_at > now() - ${`${a} hours`}::interval)::int as stories,
      (select count(*) from stories where article_count > 1
         and last_article_at > now() - ${`${a} hours`}::interval)::int                          as multi_source,
      (select round(avg(article_count)::numeric, 2) from stories
        where last_article_at > now() - ${`${a} hours`}::interval)                              as avg_cluster,
      (select max(article_count) from stories
        where last_article_at > now() - ${`${a} hours`}::interval)                              as max_cluster,
      (select count(*) from stories where status = 'summarized')::int                               as summarized,
      (select count(*) from stories where status = 'pending')::int                                  as pending,
      (select count(*) from stories where status = 'failed')::int                                   as failed
  `;return b}(o),async function(a=24){return i.f`
    select model,
           count(*) filter (where ok)::int          as calls,
           coalesce(sum(input_tokens), 0)::int      as input_tokens,
           coalesce(sum(output_tokens), 0)::int     as output_tokens,
           coalesce(sum(cost_usd), 0)::text         as cost_usd,
           count(*) filter (where not ok)::int      as failures
      from llm_calls
     where ts > now() - ${`${a} hours`}::interval
     group by model order by calls desc
  `}(o),async function(a=12){return i.f`
    select id, started_at, finished_at, ok, trigger, counts
      from pipeline_runs where stage = 'tick'
     order by started_at desc limit ${a}
  `}(),(0,g.f)(),async function(){let[a]=await i.f`select v from kv where k = 'groundedness'`;return a?.v??null}(),async function(a=24){return(await i.f`
    select path,
           target                                                        as metric,
           percentile_cont(0.75) within group (order by value)::int      as p75,
           count(*)::int                                                 as samples
      from events
     where name = 'web_vital' and is_bot = false and value is not null
       and ts > now() - ${`${a} hours`}::interval
     group by path, target
     having count(*) >= 3
     order by path, target
  `).map(a=>({...a,good:a.p75<=(k[a.metric]??1/0)}))}(o)]),C=Math.max(1,...s.map(a=>a.pageviews)),D=p.storyOpens?p.sourceClicks/p.storyOpens:0;return(0,b.jsxs)("main",{className:"mx-auto max-w-5xl px-5 py-8",children:[(0,b.jsxs)("header",{className:"rule-bot pb-4",children:[(0,b.jsxs)("div",{className:"flex flex-wrap items-baseline justify-between gap-3",children:[(0,b.jsx)("h1",{className:"display text-2xl",children:"Wire — operator console"}),(0,b.jsxs)("nav",{className:"mono flex gap-3 text-[color:var(--color-ink-faint)]",children:[[1,24,72,168].map(a=>(0,b.jsx)("a",{href:`/admin?h=${a}`,className:o===a?"signal":"hover:text-[color:var(--color-ink)]",children:1===a?"1h":168===a?"7d":`${a}h`},a)),(0,b.jsx)(c.default,{href:"/",className:"hover:text-[color:var(--color-ink)]",children:"site →"})]})]}),(0,b.jsxs)("p",{className:"mono mt-1 text-[color:var(--color-ink-faint)]",children:["last ",o,"h · all figures exclude bots (",l(p.botShare)," of raw events filtered)"]})]}),(0,b.jsx)(e,{title:"Audience",note:"first-party, cookieless — no third-party script, no cross-site identifier",children:(0,b.jsxs)("div",{className:"grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4",children:[(0,b.jsx)(d,{label:"visitors",value:p.visitors,sub:`${l(p.returningPct)} returning`}),(0,b.jsx)(d,{label:"sessions",value:p.sessions,sub:`${l(p.bounceRate)} single-page`}),(0,b.jsx)(d,{label:"pageviews",value:p.pageviews}),(0,b.jsx)(d,{label:"active now",value:p.activeNow,sub:"last 5 min"}),(0,b.jsx)(d,{label:"avg session",value:m(p.avgSessionSec)}),(0,b.jsx)(d,{label:"median dwell",value:m(p.medianDwellSec),sub:"per story, visible time"}),(0,b.jsx)(d,{label:"story opens",value:p.storyOpens}),(0,b.jsx)(d,{label:"outbound clicks",value:p.sourceClicks,sub:`${l(D)} of opens`})]})}),(0,b.jsx)(e,{title:"Traffic by hour",children:0===s.length?(0,b.jsx)("p",{className:"text-[color:var(--color-ink-faint)]",children:"No traffic recorded yet."}):(0,b.jsx)("div",{className:"flex h-24 items-end gap-[3px]",children:s.map(a=>(0,b.jsx)("div",{className:"flex-1 bg-[color:var(--color-rule-strong)]",style:{height:`${Math.max(2,a.pageviews/C*100)}%`},title:`${new Date(a.hour).toLocaleString()} — ${a.pageviews} views, ${a.visitors} visitors`},String(a.hour)))})}),(0,b.jsx)(e,{title:"What readers opened",note:"ranked by opens; dwell is median visible time on the story page",children:0===q.length?(0,b.jsx)("p",{className:"text-[color:var(--color-ink-faint)]",children:"No story opens recorded yet."}):(0,b.jsxs)("table",{className:"w-full text-[0.9rem]",children:[(0,b.jsx)("thead",{children:(0,b.jsxs)("tr",{className:"mono text-left text-[color:var(--color-ink-faint)]",children:[(0,b.jsx)("th",{className:"pb-2 font-normal",children:"story"}),(0,b.jsx)("th",{className:"pb-2 text-right font-normal",children:"src"}),(0,b.jsx)("th",{className:"pb-2 text-right font-normal",children:"opens"}),(0,b.jsx)("th",{className:"pb-2 text-right font-normal",children:"dwell"}),(0,b.jsx)("th",{className:"pb-2 text-right font-normal",children:"out"})]})}),(0,b.jsx)("tbody",{className:"divide-y divide-[color:var(--color-rule)]",children:q.map(a=>(0,b.jsxs)("tr",{children:[(0,b.jsx)("td",{className:"py-2 pr-3",children:(0,b.jsx)("a",{href:`/story/${a.slug}`,className:"headline-link",children:a.headline})}),(0,b.jsx)("td",{className:"mono py-2 text-right tabular-nums",children:a.source_count}),(0,b.jsx)("td",{className:"mono py-2 text-right tabular-nums",children:a.opens}),(0,b.jsx)("td",{className:"mono py-2 text-right tabular-nums",children:m(a.median_dwell_sec)}),(0,b.jsx)("td",{className:"mono py-2 text-right tabular-nums",children:a.source_clicks})]},a.story_id))})]})}),(0,b.jsxs)("div",{className:"grid gap-x-10 md:grid-cols-2",children:[(0,b.jsx)(e,{title:"Traffic we sent back",note:"an aggregator that never returns readers to publishers is a dead end",children:(0,b.jsx)(f,{rows:r.map(a=>({label:a.publisher,n:a.clicks}))})}),(0,b.jsx)(e,{title:"Where readers came from",children:(0,b.jsx)(f,{rows:t.map(a=>({label:a.label,n:a.n}))})})]}),(0,b.jsxs)("div",{className:"grid gap-x-10 md:grid-cols-2",children:[(0,b.jsx)(e,{title:"Devices",children:(0,b.jsx)(f,{rows:u.map(a=>({label:a.label,n:a.n}))})}),(0,b.jsx)(e,{title:"Published but unread",note:"well-sourced stories nobody opened — editorial dead weight",children:0===v.length?(0,b.jsx)("p",{className:"text-[color:var(--color-ink-faint)]",children:"None."}):(0,b.jsx)("ul",{className:"space-y-2 text-[0.9rem]",children:v.map(a=>(0,b.jsxs)("li",{children:[(0,b.jsx)("a",{href:`/story/${a.slug}`,className:"headline-link",children:a.headline}),(0,b.jsxs)("span",{className:"mono ml-2 text-[color:var(--color-ink-faint)]",children:[a.source_count," src"]})]},a.slug))})})]}),(0,b.jsx)(e,{title:"Pipeline",note:"the half of a news operation that readers never see",children:(0,b.jsxs)("div",{className:"grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5",children:[(0,b.jsx)(d,{label:"last tick",value:(0,h.f)(z.lastTickAt),sub:z.healthy?"healthy":"STALLED > 20m"}),(0,b.jsx)(d,{label:"ingested",value:w.ingested,sub:`last ${o}h`}),(0,b.jsx)(d,{label:"stories",value:w.stories,sub:`${w.multi_source} multi-source`}),(0,b.jsx)(d,{label:"avg cluster",value:w.avg_cluster??"—",sub:`max ${w.max_cluster??0}`}),(0,b.jsx)(d,{label:"near-dupes",value:w.near_dupes,sub:"caught by SimHash"}),(0,b.jsx)(d,{label:"summarized",value:w.summarized}),(0,b.jsx)(d,{label:"pending",value:w.pending}),(0,b.jsx)(d,{label:"failed",value:w.failed})]})}),(0,b.jsx)(e,{title:"Editorial quality",note:"does a cited source actually support the claim? judged by a different model from the one that wrote it",children:A?(0,b.jsxs)("div",{className:"grid grid-cols-2 gap-5 sm:grid-cols-4",children:[(0,b.jsx)(d,{label:"fully supported",value:l(A.rate),sub:`${A.supported}/${A.judged} claims`}),(0,b.jsx)(d,{label:"partial",value:A.partial,sub:"gist right, detail off"}),(0,b.jsx)(d,{label:"unsupported",value:A.unsupported,sub:"not in cited source"}),(0,b.jsx)(d,{label:"judged by",value:A.judgeModel.split("/")[0],sub:(0,h.f)(A.measuredAt)})]}):(0,b.jsxs)("p",{className:"text-[color:var(--color-ink-faint)]",children:["Not measured yet — run ",(0,b.jsx)("code",{className:"mono",children:"npm run eval:groundedness"}),"."]})}),(0,b.jsx)(e,{title:"Core Web Vitals",note:"real users, p75 by route group — field data, not a lab score",children:0===B.length?(0,b.jsx)("p",{className:"text-[color:var(--color-ink-faint)]",children:"No field data yet."}):(0,b.jsxs)("table",{className:"w-full text-[0.85rem]",children:[(0,b.jsx)("thead",{children:(0,b.jsxs)("tr",{className:"mono text-left text-[color:var(--color-ink-faint)]",children:[(0,b.jsx)("th",{className:"pb-2 font-normal",children:"route"}),(0,b.jsx)("th",{className:"pb-2 font-normal",children:"metric"}),(0,b.jsx)("th",{className:"pb-2 text-right font-normal",children:"p75"}),(0,b.jsx)("th",{className:"pb-2 text-right font-normal",children:"samples"})]})}),(0,b.jsx)("tbody",{className:"divide-y divide-[color:var(--color-rule)]",children:B.map(a=>(0,b.jsxs)("tr",{children:[(0,b.jsx)("td",{className:"mono py-1.5",children:a.path}),(0,b.jsx)("td",{className:"mono py-1.5",children:a.metric}),(0,b.jsx)("td",{className:`mono py-1.5 text-right tabular-nums ${a.good?"":"signal"}`,children:"CLS"===a.metric?(a.p75/1e3).toFixed(3):`${a.p75}ms`}),(0,b.jsx)("td",{className:"mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]",children:a.samples})]},`${a.path}-${a.metric}`))})]})}),(0,b.jsx)(e,{title:"Source health",note:"per-adapter, most recent fetch",children:(0,b.jsx)("table",{className:"w-full text-[0.85rem]",children:(0,b.jsx)("tbody",{className:"divide-y divide-[color:var(--color-rule)]",children:z.sources.map(a=>(0,b.jsxs)("tr",{className:a.ok?"":"bg-[color:var(--color-signal-soft)]",children:[(0,b.jsxs)("td",{className:"py-1.5 pr-3",children:[(0,b.jsx)("span",{className:a.ok?"":"signal",children:a.ok?"●":"▲"})," ",(0,b.jsx)("span",{className:"mono",children:a.source_id})]}),(0,b.jsx)("td",{className:"mono py-1.5 text-right tabular-nums",children:a.items}),(0,b.jsxs)("td",{className:"mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]",children:["+",a.new_items]}),(0,b.jsx)("td",{className:"mono py-1.5 pl-3 text-[color:var(--color-ink-faint)]",children:(0,h.f)(a.at)}),(0,b.jsx)("td",{className:"mono py-1.5 pl-3 text-[color:var(--color-ink-faint)]",children:a.error?a.error.slice(0,60):""})]},a.source_id))})})}),(0,b.jsxs)("div",{className:"grid gap-x-10 md:grid-cols-2",children:[(0,b.jsx)(e,{title:"Model usage",note:"tokens and failures by provider",children:0===x.length?(0,b.jsx)("p",{className:"text-[color:var(--color-ink-faint)]",children:"No calls yet."}):(0,b.jsx)("table",{className:"w-full text-[0.85rem]",children:(0,b.jsx)("tbody",{className:"divide-y divide-[color:var(--color-rule)]",children:x.map(a=>(0,b.jsxs)("tr",{children:[(0,b.jsx)("td",{className:"mono py-1.5",children:a.model}),(0,b.jsx)("td",{className:"mono py-1.5 text-right tabular-nums",children:a.calls}),(0,b.jsxs)("td",{className:"mono py-1.5 text-right tabular-nums text-[color:var(--color-ink-faint)]",children:[(a.input_tokens/1e3).toFixed(1),"k in / ",(a.output_tokens/1e3).toFixed(1),"k out"]}),(0,b.jsxs)("td",{className:`mono py-1.5 text-right tabular-nums ${a.failures?"signal":"text-[color:var(--color-ink-faint)]"}`,children:[a.failures," fail"]})]},a.model))})})}),(0,b.jsx)(e,{title:"Recent ticks",children:(0,b.jsx)("ul",{className:"space-y-1 text-[0.85rem]",children:y.map(a=>{let c=a.counts??{};return(0,b.jsxs)("li",{className:"flex flex-wrap gap-x-3",children:[(0,b.jsx)("span",{className:a.ok?"":"signal",children:a.ok?"●":"▲"}),(0,b.jsx)("span",{className:"mono text-[color:var(--color-ink-faint)]",children:(0,h.f)(a.started_at)}),(0,b.jsx)("span",{className:"mono text-[color:var(--color-ink-faint)]",children:a.trigger}),(0,b.jsxs)("span",{className:"mono text-[color:var(--color-ink-faint)]",children:["+",c.collect?.inserted??0," new · ",c.cluster?.created??0," stories · ",c.summarize?.summarized??0," summarized",c.durationMs?` \xb7 ${(c.durationMs/1e3).toFixed(1)}s`:""]})]},a.id)})})})]})]})},"dynamic",0,"force-dynamic"],25657)},50427,function(a){a.n(a.i(25657))}];

//# sourceMappingURL=src_app_admin_page_tsx_2179ca-6szw48._.js.map