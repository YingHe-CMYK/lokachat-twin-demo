'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {test}=require('node:test')
function load(modules,more={}){
 const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,...more})
 for(const key of modules)vm.runInContext(fs.readFileSync(require.resolve('../scout-'+key+'.js'),'utf8'),env)
 return env
}
test('Web calls share a promise and a cap, leave a verification slot and honor server cooldown',async()=>{
 let active=0,max=0,count=0,t=1000,throttle=false
 const fetch=async()=>{
  active++;count++
  max=Math.max(max,active)
  await new Promise(r=>setTimeout(r,5));active--
  if(throttle)return new Response(null,{status:429,headers:{'Retry-After':'150'}})
  return new Response('{"result":{"content":[]}}')
 }
 const env=load(['net'],{fetch,Date:{now:()=>t,parse:Date.parse},PeopleScout:{search:x=>x}})
 const client=()=>vm.runInContext("OpenScout.create('Test request',new AbortController().signal,()=>{})",env)
 const a=client(),first=a.exa('work','my query')
 assert.equal(first,a.exa('work',' my  query '))
 await Promise.all([first,...[1,2,3,4,5,6].map(n=>a.exa('people','brief '+n))])
 assert.equal(max,2);assert.equal(count,3);assert.equal(a.log.filter(x=>x.status==='deferred').length,4)
 await Promise.all([a.exa('identity','ref'),a.exa('identity','ref2')])
 assert.equal(count,4);assert.equal(a.log.at(-1).status,'deferred')
 throttle=true;await client().exa('work','limit');throttle=false
 t+=70000;const b=client();await b.exa('work','blocked')
 assert.equal(count,5);assert.equal(b.log[0].status,'limited')
 t+=81000;await client().exa('work','allowed')
 assert.equal(count,6)
 const reserved=client()
 await Promise.all(['a','b','c'].map(k=>reserved.exa('identity',k)))
 reserved.reserveContact()
 await reserved.exa('identity','unrelated bio')
 assert.equal(reserved.log.at(-1).status,'deferred')
 await reserved.exa('contact','professional account')
 assert.equal(reserved.log.at(-1).status,'empty')
 assert.equal(count,10)
})
test('Work evidence links the photo input to a generated result, not separate tools',()=>{
 const flow=vm.runInContext('ScoutDiscovery.visualFlow',load(['discovery']))
 for(const t of ['Our app suggests recipes from a picture of your ingredients.','用手机拍下冰箱食材，应用会推荐菜谱。','Our mobile app scans the fridge and generates meal ideas.'])assert(flow(t,true),t)
 for(const t of ['Update your fridge by photo and follow recipes without juggling a phone.','An app for pictures of food. Another product generates recipes from ingredients.','Use a photo of the fridge … our app recommends recipes.','Our web tool generates recipes using a photo of your ingredients.','App coming soon, get recipes from a fridge photo.'])assert(!flow(t,true),t)
})
test('Originals can nominate a new author, but cannot bind a name without independent corroboration',async()=>{
 const posts=vm.runInContext('ScoutDemoPost',load(['social','demopost']))
 const q='Find an indie game creator sharing pixel art from their own game on X.'
 const profile='https://x.com/dev_test',url=profile+'/status/1800000123456789012'
 const body='I made pixel art for my indie game pic.twitter.com/TEST'
 let requests=0
 const opts={b:{topic:q},norm:s=>s.toLowerCase(),host:u=>new URL(u).hostname,tool:(l,n,f)=>f(),get:async()=>({json:async()=>{
  requests++
  return {author_name:'Anna Doe',author_url:profile,url,html:'<p>'+body+'</p><a href="'+url+'">June</a>'}
 }})}
 const ctx={requireDemoPost:true,dimensionKeys:['pixel art']}
 const brief={ctx,taskOK:t=>t.includes('pixel art'),roleOK:t=>t.includes('creator'),placeOK:()=>true}
 const source={title:'Anna Doe',url:'https://studio.example/about',text:'Indie game creator '+profile}
 const run=(extra=[])=>posts.discover(opts,brief,[{url},...extra],()=>true)
 assert.equal((await run()).length,0)
 for(const e of [{title:'Someone Else'},{url:profile},{text:'creator https://x.com/other'},{text:source.text+' https://x.com/other'}])assert.equal((await run([{...source,...e}])).length,0)
 const [row]=await run([source])
 assert.equal(row.name,'Anna Doe');assert.equal(row.xAccount.source,source.url)
 assert.equal(row.xEvidence.url,url)
 assert.equal(requests,1)
})
test('Completion and garment preservation are evidence requirements',()=>{
 const scope=vm.runInContext('ScoutScope',load(['scope']))
 const check=(s,t)=>scope.rules(s).rows.every(r=>r.test(t))
 assert(!check('Who launched a delivery service?','Launching the pilot soon.'))
 assert(!check('Who launched a delivery service?','They launched a pilot project.'))
 assert(check('Who launched a delivery service?','The public service launched last year.'))
 assert(!check('Find someone locally in Toronto to alter a vintage wedding dress without replacing original lace.','Toronto vintage bridal alterations.'))
 assert(check('Find someone locally in Toronto to alter a vintage wedding dress without replacing original lace.','Toronto vintage bridal alterations preserve original lace.'))
})
