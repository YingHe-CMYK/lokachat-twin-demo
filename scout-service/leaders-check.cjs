// Synthetic institutional and biography records. Test isolation uses no network.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,window:{}})
for(const f of ['scout-social','scout-net','scout-leaders'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),scope)
const [L,N]=vm.runInContext('[ScoutLeaders,OpenScout]',scope)
const entry=(title,text,id)=>({ns:0,title,pageprops:{wikibase_item:id},revisions:[{slots:{main:{content:text}}}]})
const org='Museum of New Works'
const title='Director and CEO of the '+org
const person='Casey Example'
const bio="|office1 = "+title+"\n|term_start1 = July 2023\n|term_end1 = \n|successor1 = \n'''"+person+"''' is the "+title+'.'
const query='Who is the current director and CEO of the '+org+'?'
const office='|director = [['+person+']]\n|website = {{URL|https://museum.example.org/}}'
async function run(text,organization=office,q=query,profileURL=''){
 const r=L.intent(q)
 const get=async url=>{
  const u=new URL(url),n=u.searchParams.get('titles')
  if(u.hostname==='www.wikidata.org')return {json:async()=>({claims:{P856:profileURL?[{mainsnak:{datavalue:{value:profileURL}}}]:[]}})}
  if(u.hostname==='zh.wikipedia.org')return {json:async()=>({query:{pages:[
   {...entry('博物艺术中心','|location = [[城市]]展馆','Q7'),langlinks:[{lang:'en',title:org}]},
   entry('城市',"'''城市'''", 'Q8')
  ]}})}
  assert(['en.wikipedia.org'].includes(u.hostname))
  return {json:async()=>({query:{pages:[n===org?entry(org,organization,'Q7'):entry(person,text,'Q11')]}})}
 }
 return L.search({b:{topic:q},get,tool:(_l,_n,f)=>f(),norm:N.norm},{ctx:r})
}
;(async()=>{
 assert.equal(L.intent('Who is the deputy director of the City Archive?'),null)
 assert.equal(L.intent('Who is the Director-General of the City Archive?').role,'Director General')
 assert.equal(L.intent('帮我找城市博物艺术中心的现任馆长兼CEO').org,'城市博物艺术中心')
 assert(!L.roleOK('Director General','Director'))
 assert(!L.roleOK('Director','Director and CEO'))
 assert.equal((await run(bio))[0].name,person)
 assert.equal((await run(bio,office,'帮我找城市博物艺术中心的现任馆长兼CEO'))[0].name,person)
 assert.equal((await run(bio.replace('term_end1 = ','term_end1 = 2025'))).length,0)
 assert.equal((await run(bio.replace('July 2023','July 2099'))).length,0)
 assert.equal((await run(bio.replace('is the','was the'))).length,0)
 assert.equal((await run(bio.replace('and CEO',''))).length,0)
 assert.equal((await run(bio.replace(org,'Other Museum'))).length,0)
 const dualQuestion='Who serves as chairman and CEO of '+org+'? Please provide the company’s own confirmation.'
 const organization='|key_people = {{ubl|[[Other Example]] (vice chair)\n|[['+person+']] (chairman and CEO)}}\n|website = {{URL|https://museum.example.org/}}'
 const profileURL='https://profiles.museum.example.org/exec/casey-example/'
 const dualBio="|title = {{ubl | CEO of [["+org+"]] (since 2012) | Chair of "+org+" (since 2021)}}\n'''"+person+"''' is the chair and CEO of "+org+".<ref>{{cite web|url="+profileURL+"|title="+person+"}}</ref>"
 assert.equal(L.intent('想邀请博物艺术中心现任总干事，请给官方资料。').org,'博物艺术中心')
 assert.equal(L.intent('请问博物艺术中心董事长兼CEO是谁？').role,'Chairman and CEO')
 assert.equal((await run(bio,office,'博物艺术中心现任馆长兼CEO是谁？'))[0].name,person)
 assert(!L.roleOK('Vice Chair and CEO','Chairman and CEO'))
 const result=(await run(dualBio,organization,dualQuestion,profileURL))[0]
 assert.equal(result.leader.proof.url,profileURL)
 assert.equal(result.leader.verified,true)
 assert.equal((await run(dualBio,organization,dualQuestion))[0].leader.verified,false)
 const lookalike=profileURL.replace('example.org','example.org.unrelated.test')
 assert.equal((await run(dualBio.replace(profileURL,lookalike),organization,dualQuestion,lookalike))[0].leader.verified,false)
 assert.equal((await run(dualBio,organization.replace('chairman and CEO','CEO'),dualQuestion,profileURL)).length,0)
 assert.equal((await run(dualBio.replace('since 2021','since 2099'),organization,dualQuestion,profileURL)).length,0)
 console.log('PASS role, dual title, geographic title, current term, stale, prospective and conflicting records')
})().catch(e=>{console.error(e);process.exitCode=1})
