module.exports=[85849,a=>{"use strict";var b=a.i(43793);async function c(a,b=[]){try{return await a}catch(a){if("42P01"===a.code||"42704"===a.code)return console.warn("[wire] schema not initialised yet — run POST /api/admin/migrate"),b;throw a}}let d=b.B`
  s.id, s.slug, s.headline, s.tldr, s.topic, s.contested,
  s.article_count, s.source_count, s.first_seen_at, s.last_article_at, s.status,
  coalesce((select array_agg(distinct a.publisher) from articles a
             where a.story_id = s.id and a.publisher is not null), '{}') as publishers,
  exists(select 1 from articles a where a.story_id = s.id and a.kind = 'post') as has_x,
  (select a.image_url from articles a
    where a.story_id = s.id and a.image_url is not null
    order by a.published_at desc limit 1) as image_url
`;a.s(["B",0,async function(){return c(b.B`
    select topic, count(*)::int as n
      from stories
     where topic is not null and last_article_at > now() - interval '48 hours'
     group by topic order by count(*) desc
  `)},"X",0,async function(a={}){let{limit:e=40,topic:f}=a;return c(b.B`
    select ${d}
      from stories s
     where s.last_article_at > now() - interval '48 hours'
       ${f?b.B`and s.topic = ${f}`:b.B``}
       and s.headline is not null
     order by (
       -- recency: full credit for the last hour, halving every 6h after
       exp(-extract(epoch from (now() - s.last_article_at)) / 21600.0) * 3.0
       -- corroboration
       + least(s.source_count, 8) * 0.55
       -- measured engagement, damped
       + ln(1 + s.heat) * 0.8
     ) desc
     limit ${e}
  `)},"r",0,c])}];

//# sourceMappingURL=src_lib_queries_ts_12lvvy00m5pxl._.js.map