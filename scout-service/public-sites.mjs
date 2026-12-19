import {personRoute,checkPublicProfile} from './identity.mjs'
// Resolve numeric project identifiers against the build-time public directory.
// The caller never supplies a URL. No cookies, query strings, credentials,
// search briefs or third-party redirects are forwarded to a company.
import index from '../scout-projects.json'
const directory=new Map(index.items.map(([id,,,hostname])=>[id,hostname]))
const agent='TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'
const hostOK=s=>typeof s==='string'&&s.length<200&&/^(?:[a-z\d][\da-z-]{0,62}\.)+[a-z]{2,24}$/.test(s)&&
 !/(?:^|\.)(?:example|local|localhost|invalid|test|internal|onion|arpa|localdomain|nip\.io|sslip\.io|localhost\.run|workers\.dev|github\.io|github\.com|linkedin\.com|x\.com|twitter\.com|facebook\.com|google\.com|youtube\.com|notion\.site)$/.test(s)
const clean=s=>s.replace(/&#(?:x27|39);|&apos;/ig,"'").replace(/&amp;/gi,'&').replace(/&nbsp;/gi,' ').replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+|\+?\d[\d .()-]{8,}\d/g,' ').replace(/\s+/g,' ').trim()
const safe=host=>hostOK(host)&&new URL('https://'+host).hostname===host
async function read(url,kind){
 const r=await fetch(url,{redirect:'manual',headers:{'User-Agent':agent,Accept:kind},signal:AbortSignal.timeout(4200)})
 if(Number(r.headers.get('content-length'))>1800000){await r.body?.cancel();throw Error('size')}
 return r
}
async function permitted(host){
 const robots=await read('https://'+host+'/robots.txt','text/plain')
 if(robots.status===404||robots.status===410){await robots.body?.cancel();return true}
 if(!robots.ok||!robots.headers.get('content-type')?.includes('text/plain')||Number(robots.headers.get('content-length'))>64000){
  await robots.body?.cancel()
  return false
 }
 let ours=false,rule=false
 for(const line of (await robots.text()).split(/\r?\n/)){
  const [key,v]=line.toLowerCase().split('#')[0].split(':').map(s=>s.trim())
  if(key==='user-agent'){
   if(rule)ours=false
   rule=false
   ours=ours||v==='*'||v==='twinpublicpreview'
  }else if(key==='allow'||key==='disallow'){
   rule=true
   if(ours&&key==='disallow'&&v&&/^(?:\/|\*)\**\$?$/.test(v))return false
  }
 }
 return true
}
async function homepage(host){
 for(const domain of [host,'www.'+host]){
  const url='https://'+domain+'/'
  let res
  try{
   if(!await permitted(domain))continue
   res=await read(url,'text/html')
  }catch{continue}
  if(res.status===429||res.status===403){await res.body?.cancel();break}
  if(!res.ok||!res.headers.get('content-type')?.includes('text/html')||/noindex|nosnippet/i.test(res.headers.get('x-robots-tag')||'')){
   await res.body?.cancel();continue
  }
  const chunks=[]
  let total=0,forbidden=false
  const handler={
   element(el){
    if(el.tagName==='meta'){
     const content=el.getAttribute('content')||''
     if(el.getAttribute('name')==='robots'&&/noindex|nosnippet/i.test(content))forbidden=true
     if(el.getAttribute('name')==='description')chunks.push(' ',content.slice(0,500),' ')
    }else chunks.push(' ')
   },
   text(t){if(total<26000){total+=t.text.length;chunks.push(t.text)}}
  }
  // Never send the HTML itself to the browser. Reject campaigns, interstitials
  // and login pages with no substantive public text.
  const reader=new HTMLRewriter()
   .on('title,meta,h1,h2,h3,h4,p,li,blockquote',handler)
   .transform(res).body.getReader()
  let count=0
  try{for(;;){
   const {value,done}=await reader.read()
   if(done||total>=26000)break
   if((count+=value.byteLength)>1800000)throw Error('size')
  }}finally{await reader.cancel().catch(()=>{})}
  const text=clean(chunks.join('')).slice(0,22000)
  if(!forbidden&&text.length>100&&!/just a moment|enable cookies|verify you are human|__next_f|access denied/i.test(text.slice(0,250)))return {url,text}
 }
 return null
}
export async function projectPage(id,hints){
 const host=directory.get(id)
 if(!host||!safe(host)||!Array.isArray(hints)||!hints.length||hints.length>30||!hints.every(t=>typeof t==='string'&&/^[a-z]{3,25}$/.test(t)))return null
 const cache=caches.default,key='https://lokachat-scout-research.yinghe-vela-live.workers.dev/preview/'+host
 let page=await cache.match(key).then(r=>r?.json())
 if(!page){
  page=await homepage(host)
  if(!page)return null
  await cache.put(key,Response.json(page,{headers:{'Cache-Control':'public,max-age=43200'}}))
 }
 if(!['https://'+host+'/','https://www.'+host+'/'].includes(page.url))return null
 const segments=[]
 for(let i=0;i<page.text.length;i+=160){
  const sample=page.text.slice(i,i+286).replace(i?/^\S* /:/^ +/,'').replace(/ \S*$/,'')
  const words=sample.toLowerCase().split(/[^a-z]+/)
  const score=new Set(hints.filter(t=>words.includes(t))).size+
   (hints.includes('deployed')&&/(?:deployed|available|installed|rolled out|in use|launched|used|operating) (?:at|across|by|in)|\b\d+\+? (?:stores?|locations?)/i.test(sample)?5:0)
  if(score)segments.push({sample,score,i})
 }
 const selected=[]
 for(const row of segments.sort((a,b)=>b.score-a.score)){
  if(selected.length===3)break
  if(!selected.some(p=>Math.abs(p.i-row.i)<280))selected.push(row)
 }
 return {id,url:page.url,excerpts:selected.map(row=>row.sample)}
}

export async function profilePage(id){
 if(typeof id!=='string'||!/^Q[1-9]\d{0,10}$/.test(id))return null
 const api='https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims%7Clabels&languages=en&format=json&ids='+id
 const data=await read(api,'application/json')
 if(!data.ok)return null
 const person=personRoute((await data.json()).entities?.[id])
 if(!person||!safe(person.host))return null
 const domain=person.host
 if(!await permitted(domain))return null
 async function profile(path){
  const url='https://'+domain+path
  const r=await read(url,'text/html')
  if(!r.ok||!r.headers.get('content-type')?.includes('text/html')||/noindex|nosnippet/i.test(r.headers.get('x-robots-tag')||'')){
   await r.body?.cancel()
   return ''
  }
  const reader=r.body.getReader(),decoder=new TextDecoder()
  let text='',length=0
  try{
   while(length<1000000){
    const {value,done}=await reader.read()
    if(done)break
    text+=decoder.decode(value,{stream:true})
    length+=value.length
   }
  }finally{await reader.cancel().catch(()=>{})}
  if(/<meta [^>]*(?:nosnippet|noindex)/i.test(text))return ''
  return text
 }
 const root=await profile('/')
 if(checkPublicProfile(root,person))return {id,...person,url:'https://'+domain+'/'}
 return null
}
