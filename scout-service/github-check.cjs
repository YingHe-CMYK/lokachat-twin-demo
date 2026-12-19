const fs=require('fs'),assert=require('node:assert/strict'),root=__dirname+'/../'
const s=fs.readFileSync(root+'scout-net.js','utf8'),{norm,terms}=eval(s.slice(s.indexOf('const tidy='),s.indexOf('const match='))+'\n;({norm,terms})')
const intent=eval(fs.readFileSync(root+'scout-intent.js','utf8')+'\n;ScoutIntent')
const ScoutSocial=eval(fs.readFileSync(root+'scout-social.js','utf8')+'\n;ScoutSocial')
const provider=eval(fs.readFileSync(root+'scout-github.js','utf8')+'\n;ScoutGitHub')
const ScoutGitHub=provider,ScoutIntent=intent
const peopleScout=eval(fs.readFileSync(root+'scout-linkedin.js','utf8')+'\n;PeopleScout')
const repo=(owner,name,extra={})=>({owner:{login:owner,type:'Organization'},name,description:'LLM gateway routing library',full_name:owner+'/'+name,license:{spdx_id:'MIT'},topics:['llm','llm-gateway'],html_url:'https://github.com/'+owner+'/'+name,...extra})
const author=(id,login,extra={})=>({login,type:'User',id,contributions:7,html_url:'https://github.com/'+login,...extra})
const p1=author(1,'test1',{name:'Lee Chen',twitter_username:'LeeDev'}),p2=author(2,'test2',{name:'Jane Doe',bio:'Maintainer of gw2',blog:'https://twitter.com/dev_jane'}),p3=author(3,'test3',{name:'Kit Aster'}),p4=author(4,'test4',{name:'Rich Fern'})
const r1=repo('example','gw1'),r2=repo('example2','gw2')
async function run({integration=false,repos=[r1,r2],a=[p1,p3],b=[p2,p4],override=null,q='找做开源大模型网关的开发者'}={}){
 const req=[]
 const brief=intent.portrait(q,{},norm,terms)
 const o={norm,terms,get:async(url,opts,ms)=>{
  req.push(url);const u=new URL(url)
  assert(ms>0&&ms<=8500);assert.equal(u.origin,'https://api.github.com')
  if(!repos)throw Error('429')
  const record=u.pathname==='/search/repositories'?{items:repos}:
   u.pathname.endsWith('/contributors')?u.pathname.includes('/gw2/')?b:a:override||[...a,...b].find(p=>u.pathname.endsWith('/'+p.login))
  return {json:async()=>record}
 },tool:async(l,n,f,d)=>{assert.equal(l,'work');try{return await f()}catch(e){if(e.message==='429')return d;throw e}}}
 if(integration){
  return peopleScout.search({...o,b:{topic:q},record:[],signal:new AbortController().signal,log:[{lane:'people',status:'limited'}],exa:async()=>[],decide:async()=>({}),started:performance.now(),progress:()=>{}})
 }
 const data=await provider.search(o,brief)
 assert(req.filter(v=>v.includes('/users/')).length<=3)
 assert(req.filter(v=>v.includes('/search/')).length<=1)
 assert(req.length<=6)
 return {...data,req,query:req[0]?new URL(req[0]).searchParams.get('q'):''}
}
;(async()=>{
 const integrated=await run({integration:true})
 console.log(integrated.reason,integrated.stats)
 assert.equal(integrated.reason,'ok')
 assert.equal(integrated.stats.confirmed,3)
 assert.equal(integrated.stats.social,2)
 const data=await run()
 assert.equal(data.people.length,3);assert.equal(data.req.length,6)
 assert.match(data.query,/llm gateway/);assert.equal(data.people[0].name,p1.name);assert.equal(data.people[0].githubX.handle,'leedev')
 assert.equal(data.people[1].githubX.handle,'dev_jane');assert.match(data.people[1].occupation,/Maintainer/);assert.match(data.people[0].occupation,/contributor/i)
 assert(data.people.every(p=>!p.occupation.match(/founder|ceo/i)&&p.via==='github'&&p.githubEvidence.url.includes('commits?author=')&&p.githubEvidence.excerpt.includes('7 GitHub contributions')))
 assert.equal((await run({repos:null})).people.length,0)
 assert.equal((await run({q:'找维护 FastAPI 的开发者'})).people.length,0)
 assert.doesNotMatch((await run({repos:[r1],a:[{...p1,bio:'Former maintainer of gw1'}]})).people[0].occupation,/Maintainer/)
 assert.match((await run({repos:[r1],a:[{...p1,bio:'I maintain example/gw1'}]})).people[0].occupation,/Maintainer/)
 assert.doesNotMatch((await run({repos:[r1],a:[{...p1,bio:'I maintain other/gw1'}]})).people[0].occupation,/Maintainer/)
 assert.equal((await run({a:[p1],b:[p1]})).people.length,1)
 for(const attrs of [{fork:true},{archived:true},{private:true},{disabled:true},{html_url:'https://example.invalid/notgh'},{license:null}])assert.equal((await run({repos:[{...r1,...attrs}]})).people.length,0)
 for(const attrs of [{id:8},{type:'Organization'},{html_url:'https://example.invalid/notgh'},{name:null},{name:'Alias'},{login:'test2'}])assert.equal((await run({repos:[r1],a:[p1],override:{...p1,...attrs}})).people.length,0)
 assert.equal((await run({repos:[r1],a:[{...p1,contributions:0},{...p3,type:'Bot'}]})).people.length,0)
 assert.equal((await run({repos:[r1],a:[p1,{...p3,name:p1.name}]})).people.length,0)
 assert.equal((await run({repos:[r1],a:[{...p1,blog:'https://x.com/someone'}]})).people[0].githubX,undefined)
 assert.equal((await run({repos:[r1],a:[{...p1,blog:'https://x.com/someone/status/233',twitter_username:null}]})).people[0].githubX,undefined)
 assert.equal((await run({q:'Find open source Rust compiler developers'})).query,'rust compiler archived:false fork:false')
 assert.equal((await run({q:'Find developers building open source LLM gateways'})).query,'llm gateway archived:false fork:false')
 console.log('PASS contributor verification, identity mismatch, account conflict, role labels, intent, malformed records, rate limits and budgets')
})().catch(e=>{console.error(e);process.exitCode=1})
