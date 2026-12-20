'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams})
for(const f of ['scout-net.js','scout-social.js','scout-attribution.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),env,{filename:f})
}
const [provider,norm]=vm.runInContext('[ScoutAttribution,OpenScout.norm]',env)
const q='Who wrote the original paper introducing energy-guided alignment? I need the first author’s own X account.'
const method='Energy-Guided Alignment'
const index=s=>{
 const inverted=Object.create(null)
 s.split(' ').forEach((word,i)=>(inverted[word]??=[]).push(i))
 return inverted
}
function work(n,title=method+' for Complex Scenarios',summary='We explore energy-guided alignment (EGA) for hard tasks. We introduce EGA models here.'){
 return {id:'https://openalex.org/W'+n,publication_year:2020,is_retracted:false,title,
  abstract_inverted_index:index(summary),authorships:[{author_position:'first',author:{display_name:'Mira Lane',id:'https://openalex.org/A'+n}}],
  locations:[{version:'publishedVersion',landing_page_url:'https://proceedings.mlr.press/v111/author'+n+'.html'}]}
}
const offTopic=[
 work(11,'Enhanced '+method,'We introduce enhanced energy-guided alignment.'),
 work(12,method+' for Translation','We propose a new translation model that uses energy-guided alignment.'),
 work(13,method+': A Survey','We introduce energy-guided alignment.'),
 work(14,method+' for Health','Our method uses energy-guided alignment (EGA) as a baseline. We propose another model.'),
 work(15,method+' for Ranking','We introduce EGA but energy-guided alignment is used for comparison.'),
 work(16,method+': Evaluation','We propose energy-guided alignment.')
]
async function run(works,options={}){
 let checks=0,filters=0
 const get=async url=>{
  const u=new URL(url)
  if(u.hostname==='api.crossref.org')return {json:async()=>({message:{items:[]}})}
  if(u.hostname==='api.openalex.org'){
   if(u.searchParams.has('search'))return {json:async()=>({results:[...offTopic,...(options.broad||[])]})}
   assert.equal(u.searchParams.get('filter'),'title.search:"energy-guided alignment"')
   assert.equal(u.searchParams.get('sort'),'cited_by_count:desc')
   assert.equal(u.searchParams.get('per_page'),'12')
   filters++
   return {json:async()=>({results:works})}
  }
  assert.equal(u.hostname,'proceedings.mlr.press')
  const w=works.find(w=>w.locations[0].landing_page_url===url)
  assert.ok(w,'unexpected proceedings lookup '+url)
  checks++
  const fields={title:w.title,conference_title:'Scientific Computing',publication_date:'2020',author:options.author||'Mira Lane'}
  return {text:async()=>Object.entries(fields).map(([name,v])=>'<meta name="citation_'+name+'" content="'+v+'">').join('')}
 }
 if(options.noX){
  const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
  const local=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},fetch:async url=>{
   if(!/^https:\/\/(?:api\.openalex\.org|api\.crossref\.org|proceedings\.mlr\.press)\//.test(url))throw Error('contact unavailable')
   return {ok:true,...await get(url)}
  }})
  for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
   vm.runInContext(read(file),local,{filename:file})
   if(file==='scout-net.js')break
  }
  return vm.runInContext('OpenScout',local).create(q,new AbortController().signal,()=>{})
 }
 const out=await provider.search({b:{topic:q},norm,get,tool:(_lane,_name,fn)=>fn()},{ctx:{requireX:true}})
 assert.equal(filters,1)
 return {out,checks}
}
async function live(topic){
 const get=async(url,opt,ms)=>{
  if(/^scout-service\/proceedings(?:-modern)?\.json\?v=1$/.test(url))return {json:async()=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',url.split('?')[0]),'utf8'))}
  assert.ok(['api.crossref.org','api.openalex.org','proceedings.neurips.cc','proceedings.mlr.press'].includes(new URL(url).hostname))
  const res=await fetch(url,{...opt,signal:AbortSignal.timeout(ms)})
  if(!res.ok)throw Error('HTTP '+res.status)
  return res
 }
 const tool=async(_lane,name,f,otherwise)=>{try{return await f()}catch(e){console.warn(name,e.message);return otherwise}}
 const out=await provider.search({b:{topic},norm,get,tool},{ctx:{requireX:true}})
 assert.equal(out.length,1)
 const [x]=out
 console.log(x.name,x.url,x.attribution.proof.url,x.attribution.proof.excerpt,x.attribution.records.map(r=>r.url))
}
async function main(){
 assert.equal(provider.intent(q).method,'energy-guided alignment')
 const target=work(17)
 const {out,checks}=await run([...offTopic,target])
 assert.equal(checks,1)
 assert.equal(out.length,1)
 assert.equal(out[0].name,'Mira Lane')
 assert.equal(out[0].attribution.verified,true)
 assert.equal(out[0].attribution.proof.url,target.locations[0].landing_page_url)
 assert.equal(out[0].social,undefined)
 const pending=await run([target],{noX:true})
 assert.equal(pending.stats.confirmed,0)
 assert.equal(pending.candidates[0]?.name,'Mira Lane')
 assert.equal(pending.candidates[0].attribution.verified,true)
 assert.ok(pending.candidates[0].missing.includes('X'))
 assert.equal(pending.candidates[0].confirmed,false)
 assert.equal((await run(offTopic)).out.length,0)
 assert.equal((await run([target],{author:'Someone Else'})).out.length,0)
 assert.equal((await run([{...target,is_retracted:true}])).out.length,0)
 assert.equal((await run([target],{broad:[target]})).checks,1)
 assert.equal((await run([target,work(19)])).out.length,0)
 assert.equal((await run([work(20,method,'We propose energy-guided alignment.')])).out.length,1)
 console.log('PASS exact method search, novelty, ambiguity, deduplication and ordered author checks')
 if(process.argv[2]==='--live')await live(process.argv[3])
}
main().catch(err=>{console.error(err);process.exitCode=1})
