// Offline fixtures: the search index proposes URLs; only X can supply text.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const load=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const ScoutSocial=eval(load('scout-social.js')+'\n;ScoutSocial')
const {norm}=eval(load('scout-net.js')+'\n;OpenScout')
const {marketPost}=eval(load('scout-demopost.js')+'\n;ScoutDemoPost')
const handle='lane_ops',profile='https://x.com/'+handle,name='Mira Lane'
const id='1540000123456789012',url=profile+'/status/'+id
const source='https://interviews.example.org/operator'
const live=[{url:source,excerpt:name+' is the founder and CEO of OldMarket, a marketplace.'}]
const person={name,org:'Trade.com',social:{handle,url:profile,source},operator:{model:'business',aliases:['OldMarket'],live}}
const thread={title:'Thread by @'+handle+' on Thread Reader App',url:'https://threadreaderapp.com/thread/'+id+'.html',text:'Fake excerpt only, never present in an accepted result.'}
const previous='The @OldMarket update. Our marketplace closed 14 acquisitions.'
const answer=(s=previous,override={})=>({author_name:name,author_url:profile,url,html:'<blockquote><p>'+s+'</p><a href="'+url+'?ref_src=twsrc">Date</a></blockquote>',...override})
async function run({pages=[thread],response=answer(),updates={},market='cash'}={}){
 let reads=0
 const o={norm,exa:async(lane,q)=>{
  assert.equal(lane,'x')
  assert(q.includes('site:x.com/'+handle+'/status/'))
  assert(q.includes(person.org))
  return pages
 },tool:async (lane,label,read,fallback)=>{try{return await read()}catch(e){if(e.message==='429')return fallback;throw e}},
 get:async(u,options)=>{
  const endpoint=new URL(u)
  assert.equal(endpoint.origin+endpoint.pathname,'https://publish.x.com/oembed')
  assert.equal(options.redirect,'error')
  assert.equal(endpoint.searchParams.get('url'),'https://twitter.com/'+handle+'/status/'+id)
  reads++
  if(typeof response==='number')throw Error(String(response))
  return {status:200,json:async()=>response}
 }}
 const result=await marketPost(o,{...person,...updates},market)
 assert(reads<=1)
 return result
}
;(async()=>{
 const valid=await run()
 assert.equal(valid.url,url)
 assert.equal(valid.excerpt,previous)
 assert((await run({response:answer('At Trade.com we helped bring sellers to our marketplace.')})).url===url)
 assert((await run({response:answer('The @trade marketplace is growing.')})).url===url)
 const mirror={title:name+' (@'+handle+')',url:'https://mirrors.example.org/'+handle+'/status/'+id}
 const linked={title:'Article',url:source,text:'See '+url}
 assert.equal((await run({pages:[mirror]})).url,url)
 assert.equal((await run({pages:[linked,thread,mirror]})).url,url)
 for(const response of [
  404,429,answer(previous,{author_name:'Mira Young'}),answer(previous,{author_url:'https://x.com/someone'}),
  answer(previous,{url:url+'1'}),answer(previous,{html:'<p>'+previous+'</p>'}),
  answer('Our Trade.com team picnic photos.'),answer('The Trade.com.example.org marketplace is open.'),
  answer('We trade stocks in a marketplace.'),answer('We built a marketplace for AnotherOldMarket.'),
  answer('At @OldMarket we had a great time.'),answer('RT @OldMarket is our marketplace.'),
  answer('Our marketplace did well. '+'Another issue. '.repeat(32)+'The weather at @OldMarket.')
 ])assert.equal(await run({response}),undefined)
 for(const updates of [
  {confirmed:false},{eligible:false},{conflict:true},{accountConflict:true},{social:{handle,url:profile}},{operator:{live}},{operator:{aliases:['OldMarket'],live:[]}},
  {operator:{aliases:['OldMarket'],live:[{excerpt:name+' interviews the CEO of OldMarket.'}]}},
  {operator:{aliases:['OldMarket'],live:[{excerpt:'Another Author is the founder of OldMarket.'}]}}
 ])assert.equal(await run({updates}),undefined)
 assert.equal(await run({pages:[{...thread,title:'Thread by @lane_ops2'}]}),undefined)
 assert.equal(await run({pages:[{...mirror,title:'Not named'}]}),undefined)
 assert.equal(await run({market:'crypto'}),undefined)
 console.log('PASS prior brands with current evidence, public status hints, official author/ID and market checks, 404s and conflicts')
})().catch(e=>{console.error(e);process.exitCode=1})
