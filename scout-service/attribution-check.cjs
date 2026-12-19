'use strict'
const assert=require('node:assert/strict'),fs=require('fs')
const source=n=>fs.readFileSync(__dirname+'/../scout-'+n+'.js','utf8')
const net=source('net'),norm=eval(net.slice(net.indexOf('const tidy='),net.indexOf('const terms='))+'\n;norm')
const ScoutSocial=eval(source('social')+'\n;ScoutSocial')
const provider=eval(source('attribution')+'\n;ScoutAttribution')
const article='帮我找在 2020 年 TEST 上提出 SAMPLE 方法的 LENS 成像论文第一作者。'
const concept='Which visual scientist invented the original sample plots in 2014?'
const cr={DOI:'10.1234/fixture',title:['Reconstruction with LENS'],published:{'date-parts':[[2020]]},
 'container-title':['A conference (TEST)'],author:[{given:'Aly',family:'Morris',sequence:'first'}]}
const oa={doi:'https://doi.org/10.1234/FIXTURE',title:cr.title[0],publication_year:2020,id:'https://openalex.org/W123',is_retracted:false,
 abstract_inverted_index:{Our:[0],method:[1],'(SAMPLE)':[2],works:[3]},authorships:[{author_position:'first',author:{display_name:'Aly Morris',id:'https://openalex.org/A123'}}]}
const text='In 2014 visual scientist [[Jane Lopez (scientist)|Jane Lopez]] introduced this chart.'
const person={title:'Jane Lopez (scientist)',extract:'Jane Lopez is a visual scientist. She is known for sample plots.'}
async function run(input,{item=cr,work=oa,claim=text,profile=person}={}){
 const get=async url=>{
  const u=new URL(url)
  let result
  if(u.hostname==='api.crossref.org')result={message:{items:[item]}}
  else if(u.hostname==='api.openalex.org')result=u.searchParams.has('search')?{results:[work]}:work
  else result={query:{pages:u.searchParams.has('titles')?[{title:'Sample plots',revisions:[{slots:{main:{content:claim}}}]}]:[profile]}}
  return {json:async()=>result}
 }
 return provider.search({norm,get,b:{topic:input},tool:(lane,name,f)=>f()},{ctx:{}})
}
;(async()=>{
 assert.equal(provider.intent('Find a podcast founder'),null)
 assert.equal(provider.intent('Who invented a database and what is their personal profile?'),null)
 const [a]=await run(article)
 assert.equal(a.name,'Aly Morris')
 assert(a.attribution.verified)
 for(const change of [{doi:'10.1234/different'},{title:'Different paper'},{publication_year:2001},{is_retracted:true},
   {abstract_inverted_index:{Others:[0],studied:[1],SAMPLE:[2]}},{authorships:[{author_position:'first',author:{display_name:'Mia Page'}}]}])
  assert.equal((await run(article,{work:{...oa,...change}})).length,0)
 assert.equal((await run(article,{item:{...cr,'container-title':['Another event']}})).length,0)
 assert.equal((await run(article.replace('第一作者','第二作者'))).length,0)
 const title='FocalMesh: Mapping a test case'
 const item={...cr,title:[title],author:[...cr.author,{given:'Jo',family:'Voss',sequence:'additional'}]}
 const work={...oa,title,authorships:[...oa.authorships,{author_position:'last',author:{display_name:'Jo Voss',id:'https://openalex.org/A124'}}]}
 const mixed='想复现 2020 年 TEST 上那篇讲解拓扑关系的 FocalMesh 论文，第一作者到底是谁？'
 assert.deepEqual(provider.intent(mixed).hints,['FocalMesh'])
 assert.equal((await run(mixed,{item,work}))[0].name,'Aly Morris')
 for(const question of ['Who was the second listed author of FocalMesh at TEST in 2020?',
  'Who was the last author of the TEST 2020 FocalMesh paper?','2020 年 TEST 上 FocalMesh 论文的第二位署名作者是谁？',
  '2020 年 TEST 上 FocalMesh 论文的二作是谁？','Who was listed last on the 2020 TEST paper FocalMesh?']){
  assert.equal((await run(question,{item,work}))[0]?.name,'Jo Voss',question)
 }
 assert.equal(provider.intent('Who is the first author of fastGraph at TestConf 2020?').venue,'TestConf')
 assert.deepEqual(provider.intent('Who is the second author of fastGraph at TestConf 2020?').hints,['fastGraph'])
 assert.equal(provider.intent('Who is the corresponding author of FocalMesh at TEST in 2020?'),null)
 assert.equal((await run(mixed,{item,work:{...work,authorships:[...work.authorships].reverse()}})).length,0)
 assert.equal((await run(mixed.replace('TEST','FAKE'),{item,work})).length,0)
 const [b]=await run(concept)
 assert.equal(b.name,'Jane Lopez')
 assert.equal((await run(concept,{claim:text.replace('introduced','reposted')})).length,0)
 assert.equal((await run(concept,{claim:text.replace('2014','2015')})).length,0)
 assert.equal((await run(concept,{profile:{...person,extract:'Jane Lopez is a climate researcher.'}})).length,0)
 console.log('PASS publication identity, byline, venue, abstract, retraction, concept creator, year and biography')
})().catch(e=>{console.error(e);process.exitCode=1})
