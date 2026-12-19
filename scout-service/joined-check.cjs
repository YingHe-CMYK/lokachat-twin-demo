// Only synthetic data; execute the real intent parser, market checks and search.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const context=vm.createContext({URL,URLSearchParams,AbortSignal,AbortController,performance})
for(const file of ['market','intent','social','net','linkedin','products']){
 vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+file+'.js','utf8'),context)
}
const {ScoutMarket,ScoutIntent,OpenScout,ScoutProducts}=vm.runInContext('({ScoutMarket,ScoutIntent,OpenScout,ScoutProducts})',context)
const {norm,terms,valid}=OpenScout
const brief=ScoutIntent.portrait('Find a founder building voice agents for restaurants',{},norm,terms)
const current='We built voice agents to run our order hotline.'
const complement='Our order hotline is used by restaurants to handle reservations.'
const company={id:44,slug:'sample-company',name:'Sample Company',status:'Active',website:'https://example.org/',
 url:'https://www.ycombinator.com/companies/sample-company',one_liner:current,
 founders:[{full_name:'Robin Sample',title:'Co-founder',is_active:true,linkedin_url:'https://www.linkedin.com/in/sample/'}]}
const official={id:44,url:company.website,excerpts:[complement]}
const launch={title:'Sample Company',url:'https://www.ycombinator.com/launches/sample-release',body:complement}
const index={items:[[44,'winter-2026','sample-company','example.org']],terms:{restaurants:'0',voice:'0'}}
async function find(fields,b=brief){
 const o={norm,valid,tool:async(l,s,f)=>f(),get:async u=>({json:async()=>u.startsWith('scout-projects')?index:
  u.endsWith('meta.json')?{tags:{}}:{...company,...fields}})}
 return ScoutProducts.search(o,b)
}
;(async()=>{
 for(const text of [current,complement])assert.equal(ScoutMarket.passage(brief,text),null)
 for(const [fields,url] of [[{official},official.url],[{launches:[launch]},launch.url]]){
  const [x]=await find(fields)
  assert(x,'complementary current project and linked product evidence')
  assert.equal(x.catalog.summary,current+' … '+complement)
  assert.deepEqual(Array.from(x.catalog.joint,r=>r.url),[company.url,url])
  assert.deepEqual(Array.from(x.catalog.joint,r=>r.excerpt),[current,complement])
  assert(x.catalog.joint.every(r=>r.title))
 }
 const [two]=await find({one_liner:'Communications software',launches:[{...launch,body:current}],official})
 assert.deepEqual(Array.from(two.catalog.joint,r=>r.url),[launch.url,official.url])
 const [direct]=await find({one_liner:'We build voice agents for restaurants.',official})
 assert.equal(direct.catalog.joint,undefined)
 const negatives=[
  'Our order hotline does not serve restaurants.',
  'We aim to bring our order hotline to restaurants.',
  'We are developing an order hotline for restaurants.',
  'We built a different product for restaurants, separate from our order hotline.',
  'Our partners offer their order hotline to restaurants.',
  'Their order hotline serves restaurants.',
  'Another Company runs an order hotline for restaurants.',
  'We have another product for restaurants.',
  'Our customer service software is used by restaurants.',
  'Our order tracking tools serve restaurants.',
  'Our business phone hotline helps restaurants.',
  'We heard restaurants use an order hotline.',
  'Our clients built an order hotline for restaurants.',
  'Our order hotline is coming to restaurants.',
  'Our order hotline is running; restaurants are our next priority.',
  'Our order hotline for restaurants was discontinued.'
 ]
 for(const text of negatives)assert.equal((await find({official:{...official,excerpts:[text]}})).length,0,text)
 for(const changes of [
  {official:{...official,url:'https://example.org.bad.test/'}},{official:{...official,id:55}},
  {launches:[{...launch,title:'Different Product',body:complement+' Built by Sample Company.'}]},
  {launches:[{...launch,url:'https://www.ycombinator.com.evil.test/launches/sample'}]},
  {official,founders:[{...company.founders[0],is_active:false}]},
  {one_liner:'We provide customer service software with voice agents.',official:{...official,excerpts:['Our customer service software is used by restaurants.']}}
 ])assert.equal((await find(changes)).length,0)
 assert.equal((await find({official},{...brief,ctx:{...brief.ctx,name:'Robin Sample'}})).length,0)
 console.log('PASS same-product joining, traceable excerpts, single-source precedence, status, identity and cross-product guards')
})().catch(error=>{console.error(error);process.exitCode=1})
