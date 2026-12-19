const fs=require('node:fs'),assert=require('node:assert/strict')
const read=chunk=>fs.readFileSync(__dirname+'/../scout-'+chunk+'.js','utf8')
const net=read('net')
const {norm,terms}=eval(net.slice(net.indexOf('const tidy='),net.indexOf('const match='))+';({norm,terms})')
const ScoutSocial=eval(read('social')+';ScoutSocial')
const ScoutWork=eval(read('work')+';ScoutWork')
const ScoutGitHub=eval(read('github')+';ScoutGitHub')
const ScoutMarket=eval(read('market')+';ScoutMarket')
const ScoutIntent=eval(read('intent')+';ScoutIntent')
const PeopleScout=eval(read('linkedin')+';PeopleScout')
const goal='我想和做过这类产品的人聊聊，有谁真的实现了边操作网页、边自动生成带截图的分步指南？给我一个能核实的例子和对方的公开主页。'
const brief=ScoutIntent.portrait(goal,{},norm,terms)
const record='The extension automatically records clicks in your browser. It generates step-by-step guides with screenshots and descriptions.'
const repo={owner:{login:'sample-org',type:'Organization'},id:9,description:'Generate visual guides with screenshots',name:'screen-doc',full_name:'sample-org/screen-doc',html_url:'https://github.com/sample-org/screen-doc',default_branch:'trunk',language:'Rust',size:340}
const author={type:'User',id:99,login:'demo-test',contributions:24,html_url:'https://github.com/demo-test',name:'Taylor Morgan'}
const commit={author,commit:{message:'feat: save screenshots with each individual step'},sha:'a'.repeat(40),html_url:repo.html_url+'/commit/'+'a'.repeat(40)}
for(const change of [{author:{...author,id:108}},{parents:[{},{}]},{html_url:'https://github.com/another/repo'},...['docs: update screenshots','chore: capture snapshots','fix: typo in screenshot','feat: support PDF'].map(message=>({commit:{message}}))])assert(!ScoutWork.contribution([{...commit,...change}],{slug:repo.full_name},author,brief))
assert(ScoutWork.allowed(brief.ctx))
for(const role of ['创始人','首席执行官','投资人'])assert(!ScoutWork.allowed(ScoutIntent.portrait('找一个可以自动生成截图和分步指南的产品的'+role,{},norm,terms).ctx))
assert(ScoutWork.passage(brief,record))
for(const body of ['# Roadmap\n'+record,'I recommend the following awesome libraries.\n'+record,'<!-- '+record+' -->','This is a guide to editing screenshots.','This project is deprecated. '+record,'A tool for screenshots.\n## Planned\n'+record])assert(!ScoutWork.passage(brief,body))
async function run(doc=record,items=[repo],person=author){
 const calls=[]
 const get=async url=>{
  calls.push(url)
  const u=new URL(url)
  assert.equal(u.hostname,'api.github.com')
  if(u.pathname==='/search/repositories'){
   assert(!/sample-org|demo-test|Taylor/i.test(u.search))
   return {json:async()=>({items})}
  }
  if(u.pathname.endsWith('/readme'))return {text:async()=>doc}
  if(u.pathname.endsWith('/commits'))return {json:async()=>[commit]}
  if(u.pathname.endsWith('/contributors'))return {json:async()=>[person]}
  if(u.pathname.endsWith('/demo-test'))return {json:async()=>author}
  throw Error('unexpected request')
 }
 const o={get,tool:async(_l,_n,f)=>f(),norm,terms,valid:s=>s,log:[],b:{topic:goal},signal:new AbortController().signal,started:performance.now(),exa:async()=>[],decide:async()=>({}),progress:()=>{}}
 const result=await PeopleScout.search(o)
 assert(calls.length<=6)
 return result
}
;(async()=>{
 const r=await run(),hit=r.candidates.find(x=>x.confirmed)
 assert(hit)
 assert.equal(hit.proof.url,repo.html_url+'#readme')
 assert(hit.evidence.some(e=>e.url.endsWith('commits?author='+author.login)))
 assert.equal(hit.url,author.html_url)
 assert.equal(hit.evidence[1].url,commit.html_url)
 for(const result of [await run(record,[{...repo,fork:true}]),await run(record,[repo],{...author,contributions:1}),await run(record,[repo],{...author,id:3}),await run('## Future\n'+record)])assert.equal(result.stats.confirmed,0)
 console.log('PASS open product request → live-source interface → current features → contributions → exact personal ID. Fixtures only.')
})().catch(e=>{console.error(e);process.exitCode=1})
