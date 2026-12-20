// Synthetic records; both role and workplace must belong to this invention.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams})
for(const name of ['social','x','origin'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+name+'.js','utf8'),scope)
const [origin,contact]=vm.runInContext('[ScoutOrigin,ScoutX]',scope)
const cn='我在整理实验历史，想在 X 上关注当年在 North Lab 发明折影仪的那位本人。'
const en='Who invented the Folding Viewer while at North Lab? Please give their Twitter.'
for(const [input,title] of [[cn,'折影仪'],[en,'Folding Viewer']]){
 const ctx=origin.intent(input)
 assert.equal(ctx.invention,title)
 assert.equal(ctx.institution,'North Lab')
 assert(ctx.requireX)
}
for(const input of ['Who founded North Lab?', '找一个开发者', 'Who invented a new tool?', 'Who filed a patent for the Folding Viewer?'])assert.equal(origin.intent(input),null)
const claim=value=>({mainsnak:{datavalue:{value}}})
const id=q=>claim({id:q})
const item=(name,claims)=>({labels:{en:{value:name}},sitelinks:{enwiki:{title:name}},claims})
const entities={
 Q10:item('Folding Viewer',{P61:[id('Q21'),id('Q22')]}),
 Q11:item('North Lab',{}),
 Q21:item('Lee Green',{P31:[id('Q5')],P108:[{...id('Q11'),qualifiers:{P582:[{}]}}],P2002:[claim('examplerecord')]}),
 Q22:item('Sam West',{P31:[id('Q5')],P108:[id('Q11')]})
}
for(const [key,value] of Object.entries(entities))value.id=key
const lead="The '''Folding Viewer''' (also called the '''Viewer''') is an optical device. The Viewer was invented by [[Lee Green]] while at [[North Lab]] in 1988."
const main={content:lead}
const page={ns:0,title:'Folding Viewer',pageprops:{wikibase_item:'Q10'},revisions:[{slots:{main}}]}
const o={tool:(a,b,f)=>f(),norm:v=>v.toLowerCase(),valid:v=>v,get:async url=>{
 const u=new URL(url),term=u.searchParams.get('search')
 if(term)return {json:async()=>({search:[{label:term,id:term==='North Lab'?'Q11':'Q10'}]})}
 if(u.hostname==='en.wikipedia.org')return {json:async()=>({query:{pages:[page]}})}
 return {json:async()=>({entities})}
}}
const check=()=>origin.search(o,{ctx:origin.intent(cn)})
;(async()=>{
 const rows=await check()
 assert.equal(rows.length,1)
 assert.equal(rows[0].personId,'Q21')
 assert.match(rows[0].builder.proof.excerpt,/Lee Green.+North Lab/)
 assert(rows[0].builder.records.some(r=>r.url.endsWith('#P108')))
 await contact.resolve(o,rows)
 assert.equal(rows[0].social.url,'https://x.com/examplerecord')
 assert(rows[0].social.source.endsWith('Q21#P2002'))
 entities.Q21.claims.P2002.push(claim('otherrecord'))
 const conflict=await check()
 await contact.resolve(o,conflict)
 assert(!conflict[0].social)
 for(const bad of [lead.replace('North Lab','South Lab'),lead.replace('Viewer was','Engine was'),lead.replace('Viewer was','Viewer prototype was'),lead.replace('was invented','was not invented'),lead.replace('Lee Green','Sam Smith')]){
  main.content=bad
  assert.equal((await check()).length,0)
 }
 main.content=lead
 entities.Q21.claims.P108=[]
 assert.equal((await check()).length,0)
 const input='Who first proposed “Thread Notes” on Twitter in 2012? Give their personal account and original link.'
 const spec=origin.intent(input)
 assert.equal(spec.proposalTerm,'Thread Notes')
 assert.equal(spec.year,'2012')
 assert(spec.requireX)
 assert.equal(origin.intent('谁最先提议在推特用 # 为讨论分组？').proposalTerm,'hashtag')
 assert.equal(origin.intent('Who suggested using $ to mark a stock ticker on Twitter?').proposalTerm,'cashtag')
 assert.equal(origin.intent('Who proposed a merger on Twitter?'),null)
 const citation='{{Cite tweet|user=riverreports|number=12009021|author=Jo River|title=Should we use thread notes for this?|date=July 18, 2012}}'
 const historical=citation.replace('riverreports','riverold').replace('July 18, 2012','2012-07-18')
 const source='Thread Notes was first proposed by [[Jo River (author)|Jo River]] in a 2012 tweet.<ref>'+historical+'</ref>'
 const bio='River proposed Thread Notes on Twitter.<ref>'+citation+'</ref>'
 const data={topic:source,bio,person:item('Jo River',{P31:[id('Q5')],P2002:[claim('riverreports')]})}
 data.person.sitelinks.enwiki.title='Jo River (writer)'
 const api={...o,get:async url=>{
  const u=new URL(url)
  if(u.hostname==='www.wikidata.org')return {json:async()=>({entities:{Q43:data.person}})}
  const work=u.searchParams.get('titles')===spec.proposalTerm
  const p={ns:0,title:work?spec.proposalTerm:'Jo River (writer)',pageprops:{wikibase_item:work?'Q42':'Q43'},revisions:[{slots:{main:{content:work?data.topic:data.bio}}}]}
  return {json:async()=>({query:{redirects:[{from:'Jo River (author)',to:'Jo River (writer)'}],pages:[p]}})}
 }}
 const find=()=>origin.search(api,{ctx:spec})
 const [result]=await find()
 assert.equal(result.proposal.url,'https://x.com/riverreports/status/12009021')
 assert.match(result.proposal.excerpt,/2012-07-18/)
 assert(result.builder.records.some(v=>v.url.endsWith('Q43#P2002')))
 for(const bad of [bio.replace('12009021','99999999'),bio.replace('July 18','July 17'),bio.replace('Jo River','Bo River'),bio.replace('riverreports','otherhandle')]){
  data.bio=bad
  assert.equal((await find()).length,0)
 }
 data.bio=bio
 for(const bad of [source.replace('first proposed','later reported'),source.replace('first proposed','not first proposed'),source.replace('2012-07','2014-07')]){
  data.topic=bad
  assert.equal((await find()).length,0)
 }
 data.topic=source
 data.person.claims.P2002.push(claim('otherhandle'))
 assert.equal((await find()).length,0)
 console.log('PASS multilingual invention search, article credits, past affiliation, unrelated invention, account proof, proposed conventions, date and status conflicts')
})().catch(e=>{console.error(e);process.exitCode=1})
