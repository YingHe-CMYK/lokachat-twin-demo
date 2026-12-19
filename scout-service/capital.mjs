// Fetch public, machine-readable firm releases. The request cannot choose
// upstream URLs or provide a name. Never proxy arbitrary profile content.
const heavy='https://www.heavybit.com', climate='https://lowercarbon.com'
const strip=s=>String(s||'').replace(/<(script|style|svg)\b[^>]*>[^]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&#8217;|&#039;/g,'’').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/[\w.+-]+@[\w.-]+/g,' ').replace(/\s+/g,' ').trim()
async function read(url,load){
 const r=await load(url,{redirect:'manual',headers:{'User-Agent':'TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'},signal:AbortSignal.timeout(6500),cf:{cacheEverything:true,cacheTtl:3600}})
 if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>1250000){await r.body?.cancel();throw Error('upstream')}
 const body=await r.text()
 if(body.length>1250000)throw Error('length')
 return body
}
const fold=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'')
const person=/^[A-Z][\p{L}’'.-]+(?: [A-Z][\p{L}’'.-]+){1,3}$/u
const office=/^(?:(?:Managing|General|Founding|Investment) )?Partner$|^Managing Director$/
export function library(index,press,team,faq){
 const entries=[]
 const staff=Array.from(team.matchAll(/^- \[([^\]]+)\]\((https:\/\/www\.heavybit\.com\/team\/[a-z0-9-]+)\): (.+)$/gm),m=>({name:m[1],url:m[2],role:m[3].trim()})).filter(v=>office.test(v.role)&&person.test(v.name))
 const announcements=Array.from(press.matchAll(/^- \[(?:Heavybit Welcomes (?:New Member: )?|Welcome to Heavybit: )([^\]]+)\]\((https:\/\/www\.heavybit\.com\/press\/[a-z0-9-]+)\) \((\d{4}-\d\d-\d\d)\)(?:: (.*))?$/gm),m=>({title:m[1],post:m[2],date:m[3],topic:strip(m[4]).slice(0,220)}))
 for(const a of index.matchAll(/^- \[([^\]]+)\]\((https:\/\/www\.heavybit\.com\/portfolio\/[a-z0-9-]+)\): (.+)$/gm)){
  const found=announcements.filter(v=>fold(v.title)===fold(a[1]))
  if(found.length!==1||!fold(a[1]))continue
  entries.push({...found[0],company:a[1],page:a[2],product:strip(a[3]).slice(0,200)})
 }
 const policy=faq.match(/\bOur typical initial check size is [^.!?\n]{8,160}[.]/i)?.[0]||''
 if(!staff.length||!entries.length||!policy||!/https:\/\/www\.heavybit\.com\/faq\b/.test(faq))return null
 return {staff,entries,policy}
}
export function signed(e,staff,text){
 if(!text.includes('**Source:** '+e.post+'\n')||!text.includes('**Published:** '+e.date))return
 const line=text.match(/^\*\*Authors:\*\* ([^\n]+)/m)?.[1].trim()||''
 const authors=staff.filter(p=>line===p.name||line.startsWith('['+p.name+']('+p.url+')'))
 if(authors.length!==1||!fold(text.split('\n')[0]).endsWith(fold(e.company)))return
 const body=text.split('**Source:**')[1].split('\n').slice(1).join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
 const lines=strip(body).split(/(?<=[.!?])\s+/).filter(s=>s.length<360)
 const focus=lines.find(s=>s.toLowerCase().includes(e.company.toLowerCase())&&/database|developer tool|infrastructure|open.source/i.test(s)&&!/\b(?:not|without|instead of)\b/i.test(s))
 const round=lines.find(s=>/\b(?:we (?:led|participated in|invested in)|to be investors in|our investment in)\b.{0,130}\b(?:pre[- ]?seed|seed|series [a-d]) (?:round|financing)/i.test(s)&&!/\b(?:not|neither|never|without|hope|plan to|could)\b/i.test(s))
 return {...e,partner:authors[0],round:round||'',focus:focus||''}
}
export function identity(p,md){
 const line=k=>md.match(new RegExp('^\\*\\*'+k+':\\*\\* (.+)$','m'))?.[1].trim()
 if(!md.startsWith('# '+p.name+'\n')||line('Source')!==p.url||line('Position')!==p.role||line('Organization')!=='Heavybit')return
 const contact=line('Links')||''
 const li=contact.match(/\[LinkedIn\]\((https:\/\/www\.linkedin\.com\/in\/[a-zA-Z0-9-]+)\/?\)/)?.[1]||''
 const x=contact.match(/\[(?:X|Twitter)\]\(https:\/\/(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/?\)/i)?.[1]||''
 const area=md.match(/\b(?:is |now )based in ([A-Z][A-Za-z, ]{2,55}?)(?:,\s+and|\.|\n)/)?.[1]||''
 return {...p,li,x,area}
}
async function software(load,terms){
 const docs=await Promise.all(['/portfolio.md','/press.md','/team.md','/faq.md'].map(p=>read(heavy+p,load)))
 const lib=library(...docs)
 if(!lib)return null
 const weight=s=>terms.reduce((n,t)=>n+Number(s.toLowerCase().includes(t)),0)
 const selected=lib.entries.map(e=>({...e,hits:weight(e.product+' '+e.topic+' '+e.company)})).filter(e=>e.hits).sort((a,b)=>b.hits-a.hits).slice(0,5)
 const posts=await Promise.all(selected.map(async e=>signed(e,lib.staff,await read(e.post+'.md',load).catch(()=>''))))
 const group=new Map()
 for(const post of posts.filter(Boolean)){
  const {partner,...caseInfo}=post
  if(!group.has(partner.url))group.set(partner.url,{partner,examples:[]})
  group.get(partner.url).examples.push(caseInfo)
 }
 const people=await Promise.all([...group.values()].map(async({partner,examples})=>{
  const p=identity(partner,await read(partner.url+'.md',load).catch(()=>''))
  return p&&{...p,examples}
 }))
 return {org:'Heavybit',rows:people.filter(Boolean),count:lib.entries.length,policy:lib.policy,policyURL:heavy+'/faq',team:heavy+'/team'}
}
export function roster(html){
 return Array.from(html.matchAll(/<a class="team-member-card [^"]+" href="(https:\/\/lowercarbon\.com\/team\/[a-z0-9-]+\/)">([^]*?)<\/a>/g),m=>{
  const parts=strip(m[2]).match(/^(.+?) ((?:(?:Managing|General|Founding|Investment) )?Partner)$/)
  if(parts&&person.test(parts[1]))return {url:m[1],name:parts[1],role:parts[2]}
 }).filter(Boolean).slice(0,8)
}
export function thesis(p,html,terms){
 const body=strip(html)
 const start=body.indexOf(p.name+' is a')
 if(start<0)return
 const bio=body.slice(start,start+2200)
 const lines=bio.split(/(?<=[.!?])\s+/).filter(s=>s.length<=350)
 if(!lines[0]?.includes(p.role+' at Lowercarbon Capital')||!/leads|focuses|responsible for|invests|oversees/i.test(lines[0]))return
 const topic=lines.find(v=>terms.some(t=>v.toLowerCase().includes(t))&&!/\b(?:formerly|no longer|not|never|prior to|previously|except)\b/i.test(v))
 if(!topic)return
 return {...p,remit:lines[0],topic}
}
async function carbon(load,terms){
 const api=climate+'/wp-json/wp/v2/'
 const source=u=>read(api+u+'&_fields=link,title,content',load).then(JSON.parse)
 const [team,companies,posts]=await Promise.all([read(climate+'/team/',load),source('company?per_page=100'),source('posts?per_page=40')])
 const entries=[]
 for(const r of companies){
  if(!/^https:\/\/lowercarbon\.com\/company\/[a-z0-9-]+\/$/.test(r.link)||r.content?.protected)continue
  const company=strip(r.title.rendered)
  const product=strip(r.content.rendered).split(/(?<=[.!?])\s+/).find(s=>s.length<350&&terms.some(t=>s.toLowerCase().includes(t))&&!/\b(?:not|without|unlike|except|instead of|other companies)\b/i.test(s))
  if(product&&company&&product.toLowerCase().includes(company.toLowerCase()))entries.push({company,page:r.link,product})
 }
 const stage=[]
 for(const d of posts){
  if(!/^https:\/\/lowercarbon\.com\/\d{4}\/\d\d\/\d\d\/[a-z0-9-]+\/$/.test(d.link)||d.content?.protected||/draft/i.test(d.title?.rendered))continue
  const round=strip(d.content.rendered).match(/\bwe (?:led|co-led|participated in) [A-Z][\w -]{1,40}[’']s (?:[€£$]\d+[mkM]? )?(?:pre-seed|seed|Series [A-D]) round\b/)?.[0]
  if(round)stage.push({url:d.link,round})
 }
 const teamRows=roster(team)
 const rows=entries.length&&stage.length?await Promise.all(teamRows.map(async p=>thesis(p,await read(p.url,load).catch(()=>''),terms))):[]
 return {org:'Lowercarbon Capital',rows:rows.filter(Boolean),count:companies.length,entries:entries.slice(0,8),stage,team:climate+'/team/'}
}
export async function capital(data,load=fetch){
 const {feed,terms}=data
 if(!['software','climate'].includes(feed)||!Array.isArray(terms)||!terms.length||terms.length>7||terms.some(t=>typeof t!=='string'||!/^[a-z][a-z0-9 -]{1,32}$/.test(t)))return null
 return (feed==='software'?software:carbon)(load,terms)
}
