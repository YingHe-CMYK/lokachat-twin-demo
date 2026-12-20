// Isolated fixtures. No live provider calls, predefined employers or links in the app.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [F,I,S,O,C]=vm.runInContext('[ScoutFinancing,ScoutIntent,PeopleScout,OpenScout,ScoutCapital]',env)
const intent=q=>I.portrait(q,{},O.norm,O.terms)
const q='想找投过早期电池技术的人',b=intent(q)
assert.equal(b.ctx.role,'investor')
assert.equal(b.ctx.investment.stage,'early stage')
assert(!I.infer(q).clarify&&C.strict(q))
assert(!intent('想找投过简历的人').ctx.investment)
const host='techcrunch.com'
const story=(text,slug='one',date='2025-04-01',title='New battery maker raises seed capital')=>({
 date,title:{rendered:title},link:'https://'+host+'/'+slug,content:{rendered:text.split('|').map(v=>'<p>'+v+'</p>').join('')}
})
const article=p=>F.article(p,host)
const text='Novaport makes batteries for commercial vehicles.|Novaport has raised $4 million in seed funding. The round was led by Vista Fund, and its partner Jamie Bell, who spearheaded the deal, joined the board.'
const interview='In an interview with <a href="https://www.linkedin.com/in/j-bell?tracking=test">Jamie Bell</a>, partner at Vista Fund, we discussed technology.'
const ref=(body=interview)=>story(body,'two','2025-06-01','An interview')
const d=F.deals(article(story(text)),b)[0]
assert.equal(d.name,'Jamie Bell')
assert.equal(d.company,'Novaport')
assert(!article({...story(text),link:'https://techcrunch.com.example.org/article'}))
assert(!F.deals(article(story(text.replace('seed funding','Series B funding'))),b).length)
assert(!F.deals(article(story(text.replace('was led','was not led'))),b).length)
assert(!F.deals(article(story(text.replace('spearheaded the deal','commented on the round'))),b)[0]?.name)
assert(!F.deals(article(story(text.replace('Novaport makes','AnotherCo makes'))),b)[0]?.name)
assert(!F.deals(article(story(text)),intent('找投过钠离子电池的投资人')).length)
assert(!F.deals(article(story(text.replace('seed funding','pre-seed funding'))),intent('我们做电池，想融种子轮')).length)
const linked=(...rows)=>F.identity(d,rows.map(article),S.profileURL)
assert.equal(linked(ref()).li,'https://www.linkedin.com/in/j-bell')
assert(!linked(ref(interview.replace('Vista Fund','Birch Fund'))))
assert(!linked(ref(interview.replace('/in/','/company/'))))
assert(!linked(ref(),ref(interview.replace('j-bell','bell-other'))))
assert(!linked(story(interview,'other',d.date)))
const packaging=intent('Who invested in sustainable packaging startups before they had significant revenue?')
assert.equal(packaging.ctx.investment.sectors.join(','),'sustainable packaging')
assert(F.deals(article(story(text.replace('batteries','reusable packaging'))),packaging)[0].missingRevenue)
;(async()=>{
 const requests=[]
 const o={tool:async(_,name,fn)=>fn(),get:async url=>{
  const u=new URL(url),word=u.searchParams.get('search')
  requests.push(word)
  return {json:async()=>u.hostname!==host?[]:word==='Jamie Bell'?[ref()]:[story(text)]}
 }}
 const rows=await F.search(o,b,S.profileURL)
 assert.equal(rows.length,1)
 assert(rows[0].financing.samePublisher)
 assert.equal(requests.filter(word=>word==='Jamie Bell').length,1)
 assert(requests.every(word=>word==='Jamie Bell'||word==='battery seed partner'))
 assert(!b.ctx.dealLeads.length)
 assert.equal((await F.search(o,intent('找自己出钱用个人资金投资过电池的投资人'),S.profileURL)).length,0)
 console.log('PASS goal → investment record → partner → public profile. Reject mismatched role, timing, eligibility and identity.')
})().catch(err=>{console.error(err);process.exitCode=1})
