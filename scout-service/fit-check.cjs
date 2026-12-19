// Deterministic tests of discovery constraints. All people and companies here are fixtures.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const context=vm.createContext({URL,URLSearchParams,AbortController,performance})
for(const key of ['intent','social','x','history','portfolio','attribution','builders','leaders','linkedin','net'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','scout-'+key+'.js'),'utf8'),context)
const {ScoutIntent,OpenScout,ScoutPortfolio,ScoutHistory}=vm.runInContext('({ScoutIntent,OpenScout,ScoutPortfolio,ScoutHistory})',context)
const {norm,terms}=OpenScout,portrait=q=>ScoutIntent.portrait(q,{},norm,terms)
let count=0
function check(value,note){assert.ok(value,note);count++}
const voice=portrait('找至少三位做播客音频自动后期的创业者，能解决响度处理、降噪或人声剪辑')
check(voice.ctx.minimum===3,'minimum')
for(const s of ['automatic audio loudness','AI audio noise removal','automated audio editing'])
 check(voice.taskOK('podcast '+s),s)
check(!voice.taskOK('audio noise removal for live shows'),'missing medium')
check(!voice.taskOK('podcast recording app'),'playback only')
check(!portrait('要做播客降噪的创始人').taskOK('podcast automatic editing'),'a single requirement stays mandatory')
check(!portrait('找部署开源模型的创始人').taskOK('open source LLM model weights'),'must serve, not merely release weights')
check(!portrait('我在为 AI 基础设施融资').taskOK('Developer tools for startup teams'),'ordinary developer software')
check(!OpenScout.signals('想邀请这家机构的馆长出席论坛').verify,'outgoing invitation')
check(OpenScout.signals('核实这封邀请，发件人是负责人吗？').verify,'incoming invitation')
check(OpenScout.signals('Dear team, please contact me at test@invalid.example').letter,'mail privacy')
check(!OpenScout.signals('Please verify who runs @sample_dev on X.').verify,'verify account')
check(portrait('https://x.com/sample_dev'.replace('https://x.com/','@')).ctx.requireX,'handle constraint')
check(OpenScout.signals('https://x.com/sample_dev').topic==='@sample_dev','extract only public handle')
const round='正在做企业协作工具，准备融种子轮，找基金合伙人。'
const base={date:'fixture',org:'Example Fund',partners:{'Ana Soto':{url:'https://firm.org/team/ana/',li:'https://linkedin.com/in/ana-soto'}},
 deals:[{stage:'Series B',category:['Enterprise'],company:'Workspace',topics:['document workspace']},
 {stage:'Seed',category:['Enterprise'],company:'Mock Data',topics:['data science']}].map(d=>({...d,url:'https://firm.org/deals',partners:['Ana Soto']}))}
const o={b:{topic:round,cn:true},get:async()=>({json:async()=>base,text:async()=>'<a href="/team/investing/example"><a href="/team/ana">'}),
 valid:()=>true,norm,tool:async(a,b,fn)=>fn()}
const page=(title,id,txt)=>({ns:0,title,pageprops:{wikibase_item:id},revisions:[{slots:{main:{content:txt}}}]})
;(async()=>{
 const search=()=>ScoutPortfolio.search(o,portrait(round))
 check(!(await search()).length,'never join two investments to make a match')
 base.deals[0].stage='Seed'
 check((await search()).length===1,'the same investment meets both constraints')
 o.b.topic+='必须是领投'
 check(!(await search()).length,'a partner is not necessarily the lead')
 const records=[page('Example Labs','Q1','Example Labs was founded in 2011 by Ada Park and June Li, who ran the firm.'),
  page('Example Labs','Q1','| date de création = 2011\n| fondateurs = Ada Park et June Li')]
 o.get=async url=>({json:async()=>({query:{pages:[records[Number(url.startsWith('https://fr.'))]]}})})
 const history=()=>ScoutHistory.search(o,{ctx:{org:'Example Labs',role:'founder',foundedYear:'2011',dimensions:['2011']}})
 check((await history()).length===2,'dated founding and second founder field')
 records[1].pageprops.wikibase_item='Q2'
 check(!(await history()).length,'same name, different identifier')
 records[1].pageprops.wikibase_item='Q1'
 records[1].revisions[0].slots.main.content='| date de création = 2010\n| fondateurs = Ada Park'
 check(!(await history()).length,'conflicting years')
 console.log('PASS',count,'constraint, routing and attribution checks')
})().catch(e=>{console.error(e);process.exitCode=1})
