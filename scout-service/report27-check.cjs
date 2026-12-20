'use strict'
// Audit a recorded run, never turn a manual relevance decision into a live label.
const assert=require('node:assert/strict')
const {items,controls,sample}=require('./field27.json')
const previous=require('./field26.json').items
assert.equal(items.length,12)
for(const [i,row] of items.entries()){
 assert.equal(row.query,previous[i].query)
 assert.equal(row.previousReview,previous[i].review)
 assert.equal(row.criterion,previous[i].criterion)
 assert.equal(row.returned>0,['supported','partial'].includes(row.review))
 if(row.returned)assert(row.first&&row.references.length>=2&&row.references.every(u=>new URL(u).protocol==='https:'))
}
const grade=type=>items.filter(i=>i.review===type).length
const times=items.map(i=>i.ms).sort((a,b)=>a-b)
assert.deepEqual([grade('supported'),grade('partial'),grade('no verified answer'),grade('clarification'),items.filter(i=>i.limited).length],[8,1,2,1,6])
assert.deepEqual([(times[5]+times[6])/2,times[11]],[2192,5917])
assert.equal(controls.length,12)
assert(controls[1].original.includes('x.com/simonw/status/'))
for(const i of [0,2,3,7,8,10])assert.equal(controls[i].confirmed.length,0)
for(const group of Object.values(sample.holdout)){
 assert.equal(group.sample,50)
 assert.equal(group.teams.tasks,50)
 assert.equal(group.accounts.tasks,31)
 for(const r of [group.teams,group.accounts]){
  assert(r.complete<=r.first&&r.first<=r.tasks&&r.correct<=r.returned&&r.correct<=r.expected)
  assert.equal(r.tasks-r.complete,r.missed.length)
 }
}
assert.equal(sample.holdout.v27First.teams.complete,49)
assert.equal(sample.holdout.v27First.accounts.complete,30)
assert.equal(sample.holdout.v27Retest.teams.correct,99)
assert.equal(sample.holdout.v27Retest.accounts.correct,51)
console.log('PASS recorded first-result review, timings, X contrast and team retrieval counts')
