// Offline regression. Use the page's actual planner, retrieval budget and
// ranking path. All names and pages below are synthetic, including the bios.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const env=vm.createContext({URL,URLSearchParams,performance,AbortController,AbortSignal,window:{}})
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,G,S,O,W]=vm.runInContext('[ScoutIntent,ScoutGuests,ScoutScope,OpenScout,ScoutWorkFirst]',env)
const plan=q=>S.adapt(G.adapt(I.portrait(q,{},O.norm,O.terms),q),q)
const field=require('./field17.json').rows
const open=field.find(r=>r.q.includes('第二家面包店')).q
const repeat=field.find(r=>r.q.includes('社区面包店')).q
const recruit='我要招聘一位亲自负责过从一家店扩到多家店的运营负责人，必须有面包店经验。'
const peer='想找同行聊聊，亲自做过会员复购的面包店老板。'
const director='Mira Linton, operations director at Amber Bakery, '
const marketing='Mira Linton, marketing director at Amber Bakery, '
const owner='Mira Linton, owner of Amber Bakery, '
const grow='grew the bakery from one store to six stores.'
const program='ran its customer loyalty program.'
const bio='Mira Linton is the owner of Amber Bakery. She speaks regularly at the neighborhood association.'
const cases=[
 [open,director+grow],
 [open,director.replace('operations director','Director of Operations')+grow],
 [open,director.replace('operations director','VP of Operations')+grow],
 [recruit,director.replace('operations director','Head of Retail Operations')+grow],
 [open,director+'expanded the business from a single shop to five locations.'],
 [open,owner+'led the expansion from one to three stores.'],
 [recruit,owner+'scaled Amber Bakery from one location to four in three years.'],
 [repeat,marketing+program],
 [repeat,marketing.replace('director','supervisor')+program],
 [repeat,owner+'managed the customer loyalty program.'],
 [peer,owner+'rolled out a new customer loyalty scheme.'],
 [peer,owner+'administered the rewards program for three years.']
]
for(const [q,text] of cases){
 const r=W.rows(text,plan(q))[0]
 assert.equal(r?.name,'Mira Linton',text)
 assert.equal(r.org,'Amber Bakery',text)
 assert.equal(r?.credit,true,text)
 assert.equal(r.ownerOperated,text.startsWith(owner),text)
}
const negatives=[
 [open,owner+'owns six stores.'],
 [open,owner+'grew her team from one employee to six employees.'],
 [open,owner+'grew sales from one store to six million dollars.'],
 [open,owner+'expanded the business from one store to six employees.'],
 [open,owner+'grew a coffee chain from one store to six stores.'],
 [open,owner+'helped grow a bakery from one store to six stores.'],
 [open,owner+'led a workshop where the team '+grow],
 [open,owner+'led operations and Kim '+grow],
 [open,owner+'managed hiring. Another executive '+grow],
 [open,owner+'said her team '+grow],
 [open,director.replace('Amber Bakery','Amber Clothing')+'expanded the business from one store to six stores.'],
 [open,director.replace('Amber Bakery','Amber Clothing')+'grew the chain from one store to six stores near a bakery.'],
 [open,director.replace('operations director','software engineer')+grow],
 [open,owner.replace('owner','former owner')+grow],
 [open,owner.replace('owner','product owner')+grow],
 [open,owner.replace('owner','owner advisor')+grow],
 [repeat,owner+'ran the software vendor behind a customer loyalty program.'],
 [repeat,owner+'ran a survey about customer loyalty programs.'],
 [repeat,marketing+'ran marketing and the team managed the customer loyalty program.'],
 [repeat,marketing+'led training for a customer loyalty program.'],
 [repeat,marketing+'led a team that ran its customer loyalty program.'],
 [repeat,marketing+'ran interviews with applicants to manage a customer loyalty program.'],
 [repeat,marketing+'plans to launch a customer loyalty program.'],
 [repeat,owner+'never ran its customer loyalty program.'],
 [repeat,owner+grow],
 [peer,owner.replace('Bakery','Pharmacy')+program],
 [peer,owner.replace('Bakery','Pharmacy')+'ran a customer loyalty program for pharmacies near a bakery.']
]
for(const [q,text] of negatives)assert(!W.rows(text,plan(q)).some(r=>r.credit||r.ownerOperated),text)

