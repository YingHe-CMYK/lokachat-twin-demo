'use strict'
// The offline examples below are deliberately synthetic. They test gates,
// not accuracy on unseen searches or the current availability of a profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout,
 fetch:async()=>new Response('',{status:503})})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [fit,open,intent]=vm.runInContext('[ScoutProductFit,OpenScout,ScoutIntent]',env)
const posts=JSON.parse(read('scout-capabilities.json'))
const ids=new Set(JSON.parse(read('scout-projects.json')).items.map(row=>row[0]))
assert.deepEqual(Object.keys(posts).sort(),Array.from(fit.indexGoals(),g=>g.label).sort())
for(const idsForTerm of Object.values(posts)){
 assert.equal(idsForTerm.length,new Set(idsForTerm).size)
 assert(idsForTerm.every(id=>Number.isSafeInteger(id)&&ids.has(id)))
}
const cases=[
 ['我在做 SaaS，想挽回扣款失败的订阅客户。','SaaS tools to recover failed subscription payments.','Subscription analytics and billing for SaaS.'],
 ['Who built software to recover failed subscription payments? I need their personal X accounts.','We reduce involuntary churn by recovering failed subscription payments.','Our platform sells subscriptions and accepts payments.'],
 ['Our dental clinic is missing incoming calls.','We answer inbound calls for dental clinics.','Our dental clinic calls patients who need to book a visit.'],
 ['餐厅周末很多人订了位却不来，谁能帮我解决？','Our restaurant reservations platform uses deposits to reduce no-shows.','Our restaurant booking software takes table reservations.'],
 ['Our accounts team spends all day typing supplier invoices into our ERP.','We automate invoice processing inside your ERP.','Our invoice processing system delivers an email.'],
 ['We need a founder who can spot defects on a manufacturing line using computer vision.','Computer vision for defect detection on manufacturing lines.','Computer vision for measuring productivity on manufacturing lines.'],
 ['医院护士手工录入病历，找解决过的人。','We generate clinical notes for doctors in hospitals.','We automate processing of medical records for hospitals.']
]
for(const [q,yes,no] of cases){
 const brief={ctx:{role:'founder',excluded:[]}}
 const r=fit.adapt(brief,q)
 assert(r.ctx.productNeed,q)
 assert(r.taskOK(yes),yes)
 assert(!r.taskOK(no),no)
 assert(!r.roleOK('Investor'))
 for(const more of [{org:'Named Co'},{role:'investor'},{route:'maintenance'},{excluded:['ads']},{technical:true}])
  assert.equal(fit.adapt({ctx:more},q).ctx,more)
}
const visit=fit.plan('Which founder converts recorded veterinary consultations into SOAP notes?')
assert(visit?.goals.some(g=>g.label==='Consultation audio input'))
assert(!visit.goals.every(g=>g.test('Our software generates veterinary SOAP notes after visits. No need to use dictation software.')))
;(async()=>{
 const q='I want to grow my marketplace.'
 const {choices}=intent.businessQuestion(q)
 for(const choice of choices){
  const text=q+' · '+choice
  const result=await open.create(text,new AbortController().signal,()=>{},'people')
  assert(result.ctx.productNeed,choice)
  assert.equal(result.ctx.dimensions[0],fit.plan(text).goals[0].label)
  assert.notEqual(result.reason,'clarify')
  assert.equal(result.stats.confirmed,0)
 }
 console.log('PASS capability postings, 7 positive/negative pairs, 35 routing guards, 3 offline marketplace handoffs')
})().catch(e=>{console.error(e);process.exitCode=1})
