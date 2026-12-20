// Offline. Load the actual planners and ranker in the order used by the page.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const env=vm.createContext({window:{},URL,URLSearchParams,performance,AbortController,AbortSignal})
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,P,O,S]=vm.runInContext('[ScoutIntent,ScoutPriority,OpenScout,PeopleScout]',env)
const brief=q=>I.portrait(q,{},O.norm,O.terms)
async function run(){
 const unclear=[
  '我们不融资，需要找人帮忙，但还没想好做什么。',
  '我们不融资，也不招聘，想找个合适的人聊聊。',
  '我们不融资，先想知道应该找谁。',
  '我们不需要融资，想找人合作。',
  '我还没想好方向，想找人帮我做点事情。',
  '我们想找合作伙伴，但还没想好需要他做什么。',
  '我们打算做一个公益项目，想找合作伙伴，还没想好怎么分工。',
  '我不是为了融资，想找合作伙伴，但不知道该找谁。',
  'We are not raising capital. We need help but are not sure who to ask.',
  'We are not raising capital. We just need a partner.',
  'We are not looking for investors. We need a partner but have not yet decided how to split the work.',
  'I need a partner for a new venture, but I am not sure what kind of help I need yet.'
 ]
 const noProvider=()=>assert.fail('A vague request reached the search provider')
 // Follow the same "original · answer" path as the buttons on the page.
 // Stop synchronously at the first lookup, without contacting any provider.
 const queries=[
  ['我想找人聊聊，不确定该找谁，最好是大咖。',/推进哪件事/],
  ['I want to try something different. Who should I talk to?',/help with first/i],
  ['我想做食品生意，不知道从哪开始。',/食品/],
  ['I need someone who can help me get my food business off the ground.',/food business/i],
  ['我想创业，找人帮我迈出第一步。',/生意/],
  ['We want to launch a new business, but we don’t know where to start.',/start the business/i],
  ['刚有了个场地，我想找个靠谱的人一起做点事。',/场地.*用途/],
  ['I have an empty space and need someone to work with.',/use the space/i]
 ]
 let selections=0
 for(const [q,question] of queries){
  const response=await S.search({b:O.signals(q),started:performance.now(),log:[],exa:noProvider,decide:noProvider,get:noProvider})
  assert.equal(response.reason,'clarify',q)
  const {prompt,choices}=response.clarify
  assert.match(prompt,question)
  assert.equal(prompt.match(/[。.!！?？]/g)?.length,1,prompt)
  assert.equal(choices.length,3,prompt)
  const targets=new Set()
  for(const choice of choices){
   const next=q+' · '+choice,plan=brief(next)
   assert.equal(I.infer(next).clarify,null,next)
   assert.equal(plan.ctx.fallbackTerms,false,next)
   const started=new Error('Lookup started')
   await assert.rejects(S.search({
    b:O.signals(next),started:performance.now(),log:[],signal:new AbortController().signal,
    norm:O.norm,terms:O.terms,progress:()=>{},decide:async()=>({}),get:noProvider,
    tool:(_lane,_label,_fn,fallback)=>fallback,
    exa:(_lane,query)=>{targets.add(query);throw started}
   }),error=>error===started,next)
   selections++
  }
  assert.equal(targets.size,choices.length,q)
 }
 for(const q of ['我想找我在聚会见过的那位工程师，忘了他的名字。','I only know their last name. They built LLM gateways.']){
  const claim=I.infer(q).clarify
  assert.ok(claim.identity&&!claim.choices.length,q)
  assert.equal(claim.prompt.match(/[。.!！?？]/g)?.length,1,q)
 }
 for(const q of unclear){
  assert.equal(I.infer(q).inferRole,'',q)
  const response=await S.search({b:O.signals(q),started:performance.now(),log:[],exa:noProvider,decide:noProvider,get:noProvider})
  assert.equal(response.reason,'clarify',q)
  assert.equal(response.candidates.length,0)
  assert.match(response.clarify.prompt,/什么|哪件|what/i,q)
  if(/合作伙伴|\bpartner\b/i.test(q))assert.match(response.clarify.prompt,/合作|partner/i,q)
  if(/融资|investors?|capital/i.test(q))assert.doesNotMatch(response.clarify.choices.join(' '),/融资|投资人|investors?|capital/i,q)
 }
 const clear=[
  ['我们不融资，想找做过大模型网关的创始人。','founder'],
  ['我们不找投资人，想找开发过大模型网关的工程师。','developer'],
  ['我不打算融资，想请教怎么提高用户留存。','growth'],
  ['We are not raising capital. We need to reduce user acquisition costs.','growth'],
  ['我们准备融种子轮，谁适合聊？','investor'],
  ['不需要融资，但想请教投过电池技术的投资人。','investor'],
  ['We are raising a seed round for a battery startup.','investor'],
  ['我们想找合作伙伴，但还没想好需要他做什么。 · 打开销售渠道，找增长负责人','growth'],
  ['我们想找负责海外销售的合作伙伴。'],
  ['想找能够独立开发微信小程序的合作伙伴。'],
  ['We need a partner to help us expand to Germany, but we are not sure who to ask.'],
  ['We need a partner to run distribution, but are not sure who to ask.']
 ]
 for(const [q,role] of clear){
  assert.equal(I.infer(q).clarify,null,q)
  if(role)assert.equal(brief(q).ctx.role,role,q)
 }
 const services=[
  ['家里翻出来两箱老照片，能帮我找个人处理一下吗？',/扫描.*整理.*修复/],
  ['I inherited boxes of family photographs. Can someone help me deal with them?',/digitize.*organize.*repair/i],
  ['I need help with family photos. Should I scan or repair them?',/digitize.*organize.*repair/i],
  ['我有一些老信件和手稿，想请人帮我处理。',/扫描.*整理.*修复/],
  ['Need someone local to repair a torn family photo.',/city|area/i],
  ['谁能上门帮我修理坏掉的缝纫机？',/城市|地区/]
 ]
 for(const [q,prompt] of services){
  const result=await S.search({b:O.signals(q),started:performance.now(),log:[],exa:noProvider,decide:noProvider,get:noProvider})
  assert.equal(result.reason,'clarify',q)
  assert.match(result.clarify.prompt,prompt)
  assert.equal(result.clarify.prompt.match(/[?？]/g).length,1)
  for(const choice of result.clarify.choices){
   const next=q+' · '+choice
   assert.equal(I.infer(next).clarify,null,next)
   assert.ok(brief(next).ctx.dimensions.includes(choice),next)
  }
 }
 for(const [q,good,bad] of [
  ['想找人把家里的老照片电子化，先不用修复。','提供纸质照片扫描服务。','修复受损老照片。'],
  ['Find someone to organize our family photos.','We organize and catalogue family photographs.','We scan your family photos.'],
  ['找一个在上海上门修复破损老照片的人。','老照片修复服务','老照片分类整理服务'],
  ['I need someone to scan my family photos in person in Paris.','We scan family photographs.','We repair family photo albums.']
 ]){
  assert.equal(I.infer(q).clarify,null,q)
  const plan=brief(q)
  assert.ok(plan.taskOK(good)&&!plan.taskOK(bad),q)
  if(/上海|Paris/.test(q))assert.ok(plan.ctx.region&&!plan.placeOK('Berlin'),q)
 }
 for(const q of ['Who took the photos of a city before the Berlin Wall fell?','Find the founder of an app for organizing family photos.','想请教一位拍摄城市街景照片的摄影师。'])assert.equal(I.infer(q).service,undefined,q)
 const operators=[
  '我是面包店创始人，想请教自己做过会员制和积分兑换的人，别给我推荐顾问。',
  '我在找亲自运营过会员制的人，不要顾问。',
  '我在杭州有一家咖啡店，想请教亲自跑过会员积分计划的人，不要只做咨询的。',
  '我是服装店创始人，想请教亲自做过会员复购的人。',
  'I own a store. Find someone who managed repeat purchases for members.',
  'I founded a bakery. I want to talk to someone who actually ran a customer loyalty program.',
  'I run a bookstore and need advice from someone who personally managed a customer loyalty program.',
  'Find someone who ran a customer loyalty program, no founders or consultants.'
 ]
 for(const q of operators){
  const plan=I.portrait(q,{role:'founder'},O.norm,O.terms)
  assert.equal(I.infer(q).clarify,null,q)
  assert.equal(plan.ctx.role,'operations',q)
  assert.doesNotMatch(plan.query,/founder/i)
  assert.match(plan.query,/loyalty/i)
  assert.ok(plan.roleOK('Store Manager')&&plan.roleOK('会员运营负责人')&&!plan.roleOK('Founder')&&!plan.roleOK('Consultant'))
  for(const good of ['She ran a customer loyalty program at the shop.','Managed a retail rewards scheme.','本人在门店运营过会员积分计划。','亲自负责会员复购活动。','Managed a campaign to drive repeat purchases for members.'])assert.ok(plan.taskOK(good),good)
  for(const bad of ['She never ran a loyalty program.','She advised teams running customer loyalty programs.','They are planning to launch a loyalty program.','She ran the shop. The brand has a loyalty scheme.','Built software for managing loyalty programs.','会员运营经理','从未亲自运营过积分项目。','只为负责会员计划的团队提供咨询。'])assert.ok(!plan.taskOK(bad),bad)
 }
 for(const q of ['帮我找有十年经验的会员运营顾问。','I want a consultant who advised companies running loyalty schemes.','I need a consultant who has never managed a loyalty program.']){
  const plan=brief(q)
  assert.equal(plan.ctx.role,'advisor',q)
  assert.ok(plan.taskOK('Advised retailers on customer loyalty programs.')&&!plan.taskOK('Ran a loyalty program.'))
 }
 assert.equal(brief('想认识一位开发会员积分软件的创始人。').ctx.role,'founder')
 const prior=JSON.parse(source('scout-service/field16.json')).rows
 for(const row of prior){
  const predicted=I.infer(row.q)
  assert.equal(!!predicted.clarify,row.clarify,row.q)
  assert.ok(!predicted.service&&!predicted.operated&&!predicted.advisor,row.q)
 }
 const pairs=[
  ['找做过大模型网关的创始人','李明','夏天','夏天开发了大模型网关。',[
   '李明开发了日历软件，而夏天开发了大模型网关。',
   '李明开发了日历软件，夏天开发了大模型网关。'
  ],'李明开发了日历软件，并实现了大模型网关。'],
  ['Find founders who built an LLM gateway.','Ava North','Sam Wood','Sam Wood developed an LLM gateway.',[
   'Ava North built a calendar, while Sam Wood developed an LLM gateway.',
   'Ava North built a calendar whereas Sam Wood developed an LLM gateway.',
   'Ava North built a calendar and Sam Wood developed an LLM gateway.'
  ],'Ava North built a calendar and later developed an LLM gateway.']
 ]
 for(const [q,a,b,actual,quotes,shared] of pairs){
  const plan=brief(q),ctx=plan.ctx
  const make=(name,excerpt)=>({name,confirmed:true,supported:true,relevant:ctx.dimensions,
   proof:{url:'https://sample.test/about',excerpt},li:name===a?'https://www.linkedin.com/in/sample/':''})
  for(const quote of quotes){
   const indirect=P.annotate(make(a,quote),plan),direct=P.annotate(make(b,actual),plan)
   assert.equal(indirect.verifiedAction,'',quote)
   assert.ok(direct.verifiedAction,actual)
   assert.ok(P.annotate(make(b,quote),plan).verifiedAction,quote)
   assert.equal(P.rank([indirect,direct],ctx)[0],direct,quote)
   assert.equal(P.rank([make(a,quote),make(b,actual)],ctx)[0].name,b,quote)
   assert.doesNotMatch(P.describe(indirect,ctx).contribution,/本人做过|Named in the work/,quote)
  }
  assert.ok(P.annotate(make(a,shared),plan).verifiedAction,shared)
 }
 console.log('Passed '+selections+' offline choice-to-lookup checks, '+unclear.length+' general clarifications, '+clear.length+' concrete briefs, '+services.length+' service questions, '+operators.length+' operator queries, bilingual credit and '+prior.length+' prior intent labels.')
}
run().catch(error=>{console.error(error);process.exitCode=1})
