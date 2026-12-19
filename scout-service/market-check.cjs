'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance})
for(const f of ['market','intent','social','x','net','attribution','leaders','builders','linkedin','products'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','scout-'+f+'.js'),'utf8'),scope)
const {ScoutMarket:M,ScoutIntent:I,ScoutX:X,OpenScout:O,ScoutProducts:P}=vm.runInContext('({ScoutMarket,ScoutIntent,ScoutX,OpenScout,ScoutProducts})',scope)
const {authorLinks}=vm.runInContext('PeopleScout',scope)
const {norm,terms,valid}=O,brief=q=>I.portrait(q,{},norm,terms)
const fixtures=[
 ['帮我找一位做拍照解题、带分步解析的数学辅导产品的创业者','A camera app for math problems with step-by-step explanations.','An app that scans math problems and returns the final answer.'],
 ['找一个做自动生成带截图的分步指南的创始人','We capture every click and create step-by-step guides with screenshots.','We make screenshot testing easy for developers.'],
 ['Find founders who automate contract review for lawyers.','AI contract review tools for lawyers.','Lawyers review contracts in our offices.'],
 ['找做语音接待、能给牙医接听预约电话的创始人','An AI receptionist for dental appointment booking.','A scheduling calendar for dentists.'],
 ['找做跨语言配音而且保留原声音色的创始人','Dubbing for videos while preserving the original voice.','Video translation with captions only.'],
 ['找一位做跨国雇佣和薪资管理的创始人','Hire employees worldwide and run payroll in 60 countries.','We hire employees worldwide.'],
 ['Find an app founder helping neighbors share surplus food','The app helps neighbours give away leftover food.','A marketplace to sell surplus food from restaurants.'],
 ['找做餐厅语音客服的创始人','An AI voice agent for restaurants','Agent for restaurant bookings.'],
 ['找做商品图片去背的创业者','Our product photos use background removal.','We remove tracking tags from retailer photos.'],
 ['帮我找在非洲用无人机实际交付医疗物资的创始人。','We delivered vaccine doses by drone in Kenya.','We delivered vaccine doses by drone in Brazil.'],
 ['Find founders making payment infrastructure for merchants in Nigeria','Our payment gateway for Nigerian businesses.','Our team is based in Nigeria. Our payment gateway serves merchants in Peru.'],
 ['找做过智能购物车和商品识别的创始人，需要实际落地','Smart shopping carts with image recognition are installed at major grocers.','We are designing smart shopping carts with image recognition.'],
 ['找能帮助律所审查合同的创始人','Legal teams review contracts with our tools.','Offer lawyers a weekly review of legal news.'],
 ['Find a founder building voice agents for restaurants','Our voice AI takes calls for restaurants.','Restaurant owners track inventory by invoice.'],
 ['帮我找做电商退货的创始人','Shopify merchants process returns and refunds in minutes.','Return visitors for e-commerce stores increase sales.'],
 ['找做招聘面试的创业者','Our interview platform helps recruiters.','Interview your customers for insights.'],
 ['找能给牙医做预约的创始人','Schedule appointments for dentists.','Send dental claims to insurance.'],
 ['Find founders automating code review','We review pull requests for regressions.','We review sales calls.'],
 ['找做发票自动对账的创业者','Automatic reconciliation for invoices.','Invoices go out every Monday.'],
 ['找做无人机质检的创业者','Our drones detect defects.','Use drones to photograph houses.'],
 ['Find founders making language learning tools','Learn new languages by speaking.','Train language models.'],
 ['找做制造业机器视觉的创始人','Computer vision for manufacturing defects.','Factories with low energy consumption.'],
 ['找做在线教育的创业者','We are an edtech company.','We sell power to factories.'],
 ['找做药物研发的创业者','Accelerate drug discovery.','Ship drugs by mail.']
]
async function main(){
 for(const [q,positive,negative] of fixtures){
  const b=brief(q)
  assert.equal(b.ctx.role,'founder',q)
  assert(b.taskOK(positive),q+' missing '+b.ctx.dimensions)
  assert(!b.taskOK(negative),q+' weak match')
 }
 const calls=fixtures.find(f=>f[0]==='Find a founder building voice agents for restaurants')
 const b=brief(calls[0])
 assert.equal(M.passage(b,'Voice agents for consumers. '+'Storage systems. '.repeat(30)+'We deliver to restaurants.'),null)
 assert.equal(M.passage(b,'We do not make voice agents for restaurants.'),null)
 assert.equal(M.passage(b,'Welcome. We build voice agents for restaurants.').v.includes('voice agents for restaurants'),true)
 assert.equal(brief('谁做过餐厅电话客服，想请教实际经验').ctx.role,'founder')
 assert.equal(I.infer('我想认识做物流行业的人').clarify.choices.length,3)
 assert.equal(I.infer('我想认识做物流行业的人 · 了解产品，找创始人').clarify,null)
 const raw=require('../scout-projects.json')
 assert(raw.items.length>3000)
 assert(raw.items.every(([id,batch,slug,host])=>Number.isInteger(id)&&/^[a-z]+-\d{4}$/.test(batch)&&/^[\w-]+$/.test(slug)&&!host.includes('@')))
 assert(!JSON.stringify(raw).includes('linkedin.com/in/'))
 const ids=M.shortlist(raw,b.ctx)
 assert(ids.length&&ids.length<=9)
 const project={id:8,status:'Active',slug:'test-company',website:'https://example.org/',url:'https://www.ycombinator.com/companies/test-company',name:'Test Company',one_liner:calls[1],founders:[{full_name:'Jean Morris',title:'CEO',is_active:true,linkedin_url:'https://www.linkedin.com/in/jean-morris/'}]}
 const data={items:[[8,'winter-2026','test-company','example.org']],terms:{restaurants:'0',voice:'0'}}
 const o={valid,norm,tool:async(l,s,fn,fb)=>{try{return await fn()}catch{return fb}},get:async url=>({json:async()=>url.startsWith('scout-projects')?data:url.endsWith('meta.json')?{tags:{}}:project})}
 assert.equal((await P.search(o,b)).length,1)
 project.id=9
 assert.equal((await P.search(o,b)).length,0)
 project.id=8
 project.website='https://another.example.org/'
 assert.equal((await P.search(o,b)).length,0)
 project.website='https://example.org/'
 project.one_liner=calls[2]
 assert.equal((await P.search(o,b)).length,0)
 const row={name:'Sasha Green',social:{handle:'sg_test'},homepage:{url:'https://example.org/'},evidence:[]}
 const check=(url,text)=>X.confirmSites({norm,valid,exa:async()=>[{title:'Sasha Green',text,url}]},[row])
 await check('https://example.org/','https://x.com/other')
 await check('https://evil.example.org/','https://x.com/sg_test')
 await check('https://example.org/','https://x.com/sg_test https://x.com/other')
 assert(!row.websiteProof)
 await check('https://example.org/','https://x.com/sg_test')
 assert.equal(row.websiteProof,'https://example.org/')
 const id='0000-0000-0000-000X'
 const orcid=async (name,sender)=>{
  const person={name:'Jean Morris',url:'https://orcid.org/'+id,evidence:[]}
  const obj={name:{'given-names':{value:name},'family-name':{value:'Morris'}},path:'/'+id+'/person',
    'researcher-urls':{'researcher-url':[{visibility:'PUBLIC',source:{'source-orcid':{path:sender}},url:{value:'https://x.com/jm_test'}}]}}
  await authorLinks({...o,get:async()=>({json:async()=>obj})},person)
  return person.social?.handle
 }
 assert.equal(await orcid('Jean',id),'jm_test')
 assert(!await orcid('Joan',id))
 assert(!await orcid('Jean','another-id'))
 console.log('PASS',fixtures.length,'industry/distractor pairs, scope, clarification, drift, website, ORCID and X attribution')
}
main().catch(e=>{console.error(e);process.exitCode=1})
