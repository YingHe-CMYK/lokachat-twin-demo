// Offline fixtures only. Exercise the same unassisted search plan as Pages.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,O,P,X,S]=vm.runInContext('[ScoutIntent,OpenScout,PeopleScout,ScoutX,ScoutSocial]',env)
const {norm,valid}=O
const name='Mira Hall',org='LakeForge',li='https://www.linkedin.com/in/mira-hall/'
const person={name,org,li,confirmed:true}
const user='lake_writer',profile='https://x.com/'+user
const title=name+' · '+org
const intro=name+' is a developer at '+org+'. '
const page=(text,heading=title)=>({title:heading,url:'https://bios.example.org/mira',text:intro+text})
let checks=0
const same=(got,want,label)=>{assert.equal(got,want,label);checks++}
const link=p=>S.attached(person,[p],norm)?.handle
const fake='https://x.com/jo_hall'
const other='Bob Hall, founder of StoneFerry. https://linkedin.com/in/bob-hall/ '+fake
const p1='[LinkedIn]('+li+') · [X]('+profile+'?s=20)'
const p2='[Twitter]('+profile+') | LinkedIn: '+li
const account=h=>({provider:'twitter',url:'https://twitter.com/'+h})
async function viaGitHub(accounts,overrides={}){
 const git={id:1567,type:'User',name,login:'mira-demo',company:org,html_url:'https://github.com/mira-demo',...overrides}
 const x={...person},calls=[]
 const o={norm,valid,tool:async(l,n,f)=>f(),exa:async()=>[],get:async url=>{
  calls.push(url)
  const body=new URL(url).hostname==='www.wikidata.org'?{search:[]}:
   url.endsWith('/social_accounts')?accounts:url.includes('/search/users?')?{items:[git]}:git
  return {json:async()=>body}
 }}
 const result=await S.enrich(x,o)
 return {result,x,lookups:calls.filter(url=>url.endsWith('/social_accounts')).length}
}
async function run(){
 for(const q of [
  'Who wrote the original paper introducing retrieval-augmented generation? I need the first author’s own X account.',
  'Find a developer on Twitter who works on speech editing.',
  'Which companies run their own speech model? Show me the founder’s personal X profile.',
  '帮我查一下这位创始人的推特账号。',
  '需要一位在 X 上分享的研究员。',
  'I need a founder with an X handle.'
 ])same(X.intent(q).requireX,true,q)
 for(const q of ['I read about this on X. Find an infrastructure founder.','I need a developer, preferably on X.',
   'Find a dev. The founder’s own X account is optional.', 'I need investors, not an X account.',
   '我在推特上看到这个软件，帮我找作者。','做过开发工具的工程师，最好有自己的推特账号。','找投资人，不需要他的推特账号。'])
  same(X.intent(q).requireX,false,q)
 const query='Find a developer on Twitter who works on speech editing.'
 const ctx=I.portrait(query,{},O.norm,O.terms).ctx
 same(ctx.requireX,true,query)
 let routed=false
 const stop=new Error('Captured search, no external request')
 await assert.rejects(P.search({b:O.signals(query),started:performance.now(),log:[],signal:new AbortController().signal,norm:O.norm,terms:O.terms,
  tool:(l,n,f,fallback)=>fallback,get:()=>assert.fail('unexpected request'),decide:async()=>({}),progress:()=>{},
  exa:(lane,term)=>{routed=lane==='x'&&term.startsWith('site:x.com ');throw stop}
 }),e=>e===stop)
 same(routed,true,'generic people search must keep the explicit personal account requirement')
 for(const p of [page(li+' '+profile),page(name+' on Twitter: '+profile),page(p1),page(p2),page(p1+'. '+other,'Team speakers'),page(p2+'. '+other,'Team speakers')])
  same(link(p),user,p.text)
 for(const p of [page(li+' Host: '+fake),page(li+' Sponsor on X: '+fake),page(li+' https://redirect.example.org/?url='+fake),
   page(li+' '+profile+'/status/1700000123456789000'),page(li+' [Twitter]('+fake+'/status/1700000123456789000)'),
   page(li+' https://help.example.org/'+fake),page(li+' https://x.com/lakeforge'),page(li+' https://x.com/support_lake'),
   page(li+' '+profile+' '+fake),page('An unrelated sentence about Bob Hall and '+fake),
   page(li+' [X](https://twitter.com/i)'),page('https://www.linkedin.com/in/mira-hall-2/ '+fake),
   page('Bob Hall on Twitter: '+fake),page('Bob Hall, CEO of Another Inc. '+p1),page('Host links: '+p2),page(li+' https://x.com/jo_hall/../mira_hall'),
   page(li+' https://x.com/jo_hall?next='+profile),page(li+' '+profile+' '+li+' '+fake),
   page('https://www.linkedin.com/in/other/ '+profile+'. '+other,'Team speakers'),
   page(li+' https://twitter.com./mira_hall')])
  same(link(p),undefined,p.text)
 const source=await viaGitHub([account(user)])
 same(source.result?.handle,user)
 same(source.lookups,1)
 same(source.x.developerProof,'https://github.com/mira-demo')
 for(const a of [[account(user),account('other')],[account(user),account('support_test')],[account('lakeforge')],[account('support_lake')],[account(user+'/status/1700000123456789000')],[{provider:'twitter',url:'https://fake.org/'+profile}],[{provider:'linkedin',url:profile}]]){
  const {result,x}=await viaGitHub(a)
  same(result,null,JSON.stringify(a))
  same(x.developerProof,undefined)
 }
 for(const update of [{suspended_at:'2024-01-01'},{company:'Old Name'},{id:0},{name:'Mira Hart'},{login:'not-mira'}]){
  const {result,lookups}=await viaGitHub([account(user)],update)
  same(result,null);same(lookups,0)
 }
 const known=await viaGitHub([],{twitter_username:user})
 same(known.lookups,0)
 same(known.result.handle,user)
 const fact=value=>({mainsnak:{datavalue:{value}}})
 async function entity(claims={},flags={}){
  const row={...person,personId:'Q81234',...flags}
  const item={id:row.personId,labels:{en:{value:name}},claims:{P31:[fact({id:'Q5'})],P2002:[fact(user)],...claims}}
  const data={entities:{[row.personId]:item}}
  await X.resolve({tool:(l,n,f)=>f(),get:async()=>({json:async()=>data}),norm,valid},[row])
  return row
 }
 same((await entity()).social.handle,user)
 for(const claims of [{P570:[fact({time:'+2019-01-01'})]},{P2002:[fact('LakeForge')]},{P2002:[fact(user),fact('another')]},{P2002:[fact(user),fact('support_lake')]}])
  same(!!(await entity(claims)).social,false)
 for(const flags of [{conflict:true},{accountConflict:true}])same(!!(await entity({},flags)).social,false)
 const past=await entity({P570:[fact({time:'+2019-01-01'})]},{social:{handle:user,url:profile}})
 same(!!past.social,false)
 const site='https://mira.example.net/'
 async function confirm(body){
  const row={...person,social:{handle:user,url:profile},homepage:{url:site},evidence:[]}
  await X.confirmSites({norm,valid,exa:async()=>[{url:site,title:name,text:body}]},[row])
  return row.websiteProof
 }
 same(await confirm('Follow me on [X]('+profile+')'),site)
 for(const s of [profile+'/status/1700000123456789000','https://redirect.example.net/?url='+profile,
   'https://x.com/placeholder/../'+user,profile+' '+fake,'https://mirror.example.net/'+profile])
  same(await confirm(s),undefined,s)
 const conflict=await entity({P2002:[fact('other')]},{social:{handle:user,url:profile}})
 same(conflict.accountConflict,true)
 same(!!conflict.social,false)
 console.log('PASS '+checks+' intent, actual first query, named source attribution, account conflicts and post exclusions')
}
run().catch(e=>{console.error(e);process.exitCode=1})
