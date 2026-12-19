// Resolve an existing public product record, never a client-supplied URL.
// Only sitemap-listed help pages and a first-party founding statement may
// be summarized. No arbitrary path, page content or redirect is relayed.
const collapse=s=>s.replace(/\s+/g,' ').trim()
const plain=s=>collapse(s.replace(/<!--[^]*?-->|<(script|style|noscript|svg|template|footer|nav)\b[^>]*>[^]*?<\/\1>/gi,' ')
 .replace(/<[^>]*>/g,' ').replace(/&nbsp;/ig,' ').replace(/&amp;/ig,'&').replace(/&#(?:x27|39);|&(?:apos|rsquo);/ig,"'"))
const key=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'')
const safeId=id=>/^Q[1-9]\d{0,9}$/.test(id)
const allowedName=s=>/^[\p{Lu}][\p{L}'’.-]+(?: (?:de |van |von )?[\p{Lu}][\p{L}'’.-]+){1,3}$/u.test(s)
const publicSite=/^https:\/\/(?:www\.)?([a-z][a-z0-9-]{2,44})\.(com|net|org|io|dev|co|app|ai|so|me|cloud|tech|software|tools|blog)\/?$/
export function official(row){
 if(!safeId(row?.id)||row?.type!=='item')return
 const label=row.labels?.en?.value||'',title=row.sitelinks?.enwiki?.title||''
 const active=k=>(row.claims?.[k]||[]).filter(v=>v.rank!=='deprecated'&&!v.qualifiers?.P582).map(v=>v.mainsnak?.datavalue?.value)
 const sites=[...new Set(active('P856'))],match=sites.length===1&&String(sites[0]).match(publicSite)
 if(!match||!/^[a-z0-9][a-z0-9. -]{2,60}$/i.test(label)||key(label)!==key(title.split(' (')[0])||key(label)!==key(match[1])||
    !active('P31').length||active('P31').some(t=>['Q5','Q4167410'].includes(t?.id))||active('P576').length||
    /^(?:example|localhost|internal|local|nip|sslip|github|workers|cloudflare|twitter|google|youtube|facebook|linkedin)$/i.test(match[1]))return
 return {id:row.id,site:new URL(sites[0]).origin,label,title}
}
export function authorLinks(html,org){
 const out=[]
 for(const paragraph of html.match(/<p\b[^>]*>[^]*?<\/p>/gi)||[]){
  if(paragraph.length>2800)continue
  const text=plain(paragraph)
  const m=text.match(/^(.{2,70}?) (?:was |is )?(?:co-)?(?:founded|created|developed|built|started|launched)(?: in (?:[a-z]+ )?\d{4})? by (.{3,260})/i)
  if(!m||key(m[1])!==key(org))continue
  const names=m[2].replace(/ +([.,;])/g,'$1').split(/, (?:with|a |an |who |when |to |in |for )|[.;]/)[0].trim()
  for(const a of paragraph.matchAll(/<a\s[^>]{0,400}?\bhref=["'](https:\/\/[^\s"'<>()?#]+)["'][^>]*>([^<]{3,85})<\/a>/gi)){
   const name=plain(a[2])
   if(!allowedName(name)||!names.split(/\s*(?:&|,|\band\b)\s*/).includes(name))continue
   const github=/^https:\/\/github\.com\/[a-z0-9-]{1,39}\/?$/i.test(a[1])
   const site=a[1].match(/^https:\/\/((?:[a-z][a-z0-9-]{0,46}\.){1,3}[a-z]{2,15})\/?$/)
   if(!github&&!/^https:\/\/(?:www\.)?linkedin\.com\/in\/[a-z0-9-]+\/?$/i.test(a[1])&&
      !(site&&key(site[1]).includes(key(name))&&!/\.(?:local|internal|invalid|onion|test|localhost)$/.test(site[1])))continue
   out.push({name,url:a[1],role:/founded|started/i.test(text.split(' by ')[0])?'Founder':'Creator'})
  }
 }
 return [...new Map(out.map(v=>[v.name,v])).values()].slice(0,4)
}
const meta=/noindex|nosnippet|none\b/i
async function page(url,kind,read){
 const r=await read(url,{headers:{'User-Agent':'TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'},redirect:'manual',signal:AbortSignal.timeout(4500)})
 const max=kind==='robots'?64000:1350000
 if(kind==='robots'&&[404,410].includes(r.status)){await r.body?.cancel();return ''}
 const acceptable=kind==='html'?/text\/html/i:kind==='xml'?/(?:text|application)\/xml/i:/text\/plain/i
 if(!r.ok||r.redirected||!acceptable.test(r.headers.get('content-type'))||Number(r.headers.get('content-length'))>max||meta.test(r.headers.get('x-robots-tag')||'')){
  await r.body?.cancel();throw Error('Not a public document')
 }
 const reader=r.body.getReader(),decoder=new TextDecoder()
 let total=0,s=''
 try{
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if((total+=value.byteLength)>max)throw Error('size')
   s+=decoder.decode(value,{stream:true})
  }
 }finally{await reader.cancel().catch(()=>{})}
 s+=decoder.decode()
 if(kind==='html'&&/<meta [^>]*(?:noindex|nosnippet|name=["']robots["'][^>]*\bnone\b)/i.test(s))throw Error('private')
 return s
}
export function rules(text){
 let applies=false,group=false
 const denied=[]
 for(const row of text.toLowerCase().split(/\r?\n/)){
  const [name,v]=row.split('#')[0].split(':').map(s=>s.trim())
  if(name==='user-agent'){applies=(!group&&applies)||v==='*'||v==='twinpublicpreview';group=false}
  else if(name==='disallow'||name==='allow'){
   group=true
   if(applies&&v&&name==='disallow')denied.push(v.split(/[*$]/)[0])
  }
 }
 return path=>!denied.some(s=>path.toLowerCase().startsWith(s))
}
const paths=(s,base)=>[...new Set([...s.matchAll(/<loc>\s*(https:\/\/[a-z0-9.-]+\/[a-z0-9._/-]{1,150})\s*<\/loc>/ig)]
 .filter(m=>m[1].startsWith(base+'/')&&!m[1].includes('/.')&&!m[1].includes('//',8)).map(m=>m[1].slice(base.length)))]
const section=/^\/(?:docs|help|manual|support|guides|knowledge-base)\//
export function choose(paths,topics){
 const selected=[]
 for(const topic of topics){
  const matches=paths.filter(p=>section.test(p)&&/^\/[a-z0-9-]+(?:\/[a-z0-9-]+){1,4}\/?$/.test(p))
  const score=p=>topic.findIndex(v=>p.split(/[/-]/).some(w=>w===v||w===v+'s'||w===v+'ing'))*200+p.length
  const best=matches.filter(p=>topic.some(v=>p.split(/[/-]/).some(w=>w===v||w===v+'s'||w===v+'ing')))
   .sort((a,b)=>score(a)-score(b))[0]
  if(best&&!selected.includes(best))selected.push(best)
 }
 return selected.slice(0,3)
}
function snippets(html,topics){
 const area=html.match(/<article\b[^>]*>([^]*?)<\/article>/i)?.[1]||html.match(/<main\b[^>]*>([^]*?)<\/main>/i)?.[1]||''
 const body=plain(area).slice(0,14000)
 if(!body||/captcha|access denied|just a moment/i.test(body))return []
 const chunks=body.split(/(?<=[.!?])\s+/).filter(v=>v.length>=14&&v.length<=380&&!/\S+@\S+|https?:\/\/|[0-9]{8}/.test(v))
 return chunks.filter(v=>topics.flat().some(k=>v.toLowerCase().includes(k))).slice(0,9)
}
export async function lookup(id,topics,read=(url,options)=>fetch(url,options)){
 if(!safeId(id)||!Array.isArray(topics)||!topics.length||topics.length>3||
    !topics.every(r=>Array.isArray(r)&&r.length&&r.length<=5&&r.every(t=>typeof t==='string'&&/^[a-z]{4,22}$/.test(t))))return null
 const r=await read('https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims%7Clabels%7Csitelinks&sitefilter=enwiki&languages=en&format=json&ids='+id,{headers:{'User-Agent':'TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'},redirect:'manual',signal:AbortSignal.timeout(7500)})
 if(!r.ok)return null
 const info=official((await r.json()).entities?.[id])
 if(!info||info.id!==id)return null
 const {site}=info,allowed=rules(await page(site+'/robots.txt','robots',read))
 const get=(p,kind='html')=>allowed(p)?page(site+p,kind,read).catch(()=>''):Promise.resolve('')
 const [authors,docs]=await Promise.all([(async()=>{
  for(const p of ['/about/','/about']){
   const h=await get(p)
   if(h)return authorLinks(h,info.label).map(a=>({...a,source:site+p}))
  }
  return []
 })(),(async()=>{
  let links=paths(await get('/sitemap.xml','xml'),site)
  const index=links.find(p=>section.test(p)&&/\/sitemap(?:-posts|-articles)?\.xml$/.test(p)&&allowed(p))
  if(index)links=links.concat(paths(await get(index,'xml'),site))
  return (await Promise.all(choose(links.filter(allowed),topics).map(async p=>({url:site+p,snippets:snippets(await get(p),topics)})))).filter(v=>v.snippets.length)
 })()])
 return authors.length||docs.length?{...info,authors,docs}:null
}
export async function manual(id,topics){
 if(!safeId(id)||!Array.isArray(topics)||JSON.stringify(topics).length>450)return null
 const cache=caches.default
 const key='https://lokachat-scout-research.yinghe-vela-live.workers.dev/documents/'+id+'?terms='+encodeURIComponent(JSON.stringify(topics))
 const saved=await cache.match(key)
 if(saved)return saved.json()
 const result=await lookup(id,topics)
 if(result)await cache.put(key,Response.json(result,{headers:{'Cache-Control':'public,max-age=21600'}}))
 return result
}
