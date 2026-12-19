'use strict'
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const scope=vm.createContext({URL,URLSearchParams})
for(const module of ['social','companies','scope','market','intent','encyclopedia'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+module+'.js','utf8'),scope)
const E=vm.runInContext('ScoutEncyclopedia',scope),S=vm.runInContext('ScoutScope',scope)
const topic='帮我找一位做过视障用户求助应用的创始人，能接通志愿者进行实时视频通话。'
const I=vm.runInContext('ScoutIntent',scope)
const brief=S.adapt(I.portrait(topic,{},s=>s.toLowerCase(),s=>s.split(' ')),topic)
assert.equal(brief.ctx.role,'founder')
assert(brief.ctx.scope)
const org='Sample Relay',person='Taylor Example',id='Q32145',pid='Q77665'
const sentence=org+' is a mobile application assisting blind people. The app connects users to sighted volunteers through live video calls.'
const doc={ns:0,title:org,extract:sentence,pageprops:{wikibase_item:id}}
assert(E.queries(brief.ctx)[0].includes('blind'))
const found=E.article(doc,brief)
assert(found)
for(const patch of [
 {ns:1},{pageprops:{wikibase_item:id,disambiguation:''}},{title:'Alternative Relay'},{title:'List of relay apps'},
 {extract:sentence.replace('volunteers','employees')},{extract:sentence.replace('live video calls','text messages')},
 {extract:sentence.replace('The app connects','A different company connects')},
 {extract:sentence.replace('connects','does not connect')},{extract:sentence.replace('blind people','blind trial volunteers')}
])assert(!E.article({...doc,...patch},brief))
const ref=id=>[{mainsnak:{datavalue:{value:{id}}}}]
async function run(options={}){
 let articleRequests=0
 const o={b:{topic},tool:async(l,n,f)=>f(),get:async href=>{
  const response=body=>({json:async()=>body})
  if(href==='scout-projects.json?v=projects2')return response({items:[]})
  const u=new URL(href),p=u.searchParams
  assert(['https://en.wikipedia.org','https://www.wikidata.org'].includes(u.origin))
  if(p.has('gsrsearch')){
   assert(!p.get('gsrsearch').includes(org))
   assert.equal(p.get('generator'),'search')
   return response({query:{pages:options.empty?[]:[doc]}})
  }
  if(p.has('titles')){
   articleRequests++
   assert(p.get('titles').split('|').includes(org))
   const content='{{Infobox software\n| founder = '+person+'\n}}\n'+"'''"+org+"'''"+sentence.slice(org.length)
   return response({query:{pages:[{...doc,revisions:[{slots:{main:{content}}}]}]}})
  }
  const orgValue={claims:{P112:options.noFounder?[]:ref(pid)}}
  const human={labels:{en:{value:options.badPerson?'Jordan Sample':person}},claims:{P31:ref('Q5')}}
  return response({entities:{[id]:orgValue,[pid]:human}})
 }}
 const result=await E.search(o,brief)
 assert.equal(articleRequests,options.empty?0:1)
 return result
}
;(async()=>{
 const result=await run()
 assert.equal(result.length,1)
 const row=result[0]
 assert.equal(row.name,person)
 assert.equal(row.company.proof.excerpt,sentence)
 assert.equal(row.url,'https://www.wikidata.org/wiki/'+pid)
 assert(!row.xAccount&&!row.homepage)
 assert.equal(E.join([{...found,id:'Q2'}],result,brief).length,0)
 assert.equal(E.join([found,found],result,brief).length,0)
 for(const opts of [{noFounder:true},{empty:true},{badPerson:true}])assert.equal((await run(opts)).length,0)
 console.log('PASS local encyclopedia search → same-subject lead → scoped features → independently joined founder ID. No invented contact.')
})().catch(e=>{console.error(e);process.exitCode=1})
