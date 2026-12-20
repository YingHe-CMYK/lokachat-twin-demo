// Offline only. The optional file contains saved index responses, never fetched here.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const env=vm.createContext({URL})
for(const key of ['social','market','intent','x','net','guests','scope','work-first']){
 const file='scout-'+key+'.js'
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const [W,I,G,S,O]=vm.runInContext('[ScoutWorkFirst,ScoutIntent,ScoutGuests,ScoutScope,OpenScout]',env)
const plan=q=>S.adapt(G.adapt(I.portrait(q,{},O.norm,O.terms),q),q)
const field=require('./field17.json').rows
const expansion=field.find(r=>r.q.includes('第二家面包店')).q
const loyalty=field.find(r=>r.q.includes('社区面包店')).q
const page=(url,text)=>({url,title:'Local trade report',text:text+' Further details are available in the trade association’s library, including a list of other member organizations and public events.'})
const work=page('https://trade.example.org/field','Kara West, operations director at Park Bakery, expanded the bakery from one store to seven locations.')
const bio=page('https://journal.example.net/news','Kara West is the operations director at Park Bakery. She joins a local association for a panel discussion next month.')
const irrelevant=page('https://trade.example.com/report','An unrelated factory meeting at the local bakery.')
const root=url=>new URL(url).hostname.split('.').slice(-2).join('.')
async function replay(brief,primary,bodies,secondary=[]){
 const queries=[],reads=[]
 let budget=2 // People search and primary work search have already run.
 const pending=new Map()
 const o={valid:O.valid,host:url=>new URL(url).hostname,root,exa:async(lane,q,objective,urls)=>{
  const key=JSON.stringify(urls||q)
  if(pending.has(key))return pending.get(key)
  if(budget>=4||budget>=3&&lane==='work')return []
  budget++
  if(urls)reads.push(...urls)
  else queries.push(q)
  const result=urls?bodies.filter(r=>urls.includes(r.url)):secondary
  pending.set(key,result)
  return result
 }}
 const matches=await W.search(o,brief,primary,()=>true)
 assert(budget<=4&&reads.length<=3)
 return {matches,queries,reads,scan:brief.ctx.creditScan}
}
async function run(){
 const personal='Dana West, marketing director at Oak Bakery, with overall responsibility for their customer loyalty program.'
 const row=W.rows(personal,plan(loyalty))[0]
 assert(row.credit)
 assert.equal(row.excerpt,personal)
 const single=W.rows('Dana West is the marketing director at Plum. She ran its customer loyalty program.',plan(loyalty))[0]
 assert.equal(single.org,'Plum')
 assert(single.credit)
 for(const other of ['software for a loyalty program','the sale of customer loyalty software','training on the rewards program','the event. A colleague ran the loyalty program','a named campaign. The bakery also operates a loyalty program']){
  assert(!W.rows(personal.replace('their customer loyalty program',other),plan(loyalty))[0]?.credit)
 }
 const decoy=page('https://news.example.edu/review','Kara West, design director at Park Bakery, leads the seasonal product review.')
 const success=await replay(plan(expansion),[irrelevant,work],[work,bio,decoy],[decoy,bio])
 assert.deepEqual(success.reads.slice(0,2),[work.url,bio.url])
 assert.equal(success.matches[0]?.name,'Kara West')
 assert.equal(success.matches[0].workFirst.records[0].url,bio.url)
 const engineering={ctx:{role:'engineer',dimensions:['ocean','recycling'],dimensionKeys:['ocean','recycling']},
  features:t=>['ocean','recycling'].filter(k=>t.includes(k)),taskOK:t=>/ocean.*recycling/i.test(t),roleOK:t=>/engineer/i.test(t)}
 const project=page(work.url,'Dana Lopez, engineer at Coast Systems, designed the ocean plastic recycling line for the harbor.')
 const engineer=page(bio.url,'Dana Lopez is an engineer at Coast Systems. She is a regular contributor to the local journal.')
 const other=await replay(engineering,[project],[project,engineer],[engineer])
 assert.equal(other.matches[0]?.name,'Dana Lopez')
 const existing=await replay(plan(expansion),[work,irrelevant,page('https://sample.example.edu/3','A public record.'),bio],[work,bio])
 assert.equal(existing.queries.length,0)
 assert.equal(existing.matches.length,1)
 const rejected=[
  [plan(expansion),[work],[work,decoy],[decoy]],
  [plan(expansion),[work],[work],[bio]],
  [plan(expansion),[work],[bio],[bio]],
  [plan(expansion),[work],[work,page(bio.url,bio.text.replace('Park Bakery','Green Bakery'))],[bio]],
  [plan(expansion),[work],[work,page(bio.url,bio.text.replace('Kara','Anna'))],[bio]],
  [plan(expansion),[work],[work,page(bio.url,work.text)],[bio]],
  [plan(expansion),[work],[work,page('https://team.example.org/a',bio.text)],[page('https://team.example.org/a',bio.text)]],
  [plan(expansion),[work],[page(work.url,'Kara West, operations director at Park Bakery, inspected a factory. The company opened a second shop.'),bio],[bio]]
 ]
 for(const args of rejected)assert.equal((await replay(...args)).matches.length,0)
 const local=plan(expansion)
 local.ctx.region='Chengdu'
 const restricted=await replay(local,[work],[work,bio],[bio])
 assert.equal(restricted.matches.length+restricted.reads.length+restricted.queries.length,0)
 const bakery=page('https://magazine.example.com/shop','The owner started with one bakery and the team opened a second location in town.')
 const results=await replay(plan(expansion),[irrelevant,page('https://example.net/a','Company news.'),page('https://example.net/b','Factory.'),bakery],[bakery])
 assert.equal(results.reads[0],bakery.url)
 assert.equal(results.matches.length,0)
 console.log('PASS independent read-back across operations and engineering, industry cues, region guard, source and identity negatives')
 if(!process.argv[2])return
 const saved=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 const pageEnv=vm.createContext({window:{},URL,URLSearchParams,performance,AbortSignal,AbortController})
 const source=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
 for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
  vm.runInContext(source(file),pageEnv,{filename:file})
  if(file==='scout-net.js')break
 }
 const client=vm.runInContext('OpenScout',pageEnv)
 for(const q of [expansion,loyalty]){
  const brief=plan(q)
  const primary=saved.find(r=>r.args?.query===brief.query+' projects interviews case study').items
  const prior=saved.find(r=>r.args?.urls?.some(u=>primary.some(p=>p.url===u))).items
  const result=await replay(brief,primary,prior)
  const indices=pages=>pages.map(url=>primary.findIndex(r=>r.url===url)+1)
  const calls=[]
  pageEnv.fetch=async(url,opt={})=>{
   if(url!=='https://mcp.exa.ai/mcp')return Response.json({decision:{},results:[],search:[],items:[]})
   const args=JSON.parse(opt.body).params.arguments
   calls.push(args)
   const pages=args.urls?prior.filter(r=>args.urls.includes(r.url)):saved.find(r=>r.args.query===args.query)?.items||[]
   return Response.json({result:{content:pages.map(r=>({text:'Title: '+r.title+'\nURL: '+r.url+'\nText: '+r.text}))}})
  }
  const full=await client.create(q,new AbortController().signal,()=>{})
  assert(calls.length<=4)
  assert.deepEqual(calls.find(args=>args.urls)?.urls,result.reads)
  assert.equal(full.stats.confirmed,0)
  assert.equal(result.queries.length,1)
  assert.deepEqual(indices(result.reads.slice(0,q===expansion?2:1)),q===expansion?[3,6]:[6])
  console.log(brief.query,{before:indices(prior.map(r=>r.url)),after:indices(result.reads),availableBodies:result.scan.read,verified:result.matches.length,identityLookups:result.queries.length})
  assert.equal(result.matches.length,0,'Missing material cannot establish a verified match')
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
