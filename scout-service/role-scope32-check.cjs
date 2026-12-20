// Offline contrasts. The same role, acronym, number or place can refer to
// different parts of a request. No service requests or network access.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,O]=vm.runInContext('[ScoutIntent,OpenScout]',env)
const portrait=(q,plan={})=>I.portrait(q,plan,O.norm,O.terms)
const named=[
 ['谁创办了 XYZ？',['XYZ']],
 ['请介绍 XYZ 公司的创始人。',['XYZ']],
 ['Who founded NQP?',['NQP']],
 ['Find founders of NQP and TMK.',['NQP','TMK']],
 ['想找做过工业“RFID”的创始人，能定位托盘。',['RFID']]
]
for(const [q,names] of named){
 const {ctx}=portrait(q)
 assert.equal(ctx.route,'company',q)
 assert.deepEqual([...ctx.companies],names,q)
}
for(const [q,token] of [
 ['我是工程师，想找做过工业 RFID 的创始人，能盘点仓库和定位托盘。','RFID'],
 ['我想认识做过 OCR 的创始人，能识别纸质票据。','OCR']
]){
 const {ctx}=portrait(q,{org:token})
 assert.notEqual(ctx.route,'company',q)
 assert.equal(ctx.org,'',q)
 assert.equal(ctx.role,'founder',q)
 assert.ok(ctx.dimensionKeys.some(k=>k.toLowerCase().includes(token.toLowerCase())),q)
}
for(const [q,area] of [
 ['Find a New York founder developing payroll software.','New York'],
 ['Find a London-based founder developing payroll software.','London'],
 ['I am looking for London founders.','London']
]){
 const p=portrait(q)
 assert.equal(p.ctx.region,area,q)
 assert.equal(p.placeOK('Tokyo'),false,q)
 assert.ok(!p.ctx.customerMarkets,q)
 assert.equal(p.placeOK(area),true,q)
}
const target=portrait('Find a founder based in Canada who built returns management for US merchants.')
assert.equal(target.ctx.region,'Canada')
assert.deepEqual([...target.ctx.customerMarkets],['United States'])
assert.equal(target.placeOK('United States'),false)
assert.equal(target.placeOK('Canada'),true)
assert.equal(target.taskOK('Returns management for US merchants.'),true)
assert.equal(target.taskOK('Returns management for UK merchants.'),false)
assert.equal(target.taskOK('Returns management. Based in the US.'),false)
const cross=portrait('找一位在加拿大的创始人，产品能帮美国商家处理退货。')
assert.equal(cross.ctx.region,'Canada')
assert.deepEqual([...cross.ctx.customerMarkets],['United States'])
assert.equal(cross.taskOK('Returns management for US merchants.'),true)
for(const text of ['Headquartered in the US.', 'We plan to serve US customers.', 'We do not serve US customers.', '目前尚未覆盖美国市场。','我们不服务美国商户。','We will serve US businesses next year.','We help retailers. Our offices are located in the United States.']){
 assert.equal(I.customerMarketsOK(target.ctx,text),false,text)
}
for(const text of ['We serve merchants in the US.','Our platform serves US retailers.','Returns management for U.S. merchants.','产品支持美国商家。']){
 assert.equal(I.customerMarketsOK(target.ctx,text),true,text)
}
const market=portrait('Our engineers in London handle refunds. Which founder built software for US merchants?',{region:'United States'})
assert.equal(market.ctx.role,'founder')
assert.equal(market.ctx.region,'')
assert.deepEqual([...market.ctx.customerMarkets],['United States'])
assert.equal(market.roleOK('Founder'),true)
assert.equal(market.roleOK('Engineer'),false)
const optional=portrait('找做过支付平台的创始人，最好面向美国客户。')
assert.equal(optional.ctx.region,'')
assert.ok(!optional.ctx.customerMarkets)
assert.equal(portrait('Our founders use payroll software. Which engineer built a UK payroll tool?').ctx.role,'developer')
assert.equal(portrait('Find a founder who built tools for developers.').ctx.role,'founder')
assert.equal(portrait('我们的工程师一天整理上百张单据，想认识做过发票自动审核的创始人。').ctx.role,'founder')
assert.equal(portrait('我们是投资人，想认识做过电子签约的创始人。').ctx.role,'founder')
const dual=portrait('Find a founder and engineer working on payroll software.')
assert.equal(dual.roleOK('Founder'),false)
assert.equal(dual.roleOK('Founder and engineer'),true)
for(const [q,n] of [
 ['爷爷一个人在家，想认识做过药品提醒的创始人。',0],
 ['找一个人帮我审核发票。',1],
 ['找一个人负责研发。',1],
 ['我一个人负责公司账务。想联系做过自动记账的创始人。',0],
 ['我们有两名工程师。想找三位做过软件的创始人。',3],
 ['We have five engineers. Which founder built UK tax software?',0],
 ['Find two engineers working on payroll software.',2]
])assert.equal(portrait(q).ctx.minimum,n,q)
console.log('Passed offline company/technology, role, location/market, and quantity contrasts')
