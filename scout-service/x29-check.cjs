// Offline only. Compare profile attribution on a single frozen roster, not
// account control, DM delivery, candidate quality or live search coverage.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const scripts=['intent','social','x','catalog','linkedin','net','products'].map(f=>new vm.Script(read('scout-'+f+'.js'),{filename:f}))
function load(){
 const scope=vm.createContext({URL,URLSearchParams,AbortSignal,AbortController,performance,window:{}})
 for(const script of scripts)script.runInContext(scope)
 return vm.runInContext('({X:ScoutX,I:ScoutIntent,C:ScoutCatalog,P:PeopleScout,O:OpenScout,S:ScoutSocial,Y:ScoutProducts})',scope)
}
const {X,I,P,O,S,Y}=load()
const en='Find a founder who built a Postgres database tool. ',zh='找做大模型网关的创始人，'
const must=[
 'Include their X.','Add their Twitter.','Send me their personal X.','Can you link me to their X?',
 'I need to contact them on X.','Please share a link to their X.','Only if I can follow them on X.',
 "What's the founder’s Twitter?",'I need their X handle.','请附他的 X。','把他的推特给我。','需要能在X上联系到他。',
 '要他本人的 X。','他的X在哪？','想在 X 上关注他。','请带上个人 X 链接。','我需要这位创始人的X。',
 'Only if they have a personal X.','Please include their name and their X.','想在X上联系一下他。'
]
const optional=[
 'I saw this on Twitter.','Ideally they use X.',"Don't include their X.",'No need to follow them on Twitter.',
 'I want to include their X posts in a report.','We show founders how to add their X campaigns.',
 'I saw them on X.','Their X account is optional.', '不要附他的 X。','我看到X上的广告。','最好有X。','不需要能在X上联系到他。','想看他们的X营销案例。',
 'Include their X, if possible.','If possible, please include their X.','I used to follow them on X.',
 'I already follow them on Twitter.', '如果可以，给我他的 X。','想要他的 X，但没有也可以。','我已经在 X 上关注他。'
]
for(const [expected,suffixes] of [[true,must],[false,optional]])for(const s of suffixes){
 const q=(/[一-龥]/.test(s)?zh:en)+s,x=X.intent(q)
 assert.equal(x.requireX,expected,q)
 assert.equal(x.name,'',q)
 const c=I.portrait(q,{},O.norm,O.terms).ctx
 assert.equal(c.requireX,expected,q)
 assert.equal(c.role,'founder',q)
}
const project={name:'North Finch',domain:'finchcast.org',founder:'Alice Hart',url:'https://finchcast.org/',
 founder_source:'https://www.ycombinator.com/companies/finch-studio',description:'An API gateway for large language models, a unified LLM gateway.'}
const original='finchcast.org|Alice Hart',profile={title:'Founder',linkedin_url:' http://linkedin.com/in/alice-hart/ ',twitter_url:' http://twitter.com/Alice_Hart/ '}
const rows={ [original]:profile }
const options=(profiles,projects)=>({...O,
 tool:async(a,b,fn,fallback)=>{try{return await fn()}catch(e){if(e.message!=='offline')throw e;return fallback}},
 get:async url=>{
  if(/^https:/.test(url))throw Error('offline')
  assert.ok(url==='profiles.json'||url==='directory.json',url)
  return {json:async()=>url==='profiles.json'?profiles:{projects}}
 }})
