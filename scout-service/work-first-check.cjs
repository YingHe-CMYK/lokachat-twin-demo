// Synthetic adversarial examples. No search results are served by this file.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const env=vm.createContext({URL})
for(const part of ['social','work-first'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+part+'.js','utf8'),env)
const W=vm.runInContext('ScoutWorkFirst',env)
const brief={ctx:{dimensions:['ocean','recycling'],dimensionKeys:['ocean','recycling'],role:'engineer'},roleOK:r=>/engineer/i.test(r),
  taskOK:s=>/ocean/i.test(s),features:s=>['ocean','recycling'].filter(t=>s.includes(t))}
const identity='Anna Perry, chief engineer at Example Systems'
const action='designed the ocean plastic recycling line for the pilot.'
const row=s=>W.rows(s,brief)[0]
const yes=identity+', '+action
assert(row(yes)?.credit)
assert(row(identity+'. She '+action)?.credit)
for(const s of ['Anna Perry is a former engineer at Example Systems, '+action,identity+' wrote a book about ocean recycling.',identity+' said the company '+action,identity+' did not build the ocean plastic recycling line.',identity+' founded a payment startup. Another team '+action,identity+' hopes to develop ocean recycling.',identity+' designed a recycling plant.',identity+' led an ocean cleanup.',yes.replace('engineer','spokesperson'),identity+', Tim Grant '+action,identity+', discussed how Example '+action,identity+' said that she '+action])assert(!row(s)?.credit,s)
const bio='Anna Perry is an engineer at Example Systems. She also writes a column for a monthly design journal.'
const a={site:'example.com',url:'https://news.example.com/a',...row(yes)}
const b={site:'journal.org',url:'https://journal.org/a',...row(bio)}
assert(W.distinct(a,b))
for(const change of [{site:a.site},{org:'Unrelated Company'},{name:'Anna Terry'},{role:'Founder'},{...row(yes)},{action:a.action}])assert(!W.distinct(a,{...b,...change}))
for(const key of ['org','region','name','investment','route','technical','fieldStudy','handle','since','requireGitHub'])assert(!W.eligible({...brief.ctx,[key]:true}))
const link=(url,handle)=>({url,links:{x:new Set([handle]),li:new Set()}})
assert.equal(W.routes([link(a.url,'annaperry')],a.org).xAccount.source,a.url)
assert(!W.routes([link(a.url,'annaperry'),link(b.url,'other')],a.org).xAccount)
assert(!W.routes([link(a.url,'examplesystems')],a.org).xAccount)
assert(!W.distinct({...a,show:'common'},{...b,show:'common'}))
for(const part of ['market','intent','x','net','guests','linkedin'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+part+'.js','utf8'),env)
const [I,G]=vm.runInContext('[ScoutIntent,ScoutGuests]',env)
const plan=q=>G.adapt(I.portrait(q,{},s=>s.toLowerCase(),s=>s.toLowerCase().split(/\W+/)),q)
assert(I.infer('我想找人聊聊，不确定该找谁，最好是大咖。').clarify)
const notes=plan('帮我找一个做过 AI 会议记录产品的创始人，要能联系到他。')
assert.equal(notes.ctx.minimum,1)
assert(!notes.taskOK('An AI assistant that books meetings and replies to email.'))
assert(notes.taskOK('A private AI meeting notetaker for your sales team.'))
assert(notes.taskOK('Record sales meetings and organize insights with AI.'))
const air=plan('Find a founder who built a company that removes carbon dioxide from the air.')
assert(air.taskOK('A direct air capture plant.'))
assert(!air.taskOK('Carbon capture within steel processing plants.'))
vm.runInContext(fs.readFileSync(__dirname+'/../scout-scope.js','utf8'),env)
const scope=vm.runInContext('ScoutScope',env)
const conservator=scope.rules('I have a torn antique map. Who can assess and repair the paper in person?')
assert.equal(conservator.rows.length,2)
assert(!conservator.rows.every(r=>r.test('A conservator specializing in paper.')))
assert(conservator.rows.every(r=>r.test('Treatment of historic maps by appointment.')))
const retail=scope.rules('亲自负责过从一家店扩到多家店的运营负责人')
assert(retail.rows.length&&!retail.rows[0].test('An operator at a bakery with 22 stores.'))
assert(retail.rows[0].test('I grew the business from one store to seven locations.'))
const page=(r,text)=>({title:'An industry report',url:r.url,text:text+' More details and links to other research are available in the journal archives. '.repeat(2)})
async function run(body,second){
 const o={valid:s=>s,host:s=>new URL(s).hostname,root:s=>new URL(s).hostname.split('.').slice(-2).join('.'),
  exa:async (lane,q,objective,urls)=>urls?urls.map(u=>u===a.url?page(a,body):page(b,second)):lane==='identity'?[page(b,bio)]:[page(a,yes)]}
 return W.search(o,brief,[],()=>true)
}
;(async()=>{
 const result=await run(yes,bio)
 assert.equal(result.length,1)
 assert.equal(result[0].workFirst.proof.url,a.url)
 assert.equal(result[0].workFirst.records[0].url,b.url)
 assert.equal((await run(yes,yes)).length,0)
 assert.equal((await run('The source no longer has a byline.',bio)).length,0)
 assert.equal((await run(yes,bio.replace('Example Systems','Other Company'))).length,0)
 console.log('PASS personal contribution, negative evidence, topic coverage, role, identity, source independence, read-back, specialist constraints')
})().catch(e=>{console.error(e);process.exitCode=1})
