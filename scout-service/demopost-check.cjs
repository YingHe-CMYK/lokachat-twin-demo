const assert=require('node:assert/strict'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const check=eval(read('scout-social.js')+'\n;'+read('scout-demopost.js')+'\n;ScoutDemoPost')
const authorQuery='谁在 X 上分享过自己用一个框架做的客户端？'
assert(check.required(authorQuery))
assert(check.relevant('I built this client in the browser.',authorQuery,{dimensionKeys:['client']}))
assert(!check.relevant('My friend built this client.',authorQuery,{dimensionKeys:['client']}))
assert(!check.relevant('I built this dashboard.',authorQuery,{dimensionKeys:['client']}))
const q='Find an X developer who posted an original demo running a language model locally on their phone.'
const other='想找一位在推特上发布过手机离线运行大模型演示的开发者，给我原帖。'
const profile='https://x.com/dev_example',id='1800000123456789012',url=profile+'/status/'+id
const body='I built this app! Demo running a local LLM offline on my phone.'
const candidate={confirmed:true,supported:true,proof:{url:'https://example.org/work'},social:{handle:'dev_example',url:profile,source:'https://example.org/profile'}}
const html=(t,link=url)=>'<blockquote><p lang="en">'+t+'</p> <a href="'+link+'">June</a></blockquote>'
const api={url,author_url:profile,html:html(body)}
async function run({query=q,replace={},record={url},result=api,ctx={},records=[record]}={}){
 const x={...candidate,...replace}
 const o={b:{topic:query},tool:async(l,n,fn,f)=>{try{return await fn()}catch(e){if(e.message==='429')return f;throw e}},
  get:async (u,options,timeout)=>{
   const endpoint=new URL(u)
   assert.equal(endpoint.origin+endpoint.pathname,'https://publish.x.com/oembed')
   assert.equal(options.redirect,'error')
   assert.equal(timeout,3400)
   assert.equal(endpoint.searchParams.get('hide_thread'),'true')
   assert.equal(endpoint.searchParams.get('omit_script'),'true')
   const post=endpoint.searchParams.get('url')
   assert(post.startsWith('https://twitter.com/dev_example/status/'))
   if(!result)throw Error('429')
   if(typeof result==='function')return result(post.replace('twitter.com','x.com'))
   return {json:async()=>result}
  },exa:async()=>records}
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
 assert.equal((await run({result:()=>{throw Error('404')}})).demoPost,undefined)
 assert.equal((await run({result:()=>({status:404,json(){throw Error('404 HTML was parsed')}})})).demoPost,undefined)
 await processChecks()
 await discoveryChecks()
 console.log('Original X status, direct oEmbed, attribution, topic, firsthand process and multi-date checks passed.')
})().catch(e=>{console.error(e);process.exitCode=1})

const firsthand='Who has been posting firsthand accounts of running a community radio station on X?'
const focus={dimensionKeys:['community radio']}
assert(check.required(firsthand))
assert(check.relevant('I manage the community radio outlet and train our volunteers.',firsthand,focus))
for(const message of ['The community radio team is hiring.','I manage a studio. A friend runs the community radio station.','I hope to run a community radio station.','RT @someone I run a community radio station.'])
 assert(!check.relevant(message,firsthand,focus))

