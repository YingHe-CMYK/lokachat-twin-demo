// Exercise the rate-limit path without a network connection or any stored person.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {lookup}=vm.runInNewContext(fs.readFileSync(require.resolve('../scout-evidence.js'),'utf8')+'\nScoutEvidence')
const row={id:27,full_name:'one/sample',private:false,archived:false,fork:false}
const record={id:27,slug:row.full_name,readme:'Example project',people:[]}
let reads=0
function context(asOf=new Date().toISOString(),value=record){
 return {get:async url=>{
  assert.equal(url.split('?')[0],'scout-service/public-evidence.json')
  reads++
  return {json:async()=>({asOf,records:{27:value}})}
 },tool:(_a,_b,f)=>f()}
}
;(async()=>{
 const o=context(),limited=Error('403')
 for(const error of ['404','410','500','Failed to fetch'])await assert.rejects(lookup(o,row,Error(error)))
 for(const changed of [{fork:true},{archived:true},{private:true},{id:undefined}])await assert.rejects(lookup(o,{...row,...changed},limited))
 await assert.rejects(lookup({...o,signal:{aborted:true}},row,limited))
 assert.equal(reads,0)
 const matches=await Promise.all([lookup(o,row,limited),lookup(o,row,Error('429'))])
 assert(matches.every(r=>r.slug===row.full_name&&r.asOf))
 await assert.rejects(lookup(o,{...row,id:99},limited))
 await assert.rejects(lookup(o,{...row,full_name:'two/sample'},limited))
 assert.equal(reads,1)
 for(const date of ['invalid',new Date(Date.now()-31*86400000).toISOString(),new Date(Date.now()+2*86400000).toISOString()])await assert.rejects(lookup(context(date),row,limited))
 await assert.rejects(lookup(context(undefined,{...record,id:91}),row,limited))
 const data=require('./public-evidence.json')
 assert(!/@|github_pat_|gh[pousr]_/.test(JSON.stringify(data)))
 for(const [id,repo] of Object.entries(data.records)){
  assert.equal(String(repo.id),id)
  assert(repo.people.length||repo.initial)
  for(const c of [...(repo.initial?[repo.initial]:[]),...repo.people.flatMap(p=>p.changes)])assert.equal(c.html_url,'https://github.com/'+repo.slug+'/commit/'+c.sha)
 }
 console.log('Public metadata checks passed, including identity, freshness, attribution, rate limits and deletion.')
})().catch(e=>{console.error(e);process.exitCode=1})
