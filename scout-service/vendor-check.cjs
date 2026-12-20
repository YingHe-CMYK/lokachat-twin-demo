'use strict'
const assert=require('node:assert/strict')
const {test,after}=require('node:test')
const live=globalThis.fetch,cache=globalThis.caches
after(()=>{globalThis.fetch=live;globalThis.caches=cache})
const id='Q123456789',site='https://www.orbitdesk.app'
const wikidata='https://www.wikidata.org/wiki/Special:EntityData/'+id+'.json'
const claim=value=>({mainsnak:{datavalue:{value}}})
const base={id,type:'item',labels:{en:{value:'OrbitDesk'}},sitelinks:{enwiki:{title:'OrbitDesk (software)'}},
 claims:{P31:[claim({id:'Q4830453'})],P856:[claim(site)]}}
const credit='OrbitDesk was founded by Alice Sample in 2020.'
const post='/press/orbitdesk-launches-new-feature'
const docs={
 '/robots.txt':'User-agent: *\nDisallow: /*.pdf$\nDisallow: /team\nUser-agent: AnotherBot\nDisallow: /',
 '/':'<a href="/team">Team</a><a href="https://www.orbitdesk.app/about">About</a><a class="nav" href="/press">Press</a>',
 '/about':'Jane North, CEO of OrbitDesk. Before joining OrbitDesk, Jane founded Another Company.',
 '/press':'<meta name="robots" content="noindex"><p>'+credit+'</p><a href="'+post+'">New features</a>',
 [post]:'<p>“Here is our new release,” said Anne Oliver, co-founder and CEO of OrbitDesk.</p>'
}
async function run({input={entityId:id},row=base,pages=docs,headers={},saved}={}){
 const {vendor}=await import('./vendor.mjs')
 const urls=[]
 globalThis.caches=saved&&{default:saved}
 globalThis.fetch=async(url,opts)=>{
  urls.push(url)
  if(opts.redirect!=='manual'||!opts.signal)throw Error('unbounded or follows redirects')
  if(url===wikidata)return new Response(JSON.stringify({entities:{[id]:row}}),{headers:{'content-type':'application/json; charset=utf-8'}})
  if(!url.startsWith(site+'/'))throw Error('unexpected URL')
  const path=new URL(url).pathname
  const item=pages[path]
  if(item instanceof Response)return item
  if(item===undefined)return new Response('',{status:404})
  return new Response(item,{headers:{'content-type':path==='/robots.txt'?'text/plain':'text/html',...headers}})
 }
 const data=await vendor(input)
 return {data,urls}
}
test('Wikidata domain and public article, not CEO biography or noindex listing',async()=>{
 const {data,urls}=await run()
 assert.deepEqual(data,{entityId:id,org:'OrbitDesk',name:'Anne Oliver',role:'Founder',quote:'Anne Oliver, co-founder and CEO of OrbitDesk',source:site+post,site})
 assert.deepEqual(urls,[wikidata,site+'/robots.txt',site+'/',site+'/about',site+'/press',site+post])
})
test('strict ID-only input and exact non-person Wikidata identity',async()=>{
 for(const input of [null,{},[],{entityId:12},{entityId:'Q0'},{entityId:'Q01'},{entityId:'Q1.json?x'},{entityId:id,url:site}]){
  const {data,urls}=await run({input})
  assert.equal(data,null)
  assert.deepEqual(urls,[])
 }
 const withClaims=claims=>({...base,claims:{...base.claims,...claims}})
 const rejected=[{...base,id:'Q1'},{...base,type:'property'},{...base,sitelinks:{}},{...base,labels:{}},
  {...base,sitelinks:{enwiki:{title:'OrbitDesk (person)'}}},withClaims({P31:[]}),withClaims({P31:[claim({id:'Q5'})]}),
  withClaims({P31:[claim({id:'Q2737701'})]}),{...base,descriptions:{en:{value:'personal website'}}},
  withClaims({P576:[claim({time:'2020'})]}),withClaims({P856:[claim(site),claim('https://other.org')]}),
  withClaims({P856:[{...claim(site),qualifiers:{P582:[]}}]}),withClaims({P856:[{...claim(site),rank:'deprecated'}]})]
 for(const url of ['https://unknown.com','http://orbitdesk.com','https://orbitdesk.com@evil.com','https://orbitdesk.com:443',
  'https://cdn.orbitdesk.com','https://orbitdesk.com/profile','https://orbitdesk.com.company.io',
  'https://127.0.0.1','https://localhost','https://github.io','https://netlify.app','https://bit.ly','https://linkedin.com']){
  const row=withClaims({P856:[claim(url)]})
  rejected.push(row)
  const host=new URL(url).hostname.split('.')[0]
  if(host!=='unknown')rejected.push({...row,labels:{en:{value:host}},sitelinks:{enwiki:{title:host}}})
 }
 for(const row of rejected){
  const {data,urls}=await run({row})
  assert.equal(data,null)
  assert.deepEqual(urls,[wikidata])
 }
 const active=withClaims({P856:[claim(site),{...claim('https://old.com'),qualifiers:{P582:[]}}]})
 assert.equal((await run({row:active})).data?.entityId,id)
})
test('allow only explicitly credited creators and founders of the exact product',async()=>{
 for(const [text,role] of [[credit,'Founder'],['Alice Sample developed OrbitDesk.','Creator'],['OrbitDesk was created by Alice Sample.','Creator']]){
  const {data}=await run({pages:{'/':'<p>'+text+'</p>'}})
  assert.equal(data?.role,role)
  assert.equal(data?.name,'Alice Sample')
 }
 for(const text of ['Alice Sample, CEO of OrbitDesk.','Alice Sample, founder of OrbitDesk Capital.',
  'Alice Sample, former co-founder of OrbitDesk.','Before joining OrbitDesk, Alice Sample founded North Labs.',
  'OrbitDesk was developed by North Labs.','OrbitDesk was founded by Alice Sample, who left in 2019.',
  '<script>'+credit+'</script><blockquote>'+credit+'</blockquote>']){
  assert.equal((await run({pages:{'/':text}})).data,null,text)
 }
})
test('honor disallows, noindex, nosnippet, nofollow, redirects and size limits',async()=>{
 for(const rules of ['Disallow: /','Disallow: /*press*','Disallow: /press$','Disallow: /press/*']){
  const {data,urls}=await run({pages:{...docs,'/robots.txt':'User-agent: *\n'+rules}})
  assert.equal(data,null)
  assert(!urls.includes(site+post))
 }
 for(const text of ['<meta content="noindex" name="robots">','<meta name="robots" content="nosnippet">','<div data-nosnippet>','x'.repeat(1200001)]){
  assert.equal((await run({pages:{'/':text+'<p>'+credit+'</p>'}})).data,null)
 }
 assert.equal((await run({pages:{'/':credit},headers:{'x-robots-tag':'nosnippet'}})).data,null)
 for(const home of ['<a href="https://other.com/press">Press</a><a href="/admin">Admin</a>',
  '<meta name="robots" content="nofollow">'+docs['/'],'<a rel="nofollow" href="/press">Press</a>',
  new Response('',{status:302,headers:{location:'https://other.com/'}})]){
  const {urls}=await run({pages:{...docs,'/':home}})
  assert.deepEqual(urls,[wikidata,site+'/robots.txt',site+'/'])
 }
})
test('cache successful public evidence by entity ID only',async()=>{
 const entries=new Map()
 const saved={match:async k=>entries.get(k)?.clone(),put:async(k,v)=>entries.set(k,v)}
 await run({saved,pages:{'/':'The CEO is Anne Oliver.'}})
 assert.equal(entries.size,0)
 const first=await run({saved}),second=await run({saved})
 assert(first.data)
 assert.deepEqual(second.data,first.data)
 assert.deepEqual(second.urls,[])
 assert.equal(entries.size,1)
 assert([...entries.keys()][0].endsWith('/vendor/v2/'+id))
})
