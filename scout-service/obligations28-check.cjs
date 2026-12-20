// Synthetic contrast pairs. Each partial description drops a different
// required step; all tests use the same checks as discovery and final ranking.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const P=vm.runInNewContext(fs.readFileSync(__dirname+'/../scout-problem.js','utf8')+'\nScoutProblem')
const cases=[
 [
  '面包店想把剩余食品低价出售给附近居民。',
  'Who built a marketplace where shops sell surplus food to nearby customers at reduced prices?',
  'Local bakeries sell unsold bread to nearby customers at a discount.',
  ['Surplus food sales','Reduced prices','Local customers'],
  ['Local stores donate unsold meals to charities.','A marketplace to sell surplus food to nearby customers at full price.','Stores sell discounted fresh food to nearby shoppers.']
 ],
 [
  '远程播客需要每位嘉宾都有独立音轨。',
  'Who built a remote audio recorder with an isolated audio track for every guest?',
  'Remote interviews are recorded with separate audio tracks for every participant.',
  ['Multitrack recording','Remote recording','Separate speaker tracks'],
  ['Record remote podcasts and label every speaker in one mixed track.','Edit music using a separate audio track for each instrument.','Remote podcast editing on individual audio tracks for every speaker.','A remote audio recorder with individual transcript files for each speaker.']
 ],
 [
  '给收据拍照后，提取金额并生成报销单。',
  'Can a tool read the total from receipt photos and create an expense record?',
  'Snap a photo of a receipt, extract the amount and create an expense entry.',
  ['Receipt photo capture','Receipt amount extraction','Expense entry creation'],
  ['Store receipt images and enter the total manually to create an expense report.','Extract the amount from receipt photos and save images to the archive.','Read totals manually from receipt photos and create expense records.','Scan receipts and extract the amount into an expense report.']
 ],
 [
  '视频多语言配音，需要匹配口型同步。','I need video dubbing in multiple languages with lip synchronization.',
  'Dub videos in different languages with automatic lip sync.',
  ['Video dubbing','Translated speech','Lip synchronization'],
  ['Translate videos into multiple languages using subtitles and lip sync.','Dub videos in other languages with subtitles.','Video dubbing and lip sync in the studio.']
 ],
 [
  '按需印刷衣服并直接发货给消费者。','Who provides print on demand for shirts and ships them directly to buyers?',
  'Print-on-demand apparel shipped directly to customers.',
  ['Print on demand','Printed apparel','Direct customer delivery'],
  ['Print shirts in bulk and ship directly to customers.','Print-on-demand clothing supplied to a distributor.','Print-on-demand posters shipped to consumers.']
 ],
 [
  '哪家公司生产办公室隔音电话亭？','Find someone who builds soundproof office booths.',
  'We manufacture acoustic phone booths for open offices.',
  ['Acoustic booths','Office use','Booth manufacturing'],
  ['We build software for office noise reduction.','We resell acoustic office booths made by other manufacturers.','We build acoustic booths for musicians.']
 ],
 [
  '企业要求合规审计，哪位创始人做的系统能自动采集 SOC 2 证据？',
  'Who founded a tool for SOC II that automates audit evidence collection?',
  'SOC 2 platform. Automatically gather audit evidence from cloud accounts.',
  ['Audit evidence collection','SOC 2','Automated evidence collection'],
  ['Automated compliance consulting for SOC 2.','Automated evidence collection for ISO 27001.','Consultants manually collect SOC 2 audit evidence.','Automated reminders for manual evidence collection for SOC 2.']
 ],
 [
  '我们做订阅软件，谁提供名义商户服务并负责缴纳增值税？附上本人的 X 账号。',
  'Find a founder acting as merchant of record for software subscriptions, including sales tax. Include their own LinkedIn profile.',
  'Our merchant of record service for subscription software collects and remits VAT.',
  ['Merchant of record','Software sales','Sales tax handling','subscriptions'],
  ['Payment processing for software subscriptions including VAT remittance.','We are the merchant of record for apparel and remit sales tax.','Our merchant of record for subscription software calculates monthly recurring revenue.']
 ],
 [
  '做建筑施工的，谁能在施工图上自动算量，统计门窗？',
  'Which construction product automates quantity takeoffs from drawings, including symbol counts?',
  'Construction software with automated quantity takeoffs from floor plans. It counts every electrical symbol.',
  ['Construction drawings','Automated takeoffs','Plan symbol counts','construction'],
  ['Construction software with automated quantity takeoffs from blueprints.','Manually count openings on drawings and send them to a construction contractor.','Automation for managing construction estimates and bids.']
 ],
 [
  '哪个 Shopify 软件支持消费者自助换货，换个尺码？',
  'Who built self-service size exchanges for Shopify?',
  'Shopify self-service exchanges. Shoppers can exchange items for a different size.',
  ['Shopify','Customer self-service','Variant exchanges'],
  ['Shopify self-service exchanges for defective products.','Shopify lets agents handle size exchanges.','Self-service size exchanges for a local store.','Shopify product returns with a size guide.']
 ],
 [
  '销售工程师每天填写安全问卷。想找一个能基于之前的答案自动作答的工具。',
  'Our engineers keep answering vendor security questionnaires. Which software drafts responses using existing documentation?',
  'Draft security questionnaire answers using prior responses and existing documentation.',
  ['Questionnaire responses','Responses from prior materials'],
  ['Fill security questionnaires from scratch.','Search existing documentation to collect audit evidence.','Scan documents and export security questionnaires.']
 ],
 [
  '兽医希望把问诊录音写成病历，哪个软件能处理？',
  'Find the founder of a tool to generate veterinary medical records from consultation recordings.',
  'Veterinary AI scribe. It turns conversations into SOAP notes.',
  ['Clinical note generation','Veterinary care','Consultation audio input'],
  ['Recordings become clinical notes for human patients.','A veterinary clinic manages scheduling and recordings.','AI scribe for vet clinics built around typed forms.']
 ],
 [
  '每个预览环境要有单独的 Postgres 数据库分支。谁做过？请给我本人的 X 账号。',
  'Our developers are sharing a database. Who started a product that creates a PostgreSQL branch for every pull request? Include their personal X.',
  'Postgres database branching with isolated databases for preview deployments.',
  ['Database branching','PostgreSQL','Preview environments'],
  ['PostgreSQL hosting with backups.','Database branching on MySQL for preview deployments.','Postgres database branches, with previews of the next product release.']
 ],
 [
  '客户都在 Slack 里找支持，工程师老是漏掉。哪个软件能将对话转成工单？',
  'Who builds helpdesks that create support tickets from customer Slack messages?',
  'Turn Slack conversations into support tickets and assign an owner.',
  ['Conversation to ticket','Slack ticket intake','Slack'],
  ['Create tickets from messages on a website.','Notify a Slack channel when tickets are created.','Sync ticket status to Slack.','Automatically create support tickets from web chat messages. Slack is available for notifications.']
 ],
 [
  '希望在自己的服务器上用开源软件跑功能开关和 A/B 测试。',
  'Which open-source tool supports both feature toggles and A/B tests on our own servers?',
  'Open source, self-hosted feature flags and A/B tests.',
  ['Open source','Self-hosting','Feature flags','A/B testing'],
  ['Open source feature flags and A/B tests in a hosted cloud.','Self-hosted open source feature flags.','Self-hosted open source feature flags and a general experimentation service.','A/B testing on your own servers with an open source SDK for feature flags.']
 ],
 ['找电子签约产品','Who built electronic signatures?','Sign documents electronically.',['Electronic signatures'],['Manage unsigned documents.']],
 ['找发工资条的服务','Who generates pay stubs?','Generate payslips in bulk.',['Payslip generation'],['Store pay stubs.']],
 ['餐厅面临排班问题','Who built employee scheduling for restaurants?','Restaurant shift scheduling.',['Shift scheduling','restaurants'],['Restaurant reservations.','Employee scheduling for clinics.']],
 ['生成会议纪要','Who can summarize meetings?','Generate meeting summaries.',['Meeting summaries'],['Transcribe meeting audio.']]
]
const index=new Map(P.indexGoals().map(t=>[t.label,t.test]))
let checks=0
for(const [zh,en,yes,needs,bad] of cases){
 for(const q of [zh,en]){
  const plan=P.plan(q)
  assert(plan?.obligations,q)
  const labels=plan.goals.map(t=>t.label)
  for(const name of needs)assert(labels.includes(name),q+' missing '+name)
  for(const source of [yes,...bad,'We do not offer '+yes,'We plan to offer '+yes]){
   const matches=plan.goals.every(g=>g.test(source))
   assert.equal(matches,source===yes,q+' ⇢ '+source+' missing '+plan.goals.filter(g=>!g.test(source)).map(g=>g.label))
   assert.equal(matches,plan.goals.every(g=>index.get(g.label)(source)),q+' indexing drift')
   checks++
  }
 }
}
for(const q of [
 'Find a software engineer who built a meeting summary product.','Find engineers working on feature flags.',
 'Who are the developers who built the self-hosted feature flags?', '找做过电子签约的工程师','找做过会议纪要的研究员',
 'Who founded Acme? They do electronic signatures.','Who built self-hosted feature flags? Include an X post from last week.',
 '找一位过去3年做过排班软件的创业者。','Find a founder of payroll software in Toronto.','Which venture investors fund open source A/B tests?'
])assert.equal(P.plan(q),null,q)
console.log('PASS',cases.length,'bilingual workflow pairs,',checks,'profile evidence and index checks, 10 strict route checks')
