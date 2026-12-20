const fs=require('node:fs'), assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const channels=eval(read('scout-social.js')+'\n;'+read('scout-channels.js')+'\n;ScoutChannels')
const name='Alex Taylor',login='alex-dev',url='https://github.com/'+login
const base={name,org:'Fiction Labs',confirmed:true,supported:true,proof:{url:'https://example.org/work'}}
const dev={name,username:login,github_username:login,type_of:'user',id:4,twitter_username:'Personal_X'}
const gh={name,login,type:'User',id:10,html_url:url}
const stmt=value=>({mainsnak:{datavalue:{value}}})
const item=(changes={},id='Q1')=>({id,labels:{en:{value:name}},claims:{P31:[stmt({id:'Q5'})],P2002:[stmt('personal_x')],...changes}})
const linkedin={li:'https://www.linkedin.com/in/taylor-01/'}
const wikili=item({P6634:[stmt('taylor-01')]})
const github={github:{url,login,source:base.proof.url}}
async function run(attributes,{wiki=[],git,author,social=[],meta='OpenAlex ID',cancel=false}={}){
 const x={...base,...attributes},calls=[]
 const o={
  signal:{aborted:cancel},
  tool:async(l,n,f,d)=>{try{return await f()}catch(e){if(e.message==='service unavailable')return d;throw e}},
  get:async(target,opts,timeout)=>{
   const u=new URL(target)
   calls.push(target)
   assert.equal(opts.redirect,'error');assert(timeout>0&&timeout<=3200)
   let data
   if(u.hostname==='www.wikidata.org'){
    const action=u.searchParams.get('action')
    if(action==='query')data={query:{search:wiki.map(v=>({title:v.id}))}}
    else if(action==='wbsearchentities')data={search:wiki.map(v=>({id:v.id}))}
    else{
     assert.equal(action,'wbgetentities')
     data={entities:{...Object.fromEntries(wiki.map(v=>[v.id,v])),P10283:{labels:{en:{value:meta}}}}}
    }
   }else if(u.hostname==='dev.to'){
    assert.equal(u.searchParams.get('url'),login)
    data=author
   }else{
    assert.equal(u.hostname,'api.github.com')
    assert([gh.login,gh.login+'/social_accounts'].includes(u.pathname.slice(7)))
    data=u.pathname.endsWith('social_accounts')?social:git
   }
   if(data===undefined)throw Error('service unavailable')
   return {json:async()=>data}
  }
 }
 await channels.enrich(o,[x],{requireX:true})
 return {...x,calls}
}
;(async()=>{
 const direct=await run(github,{git:gh,author:dev,social:[{url:'https://twitter.com/Personal_X'}]})
 assert.equal(direct.social.url,'https://x.com/personal_x')
 assert.equal(direct.developerProof,url)
 assert.equal(direct.evidence.length,2)
 assert.equal((await run(github,{author:dev})).social.source,'https://dev.to/alex-dev')
 assert.equal((await run({...github,org:'alexdev/tools'},{git:{...gh,twitter_username:'alexdev'}})).social.handle,'alexdev')
 for(const wrong of [{github_username:null},{github_username:'other'},{name:'Alex Other'},{id:null},{type_of:'org'},{username:'unrelated'}]){
  assert.equal((await run(github,{author:{...dev,...wrong}})).social,undefined)
 }
 for(const wrong of [{name:'Alex Other'},{login:'unrelated'},{type:'Organization'},{html_url:url+'/examples'},{id:-2},{twitter_username:'fictionlabs'},{twitter_username:'home'}]){
  assert.equal((await run(github,{git:{...gh,twitter_username:'personal_x',...wrong}})).social,undefined)
 }
 const conflict=await run(github,{git:{...gh,twitter_username:'other_x'},author:dev})
 assert.equal(conflict.accountConflict,true);assert.equal(conflict.social,undefined)
 const li=await run(linkedin,{wiki:[wikili]})
 assert.equal(li.social.source,'https://www.wikidata.org/wiki/Q1#P2002')
 assert.equal(new URL(li.calls[0]).searchParams.get('srsearch'),'haswbstatement:P6634=taylor-01')
 for(const wrong of [{P31:[stmt({id:'Q42'})]},{P6634:[stmt('taylor-02')]},{P570:[stmt({})]},
  {P2002:[{...stmt('alex'),rank:'deprecated'}]},{P2002:[{...stmt('alex'),qualifiers:{P582:[{}]}}]},
  {P2002:[stmt('alex'),stmt('other')]},{P2002:[stmt('fictionlabs')]},{P2002:[stmt('team_labs')]}]){
  assert.equal((await run(linkedin,{wiki:[{...wikili,claims:{...wikili.claims,...wrong}}]})).social,undefined)
 }
 assert.equal((await run(linkedin,{wiki:[wikili,{...wikili,id:'Q2'}]})).accountConflict,true)
 assert.equal((await run(linkedin,{wiki:[{...wikili,labels:{en:{value:'Alex Smith'}}}]})).social,undefined)
 assert.equal((await run({...linkedin,personId:'Q3'},{wiki:[wikili]})).accountConflict,true)
 const orcid='0000-0000-0000-0001'
 assert.equal((await run({url:'https://orcid.org/'+orcid},{wiki:[item({P496:[stmt(orcid)]})]})).social.method,'wikidata')
 const paper={authorId:'https://openalex.org/A123'},oa=item({P10283:[stmt('A123')]})
 assert.equal((await run(paper,{wiki:[oa]})).social.handle,'personal_x')
 assert.equal((await run(paper,{wiki:[oa],meta:'Other ID'})).social,undefined)
 const home={homepage:{url:'https://alex.example.org/MySite',source:base.proof.url}}
 assert.equal((await run(home,{wiki:[item({P856:[stmt(home.homepage.url+'/')]})]})).social.method,'wikidata')
 assert.equal((await run(home,{wiki:[item({P856:[stmt(home.homepage.url.toLowerCase())]})]})).social,undefined)
 for(const skip of [{},{...github,confirmed:false},{...github,conflict:true},{...github,accountConflict:true},{...github,proof:{}},
  {...github,url:'https://github.com/someotherperson'},{...github,social:{url:'https://x.com/known'}},{...github,supported:false},
  {...home,orgSites:[home.homepage.url]},{li:'https://www.linkedin.com.evil.com/in/test'}]){
  assert.equal((await run(skip,{author:dev})).calls.length,0)
 }
 assert.equal((await run(github,{cancel:true})).calls.length,0)
 console.log('Verified IDs, explicit personal links, collisions, inactive claims, invalid records, cancellation and unavailable sources passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
