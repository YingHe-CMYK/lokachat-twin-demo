const assert=require('node:assert/strict'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const check=eval(read('scout-social.js')+'\n;'+read('scout-demopost.js')+'\n;ScoutDemoPost')
const q='Find an X developer who posted an original demo running a language model locally on their phone.'
const other='想找一位在推特上发布过手机离线运行大模型演示的开发者，给我原帖。'
const profile='https://x.com/dev_example',id='1800000123456789012',url=profile+'/status/'+id
const body='I built this app! Demo running a local LLM offline on my phone.'
const candidate={confirmed:true,supported:true,proof:{url:'https://example.org/work'},social:{handle:'dev_example',url:profile,source:'https://example.org/profile'}}
const html=(t,link=url)=>'<blockquote><p lang="en">'+t+'</p> <a href="'+link+'">June</a></blockquote>'
const api={url,author_url:profile,html:html(body)}
async function run({query=q,replace={},record={url},result=api,ctx={}}={}){
 const x={...candidate,...replace}
 const o={b:{topic:query},tool:async(l,n,fn,f)=>{try{return await fn()}catch(e){if(e.message==='429')return f;throw e}},
  get:async u=>{
   assert.equal(new URL(u).hostname,'publish.twitter.com')
   if(!result)throw Error('429')
   return {json:async()=>result}
  },exa:async()=>[record]}
 await check.verify(o,{dimensionKeys:['LLM'],...ctx},[x])
 return x
}
;(async()=>{
 const query='Find someone who shares pixel art from their own indie game on X'
 const original='I made pixel art for my indie game pic.twitter.com/example'
 assert(check.required(query))
 assert((await run({query,result:{...api,html:html(original)}})).demoPost)
 for(const v of [original.replace('my','another'),original.replace('pixel art','music'),original.split(' pic.')[0]])assert(!(await run({query,result:{...api,html:html(v)}})).demoPost)
 for(const query of [q,other]){
  assert(check.required(query))
  const x=await run({query})
  assert.equal(x.demoPost.url,url);assert.equal(x.evidence.length,1);assert.equal(x.demoPost.excerpt,body)
 }
 assert(!check.required('Find an X developer working on mobile apps.'))
 assert(!check.required('No need for a demo post on X'))
 for(const record of [{url:profile},{url:url.replace('dev_example','wrong')},{url:url.replace('x.com','mirror.test')},{url:url+'/photo/1'}]){
  assert.equal((await run({record})).demoPost,undefined)
 }
 for(const replace of [{accountConflict:true},{social:null},{social:{...candidate.social,source:''}},{confirmed:false}]){
  assert.equal((await run({replace})).demoPost,undefined)
 }
 for(const t of ['I saw a demo running an LLM locally on my iPhone.',body.replace('offline','via an API'),body.replace('phone','desktop'),body.replace('LLM','game'),body.replace('Demo','Video'),body+' RT @friend','Reposted '+body]){
  assert.equal((await run({result:{...api,html:html(t)}})).demoPost,undefined,t)
 }
 for(const result of [null,{...api,author_url:'https://x.com/wrong'},{...api,url:url+'0'},{...api,html:html(body,profile)},{...api,html:html(body)+html(body)}]){
  assert.equal((await run({result})).demoPost,undefined)
 }
 assert.equal((await run({ctx:{since:'2099-01-01'}})).demoPost,undefined)
 console.log('Original demo status binding, attribution, offline execution, subject and unavailable-provider checks passed.')
})().catch(e=>{console.error(e);process.exitCode=1})

const firsthand='Who has been posting firsthand accounts of running a community radio station on X?'
const focus={dimensionKeys:['community radio']}
assert(check.required(firsthand))
assert(check.relevant('I manage the community radio outlet and train our volunteers.',firsthand,focus))
for(const message of ['The community radio team is hiring.','I manage a studio. A friend runs the community radio station.','I hope to run a community radio station.','RT @someone I run a community radio station.'])
 assert(!check.relevant(message,firsthand,focus))
