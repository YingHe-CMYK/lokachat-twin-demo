'use strict'
// Synthetic directory slices. Exercise the same parser and profile filters
// as live product search without contacting an account or writing to X.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const context=vm.createContext({URL,URLSearchParams,AbortSignal,AbortController,performance})
for(const file of ['intent','social','x','net','linkedin','products']){
 vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+file+'.js','utf8'),context)
}
const {ScoutProducts:P,ScoutIntent:I,OpenScout:O,PeopleScout}=vm.runInContext('({ScoutProducts,ScoutIntent,OpenScout,PeopleScout})',context)
const {norm,terms,valid}=O
const request='找做播客音频后期工具的创始人'
const brief=I.portrait(request,{},norm,terms)
const alice={full_name:'Alice Hart',title:'Founder',is_active:true,twitter_url:' http://twitter.com/Alice_Hart/ '}
const bob={full_name:'Bob Meyers',title:'Co-founder',is_active:true,x_url:'https://x.com/bob_meyers?lang=en'}
const company={name:'North Finch Inc.',slug:'finch-studio',status:'Active',website:'https://finchcast.org/',
 url:'https://www.ycombinator.com/companies/finch-studio',founders:[alice,bob],one_liner:'Podcast production software',
 long_description:'Automatic podcast editing with AI audio enhancement and background noise removal.'}
const linkedin_url='https://www.linkedin.com/in/alice-hart'
const other={...company,slug:'sound-work',name:'Sound Work',url:'https://www.ycombinator.com/companies/sound-work',website:'https://soundwork.org/'}
const options=rows=>({norm,terms,valid,tool:(_,label,run)=>run(),get:async u=>({
 json:async()=>u.endsWith('/meta.json')?{tags:{podcasts:{count:5}}}:rows})})
const search=rows=>P.search(options(rows),brief)
const integrated=(rows,topic=request)=>PeopleScout.search({...options(rows),b:{topic},signal:new AbortController().signal,
 log:[{lane:'people',status:'limited'}],progress:()=>{},started:performance.now(),exa:async()=>[],decide:async()=>({})})
const find=(founders,extra={})=>search([{...company,...extra,founders}])
;(async()=>{
 const both=await search([company,company])
 assert.equal(both.length,2)
 assert.equal(new Set(both.map(x=>x.url)).size,1)
 for(const x of both){
  const social=x.catalog.social
  assert(P.personalX(x))
  assert.equal(x.url,company.url)
  assert.equal(social.source,company.url)
  assert.equal(social.url,'https://x.com/'+(x.name===alice.full_name?'alice_hart':'bob_meyers'))
  assert(!P.personalX({...x,name:'Wrong Person'}))
  assert(!P.personalX({...x,url:company.website}))
  assert(!P.personalX({...x,catalog:{...x.catalog,social:null}}))
  assert(!P.personalX(JSON.parse(JSON.stringify(x))))
 }
 const [linked]=await find([{...alice,linkedin_url,x_url:'https://x.com/ALICE_HART'}])
 assert.equal(linked.url,linkedin_url)
 assert(P.personalX(linked))
 const mixed=[{...company,founders:[alice]},{...company,founders:[{...alice,twitter_url:null,linkedin_url}]}]
 for(const rows of [mixed,[...mixed].reverse()]){
  const [candidate]=await search(rows)
  assert.equal(candidate.url,linkedin_url)
  assert(P.personalX(candidate))
  assert.equal(candidate.catalog.social.handle,'alice_hart')
 }
 for(const f of [{...alice,x_url:bob.x_url},{...alice,is_active:false},{...alice,title:'Former Founder'},
   {...alice,twitter_url:''},{...alice,twitter_url:'https://x.com/intent'},{...bob,x_url:'https://x.com/bob_meyers/status/321'},
   {...alice,twitter_url:'https://x.com.evil.org/alice_hart'},{...bob,x_url:'https://x.com/finchcast'},
   {...bob,x_url:'https://x.com/Finch_Studio'},{...bob,x_url:'https://x.com/NORTHFINCH'},{...bob,x_url:'https://x.com/team_finch'}]){
  assert.equal((await find([f])).length,0,JSON.stringify(f))
 }
 for(const field of ['x_url','twitter_url']){
  assert.equal((await find([alice],{[field]:'@Alice_Hart'})).length,0)
  const collision={[field]:'https://x.com/ALICE_HART'}
  assert.equal((await find([alice],collision)).length,0)
  const [safe]=await find([{...alice,linkedin_url}],collision)
  assert.equal(safe.url,linkedin_url)
  assert.equal(safe.catalog.social,null)
  assert(!P.personalX(safe))
 }
 const duplicate={...bob,x_url:'https://x.com/ALICE_HART'}
 assert.equal((await find([alice,duplicate])).length,0)
 assert.equal((await find([alice,{...duplicate,is_active:false}])).length,0)
 assert.equal((await find([alice,{...bob,full_name:alice.full_name}])).length,0)
 assert.equal((await find([{...alice,linkedin_url},{...bob,linkedin_url}])).length,0)
 assert.equal((await find([alice],{url:company.website})).length,0)
 assert.equal((await find([alice],{one_liner:'Shipping',long_description:'Shipping for retailers.'})).length,0)
 const shared=[{...company,founders:[alice]},{...other,founders:[duplicate]}]
 assert.equal((await search(shared)).length,0)
 assert.equal((await search(shared.reverse())).length,0)
 assert.equal((await find([alice])).length,1)
 // Run the complete PeopleScout selection and channel constraints too.
 const askX=request+'，请提供个人 X 账号。'
 for(const query of [request,askX]){
  const result=await integrated([company],query)
  assert.equal(result.reason,'ok')
  assert.equal(result.ctx.requireX,query===askX)
  assert.equal(result.stats.confirmed,2)
  assert(result.candidates.every(x=>x.confirmed&&P.personalX(x)&&x.social&&!x.li&&x.proof.url===company.url))
 }
 const requireLI=await integrated([company],request+'，请提供 LinkedIn。')
 assert.equal(requireLI.stats.confirmed,0)
 const branded={...company,x_url:'https://x.com/alice_hart',founders:[{...alice,linkedin_url}]}
 const validLI=await integrated([branded])
 assert.equal(validLI.stats.confirmed,1)
 assert.equal(validLI.candidates[0].li,linkedin_url)
 assert(!validLI.candidates[0].social)
 assert.equal((await integrated([branded],askX)).stats.confirmed,0)
 assert.equal((await integrated([{...branded,founders:[alice]}])).stats.confirmed,0)
 console.log('PASS PeopleScout selection and hard channel requirements')
 console.log('PASS X-only and LinkedIn-first YC founders, cofounders sharing a YC page, company and shared-account exclusions, provenance and product scope')
})().catch(e=>{console.error(e);process.exitCode=1})
