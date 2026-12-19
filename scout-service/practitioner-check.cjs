// Offline. Exercise the real intent, project vocabulary and query planner together.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance})
for(const f of ['market','intent','net','social','x','book','creator-search','leaders','attribution','builders','companies','discovery','work','linkedin','portfolio']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','scout-'+f+'.js'),'utf8'),scope)
}
const {I,O,D,W,P,F}=vm.runInContext('({I:ScoutIntent,O:OpenScout,D:ScoutDiscovery,W:ScoutWork,P:PeopleScout,F:ScoutPortfolio})',scope)
const sources={'scout-projects.json':require('../scout-projects.json'),'scout-language.json':require('../scout-language.json')}
const offline={tool:(_lane,_name,fn)=>fn(),get:async url=>{
 const file=url.split('?')[0]
 assert(Object.hasOwn(sources,file),'Unexpected request '+url)
 return {json:async()=>sources[file]}
}}
async function plan(q,provider={}){
 assert.equal(I.infer(q).clarify,null,q)
 return D.adapt(offline,I.portrait(q,provider,O.norm,O.terms),q)
}
async function run(){
 for(const q of ['找做过大模型网关的人','谁是最懂大模型网关的人','Find the best people who built LLM gateways','谁做过大模型网关？']){
  const b=await plan(q)
  assert(b.ctx.practitioner&&W.allowed(b.ctx),q)
  assert(b.roleOK('Founder')&&b.roleOK('Software engineer')&&b.roleOK('GitHub contributor'))
  assert(!b.roleOK('Recruiter'))
  assert(b.taskOK('A routing gateway for LLMs, supporting multiple LLM gateways.'))
  assert(!b.taskOK('LLM prompt engineering'))
 }
 for(const q of ['Find the best people who built self-hosted electronic signature software.',
                'Find the best people who built software for digital signatures on our own server.',
                '谁开发了自托管电子签名软件？','找开发过自托管电子签名软件的人']){
  const b=await plan(q)
  assert(!b.ctx.route&&b.ctx.practitioner,q)
  assert.deepEqual([...b.ctx.dimensionKeys],['electronic signatures','self hosted'])
  assert(b.taskOK('Self-hosted electronic signatures for contracts.'))
  assert(b.taskOK('支持本地部署的电子签署软件。'))
  assert(!b.taskOK('Self-hosted file storage.')&&!b.taskOK('Electronic signatures for contracts.'))
 }
 for(const q of ['谁开发了开源 LLM 网关软件？','谁开发了开源LLM网关软件？',
                  'Find the best person who built LLM gateways, ideally with model inference experience, must be open source.']){
  const b=await plan(q)
  assert(!b.ctx.route&&b.ctx.practitioner,q)
  assert(b.taskOK('Open-source LLM gateways.')&&b.taskOK('开源大模型网关'))
  assert(!b.taskOK('Hosted LLM gateway.')&&!b.taskOK('Open-source LLM assistant.'))
 }
 for(const q of ['找做过自动生成带截图的分步指南的人','帮我找做过自动生成带截图的分步指南的人']){
  const b=await plan(q)
  assert(b.ctx.practitioner&&W.queries(b.ctx).length)
  assert(b.taskOK('The extension automatically records clicks and generates step-by-step guides with screenshots.'))
  assert(!b.taskOK('Screenshot testing for browsers.'))
 }
 const calls='An AI voice agent that answers phone calls for restaurants.'
 for(const q of ['找最擅长帮餐厅接电话的人','帮我找做过餐厅电话接听系统最厉害的人','Find the best people who built voice agents to answer phone calls for restaurants']){
  const b=await plan(q)
  assert(b.ctx.practitioner,q)
  assert(b.taskOK(calls)&&b.taskOK('为餐厅开发了自动接听电话的语音助手。'))
  assert(!b.taskOK('Voice agents for outbound sales calls at restaurants.'))
  assert(!b.taskOK('A voice agent that answers phone calls at a hotel.'))
 }
 for(const q of ['找做过帮餐厅接电话产品的工程师','Find the best engineers who built voice agents to answer phone calls for restaurants']){
  const b=await plan(q)
  assert.equal(b.ctx.role,'developer')
  assert(b.ctx.workIntent&&!b.ctx.practitioner&&b.taskOK(calls))
  assert(!b.roleOK('Founder')&&b.roleOK('Engineer'))
  assert(!b.taskOK('An AI receptionist answers phone calls at a hotel.'))
 }
 const founder=await plan('找做过大模型网关的创始人')
 assert(!founder.ctx.practitioner&&!founder.roleOK('Engineer')&&founder.roleOK('Founder'))
 const soft=await plan('找做过大模型网关最好的人，优先有推理部署经验，必须开源')
 assert(soft.taskOK('Open source LLM gateways')&&!soft.taskOK('LLM gateways'))
 assert(soft.preference('Model inference').includes('推理部署'))
 const english=await plan('Find the best person who built LLM gateways, ideally with model inference experience')
 assert(english.taskOK('LLM gateway')&&!english.taskOK('Model inference'))
 assert(english.preference('Model inference').includes('model inference'))
 for(const q of ['找做过餐厅接电话产品的人，最好是伦敦的创始人。','Find the best person who built voice agents for restaurants, ideally a founder in London']){
  const b=await plan(q,{region:'London',role:'founder'})
  assert(b.ctx.practitioner&&b.roleOK('Engineer')&&b.placeOK('Paris'))
  assert(b.preference('Founder in London').length===2)
 }
 for(const q of ['找最擅长提高订阅产品付费转化的人','Find the best people for improving trial to paid conversion for subscription apps']){
  const b=await plan(q)
  assert.equal(b.ctx.role,'growth')
  assert(!b.ctx.practitioner&&b.taskOK('Subscription paywall conversion'))
 }
 for(const q of ['Who is the best person to ask?','Find me the top three people','找最好的人','给我推荐三位最厉害的人','帮我找最懂 AI 的人','我想认识做物流行业的人','我想找合作伙伴'])assert(I.infer(q).clarify,q)
 for(const q of ['找我认识的工程师，只记得姓 Li，做过大模型网关','I only know their last name. They built LLM gateways.'])assert(I.infer(q).clarify?.identity,q)
 // A topic or employer match cannot identify a stranger from a prior conversation.
 for(const topic of [
  '我想联系会后和我聊过微服务的那位工程师，没记住他的姓名，能找回他的主页吗？',
  '我在上次活动遇到的那位创业者，备忘录里只有做过音频后期，名字也忘了。',
  'At a workshop I spoke to a CTO who built a language model gateway. I never got her name. Can you find her?',
  'All I remember about the person I met at a meetup is what they were working on. Can you find their profile?'
 ]){
  const unexpected=()=>assert.fail('Unexpected lookup for an unidentified person')
  const r=await P.search({b:{topic},started:performance.now(),log:[],get:unexpected,exa:unexpected,decide:unexpected})
  assert.equal(r.reason,'clarify',topic)
  assert(r.clarify.identity&&/日期|场地|作品|venue|project/.test(r.clarify.prompt))
  assert.equal(r.candidates.length,0)
 }
 assert(!I.infer('I met a founder last month, but I forgot their name. Find someone else building LLM gateways instead.').clarify)
 const assistance='People who are blind can reach sighted volunteers by live video chat.'
 for(const q of [
  '找视障人士视频连线志愿者的产品创始人，最好还有 AI 图片描述。',
  '找给盲人提供志愿者视频通话的创始人。能用AI描述图片更好。',
  'Find a founder helping low-vision users connect with volunteers by video call. I would prefer AI image descriptions.',
  'Find a founder who provides live video calls between sighted volunteers and blind users. AI image descriptions would be a plus.'
 ]){
  const b=await plan(q)
  assert.deepEqual([...b.ctx.dimensionKeys],['visual impairment','volunteers','live video'],q)
  assert(b.taskOK(assistance)&&b.taskOK('视力障碍用户能通过视频通话联系志愿者。'))
  for(const distractor of ['Volunteers review blind test results in video calls.','Low vision users can start a video call with a paid professional.','Sighted volunteers answer phone calls from visually impaired people.','Live video for blind people without volunteers.'])assert(!b.taskOK(distractor),distractor)
  assert.equal(b.ctx.preferences.length,1)
  assert.equal(b.preference('AI-generated detailed image descriptions.').length,1)
  assert.equal(b.preference('Use our AI image describer for photos.').length,1)
  assert.equal(b.preference('使用 AI 描述图片内容。').length,1)
  assert.equal(b.preference('No AI image descriptions.').length,0)
  assert.equal(b.preference('This service uses AI for scheduling.').length,0)
 }
 const more=await plan('Find a founder helping people with low vision through live video. I’d prefer AI image descriptions. The calls must connect volunteers.')
 assert(more.taskOK(assistance)&&!more.taskOK('Video calls for low-vision users.'))
 const required=await plan('Find founders providing video calls for blind people and volunteers. AI image descriptions are required.')
 assert(!required.taskOK(assistance)&&required.taskOK(assistance+' We also offer AI image descriptions.'))
 // The fundraising stage and sector must be demonstrated by one record.
 const air='团队正在研发从大气里提取 CO₂ 的设备，打算融种子轮，只能安排一次会面。该找谁？'
 const investor=await plan(air)
 for(const q of [air,'We are raising a seed round to pull carbon dioxide out of the air. We have time for one intro call. Who should we contact?']){
  const b=await plan(q)
  assert.equal(b.ctx.role,'investor')
  assert.equal(b.ctx.minimum,1)
  assert.deepEqual([...b.ctx.dimensionKeys],['seed','direct air capture'])
  for(const line of ['Seed enterprise apps','Pre-seed direct air capture','Early stage climate tech','Seed carbon capture from truck exhaust','Seed. Series B direct air capture.','Seed software and Series B direct air capture.','Seed deals but not direct air capture','Seed investments in energy. Direct air capture is our Series A focus.'])assert(!b.taskOK(line),line)
  assert(b.taskOK('We invest in seed-stage direct air capture businesses.'))
 }
 const other=await plan('Find pre-seed investors in energy storage.')
 assert(other.taskOK('Pre-seed energy storage')&&!other.taskOK('Seed energy storage')&&!other.taskOK('Pre-seed database tools'))
 const unknown=await plan('We are building a microfluidic reactor prototype and raising a seed round. Who can I talk to?')
 assert(unknown.ctx.investment.unresolved&&!unknown.taskOK('Seed enterprise software'))
 const partner='Dana North',person={url:'https://sunrise.vc/team/dana-north/',li:'https://www.linkedin.com/in/dana-north'}
 const deal=(company,stage,topics)=>({company,stage,topics,category:['Hardware'],partners:[partner],url:'https://sunrise.vc/portfolio/'+company,site:'https://'+company+'.org'})
 const directory={org:'Sunrise Ventures',partners:{[partner]:person},deals:[deal('First','Seed',['software']),deal('Second','Series A',['direct air capture'])]}
 const opts={b:{topic:air},valid:O.valid,norm:O.norm,tool:(_l,_n,fn)=>fn(),get:async()=>({json:async()=>directory,text:async()=>'/team/investing/ /team/dana-north/'})}
 assert.equal((await F.search(opts,investor)).length,0)
 directory.deals[1].stage='Seed'
 assert.equal((await F.search(opts,investor))[0].deal.company,'Second')
 directory.deals=[]
 const profile={url:person.url,title:partner+' | Sunrise Ventures',text:partner+' General Partner '+person.li}
 const remit={url:'https://sunrise.vc/thesis',title:'Investment thesis',text:'We invest in seed-stage direct air capture projects.'}
 const live=(fund=remit,member=profile)=>F.search({...opts,exa:async lane=>lane==='work'?[fund]:[member]},investor)
 const verified=(await live())[0]
 assert.equal(verified.catalog.kind,'fund')
 assert(!verified.deal)
 assert.equal(verified.catalog.joint.length,2)
 for(const bad of [{...profile,url:'https://someone.org/team/dana-north/'},{...profile,text:partner+' Former partner '+person.li},{...profile,text:partner+' General Partner https://www.linkedin.com/in/other-person'}])assert.equal((await live(remit,bad)).length,0)
 assert.equal((await live({...remit,text:'We invest in seed-stage software. We also look at direct air capture.'})).length,0)
 console.log('PASS bilingual work phrasing, job constraints, preferences, ambiguity and identity protection (offline)')
}
run().catch(error=>{console.error(error);process.exitCode=1})
