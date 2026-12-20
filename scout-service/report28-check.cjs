'use strict'
// Keep initial results and development replay separate. Check recorded
// arithmetic and source attribution, not live page availability or relevance.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {cases,summary}=require('./field28.json')
const library=require('../scout-work-sources.json')
assert.equal(new Set(cases.map(x=>x.query)).size,16)
for(const [group,size,initial] of [['A',10,1],['B',6,0]]){
 const rows=cases.filter(c=>c.group===group)
 assert.equal(rows.length,size)
 assert.equal(rows.filter(c=>c.first.review==='full').length,initial)
}
for(const c of cases){
 assert(c.criterion&&c.note&&c.adaptedFrom.startsWith('https://'))
 for(const phase of [c.previous,c.first,c.final]){
  assert(Number.isFinite(phase.ms))
  if(phase.review==='full')assert(phase.returned&&phase.first.name&&phase.first.links.some(url=>url.startsWith('https://')))
  if(!phase.returned)assert.equal(phase.review,'no match')
 }
 const r=c.final
 if(r.archiveInFirst)assert(library.some(p=>p.name===r.first.name&&r.first.links.includes(p.roleSource)&&p.work.some(w=>r.first.links.includes(w.url))))
 if(r.personalX)assert(library.some(p=>p.name===r.first.name&&p.social?.url===r.personalX.url&&p.social.source===r.personalX.source))
}
const times=cases.map(c=>c.final.ms).sort((a,b)=>a-b)
assert.equal(summary.n,cases.length)
for(const [phase,key] of [['previous','previous'],['first','first'],['final','replay']])assert.equal(summary[key],cases.filter(c=>c[phase].review==='full').length)
assert.equal(summary.archiveHelped,cases.filter(c=>c.final.archiveInFirst).length)
assert.equal(summary.limited,cases.filter(c=>c.final.limited).length)
assert.equal(summary.p50ms,times[Math.ceil(times.length/2)-1])
assert.equal(summary.p95ms,times[Math.ceil(times.length*.95)-1])
const html=fs.readFileSync(__dirname+'/../scout.html','utf8')
for(const [,path] of html.matchAll(/<script src="([a-z0-9-]+\.js)/g))
 assert(!fs.readFileSync(__dirname+'/../'+path,'utf8').includes('field28.json'))
console.log('PASS two separate first-pass groups, replay accounting and attributed records')
