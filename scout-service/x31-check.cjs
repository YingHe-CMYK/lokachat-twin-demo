'use strict'
// No remote requests unless --live is passed. Even then only the specific
// public YC batch records below are read. All other providers stay offline.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {execFileSync}=require('node:child_process')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const index=JSON.parse(read('scout-projects.json'))
const load=fetch=>{
 const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout,fetch})
 for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
  vm.runInContext(read(file),env,{filename:file})
  if(file==='scout-net.js')break
 }
 return vm.runInContext('({X:ScoutX,O:OpenScout,W:ScoutWorkLibrary})',env)
}
const {X,O,W}=load(()=>{throw Error('offline')})
const linkedin_url='https://www.linkedin.com/in/alice-hart'
const alice={full_name:'Alice Hart',title:'Co-founder',linkedin_url,x_url:'https://x.com/alice_hart',is_active:true}
const project={id:32,name:'North Finch',slug:'finch-studio',website:'http://www.finchcast.org',
 url:'https://www.ycombinator.com/companies/finch-studio',status:'Active',founders:[alice]}
const doc={name:'Alice Hart',org:project.name,site:'https://finchcast.org/',roleSource:'https://finchcast.org/about',
 title:'Co-founder',date:'2026-01-01',work:[{url:'https://finchcast.org/support',text:'Our audio tools support automated podcast editing.'}]}
const item=[32,'winter-2024','finch-studio','finchcast.org']
function row(d=doc){
 const brief={ctx:{role:'founder',dimensions:['audio'],productNeed:true},roleOK:()=>true,taskOK:()=>true}
 const [x]=W.match(O,brief,[d])
 return {...x,supported:true,confirmed:true,proof:{url:d.work[0].url},evidence:[d.work[0]]}
}
async function run(x,opts={}){
 let calls=[]
 const signal=new AbortController()
 const get=async (url,options,ms)=>{
  calls.push(url)
  assert.equal(options.redirect,'error')
  assert(ms>0&&ms<=4200)
  if(url==='scout-projects.json?v=projects2')return{json:()=>({items:[item],terms:{}})}
  assert.equal(url,'https://devasheeshg.github.io/yc-api/batches/winter-2024/finch-studio.json')
  if(opts.cancel)signal.abort()
  if(opts.outage)throw Error('offline')
  return {json:async()=>opts.p||project}
 }
 const tool=async(l,n,fn,d)=>{try{return await fn()}catch(e){if(e.message!=='offline')throw e;return d}}
 await X.resolve({...O,get,tool,signal:signal.signal},[x,...opts.others||[]])
 return calls
}
async function integration(live){
 const cases=[
  ['Which founder turns recorded veterinary consultations into SOAP notes?','Kevin Cohen','pkc_xyz'],
  ['Our team needs to automate evidence collection for SOC 2.','Christina Cacioppo','christinacaci'],
  ['Which founder turns Slack messages into customer support tickets?','Marty Kausas','marty_kausas'],
  ['Who built a tool to run A/B tests with feature flags?','James Hawkins','james406']
 ]
 const allowed=new Set(index.items.filter(r=>['vetrec.io','vanta.com','usepylon.com','growthbook.io','posthog.com'].includes(r[3]))
   .map(([,batch,slug])=>'https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json'))
 const fetched=new Map()
 const {O}=load(async (url,opt)=>{
  if(/^scout-(projects|work-sources|capabilities)\.json\?/.test(url))return new Response(read(url.split('?')[0]))
  if(!live||!allowed.has(url)||!/^https:\/\/devasheeshg\.github\.io\/yc-api\/batches\/[a-z]+-\d{4}\/[a-z0-9-]+\.json$/.test(url))return new Response('',{status:503})
  assert(!opt.method||opt.method==='GET')
  if(!fetched.has(url))fetched.set(url,execFileSync('curl',['-fsS','--max-time','9',url],{encoding:'utf8'}))
  return new Response(fetched.get(url))
 })
 let contacts=0,docs=0
 for(const [q,name,handle] of cases){
  const find=input=>O.create(input,new AbortController().signal,()=>{},'people')
  const all=await find(q)
  const people=all.candidates.filter(x=>x.confirmed&&x.kind==='documentation')
  const person=people.find(x=>x.name===name)
  assert(person,q)
  docs+=people.length
  assert.equal(person.social?.handle,live?handle:undefined,q)
  if(live){
   assert(person.evidence.some(e=>e.url===person.social.source))
   contacts++
  }
  const hard=await find(q+' Please include their personal X account.')
  const accepted=hard.candidates.filter(x=>x.confirmed)
  assert(accepted.every(x=>x.social?.source&&x.social?.url))
  assert.equal(accepted.some(x=>x.name===name&&x.social?.handle===handle),live,q)
  assert(!accepted.some(x=>x.name==='Jeremy Dorn'))
  console.log(q,person.name,person.social?.handle||'no X confirmed')
 }
 if(live)assert.equal(fetched.size,5)
 console.log(contacts+' targeted profiles linked across '+docs+' documentation matches. '+fetched.size+' distinct public records requested.')
}
;(async()=>{
 const good=row()
 await run(good)
 assert.equal(good.social.url,'https://x.com/alice_hart')
 assert.equal(good.evidence.at(-1).url,project.url)
 assert.equal(good.url,doc.roleSource)
 assert.equal(good.proof.url,doc.work[0].url)
 const snap={...row(),url:linkedin_url,li:linkedin_url,catalog:{kind:'exchange',site:doc.site,source:project.url}}
 await run(snap)
 assert.equal(snap.social.handle,'alice_hart')
 const old=JSON.parse(JSON.stringify(row()))
 const noRead=[old,...[{confirmed:false},{supported:false},{conflict:true},{accountConflict:true},{linkedinConflict:true},{proof:null},
   {li:linkedin_url,also:[linkedin_url+'-other']}].map(x=>({...row(),...x})),row({...doc,roleSource:'https://elsewhere.org/about'})]
 for(const x of noRead)assert.equal((await run(x)).length,0)
 const bad=[
  {cancel:true},{outage:true},{others:[{social:{handle:'ALICE_HART'}}]},
  ...[{id:14},{status:'Acquired'},{website:'https://elsewhere.org/'},{name:'South Finch'},{x_url:alice.x_url},
   {founders:[alice,{...alice,full_name:'Bob Fox'}]},{founders:[alice,{...alice,x_url:'https://x.com/other'}]}]
   .map(p=>({p:{...project,...p}})),
  ...[{is_active:false},{full_name:'Bob Fox'},{linkedin_url:''},{title:'Ex-founder'},{x_url:''},
   {x_url:'https://twitter.com/NorthFinch'},{x_url:alice.x_url+'/status/123'},{twitter_url:alice.x_url+'2'}]
   .map(f=>({p:{...project,founders:[{...alice,...f}]}}))
 ]
 for(const opts of bad){
  const x=row()
  await run(x,opts)
  assert(!x.social,JSON.stringify(opts))
  assert(x.confirmed&&x.supported&&x.evidence.length===1)
 }
 const conflict={...row(),li:linkedin_url+'-other'}
 await run(conflict)
 assert(!conflict.social)
 console.log('PASS 2 enrichments, '+(noRead.length+bad.length+1)+' unsupported or conflicting cases withheld')
 await integration(process.argv.includes('--live'))
})().catch(e=>{console.error(e);process.exitCode=1})