async function processChecks(){
 const request='Can you find someone on X who regularly shows how they restore old furniture, including the mistakes they make along the way?'
 const zh='找一位在 X 上经常分享自己翻新旧家具过程的作者，包括失误和返工。'
 const one='Who personally shares their furniture restoration process on Twitter?'
 const scenes='Find a creator sharing behind-the-scenes posts about their pottery on X.'
 const ctx={dimensionKeys:['furniture restoration','mistakes','process']}
 const first='I restored this antique chair. First I stripped the old finish.'
 const second='I refinished a vintage dresser. I made a mistake and had to sand it again.'
 for(const q of [request,zh,one,scenes,'在推特上分享自己拍摄幕后花絮的摄影师','Who on X documents how they restore vintage clocks?'])assert(check.required(q),q)
 for(const q of ['Find a furniture restorer with an X account.','Find a pottery instructor who shares their process.','Find a maker on X who shares their process, no need for a post.','Find a creator with an X profile for my hiring process.'])assert(!check.required(q),q)
 assert(check.relevant('Behind the scenes of my pottery: I glazed the pottery twice.',scenes,{dimensionKeys:['pottery']}))
 assert(!check.relevant('Behind the scenes of a pottery class I watched.',scenes,{dimensionKeys:['pottery']}))
 for(const text of ['She restored an antique desk. First I watched.','I restored an antique chair.','I restored a vintage clock. First I stripped the paint.','I restored a new chair. First I sanded it.','I restored an old car. Someone else stripped an antique chair.','RT @maker '+first,'I plan to restore an old chair. First I need tools.'])assert(!check.relevant(text,request,ctx),text)
 const later=profile+'/status/'+(BigInt(id)+(86400000n<<22n)),sameDay=profile+'/status/'+(BigInt(id)+1n)
 const make=(values,opts={})=>run({query:request,ctx,records:values.map(([url])=>({url})),result:post=>{
  const [,body,author=profile]=values.find(([u])=>u===post)
  return {json:async()=>({url:post,html:html(body,post+'?ref_src=twsrc%5Etfw'),author_url:author})}
 },...opts})
 const a=[url,first],b=[later,second]
 assert.equal((await make([a],{query:one})).demoPost.url,url)
 for(const pair of [[b],[a,a],[a,[sameDay,second]],[a,[later,first]],[a,[later,'I restored an antique table. First I stripped the paint.']],[a,[later,second,'https://x.com/wrong']],[a,[later,'I watched a friend refinish an old desk and make a mistake.']]]){
  assert.equal((await make(pair,{replace:{demoPost:{url}}})).demoPost,undefined)
 }
 const valid=await make([a,b],{replace:{all:[{url}]}})
 assert.equal(valid.demoPost.url,later)
 assert.deepEqual(valid.evidence.map(v=>v.url).sort(),[url,later].sort())
 assert(!check.required('Who posts on X about process automation?'))
 assert(!check.required('Who shares their studio process on X? No need for original posts.'))
 assert.equal((await make([a,b],{query:request.replace('regularly','weekly')})).demoPost,undefined)
 assert.equal((await make([a,b],{query:request+' Give me three original posts.'})).demoPost,undefined)
 assert.equal((await make([a,[later,'I restored a vintage dresser. First I stripped it. No mistakes.']])).demoPost,undefined)
 assert.equal((await make([[url,second+' pic.twitter.com/a'],[later,second+' pic.twitter.com/b']])).demoPost,undefined)
 const third=profile+'/status/'+(BigInt(id)+(172800000n<<22n))
 assert.equal((await make([a,b,[third,'I restored an antique table. First I sanded it.']],{query:request+' Give me three original posts.'})).evidence.length,3)
 const chinese=await make([[url,'我亲自修复了一把老木椅，第一步先打磨。'],[later,'我翻新了旧家具，中途失误只好返工。']],{query:zh})
 assert.equal(chinese.evidence.length,2)
}

