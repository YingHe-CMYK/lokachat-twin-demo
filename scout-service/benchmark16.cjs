// Course corrections are evaluated separately from new questions.
// Human review is per observation. A different result needs its own review.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const web=u=>{const x=new URL(u);assert(x.protocol==='https:'&&!x.username&&!x.password&&!/@/.test(u));return u}
function sample(r){
 assert.equal(r.results.length,r.stats.confirmed)
 assert.equal(r.routes.length,r.results.length)
 const people=r.results.map((v,i)=>({
   name:v.name,work:v.work,proof:web(v.proof),title:v.title,
   refs:[...new Set(v.evidence.map(web))],links:r.routes[i].filter(u=>u!=='mailto:').map(web),mail:r.routes[i].includes('mailto:'),
   ...(v.links?.url?{x:web(v.links.url),ref:web(v.links.source)}:{})
 }))
 return {people,prompt:r.prompt||'',reason:r.reason,ms:r.ms,profiles:r.stats.profiles,reviewed:r.stats.reviewed,
   phases:r.stats.phases||{},incomplete:r.log.some(v=>['limited','unavailable'].includes(v.status)),credit:r.ctx.creditScan||null,
   parallel:r.log.filter(v=>v.status==='ok').map(v=>v.lane).filter((l,i,a)=>a.indexOf(l)===i)}
}
function capture(dir){
 const ratings=read(path.join(dir,'ratings.json'))
 const rows=ratings.map(({record,...r})=>{
  assert(/^[a-z]+custom\d+$/.test(record))
  const file=path.join(dir,record+'.json'),run=read(file)
  const initial=read(path.join(dir,(r.number>=14?'runcustom'+(r.number-14):'frozencustom'+r.number)+'.json'))
  assert.equal(initial.q,r.q)
  assert.equal(r.q,run.q)
  const intermediate=record.startsWith('refine')?read(path.join(dir,'releasecustom'+r.number+'.json')):null
  if(intermediate)assert.equal(intermediate.q,r.q)
  return {...r,...(intermediate?{previousCount:intermediate.stats.confirmed}:{}),observation:sample(run),initial:sample(initial),recordHash:digest(file)}
 })
 return {engine:digest(path.join(dir,'corefreeze')),revision:digest(path.join(dir,'releasefreeze')),rows}
}
const ratio=(rows,f)=>[rows.filter(f).length,rows.length]
function report(rows){
 const clarify=rows.filter(r=>r.clarify),tasks=rows.filter(r=>!r.clarify)
 const people=r=>r.observation.people,ids=tasks.flatMap(people),times=tasks.map(r=>r.observation.ms).sort((a,b)=>a-b)
 const any=tasks.filter(r=>people(r).length)
 return {total:ratio(rows,r=>r.pass),initial:ratio(rows,r=>r.before),clarify:ratio(clarify,r=>!!r.pass),target:ratio(tasks,r=>r.focus),
  found:ratio(tasks,r=>r.observation.profiles>0),reviewed:ratio(tasks,r=>r.observation.reviewed>0),
  sourced:ratio(ids,p=>new Set([p.proof,...p.refs]).size>=2),
  first:ratio(any,r=>r.first),contact:ratio(ids,p=>p.mail||p.links.some(u=>/^https:\/\/(?:www\.)?(?:x\.com\/|linkedin\.com\/in\/|github\.com\/[^/]+(?:$|\/[^/]+\/issues))/.test(u)||/\/contact(?:-us)?\/?$/.test(u))),x:ratio(tasks.filter(r=>r.x),r=>r.first&&people(r).some(p=>p.x&&p.ref&&p.links.includes(p.x))),
  completed:ratio(tasks,r=>r.pass),limits:ratio(tasks,r=>r.observation.incomplete),
  added:ratio(tasks,r=>r.observation.credit?.verified>0),median:times.length?Math.round((times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2):0}
}
const file=path.join(__dirname,'field16.json')
const capturing=process.argv[2]==='--capture'
const data=capturing?capture(process.argv[3]):read(file)
const keys=[...new Set(data.rows.map(r=>r.group))]
const computed=Object.fromEntries(keys.map(k=>[k,report(data.rows.filter(r=>r.group===k))]))
for(const r of data.rows){
 const d=r.observation
 assert(r.conditions.length&&r.review&&r.q&&r.recordHash.length===64&&typeof r.pass==='boolean')
 if(r.clarify){assert(!r.pass||d.prompt&&!d.people.length);continue}
 assert(!r.pass||r.first&&r.focus&&d.people.length)
 for(const p of d.people){
  assert(p.name&&p.proof&&p.refs.length)
  for(const url of [p.proof,...p.refs,...p.links,p.x,p.ref].filter(Boolean))web(url)
  if(p.x)assert(p.ref)
 }
}
if(capturing)fs.writeFileSync(file,JSON.stringify({...data,summary:computed},null,2)+'\n')
else assert.deepEqual(data.summary,computed)
console.log('Reviewed',data.rows.length,'requests.',JSON.stringify(computed))
