// Run offline. Unlisted names are deliberate fixtures; no provider requests.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [X,O]=vm.runInContext('[ScoutExchange,OpenScout]',env)
const input='我要找到做交易所最牛的人'
const cash=X.plan(input)
assert.equal(cash.market,'cash')
assert.equal(X.plan('我想找做交易所冷启动的人').need,'launch')
assert.equal(X.plan('找做交易所最擅长核验收入的人').need,'vet')
assert.equal(X.plan('做加密交易所最牛的人').market,'crypto')
assert.equal(X.plan('证券交易所创始人').market,'stock')
for(const q of ['某交易所现任技术负责人','期货交易所创始人','找做交易所的工程师','I need a developer','交易所研究员'])assert(!X.plan(q))
const notes=JSON.parse(source('scout-exchange-sources.json'))
assert.equal(X.rank([],notes,cash,true).candidates.length,0)
const one={guest:'show one',url:'https://first.example.org/first',title:'Talking with Mira Linton',body:'',intro:'Mira Linton is the CEO of VioletBridge, an acquisition marketplace. We discuss vetting and buyers and sellers.'}
const two={guest:'show two',url:'https://second.example.org/second',title:'Behind the scenes with Mira Linton',body:'',intro:'Our guest Mira Linton, CEO of VioletBridge, built a startup marketplace. We discuss the due diligence process.'}
const rank=(a,b,plan=cash)=>X.rank([a,b],notes,plan,true).candidates
assert.equal(rank(one,two)[0]?.name,'Mira Linton')
assert.equal(rank(one,two,X.plan('找交易所创始人')).length,0)
assert.equal(rank(one,two,X.plan('找做交易所最牛的人，附上 X 账号')).length,0)
assert.equal(rank(one,two,X.plan('做证券交易所最牛的人')).length,0)
for(const other of [{...two,intro:one.intro},{...two,guest:one.guest},{...two,title:one.title},{...two,intro:two.intro.replace('VioletBridge','BlueRiver')}]){
 assert.equal(rank(one,other).length,0)
}
const firstLink={...one,body:'https://www.linkedin.com/in/miralinton/'}
const sharedLink={...two,body:'https://au.linkedin.com/in/miralinton'}
assert.equal(rank(firstLink,two)[0].li,'')
assert.equal(rank(firstLink,sharedLink)[0].li,'https://www.linkedin.com/in/miralinton')
assert.equal(rank(firstLink,{...sharedLink,body:'https://www.linkedin.com/in/other'})[0].li,'')
const mistaken={...one,title:'Harry Hurst on finance',intro:'Harry Hurst is the CEO of VioletBridge, a recurring revenue marketplace. The host discusses Pipe.'}
assert.equal(X.rank([mistaken],notes,cash,true).candidates.length,0)
const verified=notes.slice(0,3).map((n,i)=>({...one,title:n.name+' on market design',guest:'network '+i,url:one.url+i,intro:n.name+' is the founder of '+n.org+', a recurring revenue marketplace.'}))
assert.equal(X.rank(verified,notes,cash,true).candidates[0].org,'Pipe')
assert.equal(X.rank(verified,notes,X.plan('找做交易所冷启动的人'),true).candidates[0].org,'Acquire.com')
assert.equal(X.rank(verified,notes,X.plan('找交易所核验收入的人'),true).candidates[0].org,'Empire Flippers')
const calls=[]
;(async()=>{
 const result=await X.search({b:O.signals(input),progress(){},log:[],tool:(lane,name,fn)=>fn(),
  exa:async(lane,term)=>{calls.push(term);return []},
  get:async url=>({json:async()=>{
   if(url.startsWith('./'))return notes
   calls.push(new URL(url).searchParams.get('term'));return {results:[]}
  }})},cash,(reason,d)=>({reason,...d}))
 assert.equal(result.candidates.length,0)
 assert(calls.length>2)
 for(const term of calls)for(const person of notes)assert(!term.includes(person.name)&&!term.includes(person.org)&&!term.includes(input))
 console.log('PASS exchange discovery, open identities, source independence, optional references, market isolation and priority')
})().catch(e=>{console.error(e);process.exitCode=1})
