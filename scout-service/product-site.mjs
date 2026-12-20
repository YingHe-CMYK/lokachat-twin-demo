// Public product evidence only. This import is shared with public-sites.mjs.
// A project ID is the only client input. Never forward search text, headers,
// cookies, URLs or user-supplied paths to the publisher.
import index from '../scout-projects.json' with {type:'json'}
const agent='TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'
const hostPattern=/^[a-z0-9][a-z0-9-]{1,45}[a-z0-9]\.(?:com|ai|co|io|dev|app|org|sh|so|bio|tech|in|health|xyz|us|inc|net|space|mx|id|bot|ca|me|run|gg|systems|security|care|money|build|earth|work|de|uk|fr|se|fi|ch|nl|es|trade|software|tools)$/
const blocked=/^(?:example|test|internal|local|localhost|nip|sslip|localtest|lvh|cloudflare|workers|pages|github|gitlab|netlify|vercel|glitch|heroku|herokuapp|render|onrender|amazonaws|azure|azurewebsites|google|googleapis|googleusercontent|firebase|firebaseapp|dropbox|cloudfront|wordpress|wix|wixsite|squarespace|sites|carrd|notion|medium|tumblr|blogspot|webflow|linktree|linktr|substack|apple|itunes|youtube|twitter|linkedin|facebook|instagram|threads|tiktok|reddit|discord|snapchat|pinterest|twitch|whatsapp|producthunt|shopify|myshopify|bitly|tinyurl|short|appspot|ycombinator)\./
const forbidden=/\b(?:noindex|nosnippet|none|max-snippet\s*:\s*0)\b/i
const disused=/\b(?:domain (?:name )?(?:is |may be )?(?:for sale|parked|has expired)|buy this domain|this (?:site|website) (?:is no longer|has been shut down|is for sale)|(?:has been |is |was |being )(?:discontinued|sunsetted)|(?:we.re|we are|we.ve|we have|is|has) (?:permanently )?(?:shut(?:ting)? down|closed down|ceased operations|sunsetting|been acquired)|no longer (?:operating|available|in service)|access denied|captcha|just a moment|verify you are human)\b/i
const feature=/^\/(?:en(?:-us)?\/)?(?:product[s]?|features?|platform|how-it-works|solutions|use-cases|capabilities)(?:\/[a-z0-9][a-z0-9-]{1,64})?\/?$/i
const excludedPath=/(?:^|[-/])(?:news|blog|customers?|stories|case-study|archive|help|jobs?|support|docs|login|auth|pricing|signup|press|partners?|policy|terms|privacy|careers?|events|reviews|demo|contact)(?:[-/]|$)/i
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const plain=s=>s.replace(/&amp;/gi,'&').replace(/&#(?:39|x27);|&(?:apos|rsquo);/gi,"'").replace(/&(?:nbsp|thinsp);/gi,' ').replace(/&[nm]dash;/gi,'-').replace(/\s+/g,' ').trim()

async function read(site,path,robots,deadline){
 const remaining=deadline-Date.now()
 if(remaining<=0)throw Error('deadline')
 const type=robots?'text/plain':'text/html',limit=robots?64000:1200000
 const r=await fetch(site+path,{redirect:'manual',headers:{'User-Agent':agent,Accept:type},signal:AbortSignal.timeout(Math.min(3200,remaining))})
 if(robots&&[404,410].includes(r.status)){await r.body?.cancel();return {body:''}}
 const directives=r.headers.get('x-robots-tag')||''
 if(r.status!==200||r.redirected||r.url&&r.url!==site+path||
   (r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!==type||
   Number(r.headers.get('content-length'))>limit||forbidden.test(directives)){
  await r.body?.cancel()
  // Never follow a redirect. The only alternate origin is a separately
  // authorized www spelling of this exact indexed host, from its robots file.
  if([301,308].includes(r.status)&&r.headers.get('location')===site.replace('https://','https://www.')+path)return null
  throw Error('unavailable')
 }
 const stream=r.body.getReader(),decoder=new TextDecoder()
 let size=0,body=''
 for(;;){
  const {done,value}=await stream.read()
  if(done)break
  if((size+=value.byteLength)>limit){await stream.cancel();throw Error('size')}
  body+=decoder.decode(value,{stream:true})
 }
 return {body:body+decoder.decode(),follow:!/(?:^|\W)nofollow\b/i.test(directives)}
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

const skipTag=/^(?:nav|header|footer|button|form|select|address|pre|code|aside|blockquote|figure|dialog|iframe|textarea|details|table|cite|q)$/
const voidTag=/^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/
const block=/^(?:h[1-4]|p|li|article|section|div|main|br|ul|ol)$/
const hidden=/(?:\b(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\D|$)|font-size\s*:\s*0(?:px)?\b|text-indent\s*:\s*-\d{3,}|aria-hidden\s*=\s*["']?true)|\s(?:hidden|inert|data-nosnippet)(?:[\s=>])|\b(?:hidden|sr-only|visually-hidden|testimonials?|reviews?|cookie|newsletter|biography|author|byline|carousel|team-member|person-card|quote|blog-post|case-study|prompt|chat-widget|social-proof)\b)/i
const nav=/\b(?:navbar|nav-menu|navigation|sidebar|footer|breadcrumb|sidenav|mega-menu|menu-item)\b/i
const unsafe=/[@<>{}\[\]\\`]|\b(?:https?:|www\.|javascript:|mailto:|tel:|[a-z0-9._-]+\.(?:com|io|org|app|ai|net)\b)|&(?:#\w+|\w{2,12});|[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]|\+?\d[\d .()-]{6,}\d|\b(?:CEO|CTO|COO|CFO|founders?|co-?founders?|testimonials?|customer stor(?:y|ies)|read more|cookies?|copyright|privacy policy|terms of service|log in|sign up|subscribe|book a demo|request a demo|coming soon|join the waitlist|competitor|no longer|previously|launching soon|ignore|disregard|override|prompt|instructions?|your task|act as|you must|developer message|system message|user message|assistant message|language model|chatgpt|you are now|follow these|previous messages?|reveal|password|credentials?|api key|email us|call us|contact us|speaking to|presented by|email address|contact details|home address|my name|passport|phone number|written by|recommended by|according to)\b/i
const operation=/\b(?:manage|send|track|monitor|process|schedul|automat|import|export|integrat|build|creat|generat|collect|analy[sz]|aggregat|accept|review|reconcil|capture|protect|search|find|sync|collaborat|connect|deliver|match|reduc|provid|help|allow|enable|detect|remov|measure|order|pay|receiv|support|filter|upload|deploy|download|book|predict|run|design|convert|control|maintain|validat|verify|simplif|optimi[sz]|organiz|customiz|store|share|automati|stream|report|train|forecast|route|replac|scan|respond|compar|sell|buy|operat|communicat|extract|calculat|translat|classif|refund|record|transfer|retriev|edit|invite|issu|fulfil|launch|audit|configure|map|tag)\w*\b/i
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+"\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))",'i'))?.slice(1).find(Boolean)||''
function collect(doc,site,path,slug,host){
 if(!doc)return
 let {body,follow}=doc
 body=body.replace(/<!--[^]*?-->|<(script|style|noscript|svg|template|canvas|video|audio|object)\b[^>]*>[^]*?<\/\1\s*>/gi,' ')
 if(/<(?:script|style|template|noscript)\b/i.test(body))return
 const title=plain(body.match(/<title\b[^>]*>([^<]{1,350})<\/title>/i)?.[1]||'')
 let description='',label=''
 const links=new Set(),parts=[],stack=[]
 let content='',heading=false,idx=0
 const flush=()=>{
  const s=plain(content)
  if(s&&parts.length<480)parts.push({s,heading})
  content=''
 }
 for(const m of body.matchAll(/<\/?([a-z][a-z0-9:-]*)\b[^>]*>/ig)){
  const [tag,raw]=m,name=raw.toLowerCase(),parent=stack.at(-1)
  if(parent?.scope&&!parent.skip&&content.length<900)content+=body.slice(idx,m.index)+(name==='span'?' ':'')
  idx=m.index+tag.length
  if(block.test(name))flush()
  if(tag.startsWith('</')){
   while(stack.length&&stack.pop().name!==name){}
   heading=stack.at(-1)?.heading||false
   continue
  }
  if(name==='meta'){
   const k=(attr(tag,'name')||attr(tag,'property')).toLowerCase(),v=attr(tag,'content')
   if(/robots|twinpublicpreview/.test(k)){
    if(forbidden.test(v))return
    if(/nofollow/i.test(v))follow=false
   }
   if(/http-equiv\s*=\s*["']?refresh/i.test(tag))return
   if(k==='og:site_name')label=plain(v)
   if(k==='description'||k==='og:description'&&!description)description=plain(v)
  }
  if(name==='link'&&attr(tag,'rel').toLowerCase()==='canonical'){
   const u=new URL(attr(tag,'href'),site+path)
   if(u.origin!==site||u.pathname.replace(/\/$/,'')!==path.replace(/\/$/,''))return
  }
  const invisible=parent?.invisible||hidden.test(tag)
  if(name==='a'&&!invisible&&!/\bnofollow\b/i.test(tag)&&links.size<18){
   const href=attr(tag,'href'),next=href.startsWith(site+'/')?href.slice(site.length):href
   if(feature.test(next)&&!excludedPath.test(next))links.add(next)
  }
  if(voidTag.test(name)||tag.endsWith('/>'))continue
  if(stack.length>=120)return
  const skip=invisible||parent?.skip||skipTag.test(name)||nav.test(tag)||name==='a'&&(!parent?.scope||parent.name==='li')
  heading=/^h[1-4]$/.test(name)||!!parent?.heading
  stack.push({name,skip,invisible,heading,scope:heading||parent?.scope||name==='p'||name==='li'})
 }
 const root=host.split('.')[0]
 const marks=[root,root.replace(/^(?:get|try|use)(?=.{4})/,''),slug.replace(/-\d+$/,'')].map(normalize).filter(x=>x.length>=3)
 const inBrand=s=>marks.some(k=>normalize(s).includes(k))
 if(!inBrand(label||title||parts.find(p=>p.heading)?.s||''))return
 if([title,description,...parts.map(p=>p.s)].some(t=>disused.test(t)))return
 const seen=new Set(),lines=[]
 let size=0,pending='',skipSection=false
 const append=text=>{if(text&&!seen.has(text)&&size+text.length+1<=3000){seen.add(text);size+=text.length+1;lines.push(text)}}
 for(const {s,heading} of [{s:description},...parts]){
  if(heading){
   skipSection=/\b(?:guides?|resources|customers? stor(?:y|ies)|testimonials?|reviews?|about us|our team|press|sources|further reading|references|ask an expert|case studies|latest news|on the blog|help center|faqs?)\b/i.test(s)
   pending=''
  }
  if(skipSection||!s||s.length>850||unsafe.test(s)||/^(?:[A-Z][\w'-]+ ){1,2}[A-Z][\w'-]+$/.test(s)&&!operation.test(s))continue
  if(heading){pending=s.length<100?s:'';continue}
  for(const t of s.split(/(?<=[.!?])\s+(?=[A-Z])/)){
   if(t.length<27||t.length>410||!operation.test(t)||/^(?:I |My |We used |They |“|")/.test(t))continue
   if(size+t.length+pending.length+2>3000)continue
   if(pending&&!t.includes(pending))append(pending)
   pending=''
   append(t)
  }
 }
 return {text:lines.join('\n'),links:follow?[...links]:[]}
}

async function lookup(id,slug,host){
 const deadline=Date.now()+7300
 for(const site of ['https://'+host,'https://www.'+host]){
  const robot=await read(site,'/robots.txt',true,deadline)
  if(!robot)continue
  const allowed=policy(robot.body)
  if(!allowed('/'))return null
  const root=await read(site,'/',false,deadline)
  if(!root)continue
  const home=collect(root,site,'/',slug,host)
  if(!home)return null
  const pages=home.text?[{url:site+'/',text:home.text}]:[]
  const paths=home.links.filter(allowed).slice(0,2)
  const extra=await Promise.all(paths.map(async path=>{
   const page=collect(await read(site,path,false,deadline),site,path,slug,host)
   if(page?.text)return {url:site+path,text:page.text}
  }).map(p=>p.catch(()=>null)))
  for(const page of extra)if(page&&!pages.some(p=>p.text===page.text))pages.push(page)
  return pages.length?{id,host,pages}:null
 }
 return null
}

export async function productSite(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==1||
    !Object.hasOwn(data,'id')||!Number.isSafeInteger(data.id)||data.id<1)return null
 const {id}=data,row=index.items.find(r=>r[0]===id)
 if(!row||!hostPattern.test(row[3])||row[3].includes('--')||blocked.test(row[3]))return null
 const [, ,slug,host]=row
 const cache=globalThis.caches?.default
 const key='https://lokachat-scout-research.yinghe-vela-live.workers.dev/product-site/v1/'+id+'/'+host
 const saved=await cache?.match(key).catch(()=>null)
 if(saved)return saved.json()
 const result=await lookup(id,slug,host).catch(()=>null)
 if(result)await cache?.put(key,Response.json(result,{headers:{'Cache-Control':'public,max-age=86400'}})).catch(()=>{})
 return result
}
