// Offline search-boundary checks. The subject is absent from the operator notes.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [X,O]=vm.runInContext('[ScoutExchange,OpenScout]',env)
const q='找现金流交易所真的买过应收款的机构买家'
const firm='Elmwell Capital',name='Mira Lane'
const lead=name+', managing partner at '+firm+', '
const purchase='said her fund purchased $15 million in subscription receivables.'
const article={url:'https://marketledger.org/finance/subscriptions',title:'Receivables sold',text:lead+purchase}
const team={url:'https://www.elmwellcapital.com/team',title:'Our team',text:firm+' leadership team: '+name+', managing partner.'}
const root=u=>new URL(u).hostname.split('.').slice(-2).join('.')
async function run(report,profile=team){
 const queries=[]
 const result=await X.search({
  b:O.signals(q),progress(){},log:[],norm:O.norm,valid:O.valid,root,
  exa:async(lane,query)=>{
   if(lane==='work')return [report]
   if(lane==='identity'){queries.push(query);return profile?[profile]:[]}
   return []
  },
  tool:(lane,title,fn)=>fn(),get:async url=>({json:async()=>url.startsWith('./')?[]:{results:[]}})
 },X.plan(q),(reason,d)=>({reason,...d}))
 return {people:result.candidates,queries}
}
;(async()=>{
 const {people,queries}=await run(article)
 assert.equal(people.length,1)
 assert.equal(people[0].name,name)
 assert.equal(people[0].org,firm)
 assert(queries.some(q=>q.includes(name)&&q.includes(firm)))
 assert.equal(people[0].operator.team,team.url)
 assert.equal(people[0].evidence[0].excerpt,article.text.slice(0,-1))
 assert.equal(people[0].evidence[1].url,team.url)
 assert.equal((await run({...article,text:name+' of '+firm+' confirmed, “We bought receivables.”'})).people.length,1)
 assert.equal((await run({...article,text:lead+'said that '+firm+' bought subscription receivables.'})).people.length,1)
 const commentary=name+', the president and managing director of '+firm+', a Globe investor, commented on pricing. “The duration of Globe’s receivables allows us to continue buying yield,” Lane said.'
 assert.equal((await run({...article,text:commentary})).people.length,1)
 for(const text of [
  commentary.replace('Lane said','Stone said'),commentary.replace('allows us','never allows us'),
  commentary.replace('continue buying','consider buying'),commentary.replace('receivables','shares'),
  lead+'said her fund will buy receivables.',lead+'said her fund never bought receivables.',
  lead+'said other investors purchased receivables.',lead+'said her fund purchased shares of a receivables exchange.',
  lead+'said her fund purchased receivables software.',lead+'said another firm acquired subscription receivables.',
  lead+'said her fund purchased receivables on behalf of its clients.',
  lead+'spoke about buying receivables.',lead+'runs a marketplace. A different fund bought receivables.',
  'Founder '+name+' of '+firm+' bought receivables.',name+' of Other Capital bought receivables.'
 ])assert.equal((await run({...article,text})).people.length,0,text)
 for(const profile of [null,{...team,text:firm+' team: Mira Hayes'},{...team,text:'Other Capital team: '+name},
  {...team,url:'https://financeprofiles.org/team'},{...team,url:'https://elmwellcapital.com/news/repost'},
  {...team,text:firm+' former team member: '+name}])assert.equal((await run(article,profile)).people.length,0,profile?.text)
 assert.equal((await run({...article,url:'https://news.elmwellcapital.com/finance'})).people.length,0)
 console.log('PASS independent buyer discovery, attributed completed purchase, official identity and negative controls')
})().catch(e=>{console.error(e);process.exitCode=1})
