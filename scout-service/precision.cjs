// Run with Node 22+. The fixtures live only here, never in the browser bundle.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path')
const scope=vm.createContext({URL,performance,URLSearchParams,AbortController,AbortSignal})
for(const f of ['scout-intent','scout-social','scout-linkedin','scout-net'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),scope)
const {PeopleScout:P,OpenScout:O,ScoutIntent:I,ScoutSocial:S}=vm.runInContext('({PeopleScout,OpenScout,ScoutIntent,ScoutSocial})',scope)
const {norm,terms}=O
const batch={}
function check(stage,v,label){
 assert.ok(v,label)
 batch[stage]=(batch[stage]||0)+1
}
const intentions=[
 ['准备融种子轮，谁适合聊？','investor'],
 ['我是创业者，准备融种子轮','investor'],
 ['我是投资人，想找做模型网关的创始人','founder'],
 ['We are raising a seed round for an AI infrastructure startup.','investor'],
 ['订阅应用试用转付费很差','growth'],
 ['如何降低获客成本？','growth'],
 ['大家都试用了，很少有人付费','growth'],
 ['大模型网关接入时经常超时，能跟谁聊聊？','developer'],
 ['想聊模型路由的技术合作','founder'],
 ['谁发表过可信执行环境的论文？','researcher'],
 ['给我找最牛的人','?'],
 ['我想做增长','?'],['帮我找厉害的人','?'],['Find someone','?'],
 ['找几位做播客后期的创业者','founder'],['Find the chief of staff at Buffer.','Chief of Staff'],
 ['我在创业，帮我找基金合伙人','investor + partner'],['找开源模型平台 Hugging Face 的 CEO 兼联合创始人。','CEO + founder']
]
const ctx=q=>I.portrait(q,{},norm,terms)
for(const [q,v] of intentions)check('intent',v==='?'?I.infer(q).clarify:ctx(q).ctx.role===v,q)
for(const [q,org] of [['Who is the CTO of Stripe?','Stripe'],['Who founded Midjourney?','Midjourney'],['Find the CEO of Kite, a software company.','Kite'],['Who is the CEO and co-founder of the security consultancy Trail of Bits?','Trail of Bits'],['找 Hugging Face 的技术负责人','Hugging Face']])check('employer',ctx(q).ctx.org===org,q)
const goals=[
 ['找做星链通信的创始人','星链通信创始人','Founder of a crypto app'],
 ['找做模型网关的创始人','Founder of a language model API gateway','Founder of a content writing app'],
 ['找做付费墙的增长负责人','Growth lead running paywall experiments','Growth lead running ads'],
 ['找美国做播客音频的创始人','Founder of a podcast audio editor','Founder of a news podcast'],
 ['做 AI 基础设施，准备融种子轮','Seed investor in AI infrastructure','Private equity in AI infrastructure'],
 ['找大模型网关创始人，排除播客','LLM gateway founder','LLM gateway for podcast editing']
]
for(const [q,pos,neg] of goals){
 const task=ctx(q)
 check('requirements',task.taskOK(pos)&&!task.taskOK(neg),q)
}
check('location',ctx('找美国的投资人').placeOK('New York, United States')&&!ctx('找美国的投资人').placeOK('London, UK'),'geography')
for(const s of ['https://x.com/intent','https://example.com/user','https://twitter.com/a/status/123','https://x.com.evil.org/user','https://x.com/user/other','https://user@x.com/me','javascript:alert(1)'])check('links',!S.xAccount(s),s)
for(const u of ['https://linkedin.com/company/test','https://linkedin.com/in/a%2fb','https://notlinkedin.com/in/test'])check('links',!P.profileURL(u),u)
const profile=(name,org,role,about)=>({title:name,url:'https://linkedin.com/in/'+name.toLowerCase().replace(' ','-'),lines:['Highlights:',role+' at '+org,'London, UK','## About',about,'## Experience','### '+role+' - '+org+' (Current)'],text:[name,role,org,about].join(' ')})
const pages=[
 profile('Max Stone','Talltree','Founder','LLM gateway. 2 million followers.'),
 profile('Eva Noon','Pinecone Labs','Founder','Built and shipped an LLM gateway for model routing.'),
 profile('Tom Green','Cedar','Founder','Built a podcast editing product with audio post-production.'),
 profile('Eva Noon','Pinecone Labs','Founder','Built an LLM gateway.'),
 profile('Ann Noble','Dune','Founder','Founded a retired LLM gateway service.'),
 profile('Ian Dash','Frame','Founder','LLM gateway founder, no other records.'),
 profile('Mia King','Other','Intern','Former Founder of an LLM gateway.')
]
const web=[
 ['Max Stone','Talltree','Max Stone is the founder of Talltree, an AI startup.'],
 ['Eva Noon','Pinecone Labs','Eva Noon founded Pinecone Labs and built its LLM gateway for model routing.'],
 ['Tom Green','Cedar','Tom Green founded Cedar and built its podcast audio editor.'],
 ['Ann Noble','Dune','Ann Noble founded Dune. The company shut down.']
].map(([title,org,text])=>({title,text,url:'https://'+norm(org).replace(/ /g,'')+'.org/team/about',lines:[]}))
const fake=async(q,subset=pages,refs=web)=>P.search({
 b:O.signals(q),norm,terms,root:url=>new URL(url).host,host:url=>new URL(url).host,started:performance.now(),log:[],signal:new AbortController().signal,
 progress:()=>{},decide:async()=>({}),tool:async(a,b,c,d)=>d,exa:async lane=>lane==='people'?subset:lane==='work'?refs:[]
})
;(async()=>{
 const tech=await fake('找几位做大模型网关的创始人')
 const names=tech.candidates.filter(x=>x.confirmed).map(x=>x.name)
 check('retrieval',tech.stats.profiles===6,'deduplicated')
 check('retrieval',tech.stats.shortlist.includes('Eva Noon')&&tech.stats.shortlist.includes('Max Stone'),'eligible pair')
 check('verification',!names.includes('Ann Noble'),'closed company')
 check('verification',!names.includes('Ian Dash'),'uncorroborated')
 check('verification',!names.includes('Mia King'),'former role')
 check('verification',!names.includes('Tom Green'),'different industry')
 check('ranking',names[0]==='Eva Noon'&&names[1]==='Max Stone','work before audience size')
 const podcast=await fake('找做播客音频的创始人')
 check('ranking',podcast.stats.confirmed===1&&podcast.candidates[0].name==='Tom Green','new task, new leader')
 const x=await fake('找做大模型网关的创始人，必须有 X 账号')
 check('verification',!x.stats.confirmed,'mandatory unverified X')
 const extra=[profile('Ana North','Steel','Co-CEO',''),profile('Bo East','Steel','Co-CEO','')]
 const v=await fake('Find the CEO of Steel.',extra,extra.map(p=>({title:p.title,text:p.title+' is Co-CEO of Steel.',url:'https://steel.org/team'})))
 check('verification',v.reason==='multiple'&&!v.stats.confirmed,'co-CEO')
 const mail=await fake('External Email\nDear Dr Ellis,\nPlease contact me at hello@sample.example')
 check('privacy',mail.reason==='invitation'&&!mail.stats.confirmed,'letter')
 check('privacy',!O.signals('External Email\nDear Ellis, please contact hello@sample.example').topic.includes('hello@'),'email removed')
 check('privacy',!O.signals('希望融资\nAI 基础设施\n种子轮').letter,'multiline brief')
 console.log(batch,'passed',Object.values(batch).reduce((a,b)=>a+b,0))
})().catch(e=>{console.error(e);process.exitCode=1})
