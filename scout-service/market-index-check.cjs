// Run offline. Unlisted names are deliberate fixtures; no provider requests.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [E,C,G,S,I,X]=vm.runInContext('[ScoutExchange,ScoutMarketIndex,ScoutMarketGoal,ScoutBylineSocial,ScoutInterviews,ScoutDemoPost]',env)
const q='做交易所最厉害的人'
const role=(name,org)=>[
 {guest:'first',url:'https://first.org/'+org,title:'Talking with '+name,body:'',intro:name+' is the CEO of '+org+', an acquisition marketplace. We discuss vetting and buyers and sellers.'},
 {guest:'second',url:'https://second.net/'+org,title:'Our interview with '+name,body:'',intro:'Our guest '+name+', CEO of '+org+', built a startup marketplace. We discuss the due diligence process.'}
]
const rows=[...role('Mira Linton','VioletBridge'),...role('Zara Fields','GreenLake')]
const fake={asOf:'2026-01-12',hints:[],deals:[],tasks:[{
 name:'Mira Linton',org:'VioletBridge',
 source:{title:'Ad account controls',url:'https://news.net/interview'},
 credit:{title:'VioletBridge executives',url:'https://people.org/role'},
 skill:{key:'vet',speaker:'Mira Linton',ad:true,year:2021}
}]}
const plan=E.plan('有人卖网站，如何查验广告收入截图？')
assert.equal(plan.proof,'ads')
assert.equal(E.rank([],[],plan,true).candidates.length,0)
const found=E.rank([],[],plan,true,false,fake).candidates
assert.equal(found.length,1)
assert.equal(found[0].operator.live.length,0)
assert.equal(found[0].operator.archived.length,2)
assert.equal(found[0].operator.asOf,fake.asOf)
for(const constraints of [{handsOn:true},{job:'CEO'},{requireX:true},{proof:'billing'},{type:'rights'},{needs:['vet','funds']}]){
 assert.equal(E.rank([],[],{...plan,...constraints},true,false,fake).candidates.length,0)
}
// An old brand and a new name for the same business may corroborate a
// public account. Neither the role nor the account proves the historical work.
const contact={name:'Mira Linton',market:'cash',org:'BridgeCo',aliases:['VioletBridge'],
 role:['创始人','Founder'],refs:[['公开账号','Public account','https://source.org/account']],
 x:'mlinton',li:'https://www.linkedin.com/in/miralinton',work:[]}
const liveRef={...contact,contactRef:1,refs:[['创始人','Founder','https://who.org/bio'],...contact.refs],
 topic:['撮合','Matching'],why:['审核','Review'],ask:['流程','Process'],limit:['身份','Role']}
