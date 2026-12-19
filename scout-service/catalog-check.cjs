// Controlled slow-response and exclusion checks. No expected identities in production.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const scope=vm.createContext({URL,performance,URLSearchParams,AbortController,AbortSignal,window:{}})
for(const f of ['scout-intent','scout-social','scout-catalog','scout-linkedin','scout-net'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),scope)
const {P,O}=vm.runInContext('({P:PeopleScout,O:OpenScout})',scope)
let downloads=0
const get=async(url,opts,timeout)=>{
 if(url.startsWith('https:'))throw Error('unavailable')
 assert.ok(timeout>6700,'cold catalog should allow for a 6.7 second response')
 if(url==='profiles.json')downloads++
 return {json:async()=>require('../'+url)}
}
async function find(q){
 return P.search({b:O.signals(q),norm:O.norm,terms:O.terms,root:url=>new URL(url).host,host:url=>new URL(url).host,get,valid:u=>new URL(u).href,started:performance.now(),log:[],signal:new AbortController().signal,
  progress:()=>{},decide:async()=>({}),tool:async(a,b,c,d)=>{try{return await c()}catch(e){if(e.code==='ERR_ASSERTION')throw e;return d}},exa:async()=>[]})
}
;(async()=>{
 const none=await find('Who founded ExampleMissingOrg?')
 assert(!none.stats.confirmed&&downloads===0)
 const q='找做大模型网关的创始人，想聊技术合作。'
 const first=await find(q)
 const second=await find(q+'必须有 X 账号')
 assert.equal(downloads,1)
 assert(first.stats.confirmed>=2&&first.stats.reviewed>first.stats.confirmed)
 assert(first.candidates.filter(x=>x.confirmed).every(x=>/CTO/.test(x.occupation)))
 assert(second.ctx.requireX&&second.stats.confirmed&&second.stats.social===second.stats.confirmed)
 const missing=await find(q+'必须有 X 账号 @nonmatch_test')
 assert(missing.ctx.requireX&&!missing.stats.confirmed)
 console.log('PASS cold load, reuse, company exclusion, technical remit, X requirement and handle mismatch')
})().catch(e=>{console.error(e);process.exitCode=1})
