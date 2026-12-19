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
async function run(text,organization=office,q=query,profileURL='',pages=[]){
 const r=L.intent(q)
 const get=async url=>{
  const u=new URL(url),n=u.searchParams.get('titles')
  if(u.hostname==='www.wikidata.org')return {json:async()=>({claims:{P856:profileURL?[{mainsnak:{datavalue:{value:profileURL}}}]:[]}})}
  if(u.hostname==='zh.wikipedia.org')return {json:async()=>({query:{pages:[
   {...entry('博物艺术中心','|location = [[城市]]展馆','Q7'),langlinks:[{lang:'en',title:org}]},
   entry('城市',"'''城市'''", 'Q8')
  ]}})}
  assert(['en.wikipedia.org'].includes(u.hostname))
  return {json:async()=>({query:{pages:[n===org?entry(org,organization,'Q7'):text==null?{ns:0,title:person,missing:true}:entry(person,text,'Q11')]}})}
 }
 return L.search({b:{topic:q},get,exa:async()=>pages,tool:(_l,_n,f)=>f(),norm:N.norm},{ctx:r})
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
 assert.equal(L.intent('Who is Cloud Fixture’s current chief financial officer?').org,'Cloud Fixture')
 assert.equal(L.intent('帮我找 Cloud Fixture 的联合创始人兼 CTO').role,'Co-founder and CTO')
 assert.equal(L.intent('Cloud Fixture 的首席运营官是谁？').role,'COO')
 assert.equal(L.intent('Find the Cloud Fixture CEO').org,'Cloud Fixture')
 assert.equal(L.intent('Cloud Fixture 的 CEO，也是联合创始人').role,'Co-founder and CEO')
 assert.equal(L.intent('帮我找一家做 AI 搜索的公司的 CTO'),null)
 assert.equal(L.intent('Find me a CTO at AI startups'),null)
 assert.equal(L.intent('Who is the former CEO of Cloud Fixture?'),null)
 assert.equal(L.intent('Which CEO runs a startup?'),null)
 assert.equal(L.intent('Who are the CEO and CTO of Cloud Fixture?'),null)
 assert(L.roleOK('Co-Founder & Chief Technical Officer','Co-founder and CTO'))
 assert(!L.roleOK('Chief Technology Officer','Co-founder and CTO'))
 assert(!L.roleOK('Former CEO','CEO'))
 const founderQuestion='Who is the co-founder and CEO of '+org+'?'
 const roster='|name = '+org+'\n|founders = {{ubl|[['+person+']]|[[Morgan Sample]]}}\n|key_people = {{ubl|[['+person+']] (CEO)|[[Taylor Sample]] (CTO)}}\n|website = https://museum.example.org/'
 const leader="|title = Co-founder and CEO of [["+org+"]]\n'''"+person+"''' is the co-founder and CEO of [["+org+"]]."
 assert.equal((await run(leader,roster,founderQuestion))[0].name,person)
 assert.equal((await run(leader,roster,founderQuestion.replace('co-founder and ','')))[0].name,person)
 for(const bad of [
  leader.replace('is the','was the'),leader.replace('is the','is a former'),
  leader.replace('is the','will become the'),leader.replace('is the','used to be the'),
  leader.replaceAll(org,'Other Firm'),leader.replaceAll('Co-founder and ','').replaceAll('co-founder and ',''),
  "'''"+person+"''' is the co-founder of Other Firm and CEO of "+org+".",
  leader+'\n|death_date = 2012',leader+'\n|term = 2001–2011',leader+'\n|term = 2099–present',
  leader+' She stepped down as CEO of '+org+' in 2023.'
 ])assert.equal((await run(bad,roster,founderQuestion)).length,0,bad)
 for(const bad of [
  roster.replace(person,'Other Example'),roster.replace(' (CTO)',' (CEO)'),roster.replace(' (CEO)',' (former CEO)'),
  roster.replace(' (CEO)',' (acting CEO)'),roster+'\n|defunct = 2015',roster.replace('|[[Morgan Sample]]','')
 ])assert.equal((await run(leader,bad,founderQuestion)).length,0,bad)
 const techQuestion='Who is the CTO of '+org+'?'
 const techOrg=roster.replace(' (CTO)',' (CFO)').replace(' (CEO)',' (CTO)')
 const techBio="|title = CTO of [["+org+"]]\n'''"+person+"''' is the Chief Technology Officer and executive vice president for technology and engineering at [["+org+"]]."
 assert.equal((await run(techBio,techOrg,techQuestion))[0].name,person)
 assert.equal((await run(techBio,techOrg,founderQuestion)).length,0)
 assert.equal((await run(techBio,techOrg,techQuestion+' Please provide the official source.'))[0].leader.verified,false)
 // A nested roster can list current officers separately from a dated list.
 const embedded='|label2 = Chair & CEO\n|data2 = [['+person+']]\n|label3 = President\n|data3 = [[Other Example]]\n|key_people = Historical Officer (CEO, 1970–1978)'
 const concurrent="|office = Chair of the Board of [["+org+"]]\n|term_start = June 2018\n|term_end =\n|office1 = CEO of [["+org+"]]\n|term_start1 = July 2016\n|term_end1 =\n'''"+person+"''' has been the Chair and CEO of "+org+"."
 for(const q of ['博物艺术中心现在由谁同时担任董事长和 CEO？','关于博物艺术中心，现任董事长兼 CEO 是谁？','谁在博物艺术中心担任董事长和首席执行官？']){
  assert.equal(L.intent(q).org,'博物艺术中心')
  assert.equal((await run(concurrent,embedded,q))[0].name,person)
 }
 for(const bad of [concurrent.replace('term_end1 =','term_end1 = July 2019'),concurrent.replace('June 2018','June 2099'),
  concurrent.replace('Board of [['+org+']]','Board of Another Firm'),concurrent.replace('term_end =','successor = Taylor Example')]){
  assert.equal((await run(bad,embedded,dualQuestion)).length,0)
 }
 assert.equal((await run(concurrent,embedded.replace('Chair & CEO','Chair').replace('President','CEO'),dualQuestion)).length,0)
 assert.equal((await run(concurrent,embedded.replace('President','Chair and CEO'),dualQuestion)).length,0)
 const financeQ='Who currently leads finance at '+org+' as CFO?'
 const financeBio="'''"+person+"''' is executive vice president and chief financial officer of [["+org+"]]."
 const financeOrg=roster.replace('(CEO)','(CFO)')
 for(const q of [financeQ,'At '+org+', who serves as CFO?',org+'’s current CFO?', '我想了解博物艺术中心。现在谁在担任首席财务官？']){
  assert.equal(L.intent(q).role,'CFO')
  assert.equal((await run(financeBio,financeOrg,q))[0].name,person)
 }
 assert.equal(L.intent('Who previously led finance at Sky Fixture as CFO?'),null)
 assert.equal(L.intent('Who leads finance at Sky Fixture and Sky Cloud as CFO?'),null)
 const bioPage={title:person+' | Leadership',url:profileURL,text:person+' is the chief financial officer of '+org+'.'}
 const withSource=async page=>(await run(financeBio,financeOrg,financeQ+' Include an official biography.','',[page]))[0].leader
 assert.equal((await withSource(bioPage)).proof.url,profileURL)
 assert.equal((await run(null,financeOrg,financeQ,'',[bioPage]))[0].leader.proof.url,profileURL)
 assert.equal((await run(null,financeOrg,financeQ,'',[{...bioPage,url:lookalike}])).length,0)
 assert.equal((await run(null,financeOrg,financeQ,'',[{...bioPage,text:bioPage.text.replace(' is ',' was ')}])).length,0)
 for(const bad of [{...bioPage,url:lookalike},{...bioPage,text:bioPage.text.replace(' is ',' was ')},
  {...bioPage,text:bioPage.text.replace(org,'Another Firm')},{...bioPage,url:profileURL.replace('/exec/','/blog/')}])assert.equal((await withSource(bad)).verified,false)
 const two='President and CEO'
 for(const q of [
  '我们在准备访谈名单，想确认 NORTHWIND, Inc. 目前的总裁兼首席执行官是谁。请给一条能看出两个职务的公司公开资料。',
  'Who is the current president and CEO of NORTHWIND, Inc.?',
  'Who is NORTHWIND, Inc.’s current president & chief executive officer?',
  'NORTHWIND，Inc. 的 CEO 兼总裁是谁？',
  'At NORTHWIND, Inc., who serves as president and CEO?'
 ]){
  assert.equal(L.intent(q)?.org,'NORTHWIND, Inc.',q)
  assert.equal(L.intent(q).role,two)
 }
 assert.equal(L.intent('请问 Rainfall Co., Ltd. 现任首席运营官是谁？').org,'Rainfall Co., Ltd.')
 assert.equal(L.intent('Who is the CEO of Northwind Corp.?').org,'Northwind Corp.')
 assert.equal(L.intent('谁担任总裁兼首席执行官？'),null)
 assert.equal(L.intent('谁担任晨星的副总裁兼首席执行官？'),null)
 assert.equal(L.intent('Who is the vice president and CEO of Northwind?'),null)
 assert(L.roleOK('Chief Executive Officer & President',two))
 for(const bad of ['CEO','Deputy president and CEO','President of Other Firm and CEO','former President and CEO','CEO and vice president'])
  assert(!L.roleOK(bad,two))
 const presidentQuestion=org+' 目前的总裁兼首席执行官是谁？请给公司公开资料。'
 const bothOffice=roster.replace('(CEO)','(President & CEO)')
 const bothBio=leader.replaceAll(/co-founder and/gi,'President and')
 const bothSource={...bioPage,text:person+' is the president and chief executive officer of '+org+'.'}
 const correct=await run(bothBio,bothOffice,presidentQuestion,'',[bothSource])
 const wrapped=bothOffice.replace(' (President & CEO)',' <br /> ([[President (corporate title)|president]] and [[Chief executive officer|CEO]])')
 assert.equal((await run(bothBio,wrapped,presidentQuestion,'',[bothSource]))[0].leader.verified,true)
 assert.equal((await run(bothBio,wrapped.replace('<br />','<br />Second Person '),presidentQuestion,'',[bothSource])).length,0)
 assert.equal(correct[0].leader.proof.url,profileURL)
 assert.equal(correct[0].leader.verified,true)
 assert.equal((await run(bothBio,bothOffice,presidentQuestion,'',[bioPage]))[0].leader.verified,false)
 assert.equal((await run(leader,bothOffice,presidentQuestion)).length,0)
 assert.equal((await run(bothBio,roster,presidentQuestion)).length,0)
 // A short name shared with a common noun must resolve to exactly one
 // company. The title alone or an executive with a similar employer is not enough.
 const noun=entry('Nimbus','A cloud formation in the upper atmosphere.','Q101')
 const company=(title='Nimbus Inc.',legal='Nimbus Inc.',id='Q102')=>entry(title,
  '{{Infobox company\n| name = '+legal+'\n| key_people = [['+person+']] (CEO)\n| website = https://nimbus.example.org/\n}}',id)
 const leaderPage=entry(person,"'''"+person+"''' is the CEO of [[Nimbus Inc.]].",'Q103')
 async function homonym(alternatives,q='Nimbus 现在的 CEO 是谁？',direct=noun){
  const get=async url=>{
   const titles=new URL(url).searchParams.get('titles')
   const pages=titles?.includes('|')?alternatives:[titles===person?leaderPage:direct]
   return {json:async()=>({query:{pages}})}
  }
  return L.search({b:{topic:q},get,tool:(_l,_n,f)=>f(),norm:N.norm},{ctx:L.intent(q)})
 }
 assert.equal((await homonym([noun,company()]))[0].name,person)
 assert.equal((await homonym([company('Nimbus (company)'),company()]))[0].name,person)
 assert.equal((await homonym([company()],'Nimbus 现在的 CEO 是谁？能附上公司自己公布的在任资料吗？'))[0].leader.verified,false)
 for(const candidates of [[noun],[company('Unrelated Inc.')],[company('Nimbus Inc.','Nimbus Robotics Inc.')],
   [company(),company('Nimbus Ltd.','Nimbus Ltd.','Q104')],[company('Nimbus Inc.','','Q105')]])
  assert.equal((await homonym(candidates)).length,0)
 assert.equal((await homonym([company('Nimbus Ltd.','Nimbus Ltd.')],'Who is the CEO of Nimbus, Inc.?')).length,0)
 assert.equal((await homonym([company()],undefined,company('Nimbus','Nimbus Robotics Inc.'))).length,0)
 console.log('PASS leadership: bilingual intent, current office, founder and office, concurrent titles, stale, ambiguous and conflicting records')
})().catch(e=>{console.error(e);process.exitCode=1})
