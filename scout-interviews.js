// Live evidence from named guests. The optional show index contains topic
// counts only. Discovery and identity checks always use this search's records.
const ScoutInterviews=(()=>{
 const clean=v=>String(v||'').replace(/<[^>]*>|&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim()
 const fold=s=>clean(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim()
 const includes=(t,n)=>!!n&&(' '+fold(t)+' ').includes(' '+fold(n)+' ')
 const topics={
  'subscriptions':['subscription','subscription growth',/\bsubscri(?:ption|ber)s?\b/i],
  'paywall conversion':['conversion','paywall conversion',/\b(?:paywalls?|trial[- ]to[- ]paid|free.trial conversion|subscription (?:moneti[sz]ation|conversion)|convert(?:ing)? (?:more )?(?:free|trial) (?:users|customers))\b/i],
  'retention':['retention','retention churn',/\b(?:churn|retention|retain(?:ing)? (?:users|customers)|cancellation|renewals?)\b/i],
  'user acquisition':['acquisition','user acquisition',/\b(?:user acquisition|CAC|customer acquisition|paid acquisition|performance marketing)\b/i],
  'SEO':['seo','SEO',/\b(?:SEO|organic (?:traffic|search)|search engine optimization)\b/i],
  'content marketing':['content','content marketing',/\b(?:content (?:marketing|growth|strategy|distribution|team|engine)|organic content)\b/i],
  'SaaS':['saas','SaaS',/\bSaaS\b/i]
 }
 const action=/\b(?:built|launched|created|scaled|ran|runs|led|leads|manag(?:es|ed)|executed|grew|reduced|increased|improved|doubled|tripled|cut|optimized|tested|shipped|transformed|reversed|drove|experimented|designed|worked on|responsible for|oversaw|implemented|used .{2,55} to|in charge of|helped .{2,45} (?:build|scale|convert|increase|reduce|grow))\b/i
 const deny=/\b(?:never|did not|not involved|hopes to|plan(?:s|ning)? to|might|fictional|could have|no experience|couldn.t)\b/i
 function plan(brief){
  const c=brief.ctx,keys=c.dimensionKeys||[]
  if(c.route||c.org||c.name||c.handle||c.region||c.excluded?.length||c.role!=='growth'||!keys.length||
     keys.some(k=>!Object.hasOwn(topics,k))||!keys.some(k=>!['SaaS','subscriptions'].includes(k)))return null
  if(/过去一年|近[一二三两\d]年|现任|目前在|当前|现在任职|current(?:ly)?|in (?:the last|20\d\d)|过去\d+|至少.{0,6}%|[0-9]+%|\b(?:VP of|chief|director of|head of)\b/i.test(c.topic))return null
  const trial=keys.includes('paywall conversion')&&/试用|trial/i.test(c.topic)
  const labels=keys.map(k=>topics[k][0])
  if(trial)labels.push('trial')
  const query=keys.map(k=>topics[k][1]).join(' ')
  const lead=trial?'trial to paid':keys.includes('SEO')?'SEO growth':keys.includes('retention')?'churn reduction':query+' growth'
  return {labels,queries:[...new Set([query,lead])],keys,trial}
 }
 function episode(e){
  const id=e?.collectionId,raw=e?.trackViewUrl||''
  if(!Number.isSafeInteger(id)||!/^https:\/\/podcasts\.apple\.com\/[a-z]{2}\/podcast\/[^?#]+\/id\d+\?i=\d+(?:&|$)/i.test(raw)||
     !raw.includes('/id'+id+'?')||!e.description||!e.trackName||!e.collectionName)return
  const title=clean(e.trackName).slice(0,240)
  const body=e.description.slice(0,16000).replace(/<br\s*\/?>|<\/p>/gi,'\n')
  const intro=clean(body.split(/(?:brought to you by|sponsors?:|follow (?:the|us)|where to find|links mentioned|in this episode you.ll|resources:)/i)[0]).slice(0,1320)
  const guest=fold(e.collectionName),url=raw.split('&')[0]
  return {id,guest,title,body,intro,url,year:new Date(e.releaseDate).getUTCFullYear()}
 }
 function names(r){
  const names=new Set()
  const pattern=/(?:^|[^\p{L}])(\p{Lu}[\p{Ll}’'-]+(?: (?:van |de |von )?\p{Lu}[\p{Ll}’'-]+){1,2})(?!\p{L})/gu
  for(const m of (r.intro.slice(0,750)+'\n'+r.title).matchAll(pattern)){
   const n=m[1].replace(/(?:'s|’s)$/,'').replace(/^(?:With|Meet|When|How|Today|Featuring|Why|Ft|Guest|Host|Join|By|From|And) /,'')
   if(!ScoutSocial.full(n)||!includes(r.intro,n)||/\b(?:Guest|Head|Group|Startup|SaaS|Product|Founder|Growth|Marketing|New|Retention|Manager|Subscription|University|Director|Churn|Customer|Chief|Executive|Officer|Join|Interview|Revenue|Paid|Media|Club|Business|Podcast|Their|Case|Learn|Digital|This|Content|Success|Sales|App|Creative|The|Free|Strategy|Team|We|Agency|Trials?|Search|Series|How|With|Today|Career|Former|Staff|Analytics|Software)\b/i.test(n))continue
   if(includes(r.guest,n))continue
   if(!includes(r.title,n)&&!fold(r.intro).startsWith(fold(n)+' ')&&!includes(r.intro.slice(0,140),n))continue
   names.add(n)
  }
  return [...names]
 }
 function cite(r,excerpt){
  return {title:r.title.slice(0,116),url:r.url,excerpt:clean(excerpt).slice(0,320)}
 }
 function identity(r,n){
  const start=r.intro.indexOf(n)
  if(start<0)return
  const lead=r.intro.slice(start+n.length,start+n.length+180)
  const at=lead.match(/^(?:, | who is | is | was | has been | joined | became | — | - | \()(?:(?:the |a |an |former |ex-){0,3})([A-Za-z& .-]{2,55}?) (?:at|@) ([A-Z][A-Za-z0-9.-]{1,33}(?: [A-Z][\w-]+){0,2})\b/)||lead.match(/^(?:, | who is | is | was | has been | joined | became | — | - | \()(?:(?:the |a |an |former |ex-){0,3})([A-Za-z& .-]{2,64}?) (?:at|of|for|@|with) ([A-Z][A-Za-z0-9.-]{1,33}(?: [A-Z][\w-]+){0,2})\b/)
  const co=lead.match(/^ joined ([A-Z][\w.-]{1,30}) as (?:the )?([\w -]{2,36})[,.:]/)
  const title=at?.[1]||co?.[2],org=at?.[2]||co?.[1]
  if(!org||!title||/\b(?:is joined|joined by|interviews?|welcomes?|talks? (?:to|with)|who is|guest today|sits down)\b/i.test(title)||!/\b(?:growth|marketing|product|retention|manager|C[EMPO]O|consultant|founder|SEO|customer success|acquisition|advisor|president|director|churn|head|lead|strategist)\b/i.test(title)||/^(?:Google Analytics|Silicon Valley|The|Business|Growth|Marketing|Digital|New York|Product|Founder|University|His|Her|Their|Sales|Customer|Revenue|SEO|Retention|SaaS|AI|And|How|Over|What|App Store)\b/.test(org))return
  return {title:clean(title),org}
 }
 function routes(r,name){
  const found={x:new Set(),li:new Set()}
  const lines=r.body.replace(/(?<=\S)(?=(?:LinkedIn|X|Twitter|GitHub|Website|Instagram|YouTube)(?: \([^\n:]{1,30}\))?:\s*https?:)/g,'\n').split(/\n/).map(v=>clean(v).replace(/^[•*–—-]\s*/,'')).filter(Boolean)
  let block=0
  for(const row of lines){
   const header=row.match(/^(?:where to find|connect with|find|follow|more about|reach|contact|links for|learn more about)\s+([^:]{3,62}):?$/i)
   if(header){block=fold(header[1])===fold(name)?5:0;continue}
   const explicit=row.match(/^(?:follow|connect with|contact|find) (.{3,65}?) on (LinkedIn|X|Twitter)\s*[:–-]\s*(https:\/\/\S+)$/i)
   if(explicit&&fold(explicit[1])===fold(name)){
    if(/^linkedin$/i.test(explicit[2])){
     const url=PeopleScout.profileURL(explicit[3])
     if(url)found.li.add(url)
    }else{
     const handle=ScoutSocial.xAccount(explicit[3])
     if(handle)found.x.add(handle.toLowerCase())
    }
    continue
   }
   const labelled=fold(row).startsWith(fold(name)+' ')&&row.slice(0,name.length)===name
   const body=labelled?row.slice(name.length).replace(/^(?:['’]s)?(?: on)?\s*/,''):row
   if(block&&/^https:\/\/[\w.-]+\/\S*$/i.test(body)&&!/(?:linkedin\.com|twitter\.com|x\.com)\//i.test(body)){block--;continue}
   const direct=block&&body.match(/^https:\/\/(?:www\.)?(linkedin|twitter|x)\.com\/\S+$/i)
   const match=direct?[body,direct[1],body]:body.match(/^(X|Twitter|LinkedIn)(?: profile)?\s*[:–-]\s*(https:\/\/\S+|@[a-z0-9_]+)\s*$/i)
   if(!match){block=0;continue}
   if(!block&&!labelled)continue
   block=Math.max(0,block-1)
   const value=match[2]
   if(/^linkedin/i.test(match[1])){
    const url=PeopleScout.profileURL(value.split('?')[0]);if(url)found.li.add(url)
   }else{
    const x=ScoutSocial.xAccount(value.startsWith('@')?'https://x.com/'+value.slice(1):value)
    if(x)found.x.add(x.toLowerCase())
   }
  }
  return found
 }
 function extract(r,p){
  const matches=[]
  if(!r||!p.keys.every(k=>topics[k][2].test(r.title+' '+r.intro)))return matches
  if(p.trial&&!/\b(?:trial[- ]to[- ]paid|trial conversions?|(?:convert|converting|conversion).{0,38}trial|trial.{0,32}(?:conversion|paying|paid))\b/i.test(r.intro+' '+r.title))return matches
  for(const name of names(r)){
   const owner=identity(r,name)
   if(!owner)continue
   const start=r.intro.indexOf(name)
   const focus=r.intro.slice(start,start+890).split(/(?<=[.!?])\s+/).slice(0,4)
   const first=name.split(' ')[0]
   const statement=focus.find((s,i)=>!deny.test(s)&&action.test(s)&&
    (i===0||s.startsWith(first+' ')||/^(?:He|She|They|His team|Her team|Their team)\b/.test(s)||includes(s,first+' used'))&&
    p.keys.some(k=>!['subscriptions','SaaS'].includes(k)&&topics[k][2].test(s)))
   if(!statement)continue
   if(p.trial&&!/trial/i.test(statement)||statement.length>440||!includes(statement,owner.org)&&!includes(r.title,owner.org)&&!includes(r.title,name))continue
   matches.push({name,...owner,r,statement})
  }
  return matches
 }
 const cache=new Map()
 async function search(o,brief){
  const c=brief.ctx,p=plan(brief)
  if(!p)return []
  const until=Date.now()+17000
  const load=async(endpoint,params)=>{
   const url='https://itunes.apple.com/'+endpoint+'?'+new URLSearchParams({...params,country:'us'})
   const prev=cache.get(url)
   if(prev&&Date.now()-prev.at<600000)return prev.rows
   const left=until-Date.now()
   if(left<250||o.signal?.aborted)throw Error('timeout')
   const data=await (await o.get(url,{},Math.min(left,8500))).json()
   if(!Array.isArray(data.results))throw Error('invalid response')
   const rows=data.results.map(episode).filter(Boolean)
   if(cache.size>=14)cache.delete(cache.keys().next().value)
   cache.set(url,{rows,at:Date.now()})
   return rows
  }
  const episodes=(term,lane)=>o.tool(lane,'Interviews · '+term,()=>load('search',{term,entity:'podcastEpisode',limit:55}),[])
  const feeds=o.tool('work','Interview topics',async()=>{
   const index=await (await o.get('scout-service/interview-topics.json?v=1',{},3900)).json()
   const score=r=>p.labels.reduce((s,k)=>s+Math.log(1+r.counts[k]||1),0)+.25*Math.log(1+r.counts.linked)
   const best=index.shows.filter(v=>Number.isSafeInteger(v.id)&&v.counts&&p.labels.every(k=>v.counts[k]>0)).sort((a,b)=>score(b)-score(a)).slice(0,4)
   return (await Promise.all(best.map(({id})=>o.tool('work','Podcast · '+id,()=>load('lookup',{id,entity:'podcastEpisode',limit:180}),[])))).flat()
  },[])
  const rows=(await Promise.all([...p.queries.map(t=>episodes(t,'work')),feeds])).flat()
  const people=new Map()
  for(const r of rows)for(const a of extract(r,p)){
   const k=fold(a.name)
   if(!people.has(k))people.set(k,a)
  }
  c.interviews={episodes:new Set(rows.map(v=>v.url)).size,found:people.size}
  const top=[...people.values()].sort((a,b)=>Number(/%|\d+x/i.test(b.statement))-Number(/%|\d+x/i.test(a.statement))).slice(0,4)
  const found=await Promise.all(top.map(async a=>{
   const more=await episodes(a.name,'identity')
   const records=[...new Map([...rows,...more].filter(r=>includes(r.intro,a.name)).map(r=>[r.url,r])).values()]
   const other=records.filter(r=>r.id!==a.r.id&&r.guest!==a.r.guest&&includes(r.title+' '+r.intro.slice(0,520),a.org)&&!includes(r.guest,a.name)&&
      (includes(r.title,a.name)||includes(r.intro.slice(0,160),a.name))&&fold(r.intro.slice(0,120))!==fold(a.r.intro.slice(0,120)))
   if(!other.length)return []
   // An unlabeled link, a host account or a matching display name alone
   // is insufficient. A third show must repeat the *same* named route
   // unless the guest's employer was also present in the same record.
   const anchored=new Set([a.r,...other])
   const channels=records.filter(r=>anchored.has(r)||includes(r.title,a.name)&&!includes(r.guest,a.name)).map(r=>({r,...routes(r,a.name)}))
   const unique=key=>{
    const values=new Map()
    for(const ref of channels)for(const v of ref[key])values.set(v,[...(values.get(v)||[]),ref.r])
    if(values.size!==1)return []
    const [value,refs]=[...values.entries()][0]
    const primary=refs.find(v=>anchored.has(v))
    if(primary)return [value,primary]
    const b=refs.find(r=>r.id!==refs[0].id&&r.guest!==refs[0].guest&&fold(r.intro.slice(0,120))!==fold(refs[0].intro.slice(0,120)))
    const relevant=refs.some(r=>p.keys.some(k=>topics[k][2].test(r.title+' '+r.intro))||/marketing|growth|monetization|subscription|SaaS/i.test(r.title))
    if(!b||!relevant)return []
    return [value,refs[0],b]
   }
   const [handle,origin,confirmation]=unique('x'),[li,owner,second]=unique('li')
   const xAccount=handle&&fold(handle)!==fold(a.org).replace(/ /g,'')?{url:'https://x.com/'+handle,handle,source:origin.url,method:'guest'}:null
   const url=li||xAccount?.url||other[0].url
   const proof=cite(a.r,a.statement),extra=[...new Set([other[0],origin,owner,confirmation,second])].filter(r=>r&&r!==a.r).map(r=>cite(r,r.intro.slice(0,212)))
   const job=a.title+' · '+a.org
   return [{via:'interview',org:a.org,name:a.name,url,headline:job,jobs:[job],about:a.statement,text:a.statement,
    interview:{verified:true,proof,records:extra,year:a.r.year,role:a.title},xAccount}]
  }))
  return found.flat()
 }
 return {search,episode,extract,plan,identity,routes,names}
})()
