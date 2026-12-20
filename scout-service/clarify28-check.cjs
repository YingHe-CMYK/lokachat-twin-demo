// Exercise the real offline entry, not a separate prompt classifier. Selecting
// a choice follows the same "original request · choice" convention as the UI.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
let calls=0
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout,
 fetch:async()=>{calls++;return new Response('',{status:503})}})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [O,I,P]=vm.runInContext('[OpenScout,ScoutIntent,ScoutProblem]',env)
const groups=[
 [['我想做增长','增长卡住了，能找人帮我吗？','I need help growing my startup.','How can I grow my business?'],
  ['user acquisition','paywall conversion','retention']],
 [['正在做交易所，想找最牛的人','我要找到做交易所最牛的人，附上个人 X 账号','Who are the best exchange operators?'],
  ['cash','crypto','stock']],
 [['我团队想出海','我们的产品准备出海，找谁合适？','I am a founder. We need to go global.','We want to take our app overseas.'],
  ['international customer acquisition','distribution partnerships','product localization']],
 [['I need to get my marketplace growing','我们的双边平台想做增长','I want to grow my marketplace.'],
  ['Marketplace seller listings','Marketplace buyer acquisition','Marketplace matching']]
]
const direct=[
 '我们的团队想出海，需要在海外获客。','我们的产品想出海，准备先做本地化。','去海外市场要找当地经销商。',
 '我们想把用户增长做起来，核心是降低投流成本。','广告投了不少，增长停滞了，没人下载。','我是创业者，需要做增长的投资人。',
 '做过加密交易所最厉害的人是谁？','想找到做证券交易所最牛的人','要做交易所，谁解决过买家付不起的问题？',
 '找交易所运营负责人，必须亲自招到首批买家。','做现金流交易所最牛的人，附个人 X。','Find the top crypto exchange operator.',
 'Find a founder who reduced churn at a growing marketplace.','Find a growth lead who reduced user acquisition costs.',
 'Who helped a marketplace grow by recruiting hosts?','Our marketplace has buyers but too few sellers. Who could help us grow?',
 'We are growing internationally and need distribution partners.','Help grow sales through new channels.','How do I grow my app with SEO?',
 'Find someone to grow my product by improving trial conversion.','Find people at Growth Lab','I need help growing my business. Advertising costs too much.',
 'I need a researcher studying population growth.','I need help growing food.','Find the top growth-stage investor.',
 'I need a person at the London Stock Exchange.','Which research group built the best data exchange?',
 'I am building an exchange. Find the current CEO of Coinbase.','We need to expand globally. Who can help with product localization?',
 'My app is growing. I met a founder but forgot their name.'
]
;(async()=>{
 let questions=0,clicks=0
 for(const [requests,expected] of groups){
  for(const q of requests){
   const before=calls
   const result=await O.create(q,new AbortController().signal,()=>{},'people')
   assert.equal(result.reason,'clarify',q)
   assert.equal(result.log.length,0,q)
   assert.equal(calls,before,q)
   const {prompt,choices}=result.clarify
   assert.equal(prompt.match(/\?/g)?.length,1,q)
   assert.equal(new Set(choices).size,3,q)
   assert(!/LinkedIn|Twitter|\bX\b|[\u3400-\u9fff]/i.test([prompt,...choices].join(' ')),q)
   questions++
   for(const [i,choice] of choices.entries()){
    const next=q+' · '+choice
    assert.equal(I.businessQuestion(next),null,next)
    assert.equal(I.infer(next).clarify,null,next)
    // The fetch stub returns 503 only after the clarified search starts.
    // Assert the final engine brief still contains the choice after all
    // routing, scope and text normalization, even with no external service.
    const search=await O.create(next,new AbortController().signal,()=>{},'people')
    assert.notEqual(search.reason,'clarify',next)
    const {ctx}=search,operator=ctx.exchange
    if(['cash','crypto','stock'].includes(expected[i])){
     assert.equal(operator?.market,expected[i],next)
     if(q.includes('X'))assert(operator.requireX,next)
    }else{
     assert.equal(operator,undefined,next)
     assert(ctx.dimensionKeys.includes(expected[i]),next+' '+ctx.dimensionKeys)
     if(expected[i].startsWith('Marketplace'))assert(ctx.dimensionKeys.includes('marketplace'),next)
    }
    clicks++
   }
  }
 }
 for(const q of direct)assert.equal(I.businessQuestion(q),null,q)
 const goals=P.indexGoals()
 const evidence=[
  ['Marketplace seller listings','A marketplace where businesses list their inventory.','A marketplace where buyers browse inventory.'],
  ['Marketplace buyer acquisition','A marketplace that connects providers with new customers.','A marketplace that helps sellers qualify current buyers.'],
  ['Marketplace matching','A marketplace matching contractors with subcontractors.','A marketplace with instant payments.'],
  ['Marketplace inquiry conversion','A marketplace turning inquiries into completed transactions.','A marketplace with many inquiries and closed deals.']
 ]
 for(const [label,yes,no] of evidence){
  const goal=goals.find(g=>g.label===label)
  assert(goal.test(yes),label)
  assert(!goal.test(no),label)
  assert(!goal.test('We do not run '+yes),label+' denial')
  assert(!goal.test('We plan to run '+yes),label+' future')
 }
 console.log('PASS',questions,'one-question requests,',clicks,'one-click search handoffs,',direct.length,'specific or unrelated requests,',evidence.length*4,'evidence checks, zero requests before selection')
})().catch(error=>{console.error(error);process.exitCode=1})
