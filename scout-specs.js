// Verify the parts of a customer workflow that a high-level product summary
// omits. Only read same-origin public documentation discovered from a company
// with two matching domain records. Never send the brief, cookies or a referrer.
const ScoutSpecs=(()=>{
 const fold=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
 function requirements(c){
  const q=c.core||c.topic||''
  if(!c.dimensionKeys?.includes('booking link')||!c.dimensionKeys.includes('calendar availability'))return []
  const keys=[]
  if(/时差|时区|当地时间|本地时间|time ?zones?|local time/i.test(q))keys.push('local')
  if(/写(?:入|进|到).{0,8}日历|同步.{0,6}日历|(?:add|sync|put|write).{0,36}calendar/i.test(q))keys.push('sync')
  if(keys.length&&/实际做|亲手|本人|亲自|actually (?:made|built)|personally (?:built|designed)/i.test(q))keys.push('author')
  return keys
 }
 const title=(key,cn)=>({local:cn?'访客当地时间':'Invitee local time',sync:cn?'预约写入日历':'Event added to calendar',author:cn?'本人参与创建':'Personal involvement'})[key]
 function website(x){
  let host
  try{
   const url=new URL(x.site)
   host=url.hostname
   if(url.href!=='https://'+host+'/'||! /^(?:www\.)?[a-z][a-z0-9-]{2,46}\.(?:com|net|org|co|io|app|ai|dev)$/.test(host)||host.replace(/^www\./,'').split('.')[0]!==fold(x.org))return
   if(!x.sites?.some(v=>new URL(v).hostname.replace(/^www\./,'')===host.replace(/^www\./,'')))return
  }catch{return}
  return 'https://'+host
 }
 function extract(html){
  if(!html||/<meta [^>]*(?:noindex|nosnippet)/i.test(html))return {links:[],text:''}
  const visible=html.replace(/<(script|style|svg|template|noscript)\b[^>]*>[^]*?<\/\1>/gi,' ')
  const links=[...new Set([...visible.matchAll(/\bhref=["'](\/help\/[a-z0-9-]{4,96})["']/gi)].map(m=>m[1]))]
  const text=visible.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp);/g,' ').replace(/&#x27;|&rsquo;/g,"'").replace(/\s+/g,' ').trim()
  return {links,text}
 }
 function quote(text,key){
  const evidence=key==='local'?/(?:[A-Z][\w.-]+ )?(?:detects?|converts?|adjusts?)[^.]{0,75}time zone.{0,65}[. ]{1,3}(?:It |We )?(?:shows?|displays?|sees?)[^.]{0,84}(?:local time|their (?:own )?time zone)\b[^.]{0,60}\./i:
   /\b(?:automatically add(?:s)? [\w -]{0,42}(?:bookings?|meetings?|events?) to (?:your|a connected|the selected) calendar|(?:bookings?|meetings?|events?) (?:will be|are) (?:automatically )?added to (?:your|a connected|the selected) calendar)\b/i
  const m=text.match(evidence)
  if(!m||/not |cannot |never |doesn.t |no longer /i.test(text.slice(Math.max(0,m.index-30),m.index)+m[0]))return
  return m[0]
 }
 async function docs(o,x,keys){
  const base=website(x)
  if(!base)return []
  const until=Date.now()+8600
  const page=async path=>{
   const url=base+path
   if(Date.now()>=until)throw Error('timeout')
   const r=await o.get(url,{redirect:'error'},Math.min(3900,until-Date.now()))
   if(r.url!==url||!r.headers.get('content-type')?.includes('text/html')||/noindex|nosnippet/i.test(r.headers.get('x-robots-tag')||'')||Number(r.headers.get('content-length'))>1400000)throw Error('document')
   const text=await r.text()
   if(text.length>1400000)throw Error('size')
   return {...extract(text),url}
  }
  const root=await page('/help')
  const checks=keys.filter(k=>k!=='author')
  const out=await Promise.all(checks.map(async key=>{
   const loc=key==='local'
   const path=loc?root.links.find(s=>/time-?zones?/.test(s))||root.links.find(s=>/availability-settings/.test(s)):root.links.find(s=>/connect-(?:your-)?calendar|calendar-sync/.test(s))
   if(!path)return
   let r=await page(path)
   let excerpt=quote(r.text,key)
   if(!excerpt&&loc){
    const next=r.links.find(s=>s!==path&&/time-?zones?/.test(s))
    if(next){r=await page(next);excerpt=quote(r.text,key)}
   }
   if(excerpt)return {key,title:title(key,o.b.cn),url:r.url,excerpt}
  }).map(p=>p.catch(e=>{if(o.signal.aborted)throw e})))
  return out.filter(Boolean)
 }
 async function credit(o,x){
  const params=new URLSearchParams({entity:'podcastEpisode',country:'us',term:x.org+' founder',limit:'40'})
  const data=await (await o.get('https://itunes.apple.com/search?'+params,{},4900)).json()
  for(const row of data.results||[]){
   const r=ScoutInterviews.episode(row)
   if(!r||!r.title.includes(x.org)||!r.title.includes(x.name))continue
   for(const text of r.intro.split(/(?<=[.?!]) +/)){
    if(text.length>360||!text.includes(x.name)||!text.includes(x.org)||/\b(?:never|not|isn't|didn.t|without|someone else|wasn.t)\b/i.test(text))continue
    const after=text.slice(text.indexOf(x.name)+x.name.length)
    const match=after.match(/^(?: (?:personally |co-)?|.{0,70}\b(?:how|why) (?:he|she|they) )(?:(?:built|created|designed|developed|launched|shipped) )(.+)/i)
    if(match&&o.norm(match[1]).startsWith(o.norm(x.org)+' '))return [{key:'author',title:title('author',o.b.cn),url:r.url,excerpt:text}]
   }
  }
  return []
 }
 async function verify(o,ctx,rows){
  const keys=requirements(ctx)
  if(!keys.length)return
  ctx.requirements=keys.map(k=>title(k,o.b.cn))
  const checked=rows.filter(x=>x.supported).slice(0,3)
  await Promise.all(checked.map(async x=>{
   const evidence=await Promise.all([o.tool('work',x.org+' · Help',()=>docs(o,x,keys),[]),
    keys.includes('author')?o.tool('identity',x.org+' · Creator interview',()=>credit(o,x),[]):[]])
   x.specs=evidence.flat()
   x.evidence.push(...x.specs)
  }))
  for(const x of rows.filter(x=>x.supported)){
   const missing=keys.filter(k=>!x.specs?.some(s=>s.key===k))
   if(missing.length){
    x.missing.push(...missing.map(k=>title(k,o.b.cn)))
    x.confirmed=x.supported=false
   }
  }
 }
 return {verify,requirements,website,quote,extract}
})()
