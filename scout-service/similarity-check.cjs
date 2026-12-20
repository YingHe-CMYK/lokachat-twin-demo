'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [S,O,P]=vm.runInContext('[ScoutSimilarity,OpenScout,ScoutProducts]',env)
const index=require('../scout-projects.json')
const data=fs.readFileSync(__dirname+'/../scout-vectors.bin')
const matrix=S.decode(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),index)
const q=Array.from(matrix.m.slice(0,1024))
assert.equal(S.nearest(index,matrix,q)[0].row[0],index.items[0][0])
assert.throws(()=>S.decode(new ArrayBuffer(4),index))
const bad=Uint8Array.from(data);bad[8]^=1
assert.throws(()=>S.decode(bad.buffer,index),/Stale/)
assert.throws(()=>S.nearest(index,matrix,Array(1024).fill(0)))
const brief='Find founders who built software for tracking employee share grants. Include their X.'
assert(S.need(brief)&&!S.need(brief).includes('their X'))
assert(S.need('想请教做过货运标签打印软件的创业者'))
for(const ctx of [{org:'Stripe'},{role:'investor'},{productNeed:{}},{requireDemoPost:true},{region:'AU'},{route:'origin'},{technical:true},{excluded:['IT']}])assert(!S.need(brief,ctx))
for(const hard of ['personally implemented','in Berlin since 2018','must be in Peru','their email address','excluding payroll'])assert(!S.need(brief+' '+hard))
const contact=vm.runInContext('PeopleScout.emailRequired',env)
for(const query of ['A tool to triage email and save invoices', '把电子邮件内容分类的创始人', 'Who’s built a tool for email automation?'])assert(!contact(query),query)
for(const query of ['Find founders who built email automation. Include their work email.', 'Find a founder with a public email', '找做邮箱助手的创始人，附上本人邮箱'])assert(contact(query),query)
for(const query of ['Their X profile and personal website','No acquired companies.', '个人官网'])assert(!S.need(brief+' '+query),query)
assert(S.need("Who's built a tool to sort incoming email and file invoices?"))
assert.equal(S.evidence({one_liner:'We no longer offer document translation.',long_description:'Competitors offer automatic translation. We build invoicing tools for accountants.'}),'We build invoicing tools for accountants.')
assert.equal(S.prioritize([{rank:.7},{rank:.5}],[0.0001,NaN]).length,0)
assert.equal(S.prioritize([{rank:.49},{rank:.64}],[.125,.91]).length,1)
const p={id:1,slug:'sample',status:'Active',name:'Sample',website:'https://sample.example.org',url:'https://www.ycombinator.com/companies/sample',
 founders:[{full_name:'Evan Henderson',title:'Founder',linkedin_url:'https://www.linkedin.com/in/evan-henderson',twitter_url:'https://x.com/evanhen',is_active:true}]}
const lead=(p,ctx={})=>P.related(O,{ctx},[{p,passage:'Tracking share grants for early employees',fit:.6,cos:.64,relevance:.3}])
const x=lead(p,{requireX:true})[0]
assert(x.profileOnly&&!x.confirmed&&!x.supported&&x.social.handle==='evanhen')
for(const update of [{is_active:false},{title:'Former CEO'},{twitter_url:'https://x.com/sample'}])
 assert.equal(lead({...p,founders:[{...p.founders[0],...update}]},{requireX:true}).length,0)
assert.equal(lead({...p,website:'http://sample.example.org'})[0].catalog.site,'https://sample.example.org/')
assert.equal(lead({...p,website:'http://sample.example.org@another.example.org'}).length,0)
assert.equal(lead({...p,url:p.url+'other'}).length,0)
;(async()=>{
 const {similarity}=await import('./similarity.mjs')
 const topic='tools for transporting medical samples'
 const calls=[]
 const response=(json,code=200)=>({json,code})
 const env={BUDGET:{getByName:id=>({take:async()=>id!=='daily'})},AI:{run:async(id,p)=>{
  calls.push(p)
  return p.contexts?{response:[{id:1,score:.2},{id:0,score:.75}]}:{data:[Array(1024).fill(.067)]}
 }}}
 const run=(task,data)=>similarity(task,data,env,response)
 for(const rows of [[],['abc',null],['s'.repeat(641)],Array(13).fill('x')])assert.equal((await run('passages',{topic,records:rows})).code,400)
 assert.equal((await run('embedding',{topic:'a@b.com'})).code,400)
 assert.equal(calls.length,0)
 const e=await run('embedding',{topic:topic+' test@example.org'})
 assert.equal(e.json.values[0],6700)
 assert.equal(calls[0].text[0],topic)
 const records=['A.','B.']
 assert.deepEqual((await run('passages',{topic,records})).json.scores,[.75,.2])
 env.AI.run=async()=>({response:[{id:0,score:.5},{id:0,score:.4}]})
 assert.equal((await run('passages',{topic,records})).code,503)
 env.BUDGET.getByName=()=>({take:async()=>false})
 assert.equal((await run('embedding',{topic})).code,429)
 console.log('PASS: index alignment, retrieval, claims, exclusions, attribution, score ordering and limits')
})().catch(e=>{console.error(e);process.exitCode=1})
