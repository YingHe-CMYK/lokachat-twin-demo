// Enrich a verified work record using a person identifier. Discovery and
// role scoring must have finished already. This module never treats a name,
// a search hit or similar handle as a link, and never fetches profile URLs.
const ScoutChannels=(()=>{
 const key=s=>String(s||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
 const unique=values=>[...new Set(values.filter(Boolean))]
 const gh=s=>String(s||'').match(/^https:\/\/github\.com\/([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)\/?$/i)?.[1]?.toLowerCase()
 const li=s=>{
  try{
   const id=decodeURIComponent(String(s||'').match(/^https:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/([^/?#]+)\/?$/i)?.[1]||'')
   return /^[\p{L}\d_-]{3,110}$/u.test(id)?key(id):''
  }catch{return ''}
 }
 const orcid=s=>String(s||'').match(/^https:\/\/orcid\.org\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\/?$/)?.[1]
 const oa=s=>String(s||'').match(/^https:\/\/openalex\.org\/(A[1-9]\d+)\/?$/)?.[1]
 const site=s=>{
  try{
   const u=new URL(s)
   if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.search||u.hash||u.port||
    !/^[a-z\d.-]+\.[a-z]{2,}$/i.test(u.hostname)||/(?:^|\.)(?:github\.com|linkedin\.com|twitter\.com|x\.com|dev\.to|facebook\.com|orcid\.org|openalex\.org|wikidata\.org|wikipedia\.org)$/.test(u.hostname))return ''
   return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'')
  }catch{return ''}
 }
 function person(x){
  if(!x.confirmed||x.supported===false||x.social||x.accountConflict||x.conflict||!x.proof?.url||
    !x.name||x.name.length>95||!ScoutSocial.full(x.name)&&!/^[\u3400-\u9fff]{2,5}$/.test(x.name))return
  const git=unique([gh(x.url),gh(x.github?.url)])
  const links=unique([li(x.url),li(x.li)])
  const authors=unique([oa(x.authorId),oa(x.url)])
  if(git.length>1||links.length>1||authors.length>1||
    x.github?.login&&git[0]!==key(x.github.login))return
  const home=x.homepage?.source&&site(x.homepage.url)
  const orgKey=key(x.org).replace(/\W/g,'')
  const homepage=home&&home.split('.')[0]!==orgKey&&!(x.orgSites||[]).some(u=>site(u)===home)?home:''
  const ids={P2037:git[0],P6634:links[0],P496:orcid(x.url),P10283:authors[0],P856:homepage}
  if(!Object.values(ids).some(Boolean))return
  return {name:x.name,org:x.org,ids,entity:x.personId}
 }
 const conflict=Symbol('conflicting records')
 function vote(p,values,source,method){
  const handles=unique(values.filter(v=>typeof v==='string'&&v).map(v=>key(v).replace(/^@/,'')))
  if(!handles.length)return
  const h=handles[0]
  if(handles.length!==1||!/^[a-z0-9_]{1,15}$/.test(h)||!ScoutSocial.xAccount('https://x.com/'+h)||
   /^(?:team_|support|jobs|careers|helpdesk|official_)|(?:support|careers|helpdesk)$/.test(h)||
   key(p.org).split('/').at(-1).replace(/\W/g,'')===h.replace(/_/g,''))return conflict
  return {handle:h,url:'https://x.com/'+h,method,source}
 }
 function active(v,prop){
  const claims=Array.isArray(v.claims?.[prop])?v.claims[prop]:[]
  return claims.filter(c=>{
   const start=c.qualifiers?.P580?.[0]?.datavalue?.value?.time
   return c.rank!=='deprecated'&&!c.qualifiers?.P582&&(!start||start.slice(1,11)<=new Date().toISOString().slice(0,10))
  }).map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)
 }
 // The reverse lookup is a lead only. Require a current reciprocal ID claim on
 // the same human item, with an exact byline, and reject competing identities.
 function join(p,records){
  const matches=[]
  for(const v of records){
   if(!/^Q[1-9]\d*$/.test(v?.id)||!active(v,'P31').some(q=>q.id==='Q5')||active(v,'P570').length)continue
   const names=[v.labels?.en,v.labels?.zh,...v.aliases?.en||[],...v.aliases?.zh||[]]
   if(!names.some(n=>n?.value&&key(n.value)===key(p.name)))continue
   const overlap=[],different=[]
   for(const [prop,id] of Object.entries(p.ids)){
    if(!id)continue
    const values=unique(active(v,prop).map(k=>prop==='P856'?site(k):typeof k==='string'?key(k):''))
    if(!values.length)continue
    if(values.length===1&&values[0]===(prop==='P856'?id:key(id)))overlap.push(prop)
    else different.push(prop)
   }
   if(!overlap.length)continue
   if(different.length||p.entity&&v.id!==p.entity)return conflict
   matches.push(v)
  }
  if(matches.length!==1)return matches.length?conflict:undefined
  const v=matches[0]
  return vote(p,active(v,'P2002'),'https://www.wikidata.org/wiki/'+v.id+'#P2002','wikidata')
 }
 async function wiki(p,get){
  const api=params=>get('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...params,format:'json',origin:'*'}))
  const prop=['P2037','P6634','P496','P10283'].find(k=>p.ids[k])
  let ids=[]
  if(prop){
   const result=await api({action:'query',list:'search',srnamespace:0,srlimit:5,srprop:'',srsearch:'haswbstatement:'+prop+'='+p.ids[prop]})
   if(result.continue)return conflict
   ids=(result.query?.search||[]).map(v=>v.title)
  }else{
   const result=await api({action:'wbsearchentities',search:p.name,language:'en',type:'item',limit:5})
   if(result['search-continue'])return
   ids=(result.search||[]).map(v=>v.id)
  }
  ids=unique(ids.filter(id=>/^Q[1-9]\d*$/.test(id))).slice(0,5)
  if(!ids.length)return
  const request=prop==='P10283'?[...ids,prop]:ids
  const rows=(await api({action:'wbgetentities',ids:request.join('|'),props:'labels|aliases|claims',languages:'en|zh'})).entities
  if(prop==='P10283'&&rows?.[prop]?.labels?.en?.value!=='OpenAlex ID')return
  if(ids.some(id=>rows?.[id]?.id!==id))return
  return join(p,ids.map(id=>rows[id]))
 }
 // A matching username alone is never evidence. DEV must return both the
 // exact GitHub account explicitly and the same full name as the work record.
 async function dev(p,get){
  const login=p.ids.P2037
  const v=await get('https://dev.to/api/users/by_username?'+new URLSearchParams({url:login}))
  if(v?.type_of!=='user'||key(v.username)!==login||key(v.name)!==key(p.name)||
    key(v.github_username)!==login||!Number.isSafeInteger(v.id)||v.id<=0)return
  return vote(p,[v.twitter_username,ScoutSocial.xAccount(v.website_url)],'https://dev.to/'+login,'dev')
 }
 async function github(p,get){
  const login=p.ids.P2037,url='https://api.github.com/users/'+login
  const v=await get(url)
  if(v?.type!=='User'||key(v.login)!==login||gh(v.html_url)!==login||key(v.name)!==key(p.name)||
    !Number.isSafeInteger(v.id)||v.id<=0||v.suspended_at)return
  const refs=[v.twitter_username,ScoutSocial.xAccount(v.blog)]
  if(!refs.some(Boolean)){
   const linked=await get(url+'/social_accounts')
   if(Array.isArray(linked))for(const item of linked)refs.push(ScoutSocial.xAccount(item.url))
  }
  return vote(p,refs,v.html_url,'github')
 }
 async function enrich(o,rows,ctx={}){
  const pending=rows.map(x=>({x,p:person(x)})).filter(v=>v.p)
    .slice(0,ctx.requireX?8:ctx.contactNeed?3:2)
  if(!pending.length)return
  const stop=Date.now()+(ctx.requireX?6300:3900)
  const cache=new Map()
  const get=url=>{
   const left=stop-Date.now()
   if(o.signal?.aborted||left<100)throw Error('timeout')
   if(!cache.has(url))cache.set(url,o.get(url,{redirect:'error'},Math.min(3200,left)).then(v=>v.json()))
   return cache.get(url)
  }
  const lookup=(p,label,fn)=>o.tool('contact',label,async()=>{
   const v=await fn(p,get)
   return v?[v]:[]
  },[])
  const single=async({x,p})=>{
   const responses=await Promise.all([
    lookup(p,'Wikidata · profile ID',wiki),
    p.ids.P2037?lookup(p,'DEV · GitHub ID',dev):[],
    p.ids.P2037?lookup(p,'GitHub · linked account',github):[]
   ])
   if(o.signal?.aborted||x.social||x.accountConflict||!x.confirmed)return
   const signals=responses.flat()
   if(!signals.length)return
   if(signals.includes(conflict)||unique(signals.map(v=>v.handle)).length!==1){
    x.accountConflict=true
    return
   }
   x.social=signals.find(v=>v.method==='github')||signals[0]
   if(p.ids.P2037){
    const linked=signals.find(v=>v.method==='github')||signals.find(v=>v.method==='dev')
    if(linked)x.developerProof=linked.source
   }
   if(!Array.isArray(x.evidence))x.evidence=[]
   for(const ref of signals){
    if(!x.evidence.some(e=>e.url===ref.source))x.evidence.push({title:x.name+' · X @'+ref.handle,url:ref.source})
   }
  }
  const queue=pending.values()
  await Promise.all(Array.from({length:Math.min(2,pending.length)},async()=>{
   for(const v of queue){
    if(o.signal?.aborted||stop-Date.now()<100)return
    await single(v)
   }
  }))
 }
 return {enrich}
})()
