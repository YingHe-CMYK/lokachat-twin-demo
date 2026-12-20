// Synthetic public index and work credits. No requests to LinkedIn or a live service.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,performance,AbortController,window:{}})
for(const key of ['intent','social','linkedin','net']){
 vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+key+'.js','utf8'),scope)
}
const {P,O,I}=vm.runInContext('({P:PeopleScout,O:OpenScout,I:ScoutIntent})',scope)
const li='https://www.linkedin.com/in/alex-taylor'
assert.equal(P.profileURL('https://uk.linkedin.com/in/alex-taylor/?trk=share'),li)
for(const bad of [li+'/posts',li+'.example.com/sub',li+'%2Fmore',li+'%252Fmore',li+'%00x',li+'%zz',li+'/../other',
 'https://linkedin.com.evil.com/in/test','https://linkedin.com/company/acme','https://user@linkedin.com/in/alex-taylor']){
 assert.equal(P.profileURL(bad),'',bad)
}
const routes=q=>Array.from(P.linkedinRoutes(I.requiredText(q)))
for(const ask of ['include their LinkedIn','with a LinkedIn profile','给出领英主页','附上本人的 LinkedIn','show their LinkedIn URL']){
 assert.deepEqual(routes(ask),['LinkedIn'],ask)
}
for(const ask of ['who built LinkedIn Ads','find the founders of LinkedIn','optional LinkedIn links','LinkedIn is not required',
 'without their LinkedIn profile','最好有领英','不需要领英链接','找在领英工作的人','find seed funds, ideally on LinkedIn']){
 assert.deepEqual(routes(ask),[],ask)
}
assert.deepEqual(routes('give an X account or LinkedIn link'),['LinkedIn','X'])
assert.deepEqual(routes('邮箱或者领英主页'),['LinkedIn','Email'])
assert.deepEqual(routes('LinkedIn or GitHub'),['LinkedIn','GitHub'])
assert.deepEqual(routes('bioinformatics or physics, include LinkedIn'),['LinkedIn'])
for(const [q,skills] of [['Find bootstrapped sellers with a LinkedIn profile',['bootstrapped','seller']],['找拉面店的创始人，附上领英主页',['拉面店']]]){
 assert.deepEqual(Array.from(I.portrait(q,{},O.norm,O.terms).ctx.dimensions),skills)
}
const name='Alex Taylor',org='Arrow Labs',site='https://arrowlabs.org/about'
const proof={title:'Release notes',url:'https://product.org/launch'}
const profile=(url=li,company=org,person=name)=>({url,title:person+' | LinkedIn',lines:['Highlights:','Founder at '+company,'### Founder - '+company+' (Current)'],text:person+' at '+company})
async function search(ask,pages=[],extra={}){
 const item={name,org,via:'web',url:site,headline:'Founder',jobs:['Founder - '+org],text:'LLM gateway',
  builder:{verified:true,proof,record:{title:'Team',url:site}},github:{url:'https://github.com/alex-taylor'},...extra}
 scope.ScoutCatalog={search:async()=>[item]}
 const q='找做大模型网关的创始人，'+ask
 return P.search({b:O.signals(q),norm:O.norm,terms:O.terms,root:url=>new URL(url).host,host:url=>new URL(url).host,
  valid:u=>new URL(u).href,started:performance.now(),log:[],signal:new AbortController().signal,
  progress:()=>{},decide:async()=>({}),exa:async(lane,query)=>{
   if(lane!=='contact')return []
   assert.equal(query,'site:linkedin.com/in/ "'+name+'" "'+org+'"')
   return pages
  }})
}
;(async()=>{
 const need='附上领英主页。'
 const yes=await search(need,[profile(),profile(li+'?trk=same'),profile(li+'-other','Arrow Labs Plus')])
 assert.equal(yes.ctx.contactNeed,'linkedin')
 assert.equal(yes.stats.confirmed,1)
 assert.equal(yes.candidates[0].li,li)
 assert.equal(yes.candidates[0].github.url,'https://github.com/alex-taylor')
 for(const pages of [[],[profile(li,'Arrow Labs Plus')],[profile(li,org,'Alex Taylors')],[profile(li+'/details')],[profile(),profile(li+'2')]]){
  const miss=await search(need,pages)
  assert.equal(miss.stats.confirmed,0)
  assert.equal(miss.candidates[0].contactMissing,'linkedin')
  assert.equal(miss.candidates[0].linkedinConflict,pages.length===2)
 }
 assert.equal((await search('领英或者 GitHub')).stats.confirmed,1)
 assert.equal((await search('领英或者 X')).stats.confirmed,0)
 assert.equal((await search('领英或者 X',[profile()])).stats.confirmed,1)
 const xAccount={handle:'alex',url:'https://x.com/alex',source:site}
 assert.equal((await search('领英或者 X',[],{xAccount})).stats.confirmed,1)
 assert.equal((await search(need,[],{xAccount})).stats.confirmed,0)
 assert.equal((await search(need,[profile()],{xAccount})).stats.confirmed,1)
 assert.equal((await search('必须有领英和邮箱',[profile()])).stats.confirmed,0)
 assert.equal((await search('最好有领英')).stats.confirmed,1)
 console.log('LinkedIn route, work credit, namesake, employer, alternatives and invalid URL checks passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
