// Exercise the same search and contact filters as the app using synthetic
// registry responses. No live access or benchmark answers are required.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const domain='amberquill.sample.org',site='https://'+domain+'/',source='https://www.ycombinator.com/companies/amberquill'
const profiles={},project={name:'amberquill',domain,url:site,founder_source:source,description:'Music tools for teachers.'}
const projects=[project]
const index={items:[[18,'spring-2025','amberquill',domain]]}
const registry={id:18,name:project.name,url:source,slug:'amberquill',website:site,long_description:project.description}
let live=false
const mock=async url=>{
 const data=new Map([['directory.json',{projects}],['profiles.json',profiles],['scout-projects.json',index],
  ['https://devasheeshg.github.io/yc-api/batches/spring-2025/amberquill.json',live?registry:null]]).get(String(url).split('?')[0])
 return data?{ok:true,json:async()=>data}:new Response('',{status:503})
}
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout,fetch:mock})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const engine=vm.runInContext('OpenScout',env),companies=vm.runInContext('ScoutCompanies',env)
const query='Who are the founders of amberquill?'
const find=async(q=query)=>Array.from((await engine.create(q,new AbortController().signal,()=>{},'people')).candidates.filter(x=>x.confirmed))
function roster(rows){
 project.founder=Object.keys(rows).join(', ')
 for(const id in profiles)delete profiles[id]
 for(const [key,value] of Object.entries(rows))profiles[domain+'|'+key]={title:'Founder',...value}
}
const askX=query+' Include their personal X accounts.',askLI=query+' Include their LinkedIn profiles.'
;(async()=>{
 for(const q of ['Who are the founders of startups?','Who founded it?','Find founders of enterprise software.','Find founders who built email clients.','Who founded a company in Texas?'])assert.equal(companies.intent(q),null,q)
 for(const q of [query,'Who is on the founding team of AmberQuill?','AmberQuill 的创始团队有哪些？'])assert(companies.intent(q)?.foundingTeam,q)
 assert(companies.intent('Who are the founders of One Harbor?')?.foundingTeam)
 roster({'Robin T Lane':{linkedin_url:' http://linkedin.com/in/rlane/?utm_source=share '},
  'Rory (AJ) Hall':{twitter_url:' http://twitter.com/ra_hall '},
  'Sam R':{linkedin_url:'https://www.linkedin.com/messaging/thread/12345'},
  'Ella "Bird" Doyle':{}})
 const rows=await find()
 assert.deepEqual(rows.map(x=>x.name).sort(),['Ella Bird Doyle','Robin T. Lane','Rory AJ Hall','Sam R.'])
 assert(rows.every(x=>x.company.archived&&x.proof.url===source&&x.evidence.some(e=>e.url===site)))
 project.url=site.replace('https:', 'http:')
 assert.equal((await find()).length,4)
 project.url='http://other.sample.org/'
 assert.equal((await find()).length,0)
 project.url=site
 assert.equal(rows.find(x=>x.name==='Robin T. Lane').li,'https://www.linkedin.com/in/rlane')
 assert.equal(rows.find(x=>x.name==='Rory AJ Hall').social.handle,'ra_hall')
 assert(!JSON.stringify(rows).includes('/messaging/'))
 assert.deepEqual((await find(askX)).map(x=>x.name),['Rory AJ Hall'])
 assert.deepEqual((await find(askLI)).map(x=>x.name),['Robin T. Lane'])
 assert.equal((await find(query+' Only include founders still working there today.')).length,0)
 project.name='AmberQuill (formerly Amber Ink)'
 assert.equal((await find('Who are the founders of AmberQuill (formerly Amber Ink)?')).length,4)
 assert.equal((await find('Who are the founders of AmberQuill (formerly Amber Lamp)?')).length,0)
 assert.equal((await find('Who are the founders of AmberQuill?')).length,4)
 project.name='amberquill'
 projects.push({...project,domain:'another.sample.org',url:'https://another.sample.org/',founder_source:source+'-other'})
 assert.equal((await find()).length,0)
 projects.pop()
 roster({'Alice Master':{title:'Advisor'},'Eli Frost':{title:'Former Founder'},'Sam (CTO) Riddle':{},
  'A B':{},'Invalid Profile':{title:'Non-founder'}})
 assert.equal((await find()).length,0)
 roster({'Cal Frost':{linkedin_url:'https://linkedin.com/in/calf',twitter_url:'https://x.com/same_acct'},
  'Sam Avery':{linkedin_url:'https://linkedin.com/in/sama',twitter_url:'https://twitter.com/SAME_ACCT'}})
 assert.equal((await find()).length,2)
 assert.equal((await find(askX)).length,0)
 roster({'Cal Frost':{linkedin_url:'https://linkedin.com/in/shared',twitter_url:'https://x.com/amberquill'},
  'Sam Avery':{linkedin_url:'https://www.linkedin.com/in/shared/',twitter_url:'https://twitter.com/intent'}})
 assert.equal((await find(askX)).length,0)
 assert.equal((await find(askLI)).length,0)
 // An exact current registry match supersedes the archived roster.
 live=true
 registry.founders=[{full_name:'Cal Frost',is_active:false,title:'Founder',linkedin_url:'https://linkedin.com/in/calf'}]
 assert.equal((await find()).length,0)
 registry.founders.push({full_name:'Mira E Brook',is_active:true,title:'Founder/CEO',linkedin_url:'https://linkedin.com/in/mirabk/?utm_medium=app'})
 assert.deepEqual((await find()).map(x=>[x.name,x.li,!!x.company.archived]),[['Mira E. Brook','https://www.linkedin.com/in/mirabk',false]])
 console.log('PASS founder identity, initials, nicknames, registration and aliases, collisions, required routes, active roster precedence')
})().catch(e=>{console.error(e);process.exitCode=1})
