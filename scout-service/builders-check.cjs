// Run with no arguments for local checks or pass quoted natural language queries.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const run=require('node:util').promisify(require('node:child_process').execFile)
const src=['scout-social.js','scout-builders.js'].map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')).join('\n')
const builders=vm.runInNewContext(src+'\nScoutBuilders',{URL,URLSearchParams})
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const allowed=['pypi.org','en.wikipedia.org','www.wikidata.org','dev.to','registry.npmjs.org','api.github.com']
async function get(url,options,ms){
 assert(allowed.includes(new URL(url).hostname))
 const {stdout}=await run('curl',['--compressed','--max-time',String(ms/1000),'-fsSL','-H','Origin: https://yinghe-cmyk.github.io',url],{maxBuffer:12000000})
 return {json:()=>JSON.parse(stdout),text:()=>stdout}
}
async function query(topic,read){
 const tool=async(lane,label,fn,fallback)=>{
  try{return await fn()}catch(e){
   if(e.code==='ERR_ASSERTION')throw e
   console.log(label,e.stderr?.slice(-95)||e.message.slice(0,75))
   return fallback
  }
 }
 return builders.search({b:{topic},norm,get:read,tool},{ctx:{topic}})
}
async function main(){
 const text='Who created both QuartzKit and AlphaTool? Include an X account.'
 assert.deepEqual(Array.from(builders.intent(text).products),['QuartzKit','AlphaTool'])
 assert.equal(builders.intent('Find developers who contribute to QuartzKit.'),null)
 function fixture(mismatch,twitter_username='',github_username='sample-dev'){
  return async u=>{
   const p=new URL(u)
   if(p.hostname==='en.wikipedia.org')return {json:()=>({query:{pages:[]}})}
   if(p.hostname==='dev.to')return {json:()=>({type_of:'user',name:'Robin Sample',id:1,username:'sample-dev',github_username,twitter_username})}
   const name=p.pathname.split('/')[2]
   const author=mismatch&&name==='alphatool'?'Gina Smith':'Robin Sample'
   return {json:()=>({info:{name,author,version:p.pathname.includes('0.1')?'0.1':'0.2',project_urls:{Repository:'https://github.com/sample-dev/'+name}},releases:{'0.1':[{upload_time:'2020-01-01'}]}})}
  }
 }
 assert.equal((await query(text,fixture(true))).length,0)
 const result=await query(text,fixture(false))
 assert.equal(result[0].xAccount,null)
 assert.equal(result[0].builder.records.length,1)
 assert.equal((await query(text,fixture(false,'other_x','other-github')))[0].xAccount,null)
 assert.equal((await query(text,fixture(false,'other_x')))[0].xAccount.handle,'other_x')
 const npmQuestion='Who created both QuartzKit.js and AlphaTool? Please check their current X handle.'
 const npmFixture=(conflict=false,handle='public_account',offline=false,shared=false)=>async u=>{
  const {hostname,pathname,searchParams}=new URL(u)
  const products=['QuartzKit.js','AlphaTool'],name='Robin Sample',login='sample-dev'
  const claims=value=>[{mainsnak:{datavalue:{value}}}]
  if(hostname==='registry.npmjs.org'){
   const pkg=pathname.split('/')[1]
   return {json:()=>({name:pkg,author:name,version:'2.1',repository:{url:'https://github.com/'+(shared?'sample':pkg)+'/repo.git'}})}
  }
  if(hostname==='api.github.com')return {json:()=>({name,type:'User',login,html_url:'https://github.com/'+login,twitter_username:handle,bio:shared?'Author of @sample':'Author of @quartzkit and @alphatool.'})}
  const people={Q41:{id:'Q41',labels:{en:{value:name}},claims:{P31:claims({id:'Q5'}),P2037:claims(login),P2002:claims('obsolete')}}}
  const list=products.map((p,i)=>({id:'Q'+(101+i),sitelinks:{enwiki:{title:p}},claims:{P170:claims({id:conflict&&i?'Q42':'Q41'})}}))
  return {json:()=>({entities:searchParams.has('ids')||searchParams.get('titles')===name?people:offline?[]:list})}
 }
 assert.equal((await query(npmQuestion,npmFixture()))[0].xAccount.handle,'public_account')
 assert.equal((await query(npmQuestion,npmFixture(true))).length,0)
 assert.equal((await query(npmQuestion,npmFixture(false,null)))[0].xAccount,null)
 assert.equal((await query(npmQuestion,npmFixture(false,'current',true)))[0].xAccount.handle,'current')
 assert.equal((await query(npmQuestion,npmFixture(false,'current',true,true))).length,0)
 console.log('Local author intersection and no-guessed-X tests passed.')
 for(const topic of process.argv.slice(2)){
  const specs=builders.intent(topic)
  const found=await query(topic,get)
  console.log(JSON.stringify({specs,results:found.map(({name,builder,xAccount})=>({name,builder,xAccount}))}))
  if(!found.length||!found[0].builder.verified||specs.requireX&&!found[0].xAccount)process.exitCode=1
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
