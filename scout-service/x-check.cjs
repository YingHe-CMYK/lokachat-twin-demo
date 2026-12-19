// node scout-service/x-check.cjs runs deterministic, network-free checks.
// Pass a full name or @handle as each additional argument to exercise the APIs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const {execFile}=require('node:child_process')
const run=require('node:util').promisify(execFile)
const source=['scout-social.js','scout-x.js'].map(file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')).join('\n')
const ScoutX=vm.runInNewContext(source+'\nScoutX',{URL,URLSearchParams})
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const hosts=['api.github.com','www.wikidata.org','en.wikipedia.org','dev.to']
async function search(ctx,provider){
 const log=[]
 const get=async(url,opts,ms)=>{
  assert(hosts.includes(new URL(url).hostname))
  assert.equal(Object.keys(opts).length,0)
  const data=await provider(new URL(url),ms)
  return {json:async()=>data}
 }
 const tool=async(lane,service,f,fallback)=>{
  try{const result=await f();log.push([service,result.length]);return result}
  catch(e){if(e.code==='ERR_ASSERTION')throw e;log.push([service,e.message.slice(0,75)]);return fallback}
 }
 const results=await ScoutX.search({get,norm,tool},{ctx})
 return {log,results}
}
async function live(url,ms){
 const {stdout}=await run('curl',['-sS','--max-time',String(ms/1000),'-H','Origin: https://yinghe-cmyk.github.io',
  '-A','LokaChatPublicSearchCheck/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/)',url.href],{maxBuffer:8e6,timeout:ms+250})
 const body=JSON.parse(stdout)
 if(body.message)throw Error(body.message)
 return body
}
async function fixtures(){
 assert.equal(ScoutX.intent('Who is @sample_dev?').handle,'sample_dev')
 assert.equal(ScoutX.intent('user@sample.com').handle,'')
 assert.equal(ScoutX.intent('Find the X account for Robin Sample.').name,'Robin Sample')
 assert.equal(ScoutX.intent('帮我找 Robin Sample 的推特账号').name,'Robin Sample')
 assert.equal(ScoutX.intent('I want to follow the robotics educator Robin C. Sample on X. Is this their personal handle?').name,'Robin C. Sample')
 assert.equal(ScoutX.intent('Where can I follow engineer Ana María Silva on Twitter?').name,'Ana María Silva')
 assert.equal(ScoutX.intent("Can you check developer Robin Sample's current role, city and X?").name,'Robin Sample')
 assert.equal(ScoutX.intent("What city and role does Robin Sample list on X?").name,'Robin Sample')
 assert.equal(ScoutX.intent("核实开发者 Robin Sample 的城市、职务与 X 账号").name,'Robin Sample')
 const author=ScoutX.intent("I just read Robin Sample’s essay “Morning Tide” and would like to follow her on X. What source verifies the handle?")
 assert.equal(author.writer,true)
 assert.equal(author.requireX,true)
 assert.equal(author.name,'Robin Sample')
 assert.equal(ScoutX.intent('I read an article by Robin Sample. Can you verify her Twitter account?').name,'Robin Sample')
 assert.equal(ScoutX.intent('我读了 Robin Sample 写的文章，想关注她的 X。').name,'Robin Sample')
 assert.equal(ScoutX.intent('I came across Robin Sample. How can I follow her on X?').name,'Robin Sample')
 assert.equal(ScoutX.intent('I enjoyed Robin Sample’s essay and Alex Example’s column. Can I follow them on X?').name,'')
 assert.equal(ScoutX.intent('I saw “Robin Sample’s essay” and want to follow the editor on X.').name,'')
 const name='Robin Sample',handle='sample_dev',id='Q132456',repo='sample-dev/tools',sha='a'.repeat(40)
 const profile={id:20,type:'User',login:'sample-dev',html_url:'https://github.com/sample-dev',name,company:'Example',twitter_username:handle}
 const fact=value=>({mainsnak:{datavalue:{value}}})
 function mock({account=handle,ended=false,disambiguate=false,gh=false,wrongAuthor=false,wrongEntity=false,description='is a software engineer.'}={}){
  return u=>{
   if(u.hostname==='api.github.com'){
    if(!gh)return {items:[]}
    if(u.pathname==='/search/users')return {items:[profile]}
    if(u.pathname.endsWith('/repos'))return [{owner:profile,fork:false,html_url:'https://github.com/'+repo,name:'tools'}]
    if(u.pathname.endsWith('/commits'))return [{sha,author:{id:wrongAuthor?11:profile.id},html_url:'https://github.com/'+repo+'/commit/'+sha}]
    return profile
   }
   if(u.hostname==='en.wikipedia.org')return {query:{pages:[{pageprops:{wikibase_item:wrongEntity?'Q999':id},title:name,extract:name+' '+description}]}}
   const ids=disambiguate?[id,'Q50001']:[id]
   if(u.searchParams.get('action')==='wbsearchentities')return {search:ids.map(id=>({id,label:name}))}
   if(u.searchParams.get('action')==='query')return {query:{search:ids.map(title=>({title}))}}
   return {entities:Object.fromEntries(ids.map(item=>[item,{id:item,labels:{en:{value:name}},descriptions:{en:{value:'Software engineer'}},sitelinks:{enwiki:{title:name}},claims:{P31:[fact({id:'Q5'})],P2002:[{...fact(account),qualifiers:ended?{P582:[fact('end')]}:{}}]}}]))}
  }
 }
 const one=async(props,ctx={name})=>(await search(ctx,mock(props))).results
 assert.equal((await one({description:'is a programmer and essayist.'},author))[0].xAccount.handle,handle)
 assert.equal((await one({description:'is a photographer.',gh:true},author)).length,0)
 assert.equal((await one({account:'other',gh:true},{name,handle})).length,0)
 const conflict=await search({name},u=>{
  const r=mock({gh:true})(u)
  if(r.entities)r.entities[id].claims.P2002.push(fact('another'))
  return r
 })
 assert.equal(conflict.results.length,0)
 assert.equal((await one({}))[0].xAccount.handle,handle)
 assert.equal((await one({},{handle}))[0].name,name)
 for(const props of [{ended:true},{wrongEntity:true},{disambiguate:true},{gh:true,account:'different'},{gh:true,wrongEntity:true,wrongAuthor:true}]){
  assert.equal((await one(props)).length,0)
 }
 assert.equal((await one({gh:true,wrongEntity:true}))[0].xAccount.method,'github')
 assert.equal((await one({account:'different'},{handle})).length,0)
 assert.equal((await one({},{name,org:'Other'})).length,0)
 const dev=async fields=>(await search({name},u=>{
  if(u.hostname==='dev.to')return {name,username:handle,twitter_username:handle,summary:'Author of open source tools.',website_url:'https://robin.example.org/',...fields}
  const r=mock()(u)
  if(r.entities)r.entities[id].sitelinks={}
  return r
 })).results
 assert.equal((await dev({}))[0].homepage.url,'https://robin.example.org/')
 const full=(await dev({location:'London'}))[0]
 assert.equal(full.place,'London')
 assert.equal(full.developerProof,'https://dev.to/'+handle)
 assert.equal((await one({}))[0].developerProof,undefined)
 assert.equal((await one({gh:true,wrongEntity:true}))[0].developerProof,profile.html_url)
 const alias=async(fields={},aliasLabel=handle)=>(await search({handle},u=>{
  if(u.hostname==='dev.to')return {name:handle,username:handle,twitter_username:handle,github_username:'sample-dev',location:'Old city',summary:'Writer of public articles.',website_url:'http://robin.example.org',...fields}
  const r=mock()(u)
  if(r.entities){
   const p=r.entities[id]
   p.sitelinks={};p.aliases={en:[{value:aliasLabel}]}
   p.claims.P2037=[fact('sample-dev')];p.claims.P856=[fact('https://www.robin.example.org/')]
  }
  return r
 })).results
 const a=(await alias())[0]
 assert.equal(a.name,name)
 assert.equal(a.publicNameOnly,true)
 assert.equal(a.github.login,'sample-dev')
 assert.equal(a.place,'')
 assert.equal(a.xRecords.length,2)
 assert.equal(a.developerProof,'https://dev.to/'+handle)
 for(const change of [{github_username:'other'},{github_username:null},{website_url:null},{website_url:'https://robin.example.org/other'},{website_url:'https://robin.example.org@other.org/'},{twitter_username:'other'},{name:'Unknown Person'}])assert.equal((await alias(change)).length,0)
 assert.equal((await alias({},'unrelated')).length,0)
 for(const change of [{twitter_username:null},{name:'Another Person'},{twitter_username:'other'},{username:'different'},{website_url:'https://x.com/different'}])
  assert.equal((await dev(change)).length,0)
 for(const [x,expected] of [[handle,true],['unrelated',false]]){
  const ctx={handle}
  const response=await search(ctx,u=>u.hostname==='dev.to'?{username:handle,twitter_username:x,name:handle,summary:'Writer of public articles.'}:mock({account:'other'})(u))
  assert.equal(response.results.length,0)
  assert.equal(!!ctx.publicNote,expected)
 }
 const ownership=ScoutX.intent('What company does @sample_dev co-own?')
 assert.equal((await one({description:'is a co-owner and the chief technology officer of the software company 123Labs.'},ownership))[0].org,'123Labs')
 for(const description of ['is a co-founder of Example.','was a co-owner of Example.','is no longer a co-owner of Example.','works at Example.','interviewed a friend who is a co-owner of Example.']){
  assert.equal((await one({gh:true,description},{name,coOwner:true})).length,0)
 }
 console.log('Offline identity, ambiguity, stale records, conflicting handles and authorship checks passed.')
}
async function main(){
 await fixtures()
 for(const input of process.argv.slice(2)){
  const ctx=ScoutX.intent(input)
  assert(ctx.name||ctx.handle,'Use a full name or an @handle')
  const {results,log}=await search(ctx,live)
  console.log(JSON.stringify({input,log,results:results.map(p=>({name:p.name,role:p.headline,org:p.org,handle:p.xAccount.handle,source:p.xAccount.source,work:p.xEvidence.url,place:p.place,developerProof:p.developerProof,homepage:p.homepage?.url,publicNameOnly:p.publicNameOnly}))}))
  if(!results.length)process.exitCode=1
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
