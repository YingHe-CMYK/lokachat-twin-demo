'use strict'
// Exercise the direct X lookup with generic search, Wikidata and GitHub
// unavailable. --live reads only the selected public YC batch records.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const scope=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const key of ['intent','social','x','catalog','linkedin','net']){
 const file='scout-'+key+'.js'
 vm.runInContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),scope,{filename:file})
}
const [P,O]=vm.runInContext('[PeopleScout,OpenScout]',scope)
const linkedin_url='https://www.linkedin.com/in/alice-hart'
const alice={full_name:'Alice Hart',title:'Founder/CEO',linkedin_url,x_url:'https://x.com/alice_hart',is_active:true}
const ref={linkedin_url,twitter_url:' http://twitter.com/Alice_Hart/ '}
const roster={'finchcast.org|Alice Hart':ref}
const index={items:[[32,'winter-2024','finch-studio','finchcast.org']]}
const project={id:32,name:'North Finch',slug:'finch-studio',website:'http://www.finchcast.org',
 url:'https://www.ycombinator.com/companies/finch-studio',status:'Active',founders:[alice]}
const fetched=new Map()
async function run(q,options={}){
 const get=async url=>{
  if(options.entity&&url.startsWith('https://www.wikidata.org/w/api.php?')){
   return {json:async()=>url.includes('action=query')?{query:{search:[{title:'Q42'}]}}:{entities:{Q42:options.entity}}}
  }
  if(url==='profiles.json'||url==='scout-projects.json?v=projects2'){
   return {json:async()=>options.live?require('../'+url.split('?')[0]):
    url==='profiles.json'?options.roster||roster:options.index||index}
  }
  if(/^https:\/\/devasheeshg\.github\.io\/yc-api\/batches\/[a-z]+-\d{4}\/[a-z0-9-]+\.json$/.test(url)&&!options.outage){
   if(!options.live)return {json:async()=>options.project||project}
   if(!fetched.has(url))fetched.set(url,JSON.parse(execFileSync('curl',['-fsS','--max-time','10',url],{encoding:'utf8'})))
   return {json:async()=>fetched.get(url)}
  }
  throw Error('offline')
 }
 const tool=async(l,n,fn,fallback)=>{try{return await fn()}catch(e){if(e.message!=='offline')throw e;return fallback}}
 const result=await P.search({...O,b:O.signals(q),signal:new AbortController().signal,started:performance.now(),
  log:[],progress(){},decide:async()=>({}),exa:async()=>[],get,tool})
 return result.candidates.filter(x=>x.confirmed)
}
;(async()=>{
 const good=['@alice_hart','Who is @Alice_Hart?','https://x.com/alice_hart?s=20','这是谁 https://mobile.twitter.com/Alice_Hart/?lang=en。']
 for(const q of good){
  const rows=await run(q)
  assert.equal(rows.length,1,q)
  assert.equal(rows[0].name,alice.full_name)
  assert.equal(rows[0].social.handle,'alice_hart')
  assert.equal(rows[0].social.source,project.url)
  assert.equal(rows[0].li,linkedin_url)
 }
 const bad=['https://x.com/alice_hart/status/123?s=20','https://twitter.com.evil.test/alice_hart',
  'https://example.org/?url=https://x.com/alice_hart','https://twitter.com/search?q=alice_hart',
  'https://x.com/alice_hart?url=https://example.org','https://x.com/intent','https://x.com/../alice_hart']
 for(const q of bad)assert(!O.signals(q).topic.includes('@'),q)
 const limited=['@alice_hart @bob_fox','What did @alice_hart post on X?','@alice_hart 的原帖']
 for(const q of limited)assert.equal((await run(q)).length,0,q)
 const claim=value=>[{mainsnak:{datavalue:{value}}}]
 const entity=(name,type,fields={})=>({entity:{id:'Q42',labels:{en:{value:name}},
  claims:{P2002:claim('alice_hart'),P31:claim({id:type}),...fields}}})
 const conflicts=[
  entity('Acme Media','Q4830453'),entity('Bob Fox','Q5'),entity('Alice Hart','Q5',{P570:claim('2020')}),
  {roster:{...roster,'other.org|Bob Fox':ref}},{index:{items:[...index.items,...index.items]}},{outage:true},
  ...[{id:12},{slug:'other'},{url:project.url+'-other'},{website:null},{website:'https://finchcast.org.evil.test/'},
   {status:'Inactive'},{x_url:alice.x_url},{twitter_url:'@alice_hart'},{name:'Alice Hart Inc.'},
   {founders:[alice,{...alice,full_name:'Bob Fox'}]}].map(data=>({project:{...project,...data}})),
  ...[{full_name:'Bob Fox'},{is_active:false},{title:'Former Founder'},{title:'Advisor'},{x_url:''},
   {twitter_url:'https://x.com/bob_fox'},{linkedin_url:linkedin_url+'-other'},{x_url:alice.x_url+'/status/123'}]
    .map(data=>({project:{...project,founders:[{...alice,...data}]}}))
 ]
 for(const data of conflicts)assert.equal((await run('@alice_hart',data)).length,0,JSON.stringify(data))
 console.log('Direct X · '+good.length+' profiles matched, '+(bad.length+limited.length+conflicts.length)+' unsafe or unsupported cases refused')
 if(process.argv.includes('--live')){
  for(const [q,name] of [['@connorzwick','Connor Zwick'],['https://x.com/adhsu?s=20','Andrew Hsu'],['@jboehmig','Jason Boehmig'],['@GeneralLegalInc',null],['@expectedparrot',null]]){
   const rows=await run(q,{live:true})
   assert.deepEqual(Array.from(rows,x=>x.name),name?[name]:[],q)
   console.log(q,rows[0]?.name||'no person confirmed',rows[0]?.social?.source||'')
  }
  console.log(fetched.size+' public records read')
 }
})().catch(e=>{console.error(e);process.exitCode=1})
