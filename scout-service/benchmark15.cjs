// Counts are derived from the anonymous recordings. The judgement file is for
// a specific run. A new run needs new human review against the sealed rubric.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const file=path.join(__dirname,'field15.json')
const url=s=>{
 const u=new URL(s)
 assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.href.includes('@'))
 return s
}
const observation=d=>{
 assert.equal(d.stats.confirmed,d.results.length)
 return {reason:d.reason,profiles:d.stats.profiles,reviewed:d.stats.reviewed,confirmed:d.results.length,ms:d.ms,phases:d.stats.phases||{},
   prompt:d.prompt||'',limited:[...new Set(d.log.filter(e=>['limited','unavailable'].includes(e.status)).map(e=>e.lane))],
   people:d.results.map((p,j)=>({name:p.name,role:p.work,title:p.title,proof:url(p.proof),sources:[...new Set(p.evidence.map(url))],
    personalX:p.links?.url?url(p.links.url):'',attribution:p.links?.source?url(p.links.source):'',
    routes:d.routes[j].filter(s=>s!=='mailto:').map(url),email:d.routes[j].includes('mailto:')}))}
}
function capture(dir){
 const sources=['questions.json','rubric.json','../lsv15/sealed'].map(f=>digest(path.join(dir+'-exam',f)))
 assert.deepEqual(sources,['75078eaa42304ad77877a4787a4b9d1938c740a737cb1534f667ccc4732f6a5c','20b5d59f7fbbae76e2b138c93fb9d931fc070d41de130d0015cbfa89628d3b1d','479087d7ae2f83fff8511bbabfe7b092be1a8f26d8769c9bb395a49da89c1b7d'])
 sources.push(...['questions.json','rubric.json'].map(f=>digest(path.join(dir+'-unseen',f))),digest(path.join(dir,'ready')))
 const ratings=read(path.join(dir,'review.json'))
 const revisited=read(path.join(dir,'revisit.json'))
 assert.equal(revisited.length,6)
 sources.push(digest(path.join(dir,'revisit.json')),digest(path.join(dir,'retested.snapshot')))
 const prior=read(path.join(__dirname,'field14.json')).rows.filter(r=>r.group==='exam')
 const fresh=read(path.join(dir+'-exam','rubric.json'))
 const unseen=read(path.join(dir+'-unseen','rubric.json'))
 const rows=ratings.map((rating,j)=>{
  const held=j>=18,newCase=j<10,i=held?j-18:newCase?j:j-10
  const r=(held?unseen:newCase?fresh:prior)[i]
  if(newCase||held)assert.equal(r.expect==='clarify',rating.clarify)
  const observe=tag=>{
   const d=read(path.join(dir,tag+'custom'+i+'.json'))
   assert.equal(d.q,r.q)
   return observation(d)
  }
  return {group:held?'unseen':newCase?'fresh':'prior',q:r.q,conditions:r.conditions,
    ...(held?{retest:revisited[i]}:{}),
    baseline:held?null:newCase?observe('before'):{confirmed:r.returned,ms:r.ms,pass:r.pass},
    initial:newCase?observe('first'):null,last:observe(held?'holdout':newCase?'candidate':'prior'),...rating}
 })
 return {sources,rows}
}
const ratio=(rows,test)=>[rows.filter(test).length,rows.length]
function count(rows){
 const search=rows.filter(r=>!r.clarify)
 const channel=search.filter(r=>r.requiresRoute),x=search.filter(r=>r.requiresX)
 const ms=search.map(r=>r.last.ms).sort((a,b)=>a-b)
 return {all:ratio(rows,r=>r.pass),intent:ratio(rows,r=>r.intent),clarify:ratio(rows.filter(r=>r.clarify),r=>r.pass),
  initial:ratio(rows.filter(r=>r.initial),r=>r.initialPass),base:ratio(rows.filter(r=>r.baseline),r=>r.baseline.pass||r.baselinePass),
  found:ratio(search,r=>r.last.profiles>0),reviewed:ratio(search,r=>r.last.reviewed>0),returned:ratio(search,r=>r.last.confirmed>0),
  first:ratio(search,r=>r.top),firstPrecision:ratio(search.filter(r=>r.last.confirmed>0),r=>r.top),
  support:ratio(search,r=>r.proven),route:ratio(channel,r=>r.reachable),x:ratio(x,r=>r.reachable&&r.last.people.some(p=>p.personalX&&p.attribution)),
  complete:ratio(search,r=>r.pass),available:ratio(search,r=>!r.last.limited.length),
  medianMs:Math.round((ms[Math.floor((ms.length-1)/2)]+ms[Math.floor(ms.length/2)])/2)}
}
const capturing=process.argv[2]==='--capture'
const d=capturing?capture(process.argv[3]):read(file)
assert.equal(d.rows.length,24)
assert.equal(d.rows.filter(r=>r.group==='fresh').length,10)
assert.equal(new Set(d.rows.map(r=>r.q)).size,24)
const reruns=d.rows.filter(r=>r.group==='unseen').map(({retest,q,conditions})=>({conditions,...retest}))
assert.equal(reruns.length,6)
for(const [i,r] of reruns.entries()){assert.equal(r.q,d.rows[i+18].q);assert.equal(r.last.confirmed,r.last.people.length);assert.equal(r.clarify,d.rows[i+18].clarify)}
for(const r of [...d.rows,...reruns]){
 assert(r.review&&Array.isArray(r.conditions)&&r.conditions.length>=2)
 for(const k of ['intent','pass','clarify'])assert.equal(typeof r[k],'boolean')
 if(r.group==='fresh'){
  assert.equal(typeof r.initialPass,'boolean')
  assert.equal(typeof r.baselinePass,'boolean')
 }
 const o=r.last
 if(r.clarify&&r.pass)assert(o.prompt&&!o.confirmed)
 if(!r.clarify&&r.pass)assert(o.confirmed&&r.top&&r.proven&&(!r.requiresRoute||r.reachable))
 if(r.top)assert(o.people.length)
 if(r.proven)assert(o.people.length&&o.people.every(p=>p.sources.length>=2))
 if(r.reachable)assert(o.people.every(p=>p.routes.length||p.email))
 if(r.requiresX&&r.reachable)assert(o.people.every(p=>p.attribution&&p.personalX&&p.routes.includes(p.personalX)))
 for(const p of o.people){
  for(const v of [p.proof,...p.sources,...p.routes])url(v)
  if(p.personalX)assert(/^https:\/\/x\.com\/\w{1,15}\/?$/i.test(p.personalX)&&url(p.attribution))
 }
}
const summary=Object.fromEntries(['fresh','prior','unseen'].map(k=>[k,count(d.rows.filter(r=>r.group===k))]))
summary.retest=count(reruns)
if(capturing)fs.writeFileSync(file,JSON.stringify({...d,summary},null,2)+'\n')
else assert.deepEqual(summary,d.summary)
console.log(JSON.stringify(summary))
