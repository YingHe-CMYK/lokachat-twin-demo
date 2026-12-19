'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const env=vm.createContext({URL,URLSearchParams})
for(const f of ['social','discussions'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+f+'.js','utf8'),env)
const D=vm.runInContext('ScoutDiscussions',env)
const c=D.intent('I want to run SQL in a browser with persistent storage. Find a person who worked on the WebAssembly filesystem and can explain cross-tab locking.')
assert(c.sql&&c.tags.includes('multi-tab')&&c.tags.includes('persistence'))
assert(D.intent('请找一位实现过浏览器 SQL 数据库 WASM 文件系统多标签加锁的工程师').sql)
assert(D.intent('Who implemented “streaming imports” in Rust?').extra.includes('streaming imports'))
assert(D.intent('Who implemented streaming imports in Rust?').extra.includes('streaming imports'))
assert(D.intent('帮我找开发过浏览器 WebAssembly SQL 文件系统跨标签页锁的人').sql)
assert(!D.intent('Who implemented confidential client in Rust?'))
for(const req of ['Find a CTO who implemented “streaming imports” in Rust.','Who wrote “streaming imports” in Rust last year?','Who wrote a paper?','Where can I ask about WebAssembly?'])assert(!D.intent(req))
const r={id:8,full_name:'demo/client',html_url:'https://github.com/demo/client',has_issues:true,default_branch:'main',private:false,fork:false,archived:false}
assert(D.repoOK(r))
for(const change of [{fork:true},{archived:true},{has_issues:false},{private:true},{full_name:'org/../test'},{html_url:r.html_url+'other'}])assert(!D.repoOK({...r,...change}))
const author={id:21,type:'User',login:'exampledev',html_url:'https://github.com/exampledev'}
const sha='a'.repeat(40),member={name:'Alex Taylor'}
const a={author,sha,html_url:r.html_url+'/commit/'+sha,repository:r,commit:{author:member,message:'Implement cross-tab locking in OPFS VFS'}}
const row=D.changes(a,r,c)
assert(row)
for(const change of [{author:{...author,type:'Bot'}},{author:{...author,login:'wrong'}},{sha:'0'},{repository:{...r,id:11}},{commit:{author:member,message:'Revert OPFS VFS locking changes'}}])assert(!D.changes({...a,...change},r,c))
const f={filename:'browser/opfs-vfs.js',patch:'+await lockManager.lock(db)\n+db.sync()'}
const full={...a,parents:[{}],files:[f]}
const file=D.patch(row,r,c,full)
assert(file&&file.url.includes(sha))
for(const change of [{parents:[{},{}]},{author:{...author,id:2}},{files:[{...f,filename:'test/opfs-vfs.js'}]},{files:[{...f,patch:'+//add locking\n+db.sync()'}]},{files:[{...f,filename:'docs/manual.md'}]}])assert(!D.patch(row,r,c,{...full,...change}))
assert(!D.patch(row,r,c,{...full,files:[{...f,patch:'+const block = storage.createBlock()\n+db.sync(block)'}]}))
const doc='SQLite in WebAssembly runs in a browser with persistent storage. Web Locks coordinate OPFS access for multiple tabs.'
const lines=D.docLines(doc,c),v=D.compile(c,r,row,lines,file)
assert.equal(v.name,member.name)
assert.equal(v.discussions.issues,r.html_url+'/issues')
assert(!D.compile(c,r,row,['Documented SQLite for local storage'],file))
assert(!D.compile(c,r,row,lines,null))
console.log('PASS role inference, documentation, author and implementation joins, public question channel')
async function replay(c,source,content,readme,success) {
 const calls=[]
 const fetch=async url=>{
  const u=new URL(url)
  assert.equal(u.origin,'https://api.github.com')
  calls.push(u.pathname)
  const make=body=>({json:async()=>body,text:async()=>String(body),headers:{get:()=>null}})
  if(u.pathname==='/search/repositories')return make({items:[r,{...r,id:9,full_name:'demo/unused',html_url:'https://github.com/demo/unused'}]})
  if(u.pathname==='/search/commits')return make({items:[source]})
  if(u.pathname==='/repos/'+r.full_name+'/contents/README.md')return make(readme)
  assert.equal(u.pathname,'/repos/'+r.full_name+'/commits/'+sha)
  return make(content)
 }
 const out=await D.search({tool:async(l,n,f)=>f(),get:fetch},{ctx:c})
 assert.equal(out.length,success?1:0)
 assert.equal(c.discussionScan.verified,out.length)
 assert(calls.length<=4)
 assert(!calls.some(path=>path.includes('unused')))
}
const generic=D.intent('Who implemented “streaming imports” in Rust?')
const g={...a,commit:{author:member,message:'Implement streaming imports'}}
const gf={...g,parents:[{}],files:[{filename:'source/streaming_imports.rs',patch:'+let job = start_stream();\n+job.run()'}]}
;(async()=>{
 await replay(c,a,full,doc,true)
 await replay(c,a,{...full,author:{...author,id:99}},doc,false)
 await replay(c,a,full,'SQL supports local persistence.',false)
 await replay(generic,g,gf,'This Rust project supports streaming imports.',true)
 await replay(generic,g,{...gf,files:[{...gf.files[0],filename:'test/streaming_imports.rs'}]},'This Rust project supports streaming imports.',false)
 console.log('PASS repository → author → source → questions. 5 synthetic integration cases.')
})().catch(e=>{console.error(e);process.exitCode=1})
