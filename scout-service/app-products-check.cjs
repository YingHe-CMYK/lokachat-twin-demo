// Public software discovery must fail closed at the product/person boundary.
'use strict'
const assert=require('node:assert/strict'),{test}=require('node:test')
const fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [A,S,O]=vm.runInContext('[ScoutAppProducts,ScoutSimilarity,OpenScout]',env)
const row={kind:'software',wrapperType:'software',trackId:64,trackName:'Skyfern: shared expenses',sellerUrl:'https://www.skyfern.com',
 sellerName:'Skyfern LLC',artistName:'Skyfern, Inc.',trackViewUrl:'https://apps.apple.com/us/app/skyfern/id64?uo=4',
 description:'Our customers split expenses with friends, keeping a running balance on every trip.'}
const query='expense splitting'
const record={name:'Anne Oliver',org:'Skyfern',role:'Founder',source:row.sellerUrl+'/press',site:row.sellerUrl,
 entityId:'Q64',quote:'Skyfern was founded by Anne Oliver'}
const app={...A.listing(row,query),entityId:'Q64'}
const claims=value=>[{mainsnak:{datavalue:{value}}}]
const company={id:'Q64',labels:{en:{value:'Skyfern'}},claims:{P856:claims(row.sellerUrl)}}
test('the product needs an unambiguous matching website and organization',()=>{
 assert.equal(A.organization(app,{company}),company.id)
 for(const bad of [{P856:claims('https://example.org')},{P31:claims({id:'Q5'})},{P576:claims('2000')},{P856:[...claims(row.sellerUrl),...claims('https://example.org')]}])
  assert(!A.organization(app,{company:{...company,claims:{...company.claims,...bad}}}))
 assert(!A.organization(app,{company,other:{...company,id:'Q65'}}))
 assert(!A.covers(query,'Pay while traveling. Split the trip into segments.'))
 assert(A.covers(query,row.description))
})
test('category recognition needs action and object, even without a generated plan',()=>{
 for(const topic of ['找可以让几个人分摊费用的产品创始人','Who built a tool to split expenses among friends?']){
  assert.equal(A.interpret(topic,{}),query)
  assert.equal(A.outline(topic,{},query).labels[0],query)
 }
 assert.equal(A.interpret('Who built expense management systems?',{}),'')
 assert(S.need('Who is behind the app for booking tennis courts on a phone?'))
 assert(!S.need('Who built an app for booking meetings? Give me their email.'))
})
test('a different publisher, ID or capability invalidates a listing',()=>{
 assert.equal(app.brand,'Skyfern')
 assert(!app.url.includes('?'))
 for(const bad of [{sellerName:'Outside buyer'},{trackId:65},{sellerUrl:'https://other.com'},{description:'Coming soon. '+row.description},{description:'Create a plan and track upcoming expenses throughout a trip.'}])
  assert.equal(A.listing({...row,...bad},query),undefined)
})
test('a role must be attributed on the same site, never supplies a social account',()=>{
 const lead=A.adapt(A.tie(app,record,{},O))
 assert.equal(lead.name,record.name)
 assert.equal(lead.evidence.length,2)
 assert(lead.profileOnly&&!lead.confirmed&&!lead.supported&&!lead.li&&!lead.social)
 for(const ctx of [{contactNeed:'email'},{contactNeed:'linkedin'},{contactNeed:'route'},{requireX:true},{requireGitHub:true}])assert(!A.tie(app,record,ctx,O))
 for(const bad of [{entityId:'Q65'},{org:'Another'},{role:'Creator'},{name:'John Oliver'},{source:'https://other.com'},{quote:'Anne Oliver, CEO of Skyfern'},{site:'https://other.com',source:'https://other.com/about'}])assert(!A.tie(app,{...record,...bad},{},O))
})
test('browser sends an ID only to the role checker and never infers a person on failure',async()=>{
 for(const found of [true,false]){
  const requests=[],ctx={}
  const o={...O,api:'https://service.org',tool:async(l,n,fn,empty)=>fn().catch(()=>empty),get:async(url,options)=>{
   if(url.startsWith('https://www.wikidata.org/'))return {json:async()=>({entities:{company}})}
   requests.push([url,options])
   if(options?.body&&!found)throw Error('404')
   return {json:async()=>options?.body?record:{results:[row,row]}}
  }}
  const people=await A.search(o,ctx,query,{})
  assert.equal(requests.length,2)
  assert.equal(requests[1][0],o.api+'/vendor')
  assert.deepEqual(JSON.parse(requests[1][1].body),{entityId:'Q64'})
  assert.equal(people.length,Number(found))
  assert.equal(ctx.appLeads.length,1)
 }
})
