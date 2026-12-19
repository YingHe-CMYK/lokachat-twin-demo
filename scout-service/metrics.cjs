// Recompute the measured snapshot. This file is never loaded by the client.
const assert=require('node:assert/strict')
const {rows}=require('./people-check.json')
const count=(a,p)=>a.filter(p).length
const median=a=>{
 const times=a.map(r=>r.ms).sort((a,b)=>a-b)
 return (times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2000
}
const withResults=rows.filter(r=>r.results.length),all=rows.flatMap(r=>r.results)
const trials=rows.filter(r=>r.previous),before=trials.flatMap(r=>r.previous)
const direct=(person,r)=>!!r.previous.find(x=>x.name===person?.name&&x.verdict==='direct')
const after=trials.flatMap(r=>r.results.map(x=>direct(x,r)))
const publicCases=rows.filter(r=>r.benchmark)
const reference=rows.filter(r=>r.comparison)
const metrics={
 queries:rows.length,withCandidates:count(rows,r=>r.profiles>0),withResults:withResults.length,
 reviewed:rows.reduce((s,r)=>s+r.reviewed,0),returned:all.length,xLinks:count(all,p=>p.links?.url),
 medianSeconds:median(rows),medianSuccessSeconds:median(withResults),maximumMs:Math.max(...rows.map(r=>r.ms)),
 previousDirect:[count(before,x=>x.verdict==='direct'),before.length],retainedDirect:[count(after,Boolean),after.length],
 firstBefore:count(trials,r=>direct(r.previous[0],r)),firstAfter:count(trials,r=>direct(r.results[0],r)),
 publicAnswered:count(publicCases,r=>r.results.length),publicCases:publicCases.length,
 additionalReferences:reference.flatMap(r=>r.comparison).length,
 overlap:reference.flatMap(r=>r.results.filter(x=>r.comparison.some(y=>x.name===y.name))).length
}
for(const row of rows){
 assert(row.profiles>=row.reviewed&&row.reviewed>=row.results.length&&row.ms>0)
 for(const p of row.results)assert(p.proof!==p.profile&&[p.proof,p.profile].every(u=>new URL(u).protocol==='https:'))
}
console.log(metrics)
assert.deepEqual(metrics,{queries:10,withCandidates:7,withResults:6,reviewed:22,returned:13,xLinks:3,medianSeconds:3.9175,medianSuccessSeconds:5.904,maximumMs:11657,previousDirect:[6,13],retainedDirect:[6,6],firstBefore:2,firstAfter:3,publicAnswered:2,publicCases:3,additionalReferences:10,overlap:0})