const report='https://journal.example.com/awards',identity='https://studio.example.org/bio'
const episode='https://podcasts.apple.com/us/podcast/sample/id7777?i=1111'
const needX=open+' 必须有本人的 X 账号。'
const page=(url,body)=>'Title: Community highlights\nURL: '+url+'\nText: '+body+' A regional business group published these profiles with additional information in its local newsletter.'
async function replay(q,contribution,record=bio,second=identity,teaser=contribution){
 const pages=[page(report,contribution)]
 if(second!==episode)pages.push(page(second,record))
 const reads=[]
 let calls=0
 env.fetch=async(url,opt={})=>{
  if(second===episode&&url.startsWith('https://itunes.apple.com/search?'))return Response.json({results:[{
   collectionId:7777,trackViewUrl:episode,description:record,trackName:'An interview with Mira Linton',collectionName:'Local fixtures'
  }]})
  if(url!=='https://mcp.exa.ai/mcp')return Response.json({decision:{},results:[],search:[],items:[]})
  calls++
  const args=JSON.parse(opt.body).params.arguments
  if(args.urls)reads.push(...args.urls)
  const records=args.urls?pages.filter(p=>args.urls.some(u=>p.includes(u))):args.query.includes('projects interviews')?[page(report,teaser),...pages.slice(1)]:[]
  return Response.json({result:{content:records.map(text=>({text}))}})
 }
 const r=await O.create(q,new AbortController().signal,()=>{})
 assert(calls<=4,'Requests must stay within the shared web budget')
 assert(reads.includes(report)&&(second===episode||reads.includes(second)),'Expected read-back of evidence pages for '+q)
 return r
}
async function run(){
 for(const [q,claim] of [[open,owner+grow],[repeat,owner+program],[recruit,owner+grow],[peer,owner+program]]){
  const result=await replay(q,claim)
  const matches=result.candidates.filter(x=>x.confirmed)
  assert.equal(matches.length,1,q)
  assert.equal(matches[0].kind,'workFirst')
  assert.equal(matches[0].workFirst.ownerOperated,true)
  assert.equal(matches[0].workFirst.proof.url,report)
  assert.equal(matches[0].workFirst.records[0].url,identity)
  assert.equal(matches[0].workFirst.proof.excerpt,claim)
 }
 const listed=bio+'<br>Follow Mira Linton on X: https://x.com/test_fixture21'
 const withX=await replay(needX,owner+grow,listed,episode)
 const candidate=withX.candidates.find(x=>x.confirmed)
 assert.equal(candidate?.social?.url,'https://x.com/test_fixture21')
 assert.equal(candidate.social.source,episode)
 const reject=[
  [open,owner+'oversaw a local bakery with six locations.',bio,identity,owner+grow],
  [open,owner+grow,bio.replace('Mira','Anna')],
  [open,owner+grow,bio.replace('Amber Bakery','Silver Bakery')],
  [open,owner+grow,bio.replace('owner','director')],
  [open,owner+grow,bio,'https://other.example.com/biography'],
  [repeat,owner+program,owner+program],
  [peer,owner+'led training for a customer loyalty program.'],
  [recruit,owner+'oversaw a team that '+grow],
  [needX,owner+grow],
  [needX,owner+grow,listed.replace('Follow Mira','Follow Anna'),episode]
 ]
 for(const args of reject)assert.equal((await replay(...args)).stats.confirmed,0,args.slice(0,3).join(' '))
 console.log('PASS work attribution · '+cases.length+' direct actions, '+negatives.length+' rejected claims, 5 verified and '+reject.length+' blocked offline search replays')
}
run().catch(e=>{console.error(e);process.exitCode=1})
