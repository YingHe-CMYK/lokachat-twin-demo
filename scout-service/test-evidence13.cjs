// No network. False positives are part of the contract, not just test cases for success.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const env=vm.createContext({URL,URLSearchParams})
for(const file of ['social','answers','guides','topics','scope','papers','priority'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+file+'.js','utf8'),env)
const [A,G,T,S,P,R]=vm.runInContext('[ScoutAnswers,ScoutGuides,ScoutTopics,ScoutScope,ScoutPapers,ScoutPriority]',env)
const q={question_id:1,accepted_answer_id:2,is_answered:true,title:'Python pandas timezone conversion',tags:['pandas','python'],link:'https://stackoverflow.com/questions/1/convert',owner:{user_id:4,account_id:14,display_name:'Alex Reader'},creation_date:12}
const u={account_id:12,user_id:3,display_name:'Alice Example',link:'https://stackoverflow.com/users/3/alice',user_type:'registered'}
const a={question_id:1,answer_id:2,is_accepted:true,score:13,owner:u,body:'You can use the following Pandas function to convert timestamps to another timezone with the original Python datetime and daylight saving rules.',creation_date:14}
const c=A.intent('想请教一位解答过 Python pandas 时区转换问题的人，要有采纳记录。')
const found=A.verify([{q,a},{q,a}],u,c,true)
assert.equal(found.answers.count,1)
for(const change of [{answer_id:3},{question_id:2},{score:0},{is_accepted:false},{creation_date:1},{owner:{...u,user_id:4}},{owner:{...u,link:'https://stackoverflow.com/users/33'}},{body:'<blockquote>'+a.body+'</blockquote>'}]){
 assert(!A.verify([{q,a:{...a,...change}}],u,c,true))
}
assert(!A.verify([{q,a}],{...u,display_name:'Alice Else'},c,true))
assert(!A.question({...q,title:'How do I learn Python?'},c))
assert(!A.selfLink({...u,about_me:'Read <a href="https://x.com/else">else</a>'}))
assert.equal(A.selfLink({...u,about_me:'Follow me on X: <a href="https://x.com/alice">@alice</a>'}).handle,'alice')
assert(!A.selfLink({...u,website_url:'https://x.com/alice',about_me:'<a href="https://x.com/else">else</a>'}))
assert(!A.intent('找过去三个月在北京解答过 Python 问题的人'))
const d=G.intent('帮我找一位写过 React Hooks 教程的作者，要有代码示例，给我他的 X 账号。')
assert(d.requireX&&d.requireCode&&d.minimum===1)
assert(!G.intent('找最近半年在 X 上写过 React 教程的人'))
const prof={id:9,username:'alice',name:u.display_name,twitter_username:'alice'}
const article={id:44,title:'Using React hooks',description:'A guide',published_at:'2025-02-21T11:00:00.000Z',url:'https://dev.to/alice/react-hooks',user:{...prof,user_id:prof.id},
body_markdown:'In this tutorial, you can practice using React hooks. '.repeat(12)+'\n```js\nfunction example(){\n const value = useState(0)\n return value\n}\n```'}
const lead=G.lead(article,d)
assert.equal(G.verify(lead,article,prof,d,true).xAccount.handle,'alice')
for(const change of [{id:18},{name:'Alex Other'},{twitter_username:'other'},{username:'alice2'}])assert(!G.verify(lead,article,{...prof,...change},d,true))
for(const change of [{id:45},{title:'Just react'},{body_markdown:'No examples'},{canonical_url:'https://example.org/elsewhere'},{organization:{id:1}}])assert(!G.verify(lead,{...article,...change},prof,d,true))
const names={language:'zh',value:'专题甲'}
const obj={type:'item',id:'Q10',labels:{zh:names},sitelinks:{enwiki:{title:'Topic A'}}}
assert.equal(T.dictionary({entities:{Q10:obj}},'专题甲').en,'topic a')
assert(!T.dictionary({entities:{Q10:obj,Q11:{...obj,id:'Q11'}}},'专题甲'))
assert(!T.dictionary({entities:{Q10:{...obj,claims:{P31:[{mainsnak:{datavalue:{value:{id:'Q13442814'}}}}]}}}},'专题甲'))
assert.equal(T.labels({query:{converted:[{from:'甲乙',to:'甲丙'}],pages:[{title:'甲丙',ns:0,pageid:1,langlinks:[{lang:'en',title:'Test label'}]}]}},['甲乙'])[0].en,'test label')
const norm=s=>s.toLowerCase(),paper=(name,n,id)=>({name,position:1,year:2022,url:'https://openalex.org/A'+id,authorId:id,paperEvidence:{title:'Relevant publication '+n,url:'https://doi.org/10.1100/'+n},paperRecord:{url:'https://openalex.org/W'+n}})
const first=paper('Alice Example',1,1),second=paper('Alex Reader',1,2),again=paper('Alex Reader',2,2)
const ranked=P.select([[first,second],[again,again]],norm,{})
assert.equal(ranked[0].name,second.name)
assert.equal(ranked[0].paperCount,2)
assert.equal(P.select([[second,{...again,paperEvidence:{...again.paperEvidence,title:second.paperEvidence.title}}]],norm,{})[0].paperCount,1)
assert(!P.select([[second,{...again,url:'https://openalex.org/A3'}]],norm,{}).length)
assert(!P.select([[first]],norm,{topic:'给我公开邮箱'}).length)
assert(!P.select([[{...first,position:2}]],norm,{topic:'找第一作者'}).length)
const brief={ctx:{dimensions:['open source'],dimensionKeys:['open source']},features:()=>[],taskOK:()=>true}
const task=S.adapt(brief,'Find a developer who built an open source tool to convert photographs into textured meshes.')
assert(!task.taskOK('Open source for photographers.'))
assert(task.taskOK('Converting photographs to textured meshes'))
const local=S.adapt(brief,'在悉尼组织过小家电维修公益活动的召集人')
assert(!local.taskOK('volunteers repair appliances'))
assert(!local.taskOK('hosted appliance repair events in Toronto'))
assert(local.taskOK('hosted appliance repair events in Sydney'))
console.log('PASS answers, profiles, authorship, bilingual topics, repeat credit, region and product constraints')
;(async()=>{
 const ctx={role:'researcher',dimensions:[],dimensionKeys:[]}
 const brief={ctx,features:()=>[]}
 const dual=await T.adapt({b:{cn:true},tool:()=>{throw Error('unexpected network')}},brief,'找研究睡眠呼吸暂停与心房颤动的论文通讯作者，给出公开邮箱。')
 assert(dual.taskOK('Sleep Apnea and Atrial Fibrillation'))
 assert(!dual.taskOK('Sleep Apnea'))
 assert.equal(dual.ctx.translations.length,2)
 const mixed=await T.adapt({b:{cn:true},tool:async()=>[]},brief,'想找研究量子纠缠和未解析方向的学者。')
 assert(!mixed.taskOK('Quantum entanglement'))
 console.log('PASS retained all subjects during topic index outages')
})().catch(e=>{console.error(e);process.exitCode=1})
