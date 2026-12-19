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
async function run(input,{item=cr,work=oa,claim=text,profile=person,html}={}){
 const get=async url=>{
  const u=new URL(url)
  let result
  if(u.hostname==='proceedings.mlr.press')return {text:async()=>html}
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
 const paraphrase='I’m preparing a seminar on the original FocalMesh work. Who is listed second on the WAASE 2020 paper about mapping sparse patches for precise surface estimation?'
 const actualTitle='FocalMesh: Mapping sparse patches for accurate surface estimation'
 const publisher='https://journal.example.org/volume17/44'
 const record={...item,title:[actualTitle],resource:{primary:{URL:publisher}},
  'container-title':['Proceedings of the 2020 Conference of the West American Chapter of the Association for Scientific Engineering: Volume 1']}
 const byline={...work,title:actualTitle}
 const find=(q,publication=record,index=byline)=>run(q,{item:publication,work:index})
 for(const q of [paraphrase,paraphrase.replace('listed second on','credited 2nd in'),paraphrase.replace('listed second on','appears second on')]){
  const [r]=await find(q)
  assert.equal(r?.name,'Jo Voss',q)
  assert.equal(r.attribution.proof.url,'https://doi.org/10.1234/fixture')
  assert.match(r.attribution.proof.excerpt,/1\. Aly Morris · 2\. Jo Voss/)
  assert.equal(r.attribution.records[0].url,publisher)
 }
 assert.equal((await find(paraphrase.replace('WAASE','WAAXE'))).length,0)
 assert.equal((await find(paraphrase.replace('mapping sparse patches for precise surface estimation','forecasting future trends in network security'))).length,0)
 assert.equal((await find(paraphrase,record,{...byline,authorships:[{author:{display_name:'Alex Lopez'}},work.authorships[1]]})).length,0)
 assert.equal((await find(paraphrase,record,{...byline,authorships:[...work.authorships,work.authorships[1]]})).length,0)
 const [safe]=await find(paraphrase,{...record,resource:{primary:{URL:'javascript:invalid'}}})
 assert.equal(safe.attribution.records.some(r=>r.url.startsWith('javascript:')),false)
 assert.equal(provider.intent('Who is the first author of fastGraph at TestConf 2020?').venue,'TestConf')
 assert.deepEqual(provider.intent('Who is the second author of fastGraph at TestConf 2020?').hints,['fastGraph'])
 assert.equal(provider.intent('Who is the corresponding author of FocalMesh at TEST in 2020?'),null)
 assert.equal((await run(mixed,{item,work:{...work,authorships:[...work.authorships].reverse()}})).length,0)
 assert.equal((await run(mixed.replace('TEST','FAKE'),{item,work})).length,0)
 const proceedings='https://proceedings.mlr.press/v82/example21a.html'
 const submitted={...work,authorships:work.authorships.map((v,i)=>({...v,raw_author_name:i?'Voss, Jo':'Morris, Aly'})),publication_year:2019,doi:'https://doi.org/10.48550/arxiv.1900.00001',locations:[
  {version:'submittedVersion',landing_page_url:'https://arxiv.org/abs/1900.00001'},
  {version:'publishedVersion',landing_page_url:proceedings,source:{display_name:'Test Event on Scientific Tools'}}]}
 const html=[['title',title],['author','Aly Morris'],['author','Jo Voss'],['publication_date','2020/08/01'],
  ['conference_title','Test Event on Scientific Tools'],['abstract_html_url',proceedings]].map(([k,v])=>'<meta name="citation_'+k+'" content="'+v+'"/>').join('')
 const conference='谁是 TEST 2020 论文《'+title+'》的第二作者？'
 const [published]=await run(conference,{work:submitted,html})
 assert.equal(published.name,'Jo Voss')
 assert.equal(published.attribution.proof.url,proceedings)
 for(const bad of [html.replace('2020','2019'),html.replace('Jo Voss','Lee Voss'),html.replace('Aly Morris','Jo Voss'),
  html.replace('FocalMesh','Other'),html.replace('Scientific Tools','Social Engineering')])
  assert.equal((await run(conference,{work:submitted,html:bad})).length,0)
 for(const change of [{is_retracted:true},{locations:submitted.locations.slice(0,1)},
  {locations:[{version:'publishedVersion',landing_page_url:'https://misleading.example/foreign.html'}]}])
  assert.equal((await run(conference,{work:{...submitted,...change},html})).length,0)
 const method='Shadow Mapping'
 const invitations=[
  'I am organising a reading group on '+method+'. Who is listed first on the TEST 2020 paper that introduced the method?',
  'Who was the first author of the TEST 2020 paper introducing the '+method+' algorithm?',
  '读书会准备讨论 '+method+'。谁是 2020 年 TEST 上提出该方法的论文第一作者？',
  '组会想讲 '+method+'，2020 年 TEST 提出该方法的第一作者是谁？'
 ]
 const namedTitle=method+': Mapping a test case'
 const evidence=html.replace(title,namedTitle).replace('Test Event on Scientific Tools','Proceedings of the 15th Test Event on Scientific Tools')
 for(const q of invitations){
  assert.deepEqual(provider.intent(q).hints,[method],q)
  assert.equal(provider.intent(q).venue,'TEST',q)
  assert.equal((await run(q,{work:{...submitted,title:namedTitle},html:evidence}))[0]?.name,'Aly Morris',q)
 }
 assert.equal(provider.intent('Who is listed first on the TEST 2020 paper that introduced the method?'),null)
 const compared={...submitted,title:'A comparison with '+method,abstract_inverted_index:{We:[0],introduce:[1],something:[2],based:[3],on:[4],Shadow:[5],Mapping:[6]}}
 assert.equal((await run(invitations[0],{work:compared,html:html.replace(title,compared.title)})).length,0)
 assert.equal((await run(invitations[0],{work:{...submitted,title:namedTitle},html:evidence.replace('Aly Morris','Another Person')})).length,0)
 const [b]=await run(concept)
 assert.equal(b.name,'Jane Lopez')
 assert.equal((await run(concept,{claim:text.replace('introduced','reposted')})).length,0)
 assert.equal((await run(concept,{claim:text.replace('2014','2015')})).length,0)
 assert.equal((await run(concept,{profile:{...person,extract:'Jane Lopez is a climate researcher.'}})).length,0)
 if(process.argv.length>2){
  const command=require('node:util').promisify(require('node:child_process').execFile)
  const get=async(url,opt,ms)=>{
   assert(['api.crossref.org','api.openalex.org','proceedings.mlr.press'].includes(new URL(url).hostname))
   const {stdout}=await command('curl',['--compressed','--max-time',String(ms/1000),'-fsS','-H','Origin: https://yinghe-cmyk.github.io',url],{maxBuffer:12000000})
   return {text:()=>stdout,json:()=>JSON.parse(stdout)}
  }
  const tool=async(lane,label,fn,fallback)=>{try{return await fn()}catch(e){if(e.code==='ERR_ASSERTION')throw e;console.log(label,e.stderr?.slice(-100)||e.message.slice(0,75));return fallback}}
  for(const topic of process.argv.slice(2)){
   const matches=await provider.search({b:{topic,cn:/[\u3400-\u9fff]/.test(topic)},norm,tool,get},{ctx:{}})
   console.log(JSON.stringify(matches.map(({name,url,attribution})=>({name,url,attribution}))))
   if(!matches.length)process.exitCode=1
  }
 }
 console.log('PASS publication identity, byline, venue, abstract, retraction, concept creator, year and biography')
})().catch(e=>{console.error(e);process.exitCode=1})
