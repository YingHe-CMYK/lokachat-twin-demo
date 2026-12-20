// Public biographies and guest credits only. A similar username is not a link.
const ScoutOperatorSocial=(()=>{
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const slug=url=>String(url||'').match(/^https:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/([\w%-]+)\/?(?:[?#].*)?$/i)?.[1]?.toLowerCase()
 const literal=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')
 function resolve(o,x,pages){
  const norm=o.norm,key=s=>norm(s).replace(/ /g,'')
  const name=literal(x.name),first=literal(x.name.split(' ')[0])
  const full=new RegExp('\\b'+name+'\\b','i')
  const named=new RegExp('\\b('+name+'|'+first+")(?:[’']s)?(?: on| at|:| \\(| -| ·)?\\s*(?:Twitter|X)\\s*[:)–-]?\\s*$",'i')
  const paired=new RegExp('\\b'+name+"(?:[’']s)?[ :|•–-]*Linked\\s*In\\s*[:-]?\\s*(https://(?:[a-z]+\\.)?linkedin\\.com/in/[\\w%-]+/?)[ |•,–-]+(?:Twitter|X)\\s*[:-]?\\s*$",'i')
  const org=key(x.org.replace(/\.com$/i,''))
  const employer=literal(norm(x.org)).replace(/ /g,' +')
  const role='(?:co ?founder|founder|ceo|chief executive(?: officer)?|cfo|president|coo|managing director)'
  const job=new RegExp('\\b(?:'+norm(x.name)+' (?:(?:is|s|was|who|the|a|an|and|former|also|of) ){0,6}'+role+' (?:(?:of|at|and|the|ceo|cfo|founder|co|for|president) ){0,5}'+employer+'|'+employer+' (?:s )?'+role+' '+norm(x.name)+')\\b')
  const votes=new Map()
  for(const p of pages){
   if(!p?.url||!o.valid(p.url)||ScoutSocial.mirror(p.url)||/^(?:x|twitter|exa|rocketreach|contactout|signalhire|zoominfo)\./i.test(o.root(p.url))||/phone number|email finder|contact info|email addresses/i.test(p.title))continue
   const text=clean(p.text)
   if(!full.test(p.title+' '+text.slice(0,900))||!job.test(norm(p.title+' '+text.slice(0,1800))))continue
   const token=/(?:^|[\s:(\[])(?:@([a-z0-9_]{1,15})|(?:https:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/?)(?=[)\s\]|?#,]|[.!](?:\s|$)|$)/ig
   for(const m of text.matchAll(token)){
    const h=(m[1]||m[2]).toLowerCase()
    if(!ScoutSocial.xAccount('https://x.com/'+h)||!key(h)||key(h).includes(org)||/(?:support|careers|team|official|jobs|news)$|^team_/i.test(h))continue
    const before=text.slice(Math.max(0,m.index-190),m.index).trimEnd()
    const joint=before.match(paired),actor=before.match(named)
    if(!actor&&!joint)continue
    if(joint&&x.li&&slug(joint[1])!==slug(x.li))continue
    if(actor&&!full.test(actor[1])&&!full.test(p.title))continue
    const exact=!!(joint&&x.li&&slug(joint[1])===slug(x.li))||
     (key(h)===key(x.name)&&full.test(p.title))
    if(!votes.has(h))votes.set(h,new Map())
    const sources=votes.get(h),host=o.root(p.url)
    if(!sources.has(host)||exact)sources.set(host,{exact,title:clean(p.title).slice(0,120),url:p.url,excerpt:before.slice(-125)+m[0]})
   }
  }
  if(votes.size!==1)return
  const [[handle,bySite]]=votes
  const items=[...bySite.values()].sort((a,b)=>Number(b.exact)-Number(a.exact))
  if(!items[0].exact&&bySite.size<2)return
  const evidence=items.slice(0,2).map(({title,url,excerpt})=>({title,url,excerpt}))
  return {social:{url:'https://x.com/'+handle,handle,source:evidence[0].url},evidence}
 }
 function lookup(o,x){
  return o.exa('contact','"'+x.name+'" "'+x.org+'" "Twitter" ("twitter.com" OR "x.com" OR "follow") podcast interview -site:x.com -site:twitter.com',
    'Find a bio or interview naming this guest and employer, and explicitly linking to their personal X or Twitter account. Include exact profile links and nearby text.',undefined,6500)
 }
 async function enrich(o,people,{required=false,limit=2}={}){
  const out=new Map()
  if(!o.exa||o.signal?.aborted)return out
  const shortlist=people.filter(x=>!x.social&&!x.conflict&&!x.accountConflict&&x.confirmed!==false&&x.eligible!==false&&
   ScoutSocial.full(x.name)&&x.org&&/^[\p{L}\p{N} .&'’-]{2,70}$/u.test(x.org)&&
   people.filter(y=>o.norm(y.name)===o.norm(x.name)).length===1)
  // Retain query budget for the most relevant matches. When X is optional,
  // look first for direct access where a team hand-off isn't already available.
  if(!required)shortlist.sort((a,b)=>Number(!!a.operator?.team)-Number(!!b.operator?.team))
  await Promise.all(shortlist.slice(0,Math.min(2,Math.max(0,limit))).map(async x=>{
   const pages=await lookup(o,x)
   if(o.signal?.aborted)return
   const ref=resolve(o,x,pages)
   const credit=typeof ScoutBylineSocial!=='undefined'&&ScoutBylineSocial.resolve(o,x,pages,()=>{x.accountConflict=true})
   if(x.accountConflict||ref&&credit&&ref.social.handle.toLowerCase()!==credit.social.handle.toLowerCase()){
    x.accountConflict=true
    return
   }
   const result=ref||credit
   if(result)out.set(x.name,result)
  }))
  return out
 }
 return {enrich,lookup}
})()
