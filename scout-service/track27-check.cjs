// Keep the same user intent while swapping the action, audience, stage or
// source. These tests use no remote service or dataset of expected answers.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [T,E,I,O,P]=vm.runInContext('[ScoutTrackRecord,ScoutExchange,ScoutIntent,OpenScout,ScoutPurpose]',env)
const data=JSON.parse(read('scout-track-records.json'))
const o=topic=>({b:{topic},get:async()=>({json:async()=>data})})
const search=async(q,extra={})=>{
 const b=I.portrait(q,{},O.norm,O.terms)
 const s=P.sales(q)
 Object.assign(b.ctx,extra)
 return T.search(o(q),s?P.adapt(b,s):b)
}
const operators=async(q,extra={})=>{
 const p=E.plan(q)
 assert.ok(p,q)
 const out={candidates:[],stats:{profiles:0,reviewed:0,corroborated:0}}
 await T.operators(o(q),{...p,...extra},out,{[p.need]:{label:['',p.need],question:['','How?']}})
 assert.equal(out.stats.corroborated,out.candidates.length)
 return out.candidates
}
;(async()=>{
 assert(data.entries.length>0&&data.entries.every(T.valid))
 const r=data.entries[0],s=r.sources[0]
 for(const invalid of [{sources:[s]},{sources:[s,{...s,url:s.url+'?v=42'}]},{date:'2100-01-01'},{sources:[s,{...s,url:'http://example.org/about'}]}])assert(!T.valid({...r,...invalid}))
 const monitor='Find investors in API monitoring companies at seed stage.'
 const deals=await search(monitor)
 assert.equal(deals.length,9)
 assert.equal(new Set(deals.map(x=>x.name)).size,9)
 assert(deals.every(x=>x.track.company==='Checkly'&&x.track.action==='invested'))
 for(const filter of [{leadRound:true},{region:'Spain'},{requireOriginalPost:true},{staff:true},{org:'Acme'},{since:'2026-01-01'}]){
  assert.equal((await search(monitor,filter)).length,0)
 }
 const x=await search(monitor,{requireX:true})
 assert.ok(x.length&&x.length<9&&x.every(r=>r.xAccount.handle&&r.xAccount.source))
 assert.equal((await search(monitor.replace('seed stage','pre-seed stage'))).length,0)
 const lead=await search('Our startup sells observability tools. Who could lead our pre-seed round, preferably with an X profile?')
 assert.equal(lead.length,1)
 assert.equal(lead[0].track.action,'led')
 assert.equal(lead[0].track.company,'Keep')
 assert.match(lead[0].track.limit,/unknown/)
 const clinical="We're bootstrapped. We need customers for our voice AI, not investors. Who has sold into hospitals?"
 assert.equal((await search(clinical)).length,1)
 for(const q of [clinical.replace('hospitals','banks'),clinical.replace('voice AI','voice AI for hospital reception'),clinical.replace('voice AI','dental scheduling software'),clinical.replace('hospitals','hospitals and clinics')]){
  assert.equal((await search(q)).length,0,q)
 }
 assert.equal(P.sales('Who can land our first hospital customer?').join(),'hospitals')
 assert.equal(P.sales('谁能帮我签下第一家医院客户？').join(),'hospitals')
 assert(!P.sales('We sell voice tools to hospitals. Who could lead our seed round?'))
 const supply='我们做了一个交易平台，买家不少，没人愿意把自己的公司挂上来，找谁帮忙？'
 const listings=await operators(supply)
 assert.ok(listings.length&&listings.every(x=>x.track.action==='recruited sellers'&&x.operator.model==='business'))
 const demand='Find marketplace founders who brought in the first buyers.'
 const sellers=await operators('Who has brought the very first sellers to a marketplace?')
 assert(sellers.length&&sellers.every(x=>x.track.action==='recruited sellers'))
 const buyers=await operators(demand)
 assert(buyers.length&&buyers.every(x=>x.track.action==='recruited buyers'&&x.operator.asOf&&x.operator.live.length===0))
 for(const f of [{type:'receivables'},{person:'Sam Test'},{proof:'billing'},{handsOn:true},{count:100},{job:'VP sales'}])assert.equal((await operators(demand,f)).length,0)
 assert.equal((await operators(demand,{software:true})).length,1)
 console.log('PASS action, stage, investor credit, hospital sale, marketplace side, provenance, dated archive and exclusion checks')
})().catch(e=>{console.error(e);process.exitCode=1})
