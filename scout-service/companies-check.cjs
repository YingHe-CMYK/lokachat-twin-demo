// Synthetic examples only. No answer keys, real people or company pages are used.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams})
for(const script of ['scout-social','scout-companies'])vm.runInContext(fs.readFileSync(__dirname+'/../'+script+'.js','utf8'),scope)
const C=vm.runInContext('ScoutCompanies',scope)
const english='Find one co-founder each from AmberQuill, PrismWorks and Lake Sky, then compare their products.'
const chinese='请从 AmberQuill、PrismWorks 和 Lake Sky 各邀请一位女性创始人，分别说明她们做过什么。'
const event="For a podcast about AmberQuill’s ownership change, who was the founder who transferred ownership in 2019?"
for(const q of [english,chinese]){
 const request=C.intent(q)
 assert.deepEqual([...request.companies],['AmberQuill','PrismWorks','Lake Sky'])
 assert.equal(request.minimum,3)
}
assert.deepEqual([...C.intent('Find one founder each from AmberQuill, Over the Moon and 42Cloud?').companies],['AmberQuill','Over the Moon','42Cloud'])
assert.equal(C.intent(event).companies[0],'AmberQuill')
assert.equal(C.intent('请找 AmberQuill 的创始人').minimum,1)
assert.equal(C.intent('请找“AmberQuill”的创始人').companies[0],'AmberQuill')
assert.equal(C.intent('Who founded eBeryl?').companies[0],'eBeryl')
assert.deepEqual([...C.intent('Find one founder each from AmberQuill, PrismWorks, and Lake Sky. Compare the products.').companies],['AmberQuill','PrismWorks','Lake Sky'])
assert.deepEqual([...C.intent('Who founded AmberQuill, Inc., PrismWorks and Lake Sky?').companies],['AmberQuill Inc','PrismWorks','Lake Sky'])
for(const q of ['Find a founder who built a mobile app in Asia','Who is the CEO of Lake Sky?', '找做播客后期工具的技术创始人','Find founders who build AI platforms for remote teams','Find the current CEO and founder of Lake Sky'])assert.equal(C.intent(q),null)
for(const q of ['Who founded the AmberQuill?', '谁创办了 AmberQuill？','AmberQuill 是谁创立的？','Who founded the nonprofit AmberQuill?'])assert.equal(C.intent(q).companies[0],'AmberQuill')
const claim=value=>({mainsnak:{datavalue:{value}}})
const id=q=>claim({id:q})
const person=(i,name,sex)=>({id:i,labels:{en:{value:name}},claims:{P31:[id('Q5')],P21:sex?[id(sex)]:[]},sitelinks:{enwiki:{title:name}}})
const items={
 Q11:{claims:{P112:[id('Q21'),id('Q22')]},descriptions:{en:{value:'graphic design platform'}}},
 Q12:{claims:{P112:[id('Q23')]},descriptions:{en:{value:'payment infrastructure platform'}}},
 Q21:person('Q21','Lee West','Q6581097'),
 Q22:person('Q22','Kelly North','Q6581072'),
 Q23:person('Q23','Taylor South','Q6581072')
}
items.Q22.claims.P2002=[claim('fictionnorth')]
items.Q23.claims.P6634=[claim('sample-south')]
const raw=[
 "{{Infobox company\n| founder = {{ubl|[[Lee West]]|[[Kelly North]]}}\n| key_people = Someone Else\n}}\n'''AmberQuill''' is a design platform.\nIn 2019, North transferred ownership of AmberQuill to a nonprofit.<ref>{{cite news |title=AmberQuill founder gives away shares |url=https://press.invalid-public.org/event |date=May 2019}}</ref>",
 "{{Infobox software\n|name = PrismWorks\n}}\n'''PrismWorks''' is a payment application. It was founded by [[Taylor South]]."
]
const pages=raw.map((s,i)=>({ns:0,pageprops:{wikibase_item:'Q'+(11+i)},title:['AmberQuill','PrismWorks'][i],revisions:[{slots:{main:{content:s}}}]}))
const project={id:13,name:'Lake Sky',slug:'lake-sky',website:'https://lake-sky.sample.org/',url:'https://www.ycombinator.com/companies/lake-sky',
 long_description:'A product analytics service for browser extensions.',founders:[{full_name:'Kai Example',title:'Founder',is_active:true,linkedin_url:'https://www.linkedin.com/in/kai-fixture',x_url:'https://x.com/kaifixture'}]}
const calls=[]
const o={tool:async(_lane,_name,fn,fallback)=>{try{return await fn()}catch{return fallback}},
 get:async url=>{
  calls.push(url)
  if(url.startsWith('scout-projects.json'))return {json:async()=>({items:[[13,'spring-2024','lake-sky','lake-sky.sample.org']]})}
  const u=new URL(url)
  if(u.hostname==='devasheeshg.github.io')return {json:async()=>project}
  if(u.hostname==='en.wikipedia.org')return {json:async()=>({query:{pages}})}
  if(u.hostname==='www.wikidata.org')return {json:async()=>({entities:items})}
  throw Error('Unexpected host')
 }}
