// Offline regression: distinguish adjacent jobs before checking public channels.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [X,O]=vm.runInContext('[ScoutExchange,OpenScout]',env)
const funds='平台上架的生意很多，但联系后才发现买家根本买不起'
const vet='想请教做过网络生意撮合，怎么避免一堆骗子卖家'
const first='线上有人卖公司没人买，最早的真买家怎么来'
const broad='我要找到做交易所最牛的人'
const buyer='找现金流交易所真的买过应收款的机构买家'
assert.equal(X.plan(funds).need,'funds')
assert.equal(X.plan(vet).need,'vet')
assert.equal(X.plan(first).need,'buyers')
assert.equal(X.plan(buyer).need,'buyer')
assert.equal(X.plan('交易所第一批买家怎么来的').need,'buyers')
assert.equal(X.plan('找做过现金流交易所竞拍的人，不要加密货币').market,'cash')
assert.equal(X.plan('找做过去中心化交易所流动性的创始人，附个人 X').venue,'dex')
const soft=X.plan(broad+'，最好有 X，但不强求')
assert(soft.preferX&&!soft.requireX)
const either=X.plan(broad+'，X 或 LinkedIn 有一个就行')
assert(either.either&&!either.requireX&&!either.requireLi)
const queryBoth='找交易所做过尽调、又亲自招到首批买家的人，两个条件必须同时满足'
assert.deepEqual(Array.from(X.plan(queryBoth).needs),['vet','buyers'])
assert(!X.plan('找交易所最近发过 X 原帖的研究员'))
const one={guest:'show 1',url:'https://one.example.org/e',title:'Talking with Mira Linton',body:'',intro:'Mira Linton is the CEO of VioletBridge, an acquisition marketplace. '}
const two={...one,guest:'show 2',url:'https://two.example.org/e',title:'Behind the scenes with Mira Linton',intro:'Our guest Mira Linton, CEO of VioletBridge, built a startup marketplace. We discuss transactions.'}
const evaluate=(q,topic,second=two)=>X.rank([{...one,intro:one.intro+topic},second],[],X.plan(q),true)
const ranked=(...a)=>evaluate(...a).candidates
const funding='She explains how they use proof of funds for buyers.'
assert.equal(ranked(funds,'The platform qualifies buyers.').length,0)
assert.equal(ranked(funds,'They qualify buyers.').length,0)
assert.equal(ranked(funds,'She explains how the team vets every seller.').length,0)
assert.equal(ranked(funds,funding)[0]?.name,'Mira Linton')
assert.equal(ranked(broad+'，必须亲自核验过买家资金证明',funding).length,0)
assert.equal(ranked(broad+'，必须是 CFO',funding).length,0)
assert.equal(ranked(broad+'，必须是 CEO',funding).length,1)
assert.equal(ranked(buyer,funding).length,0)
assert.equal(ranked(first,'She recruited buyers before the launch.').length,1)
assert.equal(ranked(first,'They verify buyers.').length,0)
assert.equal(ranked(vet,'She discusses how the team vets every seller.').length,1)
assert.equal(ranked(vet,'They never vet sellers.').length,0)
assert.equal(ranked(vet,'Sponsored by an agency that vets every seller.').length,0)
assert.equal(ranked('找交易所做过收入审核的','They vet sellers.').length,0)
assert.equal(ranked(queryBoth,'They vet sellers. They recruited buyers before the launch.').length,0)
const noAccount=evaluate('找交易所做过卖方收入审核的，得有公开 X 账号','They check revenue and verify earnings.')
assert.equal(noAccount.candidates.length,0)
assert.equal(noAccount.missingRoutes[0]?.missing[0],'X')
assert.equal(ranked(broad+'，最好有 X，但不强求',funding).length,1)
assert.equal(ranked(broad+'，需要个人 X',funding).length,0)
// A credit in a separate headline can corroborate the speaker, but a
// mismatched company name must not, even when both episodes cover the topic.
const trade={...one,intro:'Mira Linton, Co-Founder & CEO of VioletBridge. Mira Linton explains trading revenue streams on a two-sided marketplace.'}
const credit={...two,title:'Building markets, with VioletBridge Co-Founder Mira Linton',intro:'Today we meet Mira Linton and discuss a new asset class, recurring revenue.'}
const discover=(t,u)=>X.rank([t,u],[],X.plan(broad),true).candidates
assert.equal(discover(trade,credit)[0]?.operator.model,'receivables')
assert.equal(discover(trade,{...credit,title:credit.title.replace('VioletBridge','BlueHill')}).length,0)
assert.equal(ranked('找交易所必须亲自检查过买家资金证明的','Mira Linton personally verified proof of funds.').length,1)
const notes=JSON.parse(source('scout-exchange-sources.json'))
const reference=notes.find(n=>n.buyer)
const row={...one,title:reference.name+' interview',intro:reference.name+' is the founder of '+reference.org+', a recurring revenue marketplace.'}
const {proof,team,org,name}=reference.buyer
const trial=async pages=>X.search({
 b:O.signals(buyer),progress(){},log:[],norm:O.norm,root:u=>new URL(u).hostname,
 exa:async(lane,query,objective,urls)=>urls?pages:[],tool:(lane,title,fn)=>fn(),
 get:async url=>({json:async()=>url.startsWith('./')?notes:{results:[]}})
},X.plan(buyer),(reason,d)=>({reason,...d}))
;(async()=>{
 // Stand-in records exercise the separate live document and official team checks.
 const saved=vm.runInContext('ScoutInterviews.episode',env)
 vm.runInContext('ScoutInterviews',env).episode=()=>row
 const records=[{title:'Interview',url:proof,text:name+' of '+org+', a Pipe investor, spoke about buying receivables.'},{title:'Company',text:org+' team '+name,url:team}]
 const replay=async docs=>X.search({b:O.signals(buyer),progress(){},log:[],norm:O.norm,root:u=>new URL(u).hostname,
  exa:async(lane,query,objective,urls)=>urls?docs:[],tool:(lane,title,fn)=>fn(),
  get:async url=>({json:async()=>url.startsWith('./')?notes:{results:[{}]}})
 },X.plan(buyer),(reason,d)=>({reason,...d}))
 assert.equal((await trial(records)).candidates.length,0)
 assert.equal((await replay(records)).candidates[0]?.name,name)
 assert.equal((await replay(records.slice(0,1))).candidates.length,0)
 assert.equal((await replay([{...records[0],text:name+' of '+org},records[1]])).candidates.length,0)
 vm.runInContext('ScoutInterviews',env).episode=saved
 console.log('PASS problem routing, evidence checks, funding vs intent, buyer vs operator, joint conditions, channels and distinct professional roles')
})().catch(e=>{console.error(e);process.exitCode=1})
