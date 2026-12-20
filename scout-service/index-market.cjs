// Usage: node scout-service/index-market.cjs YYYY-MM-DD /path/to/public-results [...]
// Input directories contain *-sources.json arrays of {items:[{title,url,text}]}.
// Discard requests, names without independent credit, contact details and text.
// No user prompt, ranking, suggested answer, or network request is recorded.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const [asOf,...dirs]=process.argv.slice(2)
if(!/^\d{4}-\d\d-\d\d$/.test(asOf)||!dirs.length)throw Error('Expected a review date and public source directories')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const file=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,name] of file('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(file(name),env,{filename:name})
 if(name==='scout-net.js')break
}
const [M,E,O,B,S,A]=vm.runInContext('[ScoutMarketEvidence,ScoutExchange,OpenScout,ScoutBroker,ScoutSocial,ScoutBylineSocial]',env)
const o={...O,root:url=>new URL(url).hostname.split('.').slice(-2).join('.')}
const pages=dirs.flatMap(d=>fs.readdirSync(d).sort().filter(f=>f.endsWith('-sources.json')).flatMap(f=>
 JSON.parse(fs.readFileSync(path.join(d,f),'utf-8')).flatMap(x=>x.items))).filter(p=>p?.title&&p.text&&/^https:\/\/[^@?#]+$/.test(p.url)&&o.valid(p.url)&&!/(^|\.)(linkedin|twitter|x|facebook)\.com$/.test(new URL(p.url).hostname))
const unique=(items,id)=>[...new Map(items.map(i=>[id(i),i])).values()]
const rows=pages.map(p=>M.article(o,p)).filter(Boolean)
const credits=rows.flatMap(r=>r.credits.filter(c=>S.full(c.name)&&!/^I['’]m /.test(c.name)).map(c=>({...c,r})))
const short=r=>({title:r.title.slice(0,108),url:r.url})
const tasks=[]
for(const {name,org,role,r} of credits){
 const aliases=[org,org.replace(/\.com$/i,'')]
 for(const src of rows){
  if(o.root(r.url)===o.root(src.url)||!E.markets.cash.business.test(r.title+' '+r.intro+' '+src.intro))continue
  for(const k of M.work(src,name,aliases,E.tasks)){
   if(!k.speaker&&!k.author||!(k.ad||k.capital||k.billing))continue
   const {key,ad,capital,billing,year,software,personal,speaker,author}=k
   const account=A.resolve(o,{name,org},pages)
   tasks.push({name,org,role,source:short(src),credit:short(r),skill:{key,ad,capital,billing,year,software,personal,speaker,author},
    account:account?{handle:account.social.handle,sources:account.evidence.map(short)}:undefined})
  }
 }
}
const deals=[]
for(const page of pages)for(const b of B.claims(o,page)){
 const checks=unique(pages.map(r=>B.corroborate(o,b,r)).filter(Boolean).map(c=>({...short(c),personal:c.personal,contact:c.contact})),c=>c.url)
 if(!checks.length)continue
 const {name,org,count,direct,plus,year}=b
 deals.push({name,org,count,direct,plus,year,...short(b),checks})
}
const hints=[]
for(const p of pages){
 const id=p.url.match(/^https:\/\/threadreaderapp\.com\/thread\/([1-9]\d{14,19})$/)?.[1]
 const handle=p.title.match(/^Thread by @([a-z0-9_]{1,15}) on Thread Reader/i)?.[1]?.toLowerCase()
 if(handle&&id)hints.push({source:p.url,handle,id})
}
console.log(JSON.stringify({asOf,tasks:unique(tasks,k=>[k.name,k.skill.key,k.source.url,k.credit.url].join('|')),deals:unique(deals,k=>[k.name,k.url].join('|')),hints:unique(hints,k=>k.id)},null,2))
