// No network. Real planner and validators; mock records use invented identities.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const sandbox=vm.createContext({URL,URLSearchParams})
for(const name of ['social','github','changes'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../scout-'+name+'.js'),'utf8'),sandbox)
const C=vm.runInContext('ScoutChanges',sandbox),norm=v=>String(v).toLowerCase()
const input='想请教亲自实现过工具调用的工程师，必须有 X 账号。'
const plan=C.plan(input)
assert(plan.requireX)
const b=C.brief(plan,{ctx:{minimum:2}},input,norm)
assert.equal(b.ctx.minimum,2)
assert.equal(C.plan('找做过量化的投资人'),undefined)
assert.equal(C.plan('Find researchers who implemented quantization'),undefined)
assert.equal(C.plan('Find developers who implemented offline sync based in Brazil'),undefined)
assert.equal(C.plan('找实现过「RPC streaming」的开发者').keys[0],'RPC streaming')
const u={type:'User',id:11,login:'synth-demo',html_url:'https://github.com/synth-demo'}
const title='feat: implement tool calling for model adapter'
const url='https://github.com/demo/sample/pull/33'
const p={title,number:33,user:u,html_url:url,pull_request:{html_url:url,merged_at:'2026-01-02T08:00:00Z'}}
const d=C.lead(p,b)
assert(d)
for(const props of [{number:34},{html_url:url+'/edit'},{html_url:url.replace('github.com','notgithub.com')},{user:{...u,type:'Bot'}},{user:{...u,html_url:u.html_url+'-not'}},{pull_request:{html_url:url,merged_at:null}},
 ...['docs: implement tool calling','chore: add tool calling tests','feat: remove tool calling','feat: implement tool routing','Add mock tool calling','revert: support tool calling'].map(title=>({title}))])assert(!C.lead({...p,...props},b))
const f={filename:'src/adapter.ts',patch:'+const request = makeToolCall(params)',additions:1}
assert.equal(C.changed([f],b),f.filename)
for(const file of [{filename:'tests/adapter.ts'},{filename:'src/adapter.spec.ts'},{filename:'README.md'},{patch:'+// tool calling'},{patch:'-tool_call()\n+await unrelated()'},{additions:0},{status:'removed'}])assert(!C.changed([{...f,...file}],b))
const profile={...u,name:'Synthetic Person',twitter_username:'sample_synth'}
assert(C.person(d,profile,[f],b,norm).xAccount.handle==='sample_synth')
for(const props of [{id:42},{login:'other'},{name:'Team Robot'},{type:'Organization'},{html_url:u.html_url+'2'}])assert(!C.person(d,{...profile,...props},[f],b,norm))
assert(!C.person(d,{...profile,blog:'https://x.com/other'},[f],b,norm).xAccount)
const entry={title,author:u.id,login:u.login,merged:'2026-01-02',file:f.filename,name:profile.name,terms:['tool calling']}
async function run(change={},status='429',stamp=new Date().toISOString(),available=true){
 const o={norm,signal:{aborted:false},b:{cn:true},log:[],tool:async(_,n,fn,def)=>{try{return await fn()}catch{return def}},
  get:async route=>{
   if(route.includes('search/issues'))return {json:async()=>({items:available?[p]:[]})}
   if(route.includes('merged-evidence.json'))return {json:async()=>({asOf:stamp,records:{[url]:{...entry,...change}}})}
   throw Error(status)
  }}
 return C.search(o,b)
}
;(async()=>{
 assert((await run())[0].sourceDate)
 for(const args of [[{author:38}],[{login:'someone'}],[{merged:'2026-02-02'}],[{title:'new'}],[{terms:['other']}],[{},'404'],[{},'429','2020-01-01'],[{},'429',undefined,false]])assert.equal((await run(...args)).length,0)
 console.log('Change evidence checks passed: live author, merged work, source files, hard exclusions, X conflict, archive freshness and exact identity.')
})().catch(e=>{console.error(e);process.exitCode=1})
