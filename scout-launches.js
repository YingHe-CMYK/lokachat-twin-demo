// Search launch posts independently of the directory. Match exact domains only.
// A post can corroborate a product, never establish the poster's identity or role.
const ScoutLaunches=(()=>{
 const host=value=>{
  try{
   const url=new URL(value)
   const name=url.hostname.toLowerCase().replace(/^www\./,'')
   if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.port||
     !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(name)||/(^|\.)(github\.com|medium\.com|youtube\.com|apps\.apple\.com|google\.com|ycombinator\.com|x\.com|twitter\.com|notion\.site)$/.test(name))return ''
   return name
  }catch{return ''}
 }
 const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&(?:quot|amp|#x27|#x2F);/g,' ').replace(/\s+/g,' ').trim()
 function parse(data,brief){
  const results=new Map()
  for(const hit of (data?.hits||[]).slice(0,35)){
   const title=clean(hit.title),domain=host(hit.url)
   if(!domain||results.has(domain)||!/^(?:Show|Launch) HN:\s/i.test(title)||!/^\d{1,13}$/.test(hit.objectID))continue
   const text=[title,clean(hit.story_text).slice(0,700)].join(' ').trim()
   const excerpt=text.slice(0,315)
   if(!brief.taskOK(excerpt)||/we no longer|doesn['’]t|unlike other|we don't/i.test(excerpt))continue
   results.set(domain,{host:domain,kind:'post',excerpt:excerpt+(text.length>315?'…':''),url:'https://news.ycombinator.com/item?id='+hit.objectID,title:title.slice(0,130)})
  }
  return [...results.values()]
 }
 async function search(o,brief){
  const c=brief.ctx
  const terms=[...new Set((c.dimensionKeys||[]).join(' ').toLowerCase().match(/\b[a-z]{3,22}\b/g)||[])].filter(k=>!['options','field','lead','source','processing'].includes(k))
  if(!terms.length||c.name||c.org||c.handle)return []
  const queries=[terms.slice(0,3).join(' ')]
  if(terms.length>1)queries.push(terms.at(-1))
  const pages=await Promise.all(queries.map(query=>o.tool('work','Hacker News · '+query,async()=>{
   const response=await o.get('https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=35&query='+encodeURIComponent(query),{},5000)
   return parse(await response.json(),brief)
  },[])))
  return [...new Map(pages.flat().map(r=>[r.host,r])).values()]
 }
 function merge(index,projects,posts){
  const domains=new Map(posts.map(p=>[p.host,p]))
  const matches=index.items.filter(row=>domains.has(row[3]))
  const ids=new Set(projects.map(row=>row[0]))
  const extra=matches.filter(row=>!ids.has(row[0])).slice(0,3)
  return [...projects.filter(r=>domains.has(r[3])),...extra,...projects.filter(r=>!domains.has(r[3]))]
 }
 // Re-check a bounded number of distinct projects after initial ranking. Read
 // the official text from the server's vetted domain list. No arbitrary fetches.
 async function verify(o,brief,people){
  const c=brief.ctx
  if(!c.indexSize||!o.api||o.signal?.aborted)return
  const pool=people.filter(x=>['yc','exchange','snapshot'].includes(x.catalog?.kind)&&!x.catalog.website&&!x.catalog.corroboration&&x.catalog.site)
  if(!pool.length)return
  const index=await ScoutDiscovery.corpus(o)
  const hints=[...new Set([...(c.dimensionKeys||[]).join(' ').toLowerCase().match(/[a-z]{3,25}/g)||[],...(c.searchHints||[]).flatMap(h=>h.words)])].filter(k=>/^[a-z]{3,25}$/.test(k)).slice(0,30)
  if(!hints.length)return
  const selected=new Map()
  for(const x of pool){
   const slug=x.catalog.source.split('/').at(-1),domain=host(x.catalog.site)
   const row=index.items.find(r=>r[3]===domain&&(x.catalog.kind!=='yc'||r[2]===slug))
   if(row&&domain&&!selected.has(domain)&&selected.size<3)selected.set(domain,row[0])
  }
  await Promise.all([...selected].map(([domain,id])=>o.tool('identity',domain+' · product',async()=>{
   const raw=await o.get(o.api+'/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,hints})},4900)
   const page=await raw.json()
   if(page.id!==id||!['https://'+domain+'/','https://www.'+domain+'/'].includes(page.url)||!Array.isArray(page.excerpts))return []
   const quote=page.excerpts.flatMap(v=>{
    if(typeof v!=='string'||v.length>=350)return []
    const text=v.replace(/(?:Toggle ){2,}.*/, '').trim()
    const before=text.split(/(?<=[.?!]) +/).filter((_,i)=>i<2).join(' ')
    return [before,text]
   }).find(v=>typeof v==='string'&&v.length>=22&&v.length<350&&brief.taskOK(v)&&!/\b(?:unlike|never|instead of|not supported|doesn['’]t|no longer)\b/i.test(v))
   if(!quote)return []
   const record={title:domain,url:page.url,excerpt:quote,kind:'site'}
   for(const x of pool)if(host(x.catalog.site)===domain)x.catalog.corroboration=record
   return [record]
  },[])))
 }
 return {host,parse,search,merge,verify}
})()
