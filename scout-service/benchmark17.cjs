'use strict'
// The application never imports this file or its labels. Replay uses an
// independent browser recording, including unsuccessful searches.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const web=s=>{
 const u=new URL(s)
 assert.equal(u.protocol,'https:')
 assert(!u.username&&!u.password&&!/@/.test(s))
 return s
}
const file=path.join(__dirname,'field17.json')
const prior=load(path.join(__dirname,'field16.json')).rows
function observe(run){
 assert.equal(run.results.length,run.stats.confirmed);assert.equal(run.results.length,run.routes.length)
 const people=run.results.map((v,i)=>({name:v.name,work:v.work,title:v.title,proof:web(v.proof),
  refs:[...new Set(v.evidence.map(web))],links:run.routes[i].filter(u=>u!=='mailto:').map(web),mail:run.routes[i].includes('mailto:'),
  ...(v.links?.url?{x:web(v.links.url),ref:web(v.links.source)}:{})}))
 const {ms,reason,stats,log,ctx}=run
 const count=status=>log.filter(v=>v.status===status).length
 const limited=log.filter(v=>v.status==='limited')
 const unavailable=log.filter(v=>v.status==='unavailable')
 return {people,ms,reason,prompt:run.prompt||'',profiles:stats.profiles,reviewed:stats.reviewed,
  rationale:ctx.branchSummary||'',phases:stats.phases||{},terms:ctx.dimensionKeys||[],
  limited:limited.length,failed:unavailable.length,deferred:count('deferred'),
  limitedSources:[...new Set(limited.map(v=>v.name))],
  failedSources:[...new Set(unavailable.map(v=>v.name))],
  originals:ctx.originalScan,registry:ctx.academicLinkScan,code:ctx.changeScan||ctx.maintenanceScan,
  lanes:[...new Set(log.filter(v=>v.status==='ok').map(v=>v.lane))]}
}
function capture(dir){
 const p=f=>path.join(dir,f)
 const extra=load(p('extra-review.json')).rows
 const rows=load(p('ratings.json')).map((r,id)=>{
  const old=id<19,base=old?prior[id]:extra[id-19]
  const recording=prefix=>p(prefix+'custom'+base.number+'.json')
  const target=recording(old?'stable':'added'),run=load(target)
  const middle=recording(old?'final':'confirm'),before=load(middle)
  const provisional=recording(old?'release':'novel'),preliminary=load(provisional)
  assert.equal(preliminary.q,base.q)
  assert.equal(run.q,base.q);assert.equal(run.q,before.q);assert.equal(r.q,run.q)
  return {...r,id,group:old?'prior':'extra',conditions:base.conditions,before:old?base.pass:base.initial.pass,
   preliminary:{...r.preliminary,observation:observe(preliminary),recordHash:digest(provisional)},
   intermediate:{people:before.results.map(p=>p.name),reason:before.reason,recordHash:digest(middle)},
   observation:observe(run),recordHash:digest(target)}
 })
 return {scope:'入口简化前的两次浏览器测试',preliminaryRevision:digest(p('releasefreeze')),revision:digest(p('revisionfreeze')),rows}
}
const capturing=process.argv[2]==='--capture'
const data=capturing?capture(process.argv[3]):load(file)
const ratio=(rows,fn)=>[rows.filter(fn).length,rows.length]
const route=p=>p.mail||p.links.some(u=>/^https:\/\/(?:www\.)?(?:x\.com\/|linkedin\.com\/in\/|github\.com\/[^/]+(?:$|\/[^/]+\/issues))/.test(u)||/\/contact(?:-us)?\/?$/.test(u))
function score(rows){
 const tasks=rows.filter(r=>!r.clarify),asked=rows.filter(r=>r.clarify)
 const filled=tasks.filter(r=>r.observation.people.length),people=filled.flatMap(r=>r.observation.people)
 const times=tasks.map(r=>r.observation.ms).sort((a,b)=>a-b)
 const outcome=r=>r.pass&&r.first
 return {total:ratio(rows,r=>r.pass),previous:ratio(rows,r=>r.before),clarified:ratio(asked,r=>r.pass),
  focus:ratio(tasks,r=>r.focus),found:ratio(tasks,r=>r.observation.profiles>0),reviewed:ratio(tasks,r=>r.observation.reviewed>0),
  results:[filled.length,tasks.length],top:ratio(filled,r=>r.first),success:ratio(tasks,outcome),
  evidence:ratio(people,p=>new Set([p.proof,...p.refs]).size>1),contact:ratio(people,route),
  requiredX:ratio(tasks.filter(r=>r.x),r=>outcome(r)&&r.observation.people.every(p=>p.x&&p.ref&&p.links.includes(p.x))),
  original:ratio(tasks.filter(r=>r.post),r=>outcome(r)&&r.observation.people.some(p=>p.refs.some(u=>/\/status\/\d+/.test(u)))),
  limited:ratio(tasks,r=>r.observation.limited>0),failed:ratio(tasks,r=>r.observation.failed>0),
  restricted:ratio(tasks,r=>r.observation.failed>0||r.observation.limited>0),deferred:ratio(tasks,r=>r.observation.deferred>0),
  median:Math.round((times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2)}
}
const preliminaryRows=data.rows.map(r=>({...r,...r.preliminary}))
assert.equal(data.rows.length,25)
assert.equal(new Set(data.rows.map(r=>r.q)).size,25)
for(const hash of [data.preliminaryRevision,data.revision])assert(/^[a-f0-9]{64}$/.test(hash))
for(const rows of [data.rows,preliminaryRows]){
for(const [id,r] of rows.entries()){
 assert.equal(r.id,id);assert(r.q&&r.conditions.length&&r.review)
 if(id<19){assert.equal(prior[id].q,r.q);assert.deepEqual(prior[id].conditions,r.conditions);assert.equal(r.before,prior[id].pass)}
 assert.equal(typeof r.pass,'boolean');assert.equal(typeof r.focus,'boolean')
 assert(/^[a-f0-9]{64}$/.test(r.recordHash))
 const v=r.observation
 assert(v.profiles>=v.people.length&&v.reviewed>=v.people.length)
 for(const key of ['limited','failed','deferred'])assert(Number.isSafeInteger(v[key])&&v[key]>=0)
 assert.equal(v.limited>0,v.limitedSources.length>0)
 assert.equal(v.failed>0,v.failedSources.length>0)
 if(r.clarify)assert(!r.pass||v.prompt&&!v.people.length)
 else assert(!r.pass||r.first&&r.focus&&v.people.length)
 if(r.first)assert(v.people.length)
 for(const p of v.people){
  for(const u of [p.proof,...p.refs,...p.links,p.x,p.ref].filter(Boolean))web(u)
  if(p.x)assert(p.ref)
 }
}
}
const summary=Object.fromEntries(['prior','extra','all'].map(k=>{
 const matches=r=>k==='all'||k===r.group
 return [k,{...score(data.rows.filter(matches)),preliminary:score(preliminaryRows.filter(matches))}]
}))
if(capturing)fs.writeFileSync(file,JSON.stringify({...data,summary},null,2)+'\n')
else assert.deepEqual(data.summary,summary)
console.log(JSON.stringify(summary))
