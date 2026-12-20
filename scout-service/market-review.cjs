// Offline scoring of saved browser traces. No test labels enter discovery.
// Usage: node scout-service/market-review.cjs /path/to/verification-folder
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
if(!process.argv[2])throw Error('Provide the folder with check.json and the before/after browser traces.')
const read=file=>JSON.parse(fs.readFileSync(path.join(process.argv[2],file+'.json'),'utf8'))
const queries=read('check')
// These are analyst judgments for this small development set, not a universal ranking.
// Additions to the candidate set need human assessment. Missing relevant people count as misses.
const expected={
 qualification:['Andrew Gazdecki','Greg Elfrink'],
 vet:['Justin Cooke','Dave Slutzkin'],
 buyers:['Andrew Gazdecki'],
 cash:['Harry Hurst'],
 auction:['Jeff Schneider'],
 crypto:['Hayden Adams'],
 stock:['Brad Katsuyama']
}
const tasks={qualification:'funds',cash:'',vet:'vet',auction:'auction',joint:'vet+buyers',buyers:'buyers',stock:'buyers',crypto:'liquidity'}
const median=vs=>{const a=[...vs].sort((a,b)=>a-b);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2}
const fraction=(rows,ok)=>[rows.filter(ok).length,rows.length].join('/')
const publicX=(r,i)=>r.routes[i]?.some(a=>a===r.results[i].links?.url&&/^https:\/\/x\.com\/[\w]+$/i.test(a))&&!!r.results[i].links?.source
const channel=(r,i,kind)=>!kind||publicX(r,i)||kind==='either'&&r.routes[i]?.some(a=>a.startsWith('https://www.linkedin.com/in/'))
const usable=a=>a.some(url=>/^https:\/\//.test(url))
function evaluate(label){
 const records=queries.map(({q,expect,required},i)=>{
  const run=read(label+'custom'+i),route=run.ctx.exchange
  assert.equal(run.q,q);assert.equal(run.routes.length,run.results.length)
  const answer=run.results[0],correct=expected[expect]?.includes(answer?.name)&&channel(run,0,required)
  const market=['stock','crypto'].includes(expect)?expect:'cash'
  const need=route?.needs?.join('+')??route?.need
  const understood=route?.market===market&&need===tasks[expect]&&
   (required!=='x'||route.requireX)&&(required!=='either'||route.either)&&(!queries[i].prefer||route.preferX&&!route.requireX)
  const uniqueEvidence=run.results.filter(item=>new Set(item.evidence).size>=2).length
  return {id:i,expect,market,understood:!!understood,asked:!!run.prompt,ms:run.ms,
   profiles:run.stats.profiles,reviewed:run.stats.reviewed,matchedExperience:run.stats.qualified,results:run.results.length,
   top:answer?.name||null,accepted:expect==='joint'?null:!!correct,
   hitsWithTwoLinks:uniqueEvidence,contact:run.routes.filter(usable).length,
   personalX:run.results.filter((v,i)=>publicX(run,i)).length,
   restricted:run.log.some(v=>['limited','unavailable','deferred'].includes(v.status)),phases:run.stats.phases}
 })
 const positives=records.filter(r=>r.accepted!==null)
 const sum=field=>records.reduce((n,r)=>n+r[field],0)
 return {oneSubmission:fraction(records,v=>!v.asked),intentIncludingChannels:fraction(records,v=>v.understood),
  topOneIncludingEmpty:fraction(positives,v=>v.accepted),positiveNonempty:fraction(positives,v=>v.results>0),
  abstention:fraction(records.filter(v=>v.expect==='joint'),v=>!v.results),
  results:sum('results'),twoDistinctLinks:sum('hitsWithTwoLinks'),publicRoutes:sum('contact'),personalX:sum('personalX'),
  medianMs:median(records.map(v=>v.ms)),limited:sum('restricted'),records}
}
const label=fs.existsSync(path.join(process.argv[2],'reviewedcustom11.json'))?'reviewed':'after'
const withoutNotes=[0,1,2].map(i=>{
 const r=read('nonotescustom'+i)
 assert.equal(r.ctx.exchange.annotated,0)
 return {q:r.q,names:r.results.map(x=>x.name),withRoute:r.routes.filter(usable).length}
})
console.log(JSON.stringify({before:evaluate('before'),after:evaluate(label),withoutNotes},null,2))