const brief={ctx:{role:'founder',dimensions:['work']},taskOK:()=>true,roleOK:()=>true}
async function catalog(data=rows,record=project){
 const [x]=await load().C.search(options(data,[record]),brief)
 return x
}
async function integration(q){
 const second={...project,founder:'Peter Wang',domain:'greenbay.org',name:'Green Bay',url:'https://www.greenbay.org/',founder_source:'https://www.ycombinator.com/companies/green-bay'}
 const p={...rows,'greenbay.org|Peter Wang':{title:'Founder',linkedin_url:'https://www.linkedin.com/in/peter-wang',twitter_url:'https://x.com/greenbayinc'}}
 return load().P.search({...options(p,[project,second]),b:O.signals(q),log:[],signal:new AbortController().signal,
  started:performance.now(),progress:()=>{},decide:async()=>({}),exa:async()=>[]})
}
async function run(){
 const x=await catalog()
 assert.equal(x.catalog.social.handle,'alice_hart')
 assert.equal(x.catalog.social.url,'https://x.com/alice_hart')
 assert.equal(x.catalog.social.source,project.founder_source)
 assert.equal(x.url,'https://www.linkedin.com/in/alice-hart')
 const invalid=['https://x.com/NorthFinch','https://x.com/finch_studio','https://x.com/NorthFinchInc',
  'https://x.com/finchcasthq','https://x.com/team_finch','https://x.com/finchcast',
  'https://x.com/finchcastorg','https://x.com/search','https://x.com/alice_hart/status/124',
  'https://x.com/other/../alice_hart','http://x.com.evil.org/alice_hart','https://fake.org/?next=https://x.com/alice_hart']
 for(const url of invalid){
  const a=await catalog({[original]:{...profile,twitter_url:url}})
  assert.equal(a.catalog.social,null,url)
  assert.equal(a.url,x.url,url)
 }
 for(const other of [{...profile,linkedin_url:'https://www.linkedin.com/in/different'},{...profile,linkedin_url:null}]){
  const conflict=await catalog({...rows,'elsewhere.org|Alice Hart':other})
  assert.equal(conflict.catalog.social,null)
  assert.equal(conflict.accountConflict,true)
 }
 const other={...profile,twitter_url:'https://x.com/alice_hart',linkedin_url:x.url}
 assert.equal((await catalog({...rows,'elsewhere.org|Alice Hart':other})).catalog.social.url,x.catalog.social.url)
 assert.equal((await catalog({...rows,'elsewhere.org|Other Person':other})).catalog.social,null)
 assert.equal((await catalog({...rows,'elsewhere.org|Alice Hart':{...other,twitter_url:'https://x.com/different'}})).catalog.social,null)
 for(const update of [{url:'https://unrelated.org/'},{founder_source:'https://directory.example.org/'}]){
  assert.equal((await catalog(rows,{...project,...update})).catalog.social,null)
 }
 // Also run the actual live YC parser with an in-memory topic response.
 const raw={name:project.name,slug:'finch-studio',status:'Active',website:project.url,url:project.founder_source,
  one_liner:project.description,long_description:project.description,founders:[{full_name:project.founder,title:'Founder',is_active:true,
   linkedin_url:x.url,x_url:'https://x.com/NorthFinchInc'}]}
 const yc=await Y.search({...O,tool:(_,label,run)=>run(),get:async url=>({json:()=>url.endsWith('/meta.json')?{tags:{infrastructure:{count:1}}}:[raw]})},
  {...brief,ctx:{role:'founder',dimensions:['infrastructure']},features:()=>['infrastructure']})
 assert.equal(yc.length,1)
 assert.equal(yc[0].catalog.social,null)
 assert.equal(yc[0].accountConflict,true)
 for(const input of [zh+'请附他的 X。','Find founders who built an LLM gateway. Include their X.']){
  const result=await integration(input)
  assert.equal(result.ctx.requireX,true)
  assert.equal(result.stats.confirmed,1)
  assert.equal(result.candidates.find(x=>x.confirmed).social.handle,'alice_hart')
  assert.ok(result.candidates.some(x=>x.name==='Peter Wang'&&!x.confirmed))
 }
 const soft=await integration(zh+'最好有 X。')
 assert.equal(soft.stats.confirmed,2)
 assert.equal(soft.stats.social,1)
 console.log('PASS',must.length,'required and',optional.length,'optional/background X requests. Brand, conflict, URL, source, YC and channel gates passed.')
 // Only compare the same set of records with attached professional profiles.
 const profiles=JSON.parse(read('profiles.json')),directory=JSON.parse(read('directory.json'))
 const roster=await load().C.search(options(profiles,directory.projects),brief)
 const totals={before:0,after:0,restored:0,withheld:0}
 for(const r of roster){
  const key=new URL(r.catalog.site).hostname.replace(/^www\./,'')+'|'+r.name,bio=profiles[key]
  assert.ok(bio,key)
  const before=!!(P.profileURL(bio.linkedin_url)&&S.xAccount(bio.twitter_url))
  const after=!!(P.profileURL(r.url)&&r.catalog.social)
  if(before)totals.before++
  if(after)totals.after++
  if(after&&!before)totals.restored++
  if(before&&!after)totals.withheld++
  if(after){
   assert.equal(r.catalog.social.source,r.catalog.source)
   assert.equal(r.catalog.social.handle,S.xAccount(bio.twitter_url.trim().replace(/^http:/i,'https:')).toLowerCase())
  }
 }
 assert.ok(totals.after>totals.before)
 console.log('Exchange snapshot rows with both a professional profile and a personal X attribution candidate',totals)
}
run().catch(e=>{console.error(e);process.exitCode=1})
