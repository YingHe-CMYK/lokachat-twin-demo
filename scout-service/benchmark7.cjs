// Run with no arguments to audit the published measurements. With paths:
// node scout-service/benchmark7.cjs <local runs directory> <frozen questions directory>
// The application does not load these evaluation records or use their answers.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=path.join(__dirname,'field7.json')
const read=name=>JSON.parse(fs.readFileSync(name,'utf8'))
const rounds=['base','cold','tuned']
const phases=['interpret','discover','verify','rank','contact']
function build(folder,questions){
 const hash=k=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(questions,k+'.json'))).digest('hex')
 const cases=read(path.join(questions,'rubric.json'))
 assert.deepEqual(cases.map(({q})=>({q})),read(path.join(questions,'questions.json')))
 const rows=cases.map(({q,conditions,sources},i)=>{
  const attempts=rounds.map(key=>{
   const r=read(path.join(folder,key+'custom'+i+'.json')),score=read(path.join(folder,key+'-grade.json'))[i]
   assert.equal(r.q.replace(/\s+·\s*$/,''),q)
   const results=r.results.map((p,j)=>{
    const profile=p.profile
    const urls=r.routes[j].filter(u=>/^https:\/\/(?:[\w-]+\.)?(?:x\.com\/\w+|github\.com\/[\w-]+|linkedin\.com\/in\/[^/]+)\/?$/i.test(u)||u===p.home?.url)
    return {name:p.name,role:p.work,profile,proof:[...new Set([p.proof,...p.evidence,p.links?.source,p.home?.source].filter(Boolean))],direct:[...new Set(urls)]}
   })
   return {ms:r.ms,phases:r.stats.phases||null,limited:r.log.some(v=>v.status==='limited'),requests:r.log.length,
    screened:r.stats.profiles,checked:r.stats.reviewed,results,clarification:r.prompt||'',reasonCode:r.reason,
    criteria:[r.ctx.role,...r.ctx.dimensions||[],r.ctx.handle?'@'+r.ctx.handle:r.ctx.name||'',r.ctx.distinctTeams?'不同团队':''].filter(Boolean),
    ...score}
  })
  return {q,conditions,sources,kind:['business','business','business','paper','x','clarify'][i],attempts}
 })
 return {baseline:'98c54ba',date:'2026-12-20',questionsHash:hash('questions'),rubricHash:hash('rubric'),rows}
}
const median=values=>{
 if(!values.length)return null
 const list=values.slice().sort((a,b)=>a-b),i=Math.floor(list.length/2)
 return list.length%2?list[i]:(list[i-1]+list[i])/2
}
function aggregate(rows,i){
 const runs=rows.map(x=>x.attempts[i])
 const tasks=rows.filter(x=>x.kind!=='clarify').map(x=>x.attempts[i])
 const count=(list,k)=>list.filter(a=>a[k]).length
 const sum=(list,f)=>list.reduce((n,v)=>n+f(v),0)
 return {intent:count(runs,'intent'),first:count(tasks,'first'),full:count(runs,'full'),found:tasks.filter(t=>t.screened).length,
  verified:tasks.filter(t=>t.checked).length,shown:sum(tasks,t=>t.results.length),hit:sum(tasks,t=>t.hit),channels:sum(tasks,t=>t.correctChannel),
  ms:median(tasks.map(t=>t.ms)),limited:count(tasks,'limited'),
  timings:Object.fromEntries(phases.map(k=>[k,median(tasks.map(t=>t.phases?.[k]).filter(Number.isFinite))]))}
}
const data=process.argv[2]?build(...process.argv.slice(2)):read(file)
assert.equal(data.questionsHash,'00d0132e0baa9f0593bc56a49217cc5920a7fd0d1dec6923b49c512fd7ca6a4d')
assert.equal(data.rubricHash,'96462d029084c7bde1a24f496f9c799470d02f281f6cda8b0b6530793181deb9')
assert.equal(data.rows.length,6)
for(const row of data.rows){
 assert.equal(row.attempts.length,3)
 for(const a of row.attempts){
  assert(a.hit<=a.results.length&&a.correctChannel<=a.hit&&a.reason&&a.ms>=0)
  if(a.first)assert(a.hit>=1)
  if(a.full&&row.kind!=='clarify')assert(a.first&&a.hit===a.results.length)
  if(a.full&&row.kind==='clarify')assert(a.clarification&&!a.requests&&!a.results.length)
  if(a.phases)assert(Object.values(a.phases).reduce((m,n)=>m+n,0)<=a.ms+1)
  for(const p of a.results)assert(p.name&&p.proof.length&&[p.profile,...p.direct,...p.proof].every(u=>new URL(u).protocol==='https:'))
 }
}
const summary=rounds.map((_,i)=>aggregate(data.rows,i))
if(process.argv[2])fs.writeFileSync(file,JSON.stringify({...data,summary},null,2)+'\n')
else assert.deepEqual(data.summary,summary)
console.table(summary)
