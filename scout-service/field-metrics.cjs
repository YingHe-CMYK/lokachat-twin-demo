// Recompute snapshot counts. The full-task verdict also needs manual source review.
const assert=require('node:assert/strict')
const {sets}=require('./field-check.json')
const stats=rows=>{
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b), half=times.length/2
 const people=rows.flatMap(r=>r.results)
 for(const r of rows){
  assert(r.q && r.ms>0 && Number.isInteger(r.profiles) && Number.isInteger(r.reviewed))
  for(const p of r.results){
   assert(p.name && p.work && p.profile!==p.proof)
   for(const url of [p.profile,p.proof,...p.records])assert.equal(new URL(url).protocol,'https:')
   if(p.x)assert(/^https:\/\/x\.com\/\w+$/.test(p.x) && p.accountSource.startsWith('https://'))
  }
  if(r.gold){
   assert.equal(r.first,r.gold.includes(r.results[0]?.name))
   assert.equal(r.within,r.results.some(p=>r.gold.includes(p.name)))
   if(r.full)assert(r.first && r.results.length>=r.minimum)
  }
 }
 return [rows.length,rows.filter(r=>r.profiles).length,rows.filter(r=>r.results.length).length,
  rows.filter(r=>r.first).length,rows.filter(r=>r.full).length,people.length,people.filter(p=>p.x).length,
  (times[half]+times[half-1])/2000]
}
assert.equal(new Set(sets.flatMap(s=>s.rows.map(r=>r.q))).size,32)
assert.deepEqual(sets.map(s=>stats(s.rows)),[
 [8,4,3,3,2,3,2,3.8565],[10,9,8,0,0,19,8,8.1525],
 [8,8,8,8,0,8,5,6.121],[6,6,5,5,0,5,4,4.816]
])
assert(sets[0].rows.every(r=>r.reference.length>=2 && typeof r.full==='boolean' && r.note))
assert.equal(sets[1].rows.filter(r=>r.previous.length).length,6)
assert(sets.slice(2).flatMap(s=>s.rows).every(r=>!r.previous.length))
console.log('PASS 32 field records, contact links, medians, coverage and reference comparisons')
