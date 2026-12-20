const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const ctx=vm.createContext({URL,URLSearchParams})
for(const src of ['social','interviews','guests','linkedin','store','branches'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+src+'.js','utf8'),ctx)
const B=vm.runInContext('ScoutBranches',ctx)
const en='We want to cut food waste in restaurants. Compare two founders, one who built a marketplace for selling surplus meals and one who built tools to weigh kitchen waste. We need to prevent overproduction before service. Who should I speak to first?'
const cn='比较两位创始人，一位做剩餐转售平台，另一位做厨房厨余称重工具。我们需要在出餐前减少备餐量。'
const cnDemo='我们想减少餐厅食物浪费。找两位创始人对比，一位做剩餐销售平台，一位做厨房垃圾称重工具。我们想在开餐前减少备餐过量，应该先找谁？'
const adapt=q=>B.adapt({ctx:{role:'founder',topic:q}},q)
assert.equal(B.plan(en).branches[1].kind,'measurement')
assert.equal(B.plan(cn).branches[0].kind,'resale')
assert(!B.plan('I met one founder and one investor.'))
assert(!B.plan('Compare two founders, one who led sales and one who built apps, currently based in NY.'))
assert(!adapt('Find the CEO of an app').ctx.branchPlan)
const short=adapt('餐厅每天备餐太多').ctx
assert.equal(short.branchPlan.branches[0].kind,'measurement')
assert.equal(short.minimum,1)
assert(!short.compareParts)
assert.equal(adapt('Our restaurant prepares too much food').ctx.branchPlan.branches[0].kind,'measurement')
assert.equal(adapt('餐厅怎么卖剩餐').ctx.branchPlan.branches[0].kind,'resale')
assert(!adapt('餐厅每天备餐太多，不想用称重工具').ctx.branchPlan)
assert(!B.adapt({ctx:{region:'US'}},'餐厅每天备餐太多').ctx.branchPlan)
const row=(id,name,org,desc)=>({trackName:'How '+name+' founded '+org,collectionId:id,collectionName:'Series '+id,
 trackViewUrl:'https://podcasts.apple.com/us/podcast/series/id'+id+'?i='+id,description:name+', founder of '+org+', '+desc})
const a=row(1,'Dana Lopez','River Kitchen','built a marketplace for restaurants selling surplus meals.')
const b=row(2,'Casey Walker','Cedar Scale','uses smart scales in kitchens to weigh food waste.')
const c=row(3,'Lee Jacobs','Evergreen','helps restaurants donate surplus food to food banks.')
const more=[row(4,'Dana Lopez','River Kitchen','talks about the founding story and product.'),row(5,'Casey Walker','Cedar Scale','discusses research and their waste tool.')]
async function test(q){
 const brief=adapt(q),order=[]
 const results=await B.search({tool:async(l,n,fn)=>fn(),get:async url=>{
  const term=new URL(url).searchParams.get('term')
  order.push(term)
  const lookup=term==='Dana Lopez River Kitchen'||term==='Casey Walker Cedar Scale'
  const results=lookup?more:term.includes('surplus')?[a,c]:[b]
  if(!lookup)await Promise.resolve().then(()=>assert(order.length>=4))
  return {json:async()=>({results})}
 }},brief)
 assert.equal(results.length,2)
 const shown=results.map(p=>({...p,supported:true,confirmed:true,evidence:[p.guests.proof,...p.guests.records]}))
 const pair=B.pair(brief.ctx,shown)
 assert.equal(pair.length,2)
 assert.equal(pair[0].name,'Casey Walker')
 assert(pair[0].branchReason&&pair[1].branchReason)
 assert(!B.pair(brief.ctx,[shown[0],shown[0]]).length)
 assert(!B.pair(brief.ctx,[shown[0],{...shown[1],name:shown[0].name}]).length)
 assert(!B.pair(brief.ctx,[shown[0],{...shown[1],confirmed:false}]).length)
 assert(!B.pair(brief.ctx,[shown[0],{...shown[1],evidence:[{url:shown[1].branchEvidence.url,excerpt:'Formerly weighed food waste in kitchens.'}]}]).length)
}
async function journey(){
 const input="I'm building software for independent restaurants to sell leftover food at closing time. Find a founder who's shipped something similar. I'd like to see how a customer reserves the food and picks it up, with a source for each step."
 const desc='Our app lets local restaurants sell surplus food at closing time. Reserve your meal in the app. Pick it up at the restaurant.'
 const listing={kind:'software',trackId:18,trackViewUrl:'https://apps.apple.com/us/app/river-kitchen/id18',trackName:'River Kitchen',artistName:'River Kitchen',sellerName:'River Kitchen',sellerUrl:'https://riverkitchen.example'}
 for(const [description,credits,expected] of [[desc,[a,more[0]],1],[desc.replace('Reserve','See'),[a,more[0]],0],[desc.replace('Pick it up','Eat'),[a,more[0]],0],[desc,[a],0]]){
  const brief=adapt(input)
  assert(brief.ctx.pickupPlan)
  const hits=await B.search({tool:async(l,n,fn)=>fn(),get:async url=>({json:async()=>({results:new URL(url).searchParams.get('entity')==='software'?[{...listing,description}]:credits})})},brief)
  assert.equal(hits.length,expected)
  if(!expected)assert(brief.ctx.branchMissing.length)
  else {
   assert(hits[0].guests.records.some(r=>r.excerpt?.includes('Reserve')))
   assert(hits[0].guests.records.some(r=>r.excerpt?.includes('Pick it up')))
  }
 }
}
;(async()=>{await test(en);await test(cn);await test(cnDemo);await journey();console.log('PASS independent parallel discovery, two founder credits, product evidence, English and Chinese ranking, no single-branch substitutions, publisher verification and required customer journey steps.')})().catch(e=>{console.error(e);process.exitCode=1})