const liveContact=E.rank(rows,[liveRef],E.plan(q),true).candidates.find(x=>x.name===contact.name)
assert.equal(liveContact.social.source,liveRef.refs[1][2])
assert.equal(liveContact.li,contact.li)
const billing={...fake,tasks:[{...fake.tasks[0],skill:{key:'vet',speaker:'Mira Linton',billing:true}}]}
const billPlan={...plan,proof:'billing',requireX:true}
const archived=(live,ref=contact,cache=billing)=>E.rank(live,[ref],billPlan,true,false,cache).candidates
const same=archived(rows)
assert.equal(same.length,1)
assert.equal(same[0].social.handle,contact.x)
assert.equal(same[0].li,contact.li)
assert.equal(same[0].operator.socialProof[0].url,rows[0].url)
assert.equal(same[0].operator.live.length,0)
assert.equal(same[0].evidence.length,2)
assert.equal(same[0].operator.priority,found[0].operator.priority)
assert.equal(archived([]).length,0)
assert.equal(archived(role('Mira Linton','Clover')).length,0)
assert.equal(archived(role('Maya Linton','VioletBridge')).length,0)
assert.equal(archived(role('Mira Linton','BridgeCo'),{...contact,aliases:[]}).length,0)
assert.equal(archived([{...rows[0],url:billing.tasks[0].source.url}]).length,0)
assert.equal(archived([{...rows[0],body:'Follow Mira Linton on X: https://x.com/work_linton'}]).length,0)
const conflict={...billing,tasks:[{...billing.tasks[0],account:{handle:'m_linton',sources:[{url:'https://source2.org/credit'}]}}]}
assert.equal(archived(rows,contact,conflict).length,0)
assert.equal(C.limited({log:[{name:'Exa · pages',status:'unavailable'}]}),true)
assert.equal(C.limited({log:[{name:'Exa · pages',status:'ok'}]}),false)
const repeat={...fake,tasks:[{...fake.tasks[0],credit:{url:'https://www.news.net/articles'}}]}
assert.equal(C.records(repeat,plan).length,0)
assert.equal(E.plan('找做交易所冷启动的人，要有本人 X 原帖').requirePost,true)
assert.equal(E.plan('找做交易所冷启动的人，最好看到 X 原帖').requirePost,false)
assert.equal(G.constraints('一家企业从签约到交割的时间缩短了多少天，前后天数可查'),'duration')
assert.equal(G.constraints('卖家现在只给了营业额截图，想知道如何验真'),'')
const result=async(p,limited=false)=>E.search({
 b:{topic:q,cn:true},log:limited?[{name:'Exa · web',status:'limited'}]:[],progress(){},
 norm:s=>String(s).toLowerCase(),get:async url=>({json:async()=>url.startsWith('./scout-market-index')?fake:url.startsWith('./')?[]:{results:rows}}),
 tool:(_,label,fn)=>fn(),exa:async()=>[]
},p,(reason,d)=>({reason,...d}))
;(async()=>{
 I.episode=x=>x
 const enrich=vm.runInContext('ScoutOperatorSocial',env)
 enrich.enrich=async()=>new Map()
 S.resolve=()=>undefined
 const base=await result(E.plan(q))
 assert.deepEqual(Array.from(base.candidates,x=>x.name),['Mira Linton','Zara Fields'])
 S.resolve=(o,x)=>x.org!=='GreenLake'?null:{social:{handle:'zfields',url:'https://x.com/zfields',source:'https://social.org/z'},evidence:[{url:'https://company.org/profile'},{url:'https://secondpress.org/credits'}]}
 const withSocial=await result(E.plan(q))
 assert.deepEqual(Array.from(withSocial.candidates,x=>x.name),Array.from(base.candidates,x=>x.name))
 assert.equal(withSocial.candidates[1].evidence.length,2)
 assert.equal(withSocial.candidates[1].operator.socialProof.length,2)
 X.marketPost=async()=>undefined
 const required=await result(E.plan(q+'，要有本人 X 原帖'))
 assert.equal(required.candidates.length,0)
 assert(required.missingRoutes.some(x=>x.name==='Zara Fields'))
 assert.equal((await result(plan,false)).candidates.length,0)
 assert.equal((await result(plan,true)).stats.historical,1)
 assert.equal((await C.load({log:[{name:'Exa · web',status:'ok'}],get(){throw Error('unexpected')}})),undefined)
 console.log('PASS distinct publishers, limits only, explicit evidence, archived vs live, X proof isolation and mandatory posts')
})().catch(e=>{console.error(e);process.exitCode=1})

// The linked interview establishes SaaS platform procedure, not a personal audit.
const indexed=require('../scout-market-index.json')
const softwareBrief={...plan,market:'cash',type:'business',need:'vet',needs:['vet'],earnings:true,software:true,proof:'billing',processor:'Stripe'}
const listing=opts=>E.rank([],[],{...softwareBrief,...opts},false,true,indexed).candidates
assert.ok(listing({}).some(x=>x.operator.hit?.billing&&x.operator.hit.software&&!x.operator.hit.personal))
assert.equal(listing({rawBilling:true}).length,0)
assert.equal(listing({handsOn:true}).length,0)
assert.equal(listing({processor:'Paddle'}).length,0)
