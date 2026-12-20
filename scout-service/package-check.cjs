const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const mod=vm.runInThisContext(['scout-social','scout-maintainers','scout-maintainer','scout-package'].map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n')+'\nScoutPackage')
const text='Who maintains an open-source Python library for extracting tables from PDF files? I want to discuss a bug involving merged cells.'
const plan=mod.plan(text)
assert.equal(plan.route,'packageWork')
assert.deepEqual(plan.keys,['tables','pdf'])
assert.deepEqual(mod.plan('谁维护从 PDF 文件提取表格的 Python 开源库？').keys,['pdf','tables'])
assert.deepEqual(mod.plan('Find an open-source Python module for parsing dates, who maintains it?')?.keys,['dates'])
assert.deepEqual(mod.plan('Who maintains an open source Python package for parsing HTML?').keys,['html'])
assert(!mod.plan('Who writes a Python library for parsing dates?'))
assert(!mod.plan('Who maintains an open-source Python package for parsing dates in London only?'))
const b={ctx:{name:'A Person'}}
assert.equal(mod.adapt(b,text),b)
const good='Use pip install synthetic-package. A Python library extracting tables from a PDF file.'
const doc=mod.describe(good,plan)
assert(doc)
for(const bad of [good.replace('tables','text'),good.replace('PDF','HTML'),good.replace('extracting','not extracting'),'Python library that can read files. <!-- Extract tables from PDF -->'])assert(!mod.describe(bad,plan))
const login='testowner',root='https://github.com/'+login,owner={id:11,type:'User',login,html_url:root}
const r={id:10,full_name:login+'/test',html_url:root+'/test',owner,name:'test',language:'Python',has_issues:true,private:false,archived:false,fork:false,disabled:false,license:{spdx_id:'MIT'},default_branch:'stable'}
const make=(n,title)=>({sha:n.repeat(40),author:owner,parents:[{}],html_url:r.html_url+'/commit/'+n.repeat(40),commit:{author:{name:'Jane Example'},message:title}})
const a=make('a','Handle table dimensions'),d=make('b','Fix overflow in parser')
assert(!mod.verify(r,plan,doc,[a,a]))
assert(!mod.verify(r,plan,doc,[a,{...d,author:{...owner,id:22}}]))
assert(!mod.verify(r,plan,doc,[a,{...d,html_url:'https://example.com/'}]))
for(const x of [{archived:true},{fork:true},{has_issues:false},{default_branch:'../main'},{owner:{...owner,type:'Organization'}},{language:'C++'}])assert(!mod.eligible({...r,...x}))
const {ctx}=mod.adapt({ctx:{minimum:0}},text)
const o={tool:async(_,__,fn)=>fn(),get:async url=>{
 if(url.startsWith('https://api.github.com/search/repositories?'))return {json:()=>({items:[r]})}
 if(url==='https://raw.githubusercontent.com/'+r.full_name+'/stable/README.md')return {text:()=>good}
 if(url.startsWith('https://api.github.com/repos/'+r.full_name+'/commits?author='+login))return {json:()=>[a,d]}
 throw Error('unknown request')
}}
mod.search(o,{ctx}).then(async rows=>{
 assert.equal(rows.length,1)
 const [row]=rows
 assert.equal(row.name,'Jane Example')
 assert(row.packageWork&&row.maintenance.verified)
 assert.equal(row.maintenance.issues,r.html_url+'/issues')
 assert.equal(row.maintenance.count,2)
 const cached=await mod.search({...o,get:async()=>assert.fail('network during replay')},{ctx:{...plan,cn:true}})
 assert.equal(cached.length,1)
 assert.equal(cached[0].maintenance.issues,row.maintenance.issues)
 assert.match(cached[0].maintenance.proof.title,/缓存.*UTC/)
 assert.equal(cached[0].maintenance.count,2)
 const other=mod.plan('Who maintains an open-source Python library for extracting figures from images?')
 assert.equal((await mod.search(o,{ctx:other})).length,0,'a distinct operation needs its own evidence')
 const fresh=vm.runInThisContext('ScoutMaintainer.evidenceStore()')
 const calls=[]
 const cold={...o,publicEvidence:fresh,get:async url=>{
  calls.push(url)
  if(url.includes('/commits?'))throw Object.assign(new Error('429'),{retryAt:Date.now()+60000})
  return o.get(url)
 }}
 await assert.rejects(mod.search(cold,{ctx:{...plan}}),/429/)
 assert.ok(!calls.some(u=>u.includes('search/commits')))
 assert.equal(fresh.entries.size,0)
 const n=calls.length
 await assert.rejects(mod.search(cold,{ctx:{...plan}}),/429/)
 assert.equal(calls.length,n,'the cooldown must prevent another provider read')
 console.log('PASS package task, README, personal authorship, owner identity and public issue link')
}).catch(e=>{console.error(e);process.exitCode=1})
