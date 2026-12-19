// Recompute stage denominators from the recorded browser runs. A full task
// needs both the reviewed match and a public route for each requested person.
const assert=require('node:assert/strict')
const {sets}=require('./scenario-check.json')
const valid=url=>new URL(url).protocol==='https:'
assert.deepEqual(sets.map(s=>s.rows.length),[5,6,12])
assert.equal(new Set(sets.flatMap(s=>s.rows.map(v=>v.q))).size,23)
const inspect=rows=>{
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b),mid=Math.floor(times.length/2)
 const people=rows.flatMap(v=>v.people)
 for(const r of rows){
  assert(Number.isFinite(r.ms)&&r.ms>=0&&r.reason&&r.profiles>=0&&r.checked>=r.people.length)
  assert(Number.isInteger(r.hit)&&r.hit>=0&&r.hit<=r.people.length)
  if(r.first)assert(r.hit>0)
  if(r.full)assert(r.first&&r.people.every(p=>p.channel.length)&&r.hit===r.people.length)
 }
 for(const p of people){
  assert(p.role&&p.name&&p.profile&&valid(p.profile)&&p.sources.length)
  assert(p.channel.every(valid)&&p.sources.every(valid))
  assert(!p.channel.some(url=>/\b(?:wiki(?:pedia|data)|openalex|orcid)\.org\b/i.test(url)))
 }
 const count=predicate=>rows.filter(predicate).length
 return {n:rows.length,leads:count(v=>v.profiles),reviewed:rows.reduce((n,r)=>n+r.checked,0),first:count(v=>v.first),full:count(v=>v.full),
  medianMs:times.length%2?times[mid]:(times[mid-1]+times[mid])/2,returned:people.length,correct:rows.reduce((n,v)=>n+v.hit,0),routes:people.filter(p=>p.channel.length).length,
  x:people.filter(p=>p.channel.some(c=>c.startsWith('https://x.com/'))).length,limited:count(v=>v.limited.length)}
}
for(const [index,{title,rows}] of sets.entries()){
 for(const row of rows){
  assert(row.gold.length&&row.reference.length&&row.reference.every(valid)&&row.rubric)
  assert.equal(row.attempts.length,[1,1,4][index])
  if(row.kind==='compare'&&row.full)assert(row.people.length>=3)
 }
 console.log(title,inspect(rows))
 for(const n of rows[0].attempts.keys())console.log('prior '+n,inspect(rows.map(r=>r.attempts[n])))
}
