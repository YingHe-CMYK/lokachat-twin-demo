// A Wikidata organization or product record identifies a public site, never the author. The returned
// quote must attribute this exact company or product to a named person.
const agent='TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'
const forbidden=/\b(?:noindex|nosnippet|none|max-snippet\s*:\s*0)\b/i
const clean=s=>s.replace(/\s+/g,' ').trim()
const key=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const blocked=new Set(('example local localhost internal test nip sslip localtest lvh localho staging cloud cloudflare workers pages github gitlab netlify vercel glitch heroku herokuapp render onrender aws amazonaws azure azurewebsites google googleapis googleusercontent googledrive googlecloud firebase firebaseapp dropbox cloudfront wordpress wix wixsite squarespace sites carrd notion medium tumblr blogspot webflow linktree linktr substack apple itunes apps play youtube twitter linkedin facebook instagram threads tiktok x reddit discord snapchat pinterest twitch whatsapp producthunt shopify myshopify bitly tinyurl short cutt goo rb rebrandly isgd appspot appstore onelink branch adjust appsflyer').split(' '))
const entityKey=id=>typeof id==='string'&&/^Q[1-9]\d{0,9}$/.test(id)
function identify(row,entityId){
 if(row?.id!==entityId||row.type!=='item')return
 const claims=prop=>(row.claims?.[prop]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
 const types=claims('P31').map(c=>c.mainsnak?.datavalue?.value?.id)
 if(/\bpersonal (?:web ?page|website|home ?page|blog|site)\b/i.test(row.descriptions?.en?.value||'')||!types.length||types.some(t=>!entityKey(t)||['Q5','Q4167410','Q13406463','Q2737701'].includes(t))||
    claims('P576').length||claims('P570').length||claims('P569').length||claims('P734').length||claims('P735').length)return
 const org=row.labels?.en?.value,title=row.sitelinks?.enwiki?.title
 if(typeof org!=='string'||typeof title!=='string'||!/^[a-z0-9][a-z0-9 &'.-]{2,54}$/i.test(org)||
   key(org)!==key(title.replace(/ \((?:app|software|company|software company|website|application|service|platform|business|organization|mobile app)\)$/i,'')))return
 const sites=claims('P856').map(c=>c.mainsnak?.datavalue?.value)
 if(sites.length!==1||typeof sites[0]!=='string')return
 const m=sites[0].match(/^https:\/\/(?:www\.)?([a-z][a-z0-9-]{1,42}[a-z0-9])\.(?:com|org|net|co|io|app|dev|ai|so|me|tech|software|tools|us|de|fr|ca|uk|it|se|ch|nl|fi|es|dk|no|au|in|jp)\/?$/i)
 if(!m||m[1].includes('--')||blocked.has(m[1].toLowerCase()))return
 if(key(org)!==key(m[1]))return
 return {site:new URL(sites[0]).origin,org}
}

async function read(url,kind,deadline){
 const remaining=deadline-Date.now()
 if(remaining<=0)throw Error('deadline')
 const r=await fetch(url,{redirect:'manual',headers:{'User-Agent':agent},signal:AbortSignal.timeout(Math.min(4100,remaining))})
 const type=r.headers.get('content-type')||''
 const mime=kind==='json'?/^application\/json\b/i:kind==='html'?/^text\/html\b/i:/^text\/plain\b/i
 const limit=kind==='html'?1200000:kind==='json'?350000:64000
 if(kind==='robots'&&[404,410].includes(r.status)){await r.body?.cancel();return ''}
 if(r.status!==200||r.redirected||!mime.test(type)||Number(r.headers.get('content-length'))>limit){
  await r.body?.cancel();throw Error('not a public document')
 }
 const stream=r.body.getReader(),decoder=new TextDecoder()
 let total=0,s=''
 try{
  for(;;){
   const {value,done}=await stream.read()
   if(done)break
   if((total+=value.byteLength)>limit)throw Error('size')
   s+=decoder.decode(value,{stream:true})
  }
 }finally{await stream.cancel().catch(()=>{})}
 s+=decoder.decode()
 if(kind!=='html')return s
 if(/\bdata-nosnippet\b|<title>\s*(?:access denied|just a moment|captcha)/i.test(s))throw Error('unavailable')
 const directives=[r.headers.get('x-robots-tag'),...(s.match(/<meta\b[^>]*>/gi)||[]).filter(tag=>/robots|twinpublicpreview/i.test(tag))].join(' ')
 const html=s.replace(/<!--[^]*?-->|<(script|style|noscript|svg|iframe|template|blockquote|aside)\b[^>]*>[^]*?<\/\1\s*>/gi,' ')
 return {html,quote:!forbidden.test(directives),follow:!(/\b(?:nofollow|none)\b/i.test(directives))}
}

// Treat disallows conservatively across matching groups. A robots wildcard
// such as /*.pdf$ must match the suffix, not every path starting with /.
function policy(text){
 let applies=false,started=false
 const denied=[]
 for(const row of text.split(/[\r\n]+/)){
  const match=row.split('#')[0].trim().match(/^([\w-]+)\s*:\s*(.*)$/)
  if(!match)continue
  const field=match[1].toLowerCase(),value=match[2].trim().toLowerCase()
  if(field==='user-agent'){
   applies=(!started&&applies)||value==='*'||value==='twinpublicpreview'
   started=false
  }else if(field==='disallow'||field==='allow'){
   started=true
   if(!applies||field==='allow'||!value)continue
   const pattern=decodeURIComponent(value),end=pattern.endsWith('$')
   const parts=(end?pattern.slice(0,-1):pattern).split('*')
   denied.push(path=>{
    if(!path.startsWith(parts[0]))return false
    if(parts.length===1)return !end||path===parts[0]
    let offset=parts[0].length
    for(let i=1;i<parts.length;i++){
     if(end&&i===parts.length-1)return path.endsWith(parts[i])&&path.length-offset>=parts[i].length
     offset=path.indexOf(parts[i],offset)
     if(offset===-1)return false
     offset+=parts[i].length
    }
    return true
   })
  }
 }
 return path=>!denied.some(check=>check(path.toLowerCase()))
}
const mainPath=/^\/(?:en(?:-us)?\/)?(?:about(?:-us)?|company|team|our-(?:team|story|company)|founders|who-we-are|press(?:-room)?|newsroom)(?:\/(?:team|about|founders|press|our-story))?\/?$/i
const releasePath=/^\/(?:en(?:-us)?\/)?(?:news|newsroom|press|press-releases)\/(?:[a-z0-9-]{1,30}\/){0,2}[a-z0-9-]{6,134}\/?$/i
function links(html,{site,org}){
 const paths=new Set()
 for(const [tag] of html.matchAll(/<a\s[^>]{1,1300}>/gi)){
  if(/\bnofollow\b/i.test(tag))continue
  const href=tag.match(/\shref\s*=\s*["']([^"'\s<>]{1,245})["']/i)?.[1]
  if(!href)continue
  const path=href.startsWith(site+'/')?href.slice(site.length):href
  if(mainPath.test(path)||releasePath.test(path)&&key(path.split('/').filter(Boolean).pop()).includes(key(org))&&
   /(?:launch|announc|release|introduc|feature|founder|story|unveil)/i.test(path))paths.add(path)
 }
 return [...paths]
}

function evidence(html,org){
 const text=html.replace(/<\/?(?:p|h[1-6]|div|li|br|section|article)\b[^>]*>/gi,'\n').replace(/<[^>]*>/g,' ')
  .replace(/&#(?:x27|39);|&(?:apos|rsquo);/gi,"'").replace(/&(?:nbsp|thinsp);/gi,' ').replace(/&amp;/gi,'&')
  .replace(/&(?:ldquo|rdquo|quot);/gi,'"')
 const brand=org.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const name="([\\p{Lu}][\\p{L}’'.-]{1,29}(?: (?:de |van |von )?[\\p{Lu}][\\p{L}’'-]{1,29}){1,3}?)"
 const title='((?:co[- ]?)?founder|creator|developer)'
 const verb='((?:co[- ]?)?founded|created|developed|built)'
 const roles=[
  new RegExp('^'+brand+' (?:was |is )?'+verb+'(?: in (?:[a-z]+ )?\\d{4})? by '+name+'(?=$|[,.;]| (?:in|and|to|who|for) )','iu'),
  new RegExp('(?:^|\\b(?:said|says|added|explains|by) )'+name+', (?:the )?'+title+'(?: (?:and|&) (?:CEO|CTO))? of '+brand+'(?=$|[,;!?]|\\.(?: |$))','iu'),
  new RegExp('^'+name+' '+verb+' '+brand+'(?=$|[,.;]| (?:in|to|with) )','iu')
 ]
 for(const line of text.split(/\n|(?<=[.!?])\s+(?=[A-Z])/)){
  if(line.length>650)continue
  const sentence=clean(line).replace(/ +([.,;:])/g,'$1')
  if(!sentence||!/(?:founded|founder|creator|created|developed|developer|built)/i.test(sentence)||
    /@|https?:|[<>]|\d{7}|\b(?:former(?:ly)?|previously|ex-|acquired|sold|prior to|left|resigned|before joining|no longer|not|never|allegedly|rumored|other company)\b/i.test(sentence.replace(/^.*?\b(?:said|says|added) /i,'')))continue
  for(const [index,rule] of roles.entries()){
   const m=sentence.match(rule)
   if(!m)continue
   const [person,credit]=index===0?[m[2],m[1]]:[m[1],m[2]]
   if(!/^\p{Lu}[\p{L}’'.-]+(?: (?:de |van |von )?\p{Lu}[\p{L}’'-]+){1,3}$/u.test(person)||
     /\b(?:Team|Labs|Studio|Inc|LLC|Corp|Company|Group|Partners|Technologies|Software|Ventures|CEO|CTO|Capital|Founder|The|And)\b/i.test(person)||key(person)===key(org))continue
   const quote=clean(m[0].replace(/^(?:said|says|added|explains|by) /i,''))
   if(quote.length<=175)return {name:person,role:/found/i.test(credit)?'Founder':'Creator',quote}
  }
 }
}

async function lookup(entityId){
 const deadline=Date.now()+10500
 const data=JSON.parse(await read('https://www.wikidata.org/wiki/Special:EntityData/'+entityId+'.json','json',deadline))
 const info=identify(data.entities?.[entityId],entityId)
 if(!info)return null
 const {site,org}=info
 const allowed=policy(await read(site+'/robots.txt','robots',deadline))
 if(!allowed('/'))return null
 const queue=['/'],seen=new Set()
 while(queue.length&&seen.size<5){
  const path=queue.shift()
  if(seen.has(path)||!allowed(path))continue
  seen.add(path)
  const page=await read(site+path,'html',deadline).catch(()=>null)
  if(!page)continue
  const proof=page.quote&&evidence(page.html,org)
  if(proof)return {entityId,org,...proof,site,source:site+path}
  if(page.follow&&(path==='/'||mainPath.test(path)))for(const next of links(page.html,info)){
   if(!seen.has(next)&&!queue.includes(next)&&queue.length<10)queue.push(next)
  }
 }
 return null
}

export async function vendor(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==1||!Object.hasOwn(data,'entityId')||
    !entityKey(data.entityId))return null
 const {entityId}=data
 const cache=globalThis.caches?.default
 const key='https://lokachat-scout-research.yinghe-vela-live.workers.dev/vendor/v2/'+entityId
 const saved=await cache?.match(key).catch(()=>null)
 if(saved)return saved.json()
 const result=await lookup(entityId).catch(()=>null)
 if(result)await cache?.put(key,Response.json(result,{headers:{'Cache-Control':'public,max-age=21600'}})).catch(()=>{})
 return result
}
