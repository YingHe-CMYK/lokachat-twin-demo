'use strict'
// Fully offline. Real parsers, synthetic read-only GitHub responses.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {test}=require('node:test')
const scope=vm.createContext({URL,URLSearchParams})
for(const name of ['social','maintainer'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+name+'.js'),'utf8'),scope)
const M=vm.runInContext('ScoutMaintainer',scope)
const question='I need an engineer who built an open source database for analytics.'
const c=M.intent(question)
const r={id:53,owner:{login:'research-group'},name:'quartz',full_name:'research-group/quartz',html_url:'https://github.com/research-group/quartz',default_branch:'main',
 private:false,fork:false,archived:false,disabled:false,language:'Rust',license:{spdx_id:'Apache-2.0'},description:'An analytical database for market data'}
const doc='Quartz is a high performance analytical database system.'
const sha='e'.repeat(40),actor={id:75,type:'User',login:'engineer-qa',html_url:'https://github.com/engineer-qa'}
const change={author:actor,sha,parents:[{sha:'f'.repeat(40)}],html_url:r.html_url+'/commit/'+sha,
 commit:{author:{name:'Jamie Sun',email:'never-forward@example.com'},message:'Implement predicate pushdown for column scans\n\nInternal text must stay out of public cards.'}}
const file={filename:'src/query/scan.rs',status:'modified',additions:4,patch:'@@ -30 +30,4 @@\n+fn scan(values: &[u64]) {\n+  let chunk = values.iter();\n+  apply_filter(chunk);\n+}'}
const details={...change,files:[file]}
const d=M.lead(change,r)
test('English and Chinese requests preserve the scope, requested count and arbitrary tool topics',()=>{
 assert.equal(c.route,'maintainer')
 assert.equal(c.analytic,true)
 assert.equal(c.requireGitHub,true)
 assert.equal(M.intent('找两位做过开源分析型数据库的工程师，给我 GitHub 主页').minimum,2)
 assert.equal(M.intent('找一位做过开源向量数据库的工程师').analytic,false)
 const tool=M.intent('Find two engineers who developed an open-source image compression tool in Rust.')
 assert.equal(tool.language,'rust')
 assert.equal(tool.minimum,2)
 assert.equal(tool.terms.join(' '),'image compression tool')
 assert.equal(M.intent('Who developed an open source library for stellar photometry?').terms.join(' '),'library stellar photometry')
 for(const q of ['Find an open source founder','Who maintains an open-source Python library for extracting tables from PDF files?',
  'Find Rust engineers in London based in England who built open-source tools','Find an engineer for a database','Find open source developers using Python and Rust',
  'Find an engineer who built an open-source project before 2020','Find an engineer who built an open-source tool'])assert.equal(M.intent(q),undefined,q)
})
test('Repository and documentation must identify actual open-source software, not an adjacent client',()=>{
 assert.ok(M.repo(r,c))
 for(const bad of [{fork:true},{private:true},{archived:true},{disabled:true},{license:null},{license:{spdx_id:'NOASSERTION'}},{html_url:r.html_url+'/other'},{default_branch:'../main'}])assert.equal(M.repo({...r,...bad},c),false)
 assert.equal(M.documentation('# Quartz\n\n'+doc,c,r),doc)
 assert.ok(M.documentation('Quartz is an open-source database for OLAP workloads.',c,r))
 for(const raw of ['An unrelated database. An analytics visualization tool.','A client for an analytical database.','Not an analytical database.','<!-- '+doc+' -->','Benchmark for analytical databases.'])assert.ok(!M.documentation(raw,c,r),raw)
 assert.ok(!M.documentation(doc,c,{...r,description:'A connector for an analytical database'}))
})
test('A star, role, issue, bot, merge, or unrelated identity cannot establish code ownership',()=>{
 assert.equal(d.name,'Jamie Sun')
 for(const bad of [{user:actor,starred_at:'2025-02-01'},{author:actor,role:'Maintainer'},{user:actor,title:'Add analytical indexes',html_url:r.html_url+'/issues/3'},
  {...change,author:{...actor,type:'Bot'}},{...change,author:{...actor,html_url:r.html_url}},{...change,parents:[{},{}]},{...change,sha:'x'},
  {...change,commit:{...change.commit,message:'docs: add query examples'}}])assert.ok(!M.lead(bad,r))
 for(const bad of [{author:{...actor,id:99}},{sha:'b'.repeat(40)},{html_url:r.html_url+'/issues/9'},{commit:{...change.commit,message:'Add another query filter'}}])assert.ok(!M.verify(r,c,doc,d,{...details,...bad}))
})
test('Only implementation changes qualify. Tests, generated files, comments and unrelated source are insufficient',()=>{
 for(const filename of ['tests/query/scan.rs','src/query/scan_test.rs','src/query/example.rs.txt','vendor/query/scan.rs','docs/query/demo.py','../query.py','generated/query.rs','src/query/scan.md'])assert.equal(M.implementation({...file,filename},c),false,filename)
 assert.equal(M.implementation({...file,patch:'+// one\n+// two\n+// three'},c),false)
 assert.equal(M.implementation({...file,status:'removed'},c),false)
 assert.equal(M.implementation({...file,filename:'src/theme/color.rs',patch:'+fn color() {\n+ let r = red();\n+ show(r);'},c),false)
 assert.ok(!M.verify(r,c,doc,d,{...details,files:[]}))
 const person=M.verify(r,c,doc,d,details)
 assert.equal(person.changes.proof.url,change.html_url)
 assert.equal(person.contribution.url,r.html_url+'/blob/'+sha+'/src/query/scan.rs')
 assert.equal(person.github.url,actor.html_url)
 assert.equal(person.specs[0].excerpt,doc)
 assert.doesNotMatch(JSON.stringify(person),/never-forward|Internal text|apply_filter/)
})
async function run({query=question,body=doc,items=[change],detail=details,rawError,publicEvidence=M.evidenceStore(),distributed,deny,quota}={}){
 const ctx=M.intent(query),calls=[]
 const rows=await M.search({publicEvidence,tool:(lane,label,f)=>f(),get:async(url,opt)=>{
  assert.equal(opt.redirect,'error')
  assert.ok(!opt.method||opt.method==='GET')
  calls.push(url)
  if(deny)throw deny
  const path=new URL(url).pathname
  if(path==='/search/repositories')return {json:async()=>({items:[r]}),headers:quota}
  if(url==='https://raw.githubusercontent.com/'+r.full_name+'/main/README.md'){
   if(rawError)throw Error(rawError)
   return {text:async()=>body}
  }
  if(url==='https://cdn.jsdelivr.net/gh/'+r.full_name+'@main/README.md'){
   if(!distributed)throw Error('offline')
   if(distributed instanceof Error)throw distributed
   return {url,headers:{get:k=>({'x-jsd-version':distributed,'x-jsd-version-type':'branch'})[k]},text:async()=>body}
  }
  if(path==='/repos/'+r.full_name+'/contents/README.md'){
   assert.equal(new URL(url).searchParams.get('ref'),'main')
   assert.equal(opt.headers.Accept,'application/vnd.github.raw+json')
   return {text:async()=>body}
  }
  if(path==='/repos/'+r.full_name+'/commits')return {json:async()=>items}
  if(path==='/repos/'+r.full_name+'/commits/'+sha)return {json:async()=>detail}
  assert.fail('unexpected request '+url)
 }},{ctx})
 return {ctx,calls,rows}
}
test('Raw document fallback stays on the selected repo and branch and respects refusals',async()=>{
 const {ctx,rows}=await run({rawError:'timeout'})
 assert.equal(rows.length,1)
 assert.equal(ctx.changeScan.alternateReads,1)
 for(const body of ['<!doctype html>'+doc,JSON.stringify({doc}),'x'.repeat(250001)+doc])assert.equal((await run({rawError:'timeout',body})).rows.length,0)
 for(const rawError of ['403','404','429'])await assert.rejects(run({rawError}),new RegExp(rawError))
 const copy=await run({rawError:'network',distributed:'main'})
 assert.equal(copy.rows.length,1)
 assert.equal(copy.ctx.changeScan.distributedDocs,1)
 assert(!copy.calls.some(url=>url.includes('/contents/')))
 assert.equal((await run({rawError:'timeout',distributed:'different'})).rows.length,0)
 await assert.rejects(run({rawError:'timeout',distributed:new Error('429')}),/429/)
})
test('Reuse only verified public source fields, not questions, contacts, bearer tokens or answer objects',async()=>{
 const publicEvidence=M.evidenceStore()
 const x=await run({publicEvidence})
 assert.equal(x.rows.length,1)
 assert.equal(publicEvidence.entries.size,1)
 const rec=[...publicEvidence.entries.values()][0]
 assert.doesNotMatch(JSON.stringify(rec),/https?:|never-forward|@|Internal text|I need an engineer|github\.com|verified|headline|queryString/i)
 const again=await run({publicEvidence,query:'找一位做过开源分析型数据库的工程师',deny:new Error('no requests allowed')})
 assert.equal(again.calls.length,0)
 assert.equal(again.ctx.changeScan.cached,1)
 assert.match(again.rows[0].changes.proof.title,/缓存.*UTC/)
 assert.match(again.rows[0].engineering.why,/缓存/)
 assert.equal(again.rows[0].github.url,actor.html_url)
 const unrelated=await run({publicEvidence,query:'Find an engineer who developed an open source image compression tool in Rust.'})
 assert.equal(unrelated.rows.length,0)
 assert.ok(unrelated.calls.length>0)
 rec.commits[0].files[0].patch='+foo'
 assert.equal((await run({publicEvidence,items:[]})).rows.length,0)
 rec.at-=21*60000
 await run({publicEvidence,items:[]})
 assert.equal(publicEvidence.entries.size,0)
})
test('Rate limits stop pending reads, honor Retry-After and do not initiate a second search',async()=>{
 for(const code of ['403','429']){
  const publicEvidence=M.evidenceStore(),retryAt=Date.now()+160000
  await assert.rejects(run({publicEvidence,deny:Object.assign(new Error(code),{retryAt})}),new RegExp(code))
  assert.equal(publicEvidence.pauseUntil,retryAt)
  await assert.rejects(run({publicEvidence,deny:new Error('unexpected network')}),/429/)
  assert.equal(publicEvidence.entries.size,0)
 }
 const publicEvidence=M.evidenceStore(),reset=Math.floor(Date.now()/1000)+100
 const quota={get:k=>({'X-RateLimit-Remaining':'0','X-RateLimit-Reset':String(reset)})[k]}
 await assert.rejects(run({publicEvidence,quota}),/429/)
 assert.equal(publicEvidence.pauseUntil,reset*1000)
})
test('Full pipeline invokes only scoped public reads and independently verifies the selected change',async()=>{
 const {rows,ctx,calls}=await run()
 assert.equal(rows.length,1)
 assert.equal(rows[0].name,'Jamie Sun')
 assert.equal(ctx.changeScan.files,1)
 assert.equal(calls.length,4)
 assert.doesNotMatch(calls[0],/quartz|engineer-qa|Jamie/)
 assert.equal((await run({body:'This is an analytics client.'})).calls.length,2)
 assert.equal((await run({items:[{title:'Implement scan',user:actor,html_url:r.html_url+'/issues/2'}]})).rows.length,0)
 assert.equal((await run({detail:{...details,files:[{...file,filename:'tests/query.rs'}]}})).rows.length,0)
})
test('Specific implementation takes priority over an unrelated recent change, then discovery stops',async()=>{
 const second={id:20,type:'User',login:'other-user',html_url:'https://github.com/other-user'}
 const n='a'.repeat(40)
 const first={...change,author:second,sha:n,html_url:r.html_url+'/commit/'+n,
  commit:{author:{name:'Robin Chan'},message:'Add new color selection in dashboard'}}
 const {rows,calls}=await run({items:[first,change]})
 assert.equal(rows[0].github.login,actor.login)
 assert.equal(calls.length,4)
 assert.ok(!calls.some(v=>v.endsWith(n)))
})
test('A new tool domain uses the same pipeline, preserving language and source verification',async()=>{
 const input={query:'Find an engineer who developed an open source image compression tool in Rust.',body:'Quartz is a lossless image compression tool.'}
 assert.equal((await run(input)).rows.length,0,'an unrelated column scan is not image compression')
 const update={...change,commit:{...change.commit,message:'Improve image compression for grayscale images'}}
 const src={...file,filename:'src/compress.rs',patch:'+fn compress(pixels: &[u8]) {\n+let blocks = pixels.chunks(64);\n+encode(blocks);\n+}'}
 const result=await run({...input,items:[update],detail:{...update,files:[src]}})
 assert.equal(result.rows.length,1)
 assert.match(new URL(result.calls[0]).searchParams.get('q'),/image compression.*language:rust/)
 assert.equal((await run({...input,items:[update],detail:{...update,files:[{...src,filename:'src/compress.py'}]}})).rows.length,0)
})
