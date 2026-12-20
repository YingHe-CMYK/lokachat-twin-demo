// Fully offline. A fictional interview can nominate a post but cannot supply its text.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..','scout-'+f+'.js'),'utf8')
const ScoutSocial=eval(read('social')+'\n;ScoutSocial')
const {norm,valid}=eval(read('net')+'\n;OpenScout')
const {marketPost,verify,discover}=eval(read('demopost')+'\n;ScoutDemoPost')
const name='Nia Vale',org='PlumHarbor',handle='nia_vale_demo',profile='https://x.com/'+handle
const source='https://interview.example.org/guest',other='https://stories.example.org/launch'
const url=i=>profile+'/status/'+(1700000123456789000n+BigInt(i))
const body='At PlumHarbor we checked funds for every buyer.'
const article={page:{url:other,title:'Founder profile',text:'Unverified claim. [Post]('+url(1)+'?s=20)'}}
const guest={url:source,body:'See <a href="'+url(1).replace('x.com','twitter.com').replaceAll('/','&#x2f;')+'">tweet</a>.'}
const social={handle,url:profile,source}
const person={name,org,confirmed:true,eligible:true,social,operator:{model:'business'},proof:{url:source}}
const reply=(u,s=body)=>({author_name:name,author_url:profile,url:u,html:'<blockquote><p>'+s+'</p><a href="'+u+'?ref_src=abc">Date</a></blockquote>'})
function api({response=reply,indexed}={}){
 const calls=[],queries=[]
 const o={norm,valid,signal:new AbortController().signal,
  tool:async(l,label,f,empty)=>{try{return await f()}catch(e){if(e.message==='429')return empty;throw e}},
  get:async(u,options)=>{
   const endpoint=new URL(u)
   assert.equal(endpoint.origin+endpoint.pathname,'https://publish.x.com/oembed')
   assert.equal(options.redirect,'error')
   const link=endpoint.searchParams.get('url').replace('twitter.com/','x.com/')
   assert(link.startsWith(profile+'/status/'))
   calls.push(link)
   const result=response(link)
   if(typeof result==='number')throw Error(String(result))
   return {status:200,json:async()=>result}
  }}
 if(indexed)o.exa=async(l,q)=>{queries.push(q);return indexed}
 return {o,calls,queries}
}
async function run({rows=[article],updates={},index=true,hints,...rest}={}){
 const a=api(rest)
 const result=await marketPost(a.o,{...person,...updates},'cash',rows,{index,hints})
 return {...a,result}
}
;(async()=>{
 for(const row of [article,guest,{url:source,intro:'原帖：'+url(1)+'。'},{url:source,excerpt:'('+url(1)+')'}]){
  const {result,calls,queries}=await run({rows:[row,row],indexed:[]})
  assert.equal(result.url,url(1))
  assert.equal(result.excerpt,body)
  assert.equal(result.source,row.page?.url||source)
  assert.deepEqual(calls,[url(1)])
  assert.deepEqual(queries,[])
 }
 assert.equal((await run({rows:[],updates:{operator:{live:[guest]}}})).result.url,url(1))
 assert.equal((await run({rows:[],updates:{operator:{socialProof:[guest]}}})).result.url,url(1))
 assert.equal((await run({rows:[guest]})).result.url,url(1))
 assert.deepEqual((await run({rows:[],index:false,indexed:[{url:url(1)}]})).queries,[])
 const id=url(2).split('/').pop()
 const hint={source:'https://threadreaderapp.com/thread/'+id,handle,id,excerpt:'Never use cached text.'}
 const hinted=await run({rows:[],index:false,hints:[hint,hint]})
 assert.deepEqual(hinted.calls,[url(2)])
 assert.equal(hinted.result.url,url(2))
 assert.equal(hinted.result.source,undefined)
 assert.equal(hinted.result.excerpt,body)
 const ordered={hints:[hint],indexed:[{url:url(3)}]}
 assert.deepEqual((await run(ordered)).calls,[url(1)])
 const second=await run({...ordered,response:u=>u===url(1)?404:reply(u)})
 assert.deepEqual(second.calls,[url(1),url(2)])
 assert.deepEqual(second.queries,[])
 assert.equal(second.result.url,url(2))
 const third=await run({...ordered,response:u=>u===url(3)?reply(u):404})
 assert.deepEqual(third.calls,[url(1),url(2),url(3)])
 assert.equal(third.queries.length,1)
 assert.equal(third.result.url,url(3))
 const stored={rows:[],index:false,hints:[hint]}
 for(const source of [hint.source+'/',hint.source+'.html',hint.source+'?x=1',hint.source+'#a',hint.source+'0',
  hint.source.replace('https:','http:'),hint.source.replace('.com/','.com.evil.org/'),hint.source.replace('https://','https://name@')]){
  assert.deepEqual((await run({...stored,hints:[{...hint,source}]})).calls,[])
 }
 for(const change of [{id:Number(id)},{id:id+'1'},{handle:'other'},{handle:'@'+handle},{handle:handle+'x'}]){
  assert.deepEqual((await run({...stored,hints:[{...hint,...change}]})).calls,[])
 }
 for(const updates of [{confirmed:undefined},{accountConflict:true},{social:null}]){
  assert.deepEqual((await run({...stored,updates})).calls,[])
 }
 for(const response of [()=>404,()=>429,u=>({...reply(u),author_name:'Another Author'}),u=>({...reply(u),author_url:profile+'2'}),
  u=>({...reply(u),url:url(3)}),u=>reply(u,'Our PlumHarbor picnic was a lot of fun.')]){
  assert.equal((await run({...stored,response})).result,undefined)
 }
 const fallback=await run({indexed:[{url:url(1)},{url:url(2)}],response:u=>u===url(1)?404:reply(u)})
 assert.deepEqual(fallback.calls,[url(1),url(2)])
 assert.equal(fallback.result.url,url(2))
 assert.equal(fallback.queries.length,1)
 const limited=await run({indexed:[{url:url(2)}],response:()=>429})
 assert.equal(limited.result,undefined)
 assert.deepEqual(limited.queries,[])
 const capped=await run({rows:[{url:source,text:[1,2,3,4,5].map(url).join(' ')}],response:()=>404,indexed:[{url:url(6)}]})
 assert.deepEqual(capped.calls,[url(1),url(2),url(3)])
 assert.deepEqual(capped.queries,[])
 for(const text of [profile,url(1)+'/photo/1',url(1).replace(handle,'another'),url(1).replace('x.com','x.com.fake.org'),'https://other.example.org/'+url(1)]){
  assert.deepEqual((await run({rows:[{url:source,text}]})).calls,[])
 }
 for(const updates of [{accountConflict:true},{confirmed:false},{supported:false},{social:null},{social:{...social,source:profile}},{social:{...social,source:'https://threadreaderapp.com/thread/1'}},{org:handle}]){
  assert.deepEqual((await run({updates})).calls,[])
 }
 for(const response of [
  u=>({...reply(u),author_name:'Nia Carter'}),u=>({...reply(u),author_url:'https://x.com/other'}),
  u=>({...reply(u),url:url(2)}),u=>({...reply(u),html:'<p><a href="'+u+'">'+body+'</a></p><a href="'+url(2)+'">Date</a>'}),
  u=>reply(u,'We matched buyers at another company.'),u=>reply(u,'PlumHarbor never registered buyers.'),
  u=>reply(u,'PlumHarbor picnic. A different firm attracts buyers.'),u=>reply(u,'PlumHarbor greets @buyers.'),
  u=>reply(u,'We facilitate acquisitions at https://PlumHarbor.org/'),u=>reply(u,'PlumHarbor https://example.org/marketplace')
 ])assert.equal((await run({response})).result,undefined)
 // The general original-post checker must also guard against reassigned names.
 for(const author_name of [name,'Nia Carter','']){
  const demo='I built a demo running an LLM offline on my phone.'
  const {o}=api({response:u=>({...reply(u,demo),author_name})})
  const x={...person,evidence:[article.page]}
  await verify(o,{topic:'Find an X developer who posted an original demo running an LLM offline on a phone.',dimensionKeys:['LLM']},[x])
  assert.equal(x.demoPost?.url,author_name===name?url(1):undefined)
 }
 const bio={url:source,title:name,text:'Indie game creator '+profile}
 async function leads(...pages){
  const {o}=api({response:u=>reply(u,'I made pixel art for my indie game pic.twitter.com/EXAMPLE')})
  o.b={topic:'Find an indie game creator sharing pixel art from their own game on X.'}
  const brief={ctx:{requireDemoPost:true,dimensionKeys:['pixel art']},taskOK:()=>true,roleOK:()=>true,placeOK:()=>true}
  return discover(o,brief,[{url:url(1)},...pages],()=>true)
 }
 assert.equal((await leads(bio)).length,1)
 assert.equal((await leads({...bio,title:'Interview',text:name+' on Twitter: '+profile})).length,1)
 for(const p of [{title:'A'+name},{title:name+'r'},{title:name+'-Chen'},{text:'Host Lou Rose on X: '+profile},
  {text:'Guest: '+profile},{text:'https://proxy.example.org/'+profile},{url:'https://threadreaderapp.com/thread/1'}]){
  assert.equal((await leads({...bio,...p})).length,0)
 }
 assert.equal((await leads(bio,{...bio,url:other,text:'Twitter: https://x.com/other'})).length,0)
 console.log('PASS linked originals, strict thread hints, independent identity, official permalink, topic, limits and fallback')
})().catch(e=>{console.error(e);process.exitCode=1})
