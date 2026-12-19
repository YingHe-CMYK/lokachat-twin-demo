'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance})
for(const f of ['market','intent','social','x','net','attribution','leaders','builders','companies','linkedin','products','discovery','launches'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','scout-'+f+'.js'),'utf8'),scope)
const {M,I,O,D,H}=vm.runInContext('({M:ScoutMarket,I:ScoutIntent,O:OpenScout,D:ScoutDiscovery,H:ScoutLaunches})',scope)
const index=require('../scout-projects.json')
const language=require('../scout-language.json')
const {norm,terms}=O
const agent={tool:(lane,name,fn)=>fn(),get:async url=>({json:async()=>url.startsWith('scout-projects')?index:language})}
const plan=q=>D.adapt(agent,I.portrait(q,{},norm,terms),q)
;(async()=>{
 const bridges=await plan('Find a founder building drones to inspect bridges.')
 assert(bridges.taskOK('Our drones inspect highway bridges.'))
 assert(!bridges.taskOK('Our drones inspect warehouse inventory.'))
 assert(!bridges.taskOK('Engineers inspect bridges with cameras.'))
 assert(!bridges.taskOK('We fly drones under bridges.'))
 const construction=await plan('帮我找一位给建筑工地做安全检查的创始人')
 assert(construction.taskOK('Construction site safety inspections'))
 assert(!construction.taskOK('We review contracts for general contractors.'))
 const water=await plan('找一位做家庭用水量监控的创业者')
 assert(water.taskOK('Monitor your home water use from your phone.'))
 assert(!water.taskOK('Monitor your home energy use.'))
 const original=await plan('餐厅高峰期总漏接电话，想请教做过类似产品的人。帮我找三位，比较一下各自的产品。')
 assert.equal(original.ctx.minimum,3)
 assert(original.taskOK('An AI voice agent for restaurants.'))
 assert(!original.taskOK('Workforce planning for restaurants.'))
 assert(M.shortlist(index,original.ctx).length)
 assert(I.infer('我想做增长').clarify)
 assert(I.infer('我想找合作伙伴').clarify)
 const launch={title:'Show HN: Drones that inspect bridges',url:'https://www.acme.example/',objectID:'42'}
 const posts=H.parse({hits:[launch,{...launch,url:'https://github.com/a/b'},{...launch,url:'javascript:void(1)'},{...launch,title:'Ask HN: Drones to inspect bridges?'},{...launch,objectID:'42&hack'},{...launch,title:'Launch HN: Drones that film bridges',url:'https://wrong.example/'}]},bridges)
 assert.equal(posts.length,1)
 assert.equal(posts[0].url,'https://news.ycombinator.com/item?id=42')
 const projects=[[658,'top','abc','domain.example'],[659,'next','acme','acme.example']]
 assert.equal(H.merge({items:projects},[projects[0]],posts)[0][0],659)
 assert.equal(H.merge({items:projects},[projects[0]],[{host:'acme.example.bad'}]).length,1)
 const [id,,slug,domain]=index.items.find(x=>H.host('https://'+x[3]))
 const candidate={catalog:{site:'https://'+domain+'/',kind:'yc',source:'https://www.ycombinator.com/companies/'+slug}}
 let data={id,url:'https://unrelated.example/',excerpts:['We build drones to inspect bridges.']}
 const mock={...agent,api:'https://example.org',get:async()=>({json:async()=>data})}
 bridges.ctx.indexSize=index.items.length
 await H.verify(mock,bridges,[candidate])
 assert(!candidate.catalog.corroboration)
 data.url=candidate.catalog.site
 data.excerpts=['We only build drones for warehouses.']
 await H.verify(mock,bridges,[candidate])
 assert(!candidate.catalog.corroboration)
 data.excerpts=['Our autonomous drones inspect bridges.']
 await H.verify(mock,bridges,[candidate])
 assert.equal(candidate.catalog.corroboration.excerpt,data.excerpts[0])
 assert.equal((await plan('Find founders of LLM API gateways for a technical partnership.')).taskOK('We run a children’s bookstore.'),false)
 console.log('PASS multilingual discovery, constraint retention, no cross-domain or unrelated launch promotion')
})().catch(e=>{console.error(e);process.exitCode=1})
