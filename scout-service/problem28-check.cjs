'use strict'
// Check capability attribution without calling search services. The texts
// below are synthetic counterexamples and never serve as product evidence.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {plan}=vm.runInNewContext(fs.readFileSync(__dirname+'/../scout-problem.js','utf8')+'\n;ScoutProblem')
const solutions=[
 ['扣款失败导致被动流失怎么办','Our customers keep churning when card payments fail. Who solved this?',
  'Failed payment recovery for recurring billing through smart retries.','Retry API requests and forecast lost customers.'],
 ['订阅退款太多，想找做这个工具的人','Who made software for subscription refunds?',
  'Automatically process refunds for subscriptions.','Global customs and tariff refunds for importers.'],
 ['想减少用户主动退订','Who made a product for subscription cancellations?',
  'Subscription retention through cancellation flows.','Analytics for churn and failed payments.'],
 ['交易平台卖方招不到，找谁？','We have a marketplace but too few sellers. Who could help?',
  'We recruited the first sellers on a local marketplace.','Marketplace founders signed up buyers before launch.'],
 ['我家餐厅空桌很多，想请教人','Our restaurant has empty tables. Who made a tool to help?',
  'Restaurant reservations and smart table management.','Forecast grocery demand for restaurants.'],
 ['我们医院候诊时间太长，找谁？','Patients are waiting for hours at our hospital.',
  'Use queue management in hospitals to reduce patient wait times.','Reduce patient wait times for outpatient clinics.'],
 ['很多患者在诊所预约后爽约','Patients at our clinic never show up. Who has solved this?',
  'Appointment reminders for medical clinics.','Voice agents take restaurant reservations and reduce no-shows.'],
 ['外卖订单错漏','How can we prevent mistakes in delivery orders?',
  'Our software checks delivery orders for missing items.','Automates delivery orders and dispatch.'],
 ['新客户入驻流程掉单，找谁','People get stuck during onboarding. Who could help?',
  'Interactive product tours for onboarding new customers.','Automate onboarding, payroll and taxes for employees.'],
 ['财务还要手工录入发票，想找到做过的创始人','Who has made a tool for manual invoice data entry?',
  'Reads and validates every vendor invoice before posting.','Send invoices to customers and set due dates.'],
 ['小票手工录入太慢','We spend hours retyping receipts. Who built a tool?',
  'Receipt scanning and expense categorization.','Issue digital receipts by email.'],
 ['客户咨询太多，客服忙不过来','Our support team is overwhelmed by the same questions.',
  'AI agents answer customer inquiries and resolve support tickets.','We provide a dashboard of support tickets and agent productivity.'],
 ['电商售后退货怎么改善','Who helps retailers manage product returns?',
  'Returns management for online stores.','Retail tax software that automatically files returns.'],
 ['加购却不结账，谁有办法','Who can recover abandoned carts?',
  'Recover abandoned carts through personalized follow-ups.','Detect products in supermarket shopping carts.'],
 ['仓库经常断货','Our company keeps running out of stock.',
  'We forecast sales with demand planning and inventory optimization.','Only warehouse storage and stock price indices.'],
 ['我们公司应收账款拖欠怎么办','Our team is always chasing overdue invoices.',
  'Accounts receivable automation and invoice collections.','Automate accounts payable and extract invoice amounts.']
]
const matches=(p,s)=>p.goals.every(g=>g.test(s))
let count=0
for(const [zh,en,yes,no] of solutions){
 const a=plan(zh),b=plan(en)
 assert(a&&b,JSON.stringify({zh,en,a:a?.query,b:b?.query}))
 assert.equal(a.goals[0].label,b.goals[0].label,zh)
 for(const p of [a,b]){
  assert(p.goals.length&&p.goals.every(g=>g.terms.length&&g.terms.every(t=>typeof t==='string')))
  assert(p.ask.endsWith('?')&&p.query.length)
  assert(matches(p,yes),p.query+' <- '+yes)
  assert(!matches(p,no),p.query+' <- '+no)
  for(const g of p.goals)assert(g.evidence(yes)&&yes.includes(g.evidence(yes)))
  assert(!matches(p,'Coming soon. We do not provide '+yes),yes)
  assert(!matches(p,'We are planning to provide '+yes),yes)
  count+=4
 }
}
for(const q of ['My account is stuck.','I need more sales.','We sell to hospitals.','I need a cofounder.','我要做一家交易所','I run a restaurant.','Need better billing.','How do I start a SaaS company?','Our customer support works well.','We use our phone to call customers.','账户余额不足','我在做一个电商平台','Find a programmer for our airline.','医院有很多病人','Find a tool for tax returns.','Find me the founder of X.','I am a software developer.'])assert.equal(plan(q),null,q)
for(const addition of ['Find a seed investor.','They need to be in Tokyo.','Only in London.','I need the author of a paper.','Include their latest X post.','I need a LinkedIn profile.','Hire a sales director.','I want results from 2025 onward.','Only founders based in Madrid.','They cut churn by 20%.','请给我原帖','找上海的专家','还要融资','我需要本人亲自动手做过的','Who sold the product to a hospital?','Who are the engineers?','Find the founder of Acme.','Not a broad support platform.']){
 assert.equal(plan('Who can automate customer support? '+addition),null,addition)
}
assert(matches(plan('招不到供给端'),'We recruited the first sellers on a local marketplace.'))
assert(!matches(plan('订阅退款太多'),'View refund amounts and a count of subscriptions.'))
assert(!matches(plan('客户支持客服压力大'),'并非自动处理客服问题。'))
const strict=plan('We use Shopify and have too many support tickets.')
assert(matches(strict,'Automation for Shopify tickets and customer support.'))
assert(!matches(strict,'AI customer service agents for retailers.'))
const multiple=plan('Reduce stockouts and recover abandoned carts.')
assert(matches(multiple,'Inventory optimization. Recover abandoned carts.'))
assert(!matches(multiple,'Inventory optimization.'))
assert(!matches(multiple,'Recover abandoned carts.'))
assert(!matches(plan('Automate customer support'),'A robot can automate warehouses. We also recruit customer support staff.'))
assert(matches(plan('SaaS payment recovery for failed payments'),'Automated dunning for SaaS subscriptions.'))
console.log('PASS '+solutions.length+' bilingual pairs and '+count+' product evidence comparisons, plus ambiguity, route isolation, named software and simultaneous requirements')
