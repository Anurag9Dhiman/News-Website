module.exports=[15001,84293,a=>{"use strict";var b=a.i(7997),c=a.i(95936),d=a.i(61469);async function e(a,b=[]){try{return await a}catch(a){if("42P01"===a.code||"42704"===a.code)return console.warn("[wire] schema not initialised yet — run POST /api/admin/migrate"),b;throw a}}let f=d.f`
  s.id, s.slug, s.headline, s.tldr, s.topic, s.contested,
  s.article_count, s.source_count, s.first_seen_at, s.last_article_at, s.status,
  coalesce((select array_agg(distinct a.publisher) from articles a
             where a.story_id = s.id and a.publisher is not null), '{}') as publishers,
  exists(select 1 from articles a where a.story_id = s.id and a.kind = 'post') as has_x,
  (select a.image_url from articles a
    where a.story_id = s.id and a.image_url is not null
    order by a.published_at desc limit 1) as image_url
`;async function g(){return e(d.f`
    select topic, count(*)::int as n
      from stories
     where topic is not null and last_article_at > now() - interval '48 hours'
     group by topic order by count(*) desc
  `)}a.s(["B",0,g,"G",0,async function(a){let[b]=await d.f`
    select ${f}, s.bullets, s.disagreements, s.entities
      from stories s where s.slug = ${a} limit 1
  `;return b??null},"T",0,async function(a){return d.f`
    select id, title, url, publisher, author, published_at, kind, contribution, is_seed, lede
      from articles
     where story_id = ${a} and dup_of is null
     order by published_at asc nulls last
  `},"X",0,async function(a={}){let{limit:b=40,topic:c}=a;return e(d.f`
    select ${f}
      from stories s
     where s.last_article_at > now() - interval '48 hours'
       ${c?d.f`and s.topic = ${c}`:d.f``}
       and s.headline is not null
     order by (
       -- recency: full credit for the last hour, halving every 6h after
       exp(-extract(epoch from (now() - s.last_article_at)) / 21600.0) * 3.0
       -- corroboration
       + least(s.source_count, 8) * 0.55
       -- measured engagement, damped
       + ln(1 + s.heat) * 0.8
     ) desc
     limit ${b}
  `)},"Z",0,async function(a){return d.f`
    select e.kind, e.at, a.title, a.publisher, a.url, a.contribution, a.kind as article_kind
      from story_events e
      left join articles a on a.id = e.article_id
     where e.story_id = ${a}
     order by e.at asc
  `},"a",0,async function(a=30){return e(d.f`
    select a.title, a.publisher, a.url, a.fetched_at, a.kind, s.slug
      from articles a left join stories s on s.id = a.story_id
     order by a.fetched_at desc
     limit ${a}
  `)}],84293);var h=a.i(32776),i=a.i(43116);a.s(["f",0,async function({activeTopic:a}){let d=await g();return(0,b.jsx)("header",{className:"rule-bot",children:(0,b.jsxs)("div",{className:"mx-auto max-w-5xl px-5 pt-7 pb-4",children:[(0,b.jsxs)("div",{className:"flex items-baseline justify-between gap-4",children:[(0,b.jsx)(c.default,{href:"/",className:"display text-3xl tracking-tight",children:"Wire"}),(0,b.jsxs)("nav",{className:"mono flex items-center gap-4 text-[color:var(--color-ink-faint)]",children:[(0,b.jsx)(c.default,{href:"/live",className:"hover:text-[color:var(--color-ink)]",children:"Live"}),(0,b.jsx)(c.default,{href:"/status",className:"hover:text-[color:var(--color-ink)]",children:"Status"}),(0,b.jsx)(c.default,{href:"/about",className:"hover:text-[color:var(--color-ink)]",children:"About"})]})]}),(0,b.jsxs)("p",{className:"mono mt-1 text-[color:var(--color-ink-faint)]",children:["Technology · AI · Chips — coverage merged across "," ",(0,b.jsxs)("span",{className:"text-[color:var(--color-ink-soft)]",children:[h.f," sources"]})]}),d.length>0&&(0,b.jsxs)("nav",{className:"mt-4 flex flex-wrap gap-x-4 gap-y-1",children:[(0,b.jsx)(c.default,{href:"/",className:`mono ${!a?"text-[color:var(--color-signal)]":"text-[color:var(--color-ink-faint)] hover:text-[color:var(--color-ink)]"}`,children:"All"}),d.map(d=>(0,b.jsxs)(c.default,{href:`/topic/${(0,i.t)(d.topic)}`,className:`mono ${a===d.topic?"text-[color:var(--color-signal)]":"text-[color:var(--color-ink-faint)] hover:text-[color:var(--color-ink)]"}`,children:[d.topic," ",(0,b.jsx)("span",{className:"opacity-50",children:d.n})]},d.topic))]})]})})}],15001)}];

//# sourceMappingURL=src_components_Masthead_tsx_0aupclnuymh-x._.js.map