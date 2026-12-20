// Reproduce the Pages search with isolated public-API fixtures. Only the
// independent biography and platform author/ID/text can qualify a post.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const context=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),context,{filename:file})
 if(file==='scout-net.js')break
}
const [I,O,P,X]=vm.runInContext('[ScoutIntent,OpenScout,ScoutPosts,ScoutDemoPost]',context)
const name='Nia Vale',h='nia_research',account='https://x.com/'+h
const verified='https://www.wikidata.org/wiki/Q90909#P2002'
const profile={name,confirmed:true,supported:true,social:{handle:h,url:account,source:verified}}
const link=(days,offset=0)=>account+'/status/'+((BigInt(Date.now()-days*86400000-120000-1288834974657)<<22n)+BigInt(offset))
const url=link(2),article='https://interviews.example.org/guest'
const request="Find Nia Vale's X post about AI in the last 30 days."
const body='My notes about open AI systems.'
const response=(u,content=body,patch={})=>({author_name:name,author_url:account,url:u,html:'<p>'+content+'</p><a href="'+u+'?ref_src=tw">date</a>',...patch})
const fact=value=>({mainsnak:{datavalue:{value}}})
const hit=u=>({objectID:'14',url:u,title:'Illustrative discussion'})
let count=0
function same(a,b,msg){assert.equal(a,b,msg);count++}
function load({posts=[url],answer=u=>response(u),accounts=[h],searchRows=[]}={}){
 const reads=[],lookups=[],unexpected=[]
 const query=async(value,options={})=>{
  const target=new URL(value)
  if(target.hostname==='publish.x.com'){
   const u=target.searchParams.get('url')?.replace('twitter.com/','x.com/')
   reads.push(u)
   same(options.redirect,'error')
   same(target.pathname,'/oembed')
   const result=answer(u)
   if(typeof result==='number')throw Error(String(result))
   return {ok:true,status:200,json:async()=>result}
  }
  if(target.hostname==='hn.algolia.com'){
   lookups.push(target.searchParams.get('query'))
   return {ok:true,json:async()=>({hits:posts.map(hit)})}
  }
  if(target.hostname==='www.wikidata.org'){
   const item={id:'Q90909',labels:{en:{value:name}},descriptions:{en:{value:'Technical writer'}},
    sitelinks:{enwiki:{title:name}},claims:{P31:[fact({id:'Q5'})],P2002:accounts.map(fact)}}
   const data=target.searchParams.get('action')==='wbsearchentities'?{search:[{id:item.id,label:name}]}:{entities:{Q90909:item}}
   return {ok:true,json:async()=>data}
  }
  if(target.hostname==='en.wikipedia.org'){
   const page={title:name,pageprops:{wikibase_item:'Q90909'},extract:name+' is a technical writer.'}
   return {ok:true,json:async()=>({query:{pages:[page]}})}
  }
  if(target.hostname==='api.github.com')return {ok:true,json:async()=>({items:[]})}
  unexpected.push(value)
  throw Error('Unexpected origin')
 }
 const tool=async(l,n,fn,fallback)=>{try{return await fn()}catch(e){if(e.message==='429')return fallback;throw e}}
 const o={b:{topic:request},norm:O.norm,valid:O.valid,signal:new AbortController().signal,tool,get:query,exa:async()=>searchRows}
 return {o,reads,lookups,unexpected}
}
async function check(options={},pages=[{url}],patch={},q=request){
 const t=load(options),x={...profile,...patch}
 const plan=I.portrait(q,{},O.norm,O.terms)
 plan.ctx.since=P.period(q)
 t.o.b.topic=q
 const posts=await P.verify(t.o,plan,x,pages)
 same(t.unexpected.length,0)
 assert(t.reads.length<=3)
 return {...t,posts}
}
async function search(options={},q=request){
 const t=load(options)
 context.fetch=(value,opts)=>{
  if(value.startsWith('https://mcp.exa.ai/')||value.startsWith('https://lokachat-scout-research.'))return Promise.resolve({ok:false,status:429})
  return t.o.get(value,opts)
 }
 const data=await O.create(q,t.o.signal,()=>{})
 same(t.unexpected.length,0,t.unexpected.join(','))
 return {...t,data}
}
async function main(){
 const now=new Date('2026-03-31')
 for(const [q,date] of [
   ['Find users who posted on X in the past month.','2026-02-28'],
   ['找最近两周在推特发过作品的设计师','2026-03-17'],
   ['Which founder posted on X in the last 3 weeks?','2026-03-10'],
   ['最近半年在 X 分享教程的设计师','2025-09-30'],
   ['Who shared tips on X in the last 30 days?','2026-03-01'],
   ['Find founders who posted on X last year.',''],
   ['Find an X user in the past 20 days.',''],
   ['We saw this on X within the last 30 days. Find a developer.',''],
   ['Find an engineer. No need for an X post in the past month.','']
 ])same(P.period(q,now),date,q)
 same(P.requested('I saw this in a post on X. Find its creator.'),false)
 same(P.requested('Who posted on X about API monitoring?'),true)
 const facet=q=>Array.from(I.portrait(q,{},O.norm,O.terms).ctx.dimensions).join(',')
 same(facet('Which developers have shared insights on FastAPI in a post on X within the last 14 days?'),'fastapi')
 same(facet('找近一周在 X 上发布过语音识别教程的工程师'),'语音识别教程')
 const ok=await check({},[{url:article,text:'Untrusted story. [Original]('+url+'?s=20)'}])
 same(ok.posts[0].url,url)
 same(ok.posts[0].excerpt,body)
 same(ok.lookups.length,0)
 same(ok.reads.length,1)
 const fake={url,text:'Published Date: '+new Date().toISOString().slice(0,10)+' Text: '+body}
 for(const answer of [
  ()=>404,()=>429,u=>response(u,'Travel tips.'),u=>response(u,'https://example.org/AI'),
  u=>response(u,'RT @guest: '+body),u=>response(u,'quoted an article.',{author_url:account+'2'}),
  u=>response(u,body,{author_name:'Nina Vale'}),u=>response(u,body,{author_url:account+'2'}),
  u=>response(u,body,{url:u+'1'}),u=>response(u,body,{html:'<p>'+body+'</p><a href="'+u+'1">Other</a>'})
 ])same((await check({answer},[fake])).posts.length,0)
 for(const person of [{conflict:true},{accountConflict:true},{confirmed:false},{supported:false},{social:{...profile.social,source:account}}]){
  const t=await check({},[fake],person)
  same(t.reads.length,0)
  same(t.posts.length,0)
 }
 for(const old of [link(35),link(-1),url.replace(h,h+'2'),url.replace('x.com','x.com.example.org'),url.replace('/status/','/article/'),account]){
  const t=await check({posts:[old]},[{...fake,url:old}])
  same(t.reads.length,0,old)
  same(t.posts.length,0)
 }
 for(const [topic,post,valid] of [
   ['AI agents','Working on AI.',false],['AI agents','Working on AI agents.',true],
   ['ultraviolet astronomy','I am a writer.',false],['ultraviolet astronomy','Ultraviolet astronomy notes.',true],
   ['medical imaging','Traffic data only.',false]
 ]){
  const t=await check({answer:u=>response(u,post)},[{url}],{},request.replace('AI',topic))
  same(!!t.posts.length,valid,topic)
 }
 same((await check({posts:[]},[{url}],{},request.replace('X post','two X posts'))).posts.length,0)
 same((await check({},[{url}],{},request.replace(' in the last 30 days',''))).posts[0]?.url,url)
 const pair=link(4),multi=request.replace('X post','two original posts on X')
 same((await check({posts:[]},[{url},{url:pair}],{},multi)).posts.length,0,'repeated content')
 const two=await check({answer:u=>response(u,u===pair?'Another AI project.':body)},[{url},{url:pair}],{},multi)
 same(two.posts.length,2)
 const a=await search()
 same(a.data.reason,'ok',JSON.stringify(a.data.log))
 const chosen=a.data.candidates.find(x=>x.confirmed)
 same(chosen.name,name)
 same(chosen.recentPost?.url,url)
 same(chosen.recentPost?.excerpt,body)
 same(a.reads.length,1,'canonical URL read once')
 same(a.lookups[0],h+' status')
 for(const options of [{answer:u=>response(u,'Recipes only.')},{posts:[link(32)]},{accounts:[h,'other']},{answer:u=>response(u,body,{author_name:'New Owner'})}]){
  const t=await search(options)
  same(t.data.stats.confirmed,0)
 }
 // Without a general web index, public discussion links are also candidates
 // for marketplace posts. The same role and topic checks still apply.
 const market={...profile,org:'PlumHarbor',operator:{model:'business'}}
 const marketCheck=async(posts,content)=>{
  const t=load({posts,answer:u=>response(u,content)})
  const proof=await X.marketPost(t.o,market,'cash',[],{since:P.period(request),index:false,taskOK:s=>s.includes('recruited buyers')})
  return {proof,...t}
 }
 const original='At PlumHarbor we recruited buyers for our marketplace.'
 same((await marketCheck([url],original)).proof?.url,url)
 same((await marketCheck([link(40)],original)).reads.length,0)
 same((await marketCheck([url],original.replace('recruited buyers','met sellers'))).proof,undefined)
 console.log('PASS '+count+' checks including full search with web-index limits, recent and undated X originals, identity and stale-post controls')
}
main().catch(e=>{console.error(e);process.exitCode=1})
