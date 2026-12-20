'use strict'
// Validate the recorded review and its denominators. This does not grade new
// names automatically. A reviewer must inspect the sources of any new run.
const assert=require('node:assert/strict')
const {items}=require('./field26.json')
assert.equal(items.length,12)
const count=predicate=>items.filter(predicate).length
for(const [i,r] of items.entries()){
 assert.equal(r.id,i+1)
 assert.ok(r.query&&r.criterion)
 for(const x of [r.previous,r.current]){
  assert.ok(x.ms>=0)
  assert.equal(x.status==='ok',x.returned>0)
 }
 const x=r.current
 if(x.returned){
  assert.equal(x.returned,1)
  assert.ok(x.first&&['supported','partial'].includes(r.review))
  if(r.id===7){
   // Two independent repository records on the same hosting platform.
   const prs=x.references.filter(u=>/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/.test(u))
   assert.equal(new Set(prs.map(u=>new URL(u).pathname.split('/')[2])).size,2)
  }else assert.ok(new Set(x.references.map(u=>new URL(u).hostname)).size>=2)
 }else assert.equal(r.review,x.status==='clarify'?'clarification':'no verified answer')
}
const grade=g=>count(r=>r.review===g)
const times=items.map(r=>r.current.ms).sort((a,b)=>a-b)
const result={tasks:items.length-grade('clarification'),supported:grade('supported'),partial:grade('partial'),noAnswer:grade('no verified answer'),clarify:grade('clarification'),priorReturn:count(r=>r.previous.returned>0),limited:count(r=>r.current.limited),median:(times[5]+times[6])/2,p95:times.at(-1)}
assert.deepEqual(result,{tasks:11,supported:5,partial:1,noAnswer:5,clarify:1,priorReturn:2,limited:9,median:1252,p95:7450})
console.log(result)
