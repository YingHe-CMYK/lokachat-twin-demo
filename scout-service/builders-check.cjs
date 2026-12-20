// Run with no arguments for local checks or pass quoted natural language queries.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const run=require('node:util').promisify(require('node:child_process').execFile)
const src=['scout-social.js','scout-builders.js'].map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')).join('\n')
const builders=vm.runInNewContext(src+'\nScoutBuilders',{URL,URLSearchParams,atob,TextDecoder})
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
 // Work descriptions should reach topic discovery, never package lookup.
 for(const q of [
  'Find the best people who built self-hosted electronic signature software.',
  'Find the best person who built LLM gateways, ideally with model inference experience, must be open source.',
  'Who built open-source voice agents that answer calls for restaurants?',
  'Find developers who built cross-border payment software.',
  'Who built open-source systems for AI/ML pipelines?',
  'Who built data and analytics software for restaurants?',
  'Who built search and recommendation systems on GitHub?',
  'Who built open source LLM Gateway software?',
  'Who created the open-source tools that schedule appointments?',
  'Who built a self-hosted, open-source monitor? I need the project and its creator’s personal GitHub.',
  '谁开发了开源 LLM 网关软件？',
  '找 LLM 和 RAG 方向最厉害的开源开发者。',
  '找开发过 SaaS 和 API 产品的开发者。'
 ])assert.equal(builders.intent(q),null,q)
 for(const [q,products] of [
  ['Who created both requests and pytest?', ['requests','pytest']],
  ['谁开发了 QuartzKit 和 AlphaTool？',['QuartzKit','AlphaTool']],
  ['找 QuartzKit.js 和 AlphaTool 的原作者，附上 GitHub。',['QuartzKit.js','AlphaTool']],
  ['Who originally wrote fs-extra and concurrently for npm?',['fs-extra','concurrently']],
  ['Who created the Python package requests for HTTP?',['requests']],
  ['Who built the Python web framework Django?',['Django']],
  ['Who built the open-source project “LLM Gateway”?',['LLM Gateway']],
  ['谁开发了开源软件 QuartzKit？',['QuartzKit']],
  ['Who created the GitHub repo example/llm?',['llm']]
 ])assert.deepEqual([...builders.intent(q).products],products,q)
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
 const single='Who created the Python library QuartzKit? Give me their GitHub.'
 const npmSingle='Who was the original author of the npm package QuartzKit? Include their GitHub.'
 for(const q of [single,npmSingle,'查找开源项目 QuartzKit 的原作者，附 GitHub 链接。','Who created QuartzKit and what is their GitHub account?']){
  const spec=builders.intent(q)
  assert.deepEqual(Array.from(spec.products),['QuartzKit'])
  assert.equal(spec.requireGitHub,true)
 }
 assert.equal(builders.intent('查找 github.com/ex-dev/QuartzKit 的维护者'),null)
 assert.equal(builders.intent('找出 QuartzKit 的首位贡献者和 GitHub'),null)
 assert.equal(builders.intent('Who wrote the paper on software engineering?'),null)
 assert.equal(builders.intent('Find the original author of the npm package @example/quartz-kit.').products[0],'@example/quartz-kit')
 assert.equal(builders.intent('Who created the GitHub repo example-org/QuartzKit?').repo,'example-org/QuartzKit')
 function singleFixture({wrongName=false,maintainerOnly=false,unrelated=false,noBio=false,conflict=false,alias=false,otherOwner=false}={}){
  return async url=>{
   const {hostname,pathname}=new URL(url)
   const repo='sample-dev/quartzkit'
   if(hostname==='en.wikipedia.org')return {json:()=>({query:{pages:[]}})}
   if(hostname==='www.wikidata.org')return {json:()=>({entities:{}})}
   if(hostname==='pypi.org'){
    const first=pathname.includes('/0.1/')
    const info={name:'quartzkit',version:first?'0.1':'3.4',author:first&&!maintainerOnly?'Robin Sample':'',
     maintainer:'Gina Smith',project_urls:{Repository:'https://github.com/'+(first?repo:'project-org/quartzkit')}}
    return {json:()=>({info,releases:{'3.4':[{upload_time:'2024-01-01'}],'0.1':[{upload_time:'2014-01-01'}]}})}
   }
   if(hostname==='registry.npmjs.org'){
    const name='quartzkit'
    const version=(version,author)=>({name,version,author,repository:{url:'git+https://github.com/'+(otherOwner?'unrelated':'project-org')+'/quartzkit.git'}})
    return {json:()=>({name,versions:{'0.1.0':version('0.1.0',maintainerOnly?'':conflict||otherOwner?'Anita Smith':'Robin Sample'),'2.1.0':version('2.1.0','Gina Smith')},
     time:{'0.1.0':'2018','2.1.0':'2020'},'dist-tags':{latest:'2.1.0'},maintainers:[{name:'sample-dev'}]})}
   }
   if(pathname.endsWith('/readme')){
    const md=(maintainerOnly?'Maintained by ':unrelated?'An unrelated app was created by ':'The original author of QuartzKit is ')+'[Robin Sample](https://github.com/'+(alias?'robin':'sample-dev')+')'
    return {json:()=>({encoding:'base64',content:Buffer.from(md).toString('base64'),html_url:'https://github.com/project-org/quartzkit/blob/main/README.md'})}
   }
   if(pathname.startsWith('/search/'))return {json:()=>({items:[]})}
   const login=pathname.split('/').at(-1)
   return {json:()=>({name:wrongName?'Robin Smith':alias?'Robin':login==='unrelated'?'Anita Smith':'Robin Sample',login,type:login==='project-org'?'Organization':'User',html_url:'https://github.com/'+login,
    bio:noBio||login==='unrelated'?'Contributor to QuartzKit':'Creator of QuartzKit.'})}
  }
 }
 for(const q of [single,npmSingle]){
  const row=(await query(q,singleFixture()))[0]
  assert.equal(row.name,'Robin Sample')
  assert.equal(row.github.url,'https://github.com/sample-dev')
  assert.equal(row.xAccount,null)
  assert.equal(row.url,row.github.url)
  assert(row.builder.records.some(v=>v.title.includes('0.1')))
  assert.equal((await query(q,singleFixture({wrongName:true}))).length,0)
  assert.equal((await query(q,singleFixture({maintainerOnly:true}))).length,0)
 }
 assert.equal((await query(npmSingle,singleFixture({unrelated:true}))).length,0)
 assert.equal((await query(npmSingle,singleFixture({conflict:true}))).length,0)
 assert.equal((await query('Who created the GitHub repo wrong-repo/QuartzKit?',singleFixture())).length,0)
 assert.equal((await query(npmSingle,singleFixture({alias:true,noBio:true})))[0].github.login,'robin')
 assert.equal((await query(single,singleFixture({unrelated:true,noBio:true}))).length,0)
 assert.equal((await query('找 QuartzKit 的原作者及 GitHub',singleFixture({unrelated:true,otherOwner:true})))[0].name,'Robin Sample')
 assert.equal((await query('找 QuartzKit 的原作者及 GitHub',singleFixture({unrelated:true,otherOwner:true,noBio:true}))).length,0)
 function graph(omit='',change=''){
  const statement=value=>[{mainsnak:{datavalue:{value}}}]
  return async url=>{
   const {hostname,pathname,searchParams}=new URL(url)
   if(hostname==='en.wikipedia.org')return {json:()=>({query:{pages:[]}})}
   if(hostname==='pypi.org'){
    const version=pathname.includes('/0.1/')?'0.1':'3.4'
    const info={name:'quartzkit',version,author:'Robin Sample',project_urls:{Repository:'https://github.com/sample-dev/quartzkit'}}
    return {json:()=>({info,releases:{'0.1':[{upload_time:'2017'}]}})}
   }
   if(hostname==='www.wikidata.org'){
    const label=searchParams.get('search')
    if(label)return {json:()=>({search:[{label,id:label==='Robin Sample'?'Q41':'Q43'}]})}
    const project={P943:statement({id:'Q41'}),P1324:statement('https://github.com/sample-dev/quartzkit.git')}
    const human={P31:statement({id:'Q5'}),P800:statement({id:'Q43'}),P2037:statement('sample-dev')}
    if(omit){delete human[omit];delete project[omit]}
    if(change==='other')human.P2037=statement('other-developer')
    if(change==='joint')project.P943.push(...statement({id:'Q99'}))
    if(change==='other-creator')project.P170=statement({id:'Q42'})
    return {json:()=>({entities:{Q41:{id:'Q41',claims:human},Q43:{id:'Q43',claims:project}}})}
   }
   return {json:()=>({})}
  }
 }
 const publicRecord=(await query(single,graph()))[0]
 assert.equal(publicRecord.github.url,'https://github.com/sample-dev')
 assert.equal(publicRecord.github.source,'https://www.wikidata.org/wiki/Q41#P2037')
 for(const missing of ['P2037','P31','P943','P1324','P800'])assert.equal((await query(single,graph(missing))).length,0)
 for(const issue of ['other','joint','other-creator'])assert.equal((await query(single,graph('',issue))).length,0)
 const spaced='Who originally started Solar Ledger, the open-source accounting project? I’d like the creator’s personal GitHub profile.'
 for(const q of [spaced,'Who created the open-source software Solar Ledger? Include GitHub.','查找 Solar Ledger 的原作者和 GitHub。']){
  assert.deepEqual([...builders.intent(q).products],['Solar Ledger'])
 }
 assert.equal(builders.intent('I would like the creator’s GitHub profile.'),null)
 const archive=({missing=false,ambiguous=false,wrong=false,prose=false,maintainer=false,property='P170'}={})=>async url=>{
  const {hostname,searchParams}=new URL(url)
  const name='Robin Sample',fact=value=>[{mainsnak:{datavalue:{value}}}]
  if(hostname==='en.wikipedia.org'){
   const line=prose?'Solar Ledger was started in 2014 by Robin Sample.':'| '+(maintainer?'maintainer':'author')+' = [[Robin Sample]]'
   const content='{{Infobox software\n|name = Solar Ledger\n'+line+'\n}}'
   return {json:()=>({query:{pages:[{title:'Solar Ledger',pageprops:{wikibase_item:'Q11'},revisions:[{slots:{main:{content}}}]}]}})}
  }
  if(hostname==='www.wikidata.org'){
   if(searchParams.has('search'))return {json:()=>({search:[{label:name,id:'Q22'}]})}
   const claims={P31:fact({id:'Q5'}),P2037:fact('sample-developer')}
   if(ambiguous)claims.P2037.push(...fact('different-person'))
   return {json:()=>({entities:{Q11:{id:'Q11',claims:missing?{}:{[property]:fact({id:wrong?'Q23':'Q22'})}},Q22:{id:'Q22',labels:{en:{value:name}},claims}}})}
  }
  if(hostname==='api.github.com')throw Error('GitHub quota unavailable')
  return {json:()=>({})}
 }
 for(const options of [{},{prose:true}]){
  const [hit]=await query(spaced,archive(options))
  assert.equal(hit.github.url,'https://github.com/sample-developer')
  assert.equal(hit.builder.verified,true)
  assert.equal(hit.builder.records.length,2)
 }
 for(const options of [{missing:true},{wrong:true},{ambiguous:true},{maintainer:true}])assert.equal((await query(spaced,archive(options))).length,0)
 // A CLI's canonical acronym, not the unrelated lower-case package or
 // similarly named language, carries the original author's byline.
 const cli='想请教最早创建 foox 的开发者关于命令行工具的设计，给出个人 GitHub 主页。'
 const toolArchive=({credit='original_author',foreign=false,duplicate=false,...options}={})=>async url=>{
  const {hostname,searchParams}=new URL(url)
  if(hostname!=='en.wikipedia.org')return archive(options)(url)
  const titles=searchParams.get('titles').split('|')
  const row=(title,content,item)=>({title,pageprops:{wikibase_item:item},revisions:[{slots:{main:{content}}}]})
  const hatnote='{{Hatnote|Not to be confused with [[FOOX]], a command-line tool with a similar name.}}\n'
  const pages=[row('Foox (programming language)',hatnote+'{{Infobox programming language\n|designer = Gina Smith\n}}','Q50'),
   row('Foox (software)',hatnote+'{{Infobox software\n|author = Pat Smith\n}}\nDesktop application.<ref>Command line documentation</ref>\n==See also==\nFOOX command-line tool','Q51')]
  const line=credit==='prose'?'FOOX was written by Robin Sample.':'| '+credit+' = [[Robin Sample]]<!-- attribution --><ref>source</ref>'
  const content='{{Infobox software\n'+line+'\n}}\nFOOX is a '+(foreign?'desktop':'command-line')+' tool.'
  if(titles.includes('FOOX'))pages.push(row('FOOX',content,'Q11'))
  if(duplicate)pages.push(row('Foox (command)',content.replace('Robin Sample','Jane Doe'),'Q12'))
  return {json:()=>({query:{pages}})}
 }
 for(const options of [{},{credit:'prose'},{property:'P178'}]){
  const [hit]=await query(cli,toolArchive(options))
  assert.equal(hit.name,'Robin Sample')
  assert.equal(hit.github.url,'https://github.com/sample-developer')
  assert.equal(hit.builder.proof.url,'https://en.wikipedia.org/wiki/FOOX')
  assert(hit.builder.records.some(r=>r.url.endsWith('Q11#'+(options.property||'P170'))))
  assert(hit.builder.records.some(r=>r.url.endsWith('Q22#P2037')))
 }
 for(const opts of [{credit:'maintainer'},{wrong:true},{ambiguous:true},{missing:true},{foreign:true},{duplicate:true}]){
  assert.equal((await query(cli,toolArchive(opts))).length,0)
 }
 console.log('Single and joint authorship, disputed ownership, GitHub identity and no-guessed-X checks passed.')
 for(const topic of process.argv.slice(2)){
  const specs=builders.intent(topic)
  const found=await query(topic,get)
  console.log(JSON.stringify({specs,results:found.map(({name,builder,github,xAccount})=>({name,builder,github,xAccount}))}))
  if(!found.length||!found[0].builder.verified||specs.requireX&&!found[0].xAccount||specs.requireGitHub&&!found[0].github)process.exitCode=1
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})

assert.deepEqual(Array.from(builders.intent('Who set up QuartzKit and AlphaTool, including their personal X account?').products),['QuartzKit','AlphaTool'])
assert.ok(!builders.intent('Who set up QuartzKit and AlphaTool on our servers?'))
assert.ok(!builders.intent('Who set up QuartzKit and AlphaTool, then configured the deployment?'))
