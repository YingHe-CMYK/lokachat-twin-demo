'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,O]=vm.runInContext('[ScoutIntent,OpenScout]',env)
const portrait=(q,plan={})=>I.portrait(q,plan,O.norm,O.terms)
test('users of a product do not become required roles or shortlist counts',()=>{
 for(const q of ['Who built a code editor where two developers can edit the same file live in a browser?',
  'Who built a meeting tool that lets two researchers annotate the same diagram?']){
  const brief=portrait(q,{role:'developer'})
  assert.equal(brief.ctx.minimum,0)
  assert(brief.ctx.practitioner)
  assert(brief.roleOK('Founder')&&brief.roleOK('Developer'))
  assert.equal(brief.ctx.core,q)
 }
})
test('direct hiring roles and counts survive separate audience mentions',()=>{
 for(const [q,role,count] of [['Find two developers who built a code editor.','developer',2],
  ['Find three founders who built an app that lets two developers review logs together.','founder',3],
  ['我想找两位开发者做一个工具让三名研究员共同写作。','developer',2]]){
  const {ctx}=portrait(q)
  assert.equal(ctx.role,role)
  assert.equal(ctx.minimum,count)
 }
})
test('photo as evidence versus a collection of photos',()=>{
 for(const q of ['地里的作物叶子长斑了，想拍张照片看是什么病、该怎么处理。','I have photos from my garden. Help me identify the disease.','我有一张照片，想识别里面是哪种昆虫。']){
  assert(!I.infer(q).service)
  assert(!I.infer(q).clarify)
 }
 assert.match(I.infer('我有一箱老照片，不知道该怎么处理。').clarify.prompt,/digitize/i)
 assert(I.infer('I need someone to restore my old photos.').service?.facets)
})
test('updating a product without a release does not imply a conversion goal',()=>{
 for(const q of ['手机应用的付费墙每改一次都得等审核，我想不发新版就能测试两种方案。','Can I change a paywall without shipping a new version?']){
  const {ctx}=portrait(q,{role:'growth'})
  assert(ctx.practitioner)
  assert(!/growth|conversion/i.test(ctx.query))
  assert(ctx.dimensionKeys.includes('updates without app releases'))
 }
 assert.equal(portrait('Find an engineer who can update our paywall without shipping a new app version.').ctx.role,'developer')
 for(const q of ['要提高付费墙转化率，希望无需发布新版本。','Find a growth lead to test paywalls without releasing a new app version.','How can I improve our trial-to-paid conversion rate?'])
  assert.equal(portrait(q).ctx.role,'growth')
})
