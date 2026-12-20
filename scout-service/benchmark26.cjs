// Offline role-and-location benchmark. Node 20+.
// Dataset https://raw.githubusercontent.com/exa-labs/benchmarks/a6a9590b1634fd4bf6f6ea7fd80b0084489c8e2b/data/people.jsonl
// node scout-service/benchmark26.cjs /path/to/people.jsonl
// SCOUT_ROOT=/path/to/previous-checkout node scout-service/benchmark26.cjs /path/to/people.jsonl
//
// This evaluates intent extraction in the actual people-search pipeline,
// NOT Exa's graded retrieval task. No profile search, user data or LLM key
// is needed. Never feed a reference label to the application.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {createHash}=require('node:crypto'),assert=require('node:assert/strict')
const sha256='aae39aa788b81d8e1d006c440b2c4cbc1c3e74486db7a30f6539533780a0e131'
const root=path.resolve(process.env.SCOUT_ROOT||path.join(__dirname,'..'))
function load(){
 if(!process.argv[2])throw Error('Usage: node scout-service/benchmark26.cjs /path/to/people.jsonl')
 const bytes=fs.readFileSync(process.argv[2])
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,'Unexpected Exa dataset or ordering')
 const rows=bytes.toString('utf8').trimEnd().split('\n').map(line=>JSON.parse(line))
 assert.equal(rows.length,1400)
 assert.equal(new Set(rows.map(r=>r.query_id)).size,rows.length)
 for(const row of rows)assert(row.text&&row.metadata.role_title&&row.metadata.geo_name)
 return rows
}
function engine(){
 // No browser network stack or Node fetch is exposed. Complete the same
 // OpenScout.create -> PeopleScout.search call as the live UI, with every
 // data provider (including optional local classifiers) unavailable.
 const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,
  setTimeout,clearTimeout,fetch:async()=>new Response(null,{status:503})})
 const source=file=>fs.readFileSync(path.join(root,file),'utf8')
 let reached=false
 for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
  vm.runInContext(source(file),env,{filename:file})
  if(file==='scout-net.js'){reached=true;break}
 }
 assert(reached,'Missing scout-net.js loader')
 const open=vm.runInContext('OpenScout',env)
 return async text=>{
  let portrait
  const result=await open.create(text,new AbortController().signal,(_log,ctx)=>{
   // Count the structured query actually issued. A skipped search or
   // clarification has no prediction, and stays in the denominator.
   if(ctx&&!portrait)portrait={role:ctx.role,region:ctx.region}
  },'people')
  if(result.reason==='clarify')return {clarify:true}
  return portrait||{}
 }
}
const normal=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase()
const round=ms=>Number(ms.toFixed(2))
async function measure(rows){
 const search=engine()
 const counts={n:rows.length,role:0,region:0,both:0,incorrectOrMissing:0,clarified:0,errors:0}
 const times=[]
 const start=performance.now()
 for(const row of rows){
  const t=performance.now()
  try{
   const got=await search(row.text)
   if(got.clarify)counts.clarified++
   const correctRole=normal(got.role)===normal(row.metadata.role_title)
   const correctRegion=normal(got.region)===normal(row.metadata.geo_name)
   counts.role+=Number(correctRole)
   counts.region+=Number(correctRegion)
   counts.both+=Number(correctRole&&correctRegion)
  }catch(e){
   counts.errors++
   if(counts.errors<=3)console.error(row.query_id,e.message)
  }
  times.push(performance.now()-t)
 }
 counts.incorrectOrMissing=counts.n-counts.both
 const total=performance.now()-start
 times.sort((a,b)=>a-b)
 const quantile=q=>round(times[Math.ceil(q*times.length)-1])
 return {...counts,offlineMs:{total:round(total),median:quantile(.5),p95:quantile(.95)}}
}
;(async()=>{
 const rows=load()
 const development=await measure(rows.slice(0,700))
 const heldOut=await measure(rows.slice(700))
 console.log(JSON.stringify({sha256,task:'Offline intent extraction only',development,heldOut},null,2))
 if(development.errors||heldOut.errors)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
