// Use with Miniflare and a Wrangler dry-run bundle. Only --live contacts public sites.
const assert=require('node:assert/strict'),{Miniflare}=require('miniflare')
const {readFileSync}=require('node:fs')
const directory=require('../scout-projects.json')
const live=process.argv.includes('--live')
const examples=process.argv.slice(3).map(Number)
const host='https://lokachat-scout-research.yinghe-vela-live.workers.dev'
async function main(){
 const script=readFileSync(process.argv[2],'utf8')
 const opts={modules:true,script,compatibilityDate:'2026-01-15',ratelimits:{LIMIT:{namespace_id:'1',simple:{limit:24,period:60}}},durableObjects:{BUDGET:{className:'Budget',useSQLite:true}}}
 if(!live){
  const {Response}=require('miniflare')
  opts.outboundService=async request=>{
   const url=new URL(request.url)
   assert.equal(url.protocol,'https:')
   assert(!url.search)
   if(url.pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /admin',{headers:{'content-type':'text/plain'}})
   assert.equal(url.pathname,'/')
   return new Response('<html><head><title>Blue studio</title></head><body><script>private()</script><p>Studio builds a voice assistant for local merchants. It helps local stores take orders over the phone, with human review before processing. Contact hello@example.org</p></body></html>',{headers:{'content-type':'text/html'}})
  }
 }
 const mf=new Miniflare(require("miniflare").convertV4MiniflareOptions(opts))
 const request=(data,origin='http://127.0.0.1:8994')=>mf.dispatchFetch(host+'/project',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)})
 try{
  const id=directory.items[0][0],hints=['phone','voice']
  assert.equal((await request({id,hints},'https://example.org')).status,403)
  assert.equal((await request({id:'https://example.org/',hints})).status,404)
  assert.equal((await request({id,hints:['.']})).status,404)
  if(live){
   for(const id of examples.filter(Boolean)){
    const r=await request({id,hints:['cart','smart','checkout','shopping','stores','installed','locations','retailers','launched','delivered','sold','available','operating','supermarkets','customers','chain','grocers','deployed','deployed','rolled','merchants','delivery','payment']})
    const data=await r.json()
    console.log(id,r.status,data.url,data.excerpts)
   }
  }else{
   const result=await request({id,hints})
   assert.equal(result.status,200)
   const data=await result.json()
   assert(data.excerpts[0].includes('local merchants'))
   assert(!JSON.stringify(data).includes('private()')&&!JSON.stringify(data).includes('@'))
   console.log('PASS directory ID, request origin, hint validation, text extraction, and email suppression')
  }
 }finally{await mf.dispose()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
