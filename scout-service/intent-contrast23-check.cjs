// Offline contrast pairs. Vary how a person heard of the problem while keeping
// the requested experience fixed, then make the same noun the actual task.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,O,P,E]=vm.runInContext('[ScoutIntent,OpenScout,PeopleScout,ScoutExchange]',env)
const portrait=q=>I.portrait(q,{},O.norm,O.terms)
const pairs=[
 ['供应商发来的材料全是截图。','想找一个做过电子签署产品的创始人。','electronic signatures'],
 ['我收到一个签署链接。','想请教一个做过社区募捐的人。','社区募捐'],
 ['客户发给我一份电子报。','我想找一名做过截图工具的工程师。','screenshots'],
 ['我刚看过一篇关于电池技术的文章。','我想找一个做过智能排班系统的工程师。','appointment scheduling'],
 ['客户发了商品截图。','想找做过开源图片去背景工具的人。','background removal'],
 ['我收到了预约链接。','想请教一个做过听音识曲工具的创始人。','music recognition'],
 ['The vendor sent screenshots. ','Find a founder who built electronic signature software.','electronic signatures'],
 ['We received a newsletter. ','Find a founder who built a screenshot tool.','screenshots'],
 ['A customer shared a booking link. ','Find me a founder who built a music recognition app.','music recognition']
]
async function firstLookup(q){
 const stop=new Error('Captured a search, no external provider called')
 const seen={}
 await assert.rejects(P.search({
  b:O.signals(q),started:performance.now(),log:[],signal:new AbortController().signal,norm:O.norm,terms:O.terms,
  tool:(lane,label,fn,fallback)=>fallback,get:()=>assert.fail('unexpected request'),progress:(log,ctx)=>{if(ctx)seen.profile=ctx},
  decide:async(lane,task,ctx)=>{seen.plan=ctx.topic;return {}},
  exa:(lane,query)=>{seen.query=query;throw stop}
 }),err=>err===stop,q)
 return seen
}
async function run(){
 const creator=portrait('找同时创建 FastAPI 和 Typer 的开发者，附上本人的 X 账号').ctx
 assert.equal(creator.route,'builder')
 assert.equal(creator.requireX,true)
 assert.deepEqual([...creator.dimensionKeys],['FastAPI','Typer'])
 for(const [prefix,task,key] of pairs){
  const full=prefix+task
  assert.equal(I.focus(full),task,full)
  assert(!I.infer(full).clarify,full)
  const a=portrait(full),b=portrait(task)
  assert(a.ctx.dimensionKeys.includes(key),a.query)
  assert.deepEqual(a.ctx.dimensionKeys,b.ctx.dimensionKeys,full)
  assert.deepEqual(a.ctx.preferences,b.ctx.preferences,full)
  assert.equal(a.ctx.role,b.ctx.role,full)
  assert.equal(a.query,b.query,full)
  const first=await firstLookup(full),control=await firstLookup(task)
  assert.equal(first.query,control.query,full)
  assert.equal(first.plan,control.plan,full)
  assert.deepEqual(first.profile.dimensionKeys,control.profile.dimensionKeys,full)
 }
 const direct=portrait(pairs[0][0]+pairs[0][1])
 assert(direct.taskOK('Our product supports electronic signatures for contracts.'))
 assert(!direct.taskOK('Our software captures screenshots of every page.'))
 const scoped=portrait('客户发来一份电子报。想找一位在伦敦做过电子签署产品的创始人，不要开源产品，要有本人的 X 账号。')
 assert.equal(scoped.ctx.region,'London')
 assert(scoped.ctx.requireX&&scoped.ctx.excluded.includes('开源'))
 assert(!scoped.taskOK('An open source tool for electronic signatures.'))
 assert(!scoped.placeOK('Paris'))
 const keep=[
  '我刚收到几张截图，想找一个做过这种工具的创始人。',
  '我刚收到一份报告。想找这个项目的负责人。',
  '我手里有截图。想找一个能帮我看懂它的人。',
  '我刚拿到一个场地，想找个靠谱的人一起做点事，能帮我牵线吗？',
  '只要伦敦的候选人。想找一个做过电子签署产品的创始人。',
  '我看过的项目必须支持本地部署。想找做过电子签署产品的创始人。',
  '我们开发了一款记账软件。想找一个做过用户留存的增长负责人。',
  'I received a report. Find the person who wrote it.',
  'They sent a screenshot. Find a founder who built this product.',
  'I heard from a team in London. Find a founder who built an e-signature tool.'
 ]
 for(const q of keep)assert.equal(I.focus(q),q)
 assert.match(I.infer(keep[3]).clarify?.prompt,/场地/)
 for(const q of ['我手上只有截图。想请教一个合适的人。','客户发了一份电子合同。想请教个懂行的人。','The vendor sent a screenshot. Find me someone great.']){
  const blocked=()=>assert.fail('No concrete task, should not query a provider')
  const response=await P.search({b:O.signals(q),log:[],started:performance.now(),decide:blocked,exa:blocked,get:blocked})
  assert.equal(response.reason,'clarify',q)
  assert.equal(I.infer(q).inferRole,'',q)
 }
 const business='有人来我们这儿卖网站，给的广告进账全是截图。我想请教一个做过网站交易、能讲清怎么对到账户原始数字的人。'
 assert(!portrait(business).ctx.dimensionKeys.includes('screenshots'))
 assert(portrait(business).ctx.dimensionKeys.includes('网站交易'))
 assert.equal(E.plan(business)?.need,'vet')
 console.log('PASS '+pairs.length+' bilingual context / task pairs through first lookup, '+keep.length+' dependency and constraint guards, actual evidence and exchange precedence')
}
run().catch(e=>{console.error(e);process.exitCode=1})