const check=topic=>C.search(o,{ctx:{topic}})
;(async()=>{
 const result=await check(english)
 assert.deepEqual(Array.from(result,p=>p.org),['AmberQuill','PrismWorks','Lake Sky'])
 assert.equal(new Set(result.map(r=>r.company.question[0])).size,3)
 assert(result.every(r=>r.company.verified&&r.company.records.length>=1&&r.company.proof.url!==r.url&&r.company.proof.excerpt.includes(r.name)))
 assert.equal(result[2].xAccount.handle,'kaifixture')
 assert.equal(result[1].url,'https://www.linkedin.com/in/sample-south')
 assert(!calls.some(url=>url.includes('podcast')||url.includes('compare')))
 const box=pages[0].revisions[0].slots.main
 box.content=raw[0].replace('Infobox company','Infobox website').replace('| founder =','| founder = \n| creator =')+'\nAmberQuill initially sold software to photography studios.'
 const origin=await check(english+' What was their original product?')
 assert.equal(origin[0].company.original,'AmberQuill initially sold software to photography studios.')
 assert.equal(origin[1].company.original,'')
 assert(origin.every(p=>p.company.originalRequested))
 const oldClaims=items.Q11.claims.P112
 items.Q11.claims.P112=[]
 assert.equal((await check(english)).length,2)
 items.Q11.claims.P112=oldClaims
 box.content+='\nA crowdfunding site where backers fund creative projects. Its model is all-or-nothing.'
 const compare=await check(english+' What do supporters pay for? We have a one-off project.')
 assert.match(compare[0].company.product,/reaching its goal.+one-off/)
 assert(!compare[1].company.product.includes('one-off'))
 box.content=raw[0]
 const women=await check(chinese)
 assert.deepEqual(Array.from(women,p=>p.name),['Kelly North','Taylor South'])
 assert(women.every(p=>p.company.records.some(r=>r.url.endsWith('#P21'))))
 items.Q23.claims.P21.push(id('Q6581097'))
 assert.equal((await check(chinese)).length,1)
 items.Q22.claims.P21=[]
 assert.equal((await check(chinese)).length,0)
 const story=await check(event)
 assert.equal(story.length,1)
 assert.equal(story[0].name,'Kelly North')
 assert(story[0].company.proof.excerpt.includes('2019'))
 assert(story[0].company.records.some(r=>r.year==='2019'))
 assert.equal((await check(event.replace('2019','2021'))).length,0)
 const main=pages[0].revisions[0].slots.main
 for(const source of [raw[0].replace('North transferred','A director transferred'),raw[0].replace('May 2019','May 2018'),raw[0].replace('a nonprofit.','a nonprofit in 2020.'),raw[0].replace(/<ref>.+/,'')]){
  main.content=source
  assert.equal((await check(event)).length,0)
 }
 const topic='For my talk, who founded the AmberQuill? Show their own site and demonstrate how to view older web pages.'
 const page=(title,id,raw)=>({ns:0,title,pageprops:{wikibase_item:id},revisions:[{slots:{main:{content:raw}}}]})
 main.content=raw[0].replace('Infobox company','Infobox library')+'\nIts services include [[Time Shelves]].'
 const linked=page('Time Shelves','Q71',"{{Infobox website\n| website = {{URL|https://shelves.demo.org}}\n}}\nThe '''Time Shelves''' is a digital archive of the World Wide Web run by [[AmberQuill]].")
 const bio=page('Kelly North','Q22','{{Infobox person\n| website = {{URL|https://north.demo.org}}\n}}')
 pages.push(linked,bio)
 items.Q11.claims.P856=[claim('https://amber.demo.org/')]
 items.Q71={claims:{P127:[id('Q11')],P856:[claim('https://shelves.demo.org')]}}
 const [match]=await check(topic)
 assert.equal(match.personId,'Q22')
 assert.equal(match.homepage.url,'https://north.demo.org/')
 assert.equal(match.homepage.source,'https://en.wikipedia.org/wiki/Kelly_North')
 assert.equal(match.company.demo.url,'https://shelves.demo.org/')
 assert.match(match.company.demo.excerpt,/URL.+capture date/)
 assert(match.company.records.some(r=>r.url===match.company.demo.url))
 bio.pageprops.wikibase_item='Q999'
 assert.equal((await check(topic))[0].homepage,undefined)
 bio.pageprops.wikibase_item='Q22'
 bio.revisions[0].slots.main.content=bio.revisions[0].slots.main.content.replace('north.demo.org','amber.demo.org')
 assert.equal((await check(topic))[0].homepage,undefined)
 items.Q71.claims.P856=[claim('https://another.demo.org/')]
 assert.equal((await check(topic))[0].company.demo,undefined)
 pages.splice(2)
 main.content=raw[0]
 project.id=424
 assert.equal((await check(english)).length,2)
 const none=await C.search({...o,get:async()=>{throw Error('offline')}},{ctx:{topic:english}})
 assert.equal(none.length,0)
 console.log('PASS named groups, exact organization, founder evidence, event date and actor, explicit gender, public contacts, partial/offline results')
})().catch(e=>{console.error(e);process.exitCode=1})
