// node scout-service/benchmark6.cjs [directory with live-check browser runs and independent grades]
// No private inputs, HTML or social page text are included in the public report.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const location=path.join(__dirname,'field6.json')
const rounds=['control','live6','final6']
const load=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const tierData=(folder)=>{
 const read=f=>load(path.join(folder,f+'.json'))
 const tasks=read('bench'),clarify=read('clarify')
 function result(tag,i,q){
  const r=read(tag+'custom'+i),grade=read(tag+'-grade')[i]
  assert.equal(r.q,q)
  const people=r.results.map((x,index)=>{
   const routes=r.routes[index].filter(url=>/^https:\/\/(?:www\.)?(?:x\.com\/[\w]+|linkedin\.com\/in\/[^/]+|github\.com\/[\w-]+)\/?$/i.test(url)||url===x.home?.url)
   return {name:x.name,role:x.work,profile:x.profile,sources:[...new Set(x.evidence)],channel:routes}
  })
  return {ms:r.ms,reason:r.reason,criteria:[r.ctx.role,...r.ctx.dimensions||[],r.ctx.handle?'@'+r.ctx.handle:r.ctx.name||''].filter(Boolean),
   profiles:r.stats.profiles,checked:r.stats.reviewed,limited:r.log.some(s=>s.status==='limited'),webLimited:r.log.some(s=>s.status==='limited'&&/Exa · web/.test(s.name)),
   people,...grade}
 }
 const rows=tasks.map(({q,kind,gold,evidence,rubric},i)=>({q,kind,gold,evidence,rubric,attempts:rounds.map(tag=>result(tag,i,q))}))
 const ambiguous=clarify.map(({q,rubric},i)=>{
  const t=read('final6custom'+(i+tasks.length))
  assert(t.q.startsWith(q))
  return {q,rubric,prompt:t.prompt,clarified:t.reason==='clarify',suggestions:t.results.length,requests:t.log.length}
 })
 const fingerprint=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(folder,file+'.json'))).digest('hex')
 return {date:'2026-12-20',baseline:'9a94553',benchmarkHash:fingerprint('bench'),questionsHash:fingerprint('questions'),clarificationHash:fingerprint('clarify'),rows,ambiguous}
}
function summarize(attempts){
 const people=attempts.flatMap(a=>a.people),count=key=>attempts.filter(a=>a[key]).length
 const times=attempts.map(r=>r.ms).sort((a,b)=>a-b),mid=Math.floor(times.length/2)
 const x=people.filter(p=>p.channel.some(u=>u.startsWith('https://x.com/')))
 return {n:attempts.length,first:count('first'),full:count('full'),found:count('profiles'),reviewed:count('checked'),recommended:people.length,
  matched:attempts.reduce((total,r)=>total+r.hit,0),routed:people.filter(p=>p.channel.length).length,x:x.length,limited:count('limited'),
  medianMs:(times[mid]+times[Math.floor((times.length-1)/2)])/2}
}
const data=process.argv[2]?tierData(process.argv[2]):load(location)
assert.equal(data.benchmarkHash,'2aacb28a2249ee109bd27153ef1cc903ae513b7bef58dbb6c55f5f7260b81a62')
assert.equal(data.questionsHash,'8283e6bc85730c94c0530b652768abb08ec98094cd9ccf674940e1370928ea87')
assert.equal(data.clarificationHash,'29dba9568656b5d43d2eddedf571731246d83baad657d88bc2ae94ad06dec9b8')
assert.equal(new Set(data.rows.map(r=>r.q)).size,10)
assert.equal(data.ambiguous.length,3)
assert(data.ambiguous.every(a=>a.clarified&&a.prompt&&!a.suggestions&&!a.requests))
for(const r of data.rows){
 assert.equal(r.attempts.length,3)
 for(const a of r.attempts){
  assert(Number.isFinite(a.ms)&&a.ms>=0&&a.profiles>=a.people.length&&a.checked>=a.people.length)
  assert(typeof a.first==='boolean'&&typeof a.full==='boolean'&&Number.isInteger(a.hit)&&a.hit>=0&&a.hit<=a.people.length)
  if(a.first)assert(a.hit>0)
  if(a.full)assert(a.first&&a.people.length===a.hit&&a.people.every(p=>p.channel.length))
  assert(a.reason&&a.people.every(p=>p.name&&p.sources.length>0&&[p.profile,...p.channel,...p.sources].every(u=>new URL(u).protocol==='https:')))
 }
}
const metrics=rounds.map((_,i)=>summarize(data.rows.map(r=>r.attempts[i])))
if(process.argv[2])fs.writeFileSync(location,JSON.stringify({...data,metrics},null,2)+'\n')
else assert.deepEqual(metrics,data.metrics)
console.table(metrics)