async function discoveryChecks(){
 const {intent,net}=eval(['social','demopost','intent','net'].map(x=>read('scout-'+x+'.js')).join('\n;')+'\n;({intent:ScoutIntent,net:OpenScout})')
 const goals=intent.portrait('Who shared firsthand accounts of building map tiles on X?',{},net.norm,net.terms)
 assert.deepEqual(goals.ctx.dimensionKeys,['map','tile'])
 assert(check.relevant('I built map tiles for schools.',goals.ctx.core,goals.ctx))
 assert(!check.relevant('I built a sitemap and tile flooring.',goals.ctx.core,goals.ctx))
 assert(!check.relevant('See this map tile tutorial.',goals.ctx.core,goals.ctx))
 assert(!check.relevant('',goals.ctx.core,goals.ctx))
 const topic='Who regularly shares firsthand accounts of building interactive maps on X?'
 const q='Who shared firsthand accounts of building interactive maps on X?'
 const name='Alex Chandler'
 const second=profile+'/status/'+(BigInt(id)+(86400000n<<22n))
 const line='I built interactive maps of the harbor entrance.'
 const later='I built interactive maps of flood boundaries.'
 const ref={url:'https://example.org/worklog',title:'Project log',text:'Updates ('+url+'?s=20), then '+second+' .'}
 async function inspect({pages=[],request=topic,drop=false,identity='dev',otherName=false,embed=second,knownHandle='',since='',empty=false}={}){
  const calls=[],posts=[],brief={ctx:{requireDemoPost:true,handle:knownHandle,dimensionKeys:['interactive maps'],since},roleOK:()=>true,placeOK:()=>true,taskOK:t=>t.includes('interactive maps')}
  const o={b:{topic:request},signal:new AbortController().signal,norm:v=>v.toLowerCase(),host:u=>new URL(u).hostname,
   tool:async(l,n,f)=>f(),get:async(u,opts)=>{
    assert.equal(opts.redirect,'error')
    const addr=new URL(u)
    calls.push(addr)
    const list=data=>({json:async()=>data})
    if(addr.hostname==='hn.algolia.com'&&addr.pathname==='/api/v1/search'){
     const term=addr.searchParams.get('query')
     assert(term.includes('interactive maps'))
     assert(!term.includes(name))
     const more=term.includes('dev_example')
     const x=more?embed:url
     return list({hits:empty||more&&drop?[]:[
      {objectID:'77',author:'contributor',title:'Show HN: my project',story_text:'<a href="'+x.replaceAll('/','&#x2F;')+'">'+x+'</a>'},
      {objectID:'78',author:'contributor',title:'repost',url:x},
      {objectID:'79',author:'nope',title:'invalid',comment_text:'https://mirror.example/'+x+' '+x+'/photo/1'}
     ]})
    }
    if(addr.hostname==='hn.algolia.com'&&addr.pathname==='/api/v1/users/contributor'){
     return list({username:'contributor',about:(identity==='hn'?name:'')+' <p>'+profile})
    }
    if(addr.hostname==='dev.to'){
     assert.equal(addr.searchParams.get('url'),'dev_example')
     return list({name:identity==='dev'?name:'Different Person',username:'dev_example',twitter_username:identity==='conflict'?'other':'dev_example'})
    }
    assert.equal(addr.hostname,'publish.x.com')
    const x=addr.searchParams.get('url').replace('twitter.com/','x.com/')
    posts.push(x)
    assert([url,second].includes(x))
    return list({author_name:otherName&&x===second?'Another Author':name,author_url:profile,url:x,html:html(x===url?line:later,x)})
   }}
  const rows=await check.discover(o,brief,pages,()=>true)
  const accepted=rows.map(x=>({...x,confirmed:true,social:x.xAccount,proof:x.xEvidence,evidence:[x.xRecord,...x.xRecords]}))
  await check.verify(o,brief.ctx,accepted)
  return {calls,posts,rows,accepted,stats:brief.ctx.originalScan}
 }
 const result=await inspect()
 assert.deepEqual(result.posts,[url,second])
 assert.equal(result.rows.length,1)
 assert.equal(result.rows[0].xAccount.source,'https://dev.to/dev_example')
 assert.equal(result.stats.read,2)
 assert.equal(result.stats.discussion,2)
 assert.deepEqual(result.stats.sources,['https://news.ycombinator.com/item?id=77'])
 assert([url,second].includes(result.accepted[0].demoPost.url))
 assert.deepEqual(result.accepted[0].evidence.filter(p=>p.url.includes('/status/')).map(p=>p.url).sort(),[url,second].sort())
 const fromLog=await inspect({pages:[ref]})
 assert.equal(fromLog.stats.embedded,2)
 assert(!fromLog.calls.some(u=>u.pathname==='/api/v1/search'))
 assert(fromLog.accepted[0].demoPost)
 const hn=await inspect({identity:'hn'})
 assert.equal(hn.rows[0].xAccount.source,'https://news.ycombinator.com/user?id=contributor')
 assert.equal((await inspect({drop:true})).accepted[0].demoPost,undefined)
 for(const opts of [{identity:'conflict'},{identity:'missing'},{otherName:true},{knownHandle:'other'},{since:'2099-01-01'},{empty:true}]){
  assert.equal((await inspect(opts)).rows.length,0)
 }
 const bad=await inspect({request:q,pages:[{...ref,text:'See '+url+'/photo/1 and https://blog.example/'+url}],empty:true})
 assert.equal(bad.posts.length,0)
}
