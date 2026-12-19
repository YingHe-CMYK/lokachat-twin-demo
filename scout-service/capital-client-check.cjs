// Live discovery contracts, with synthetic names and public-source shapes only.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance})
for(const f of ['market','intent','net','social','x','capital','posts','topics']){
 vm.runInContext(fs.readFileSync(require.resolve('../scout-'+f+'.js'),'utf8'),scope)
}
const {I,O,C,T,P}=vm.runInContext('({I:ScoutIntent,O:OpenScout,C:ScoutCapital,T:ScoutTopics,P:ScoutPosts})',scope)
const plan=q=>I.portrait(q,{},O.norm,O.terms)
const opts={b:{cn:true},norm:O.norm}
const org='Heavybit',root='https://www.heavybit.com'
const hit={page:root+'/portfolio/demo',post:root+'/press/demo',title:'Demo',company:'Demo',product:'open source database',round:'We invested in the seed round.'}
const row={name:'Jamie Example',role:'General Partner',x:'jamie',url:root+'/team/jamie',area:'San Francisco',examples:[hit]}
const feed={org,team:root+'/team',policyURL:root+'/faq',policy:'For pre-seed and seed rounds',rows:[row]}
const q='帮我找一位在美国关注开源数据库的 pre-seed 投资人，附上本人的 X 账号。'
const run=(str,patch={},source=feed)=>C.join({...source,rows:[{...row,examples:[{...hit,...patch}]}]},'software',plan(str),opts)
const p=run(q)[0]
assert(p&&!p.capital.matchedRound&&!p.capital.missing&&p.xAccount.source===row.url)
assert(plan(q).ctx.requireX)
assert(!run(q,{product:'not an open source database'}).length)
assert(!run(q,{product:'open source chat application'}).length)
assert(!run(q,{page:'https://www.heavybit.com.other.com/portfolio/x'}).length)
assert(!run(q,{title:'A different company'}).length)
assert(!run(q,{}, {...feed,policy:'seed only'}).length)
assert(!run(q.replace('美国','英国')).length)
assert(run(q.replace('关注','亲自领投过'))[0].capital.missing)
assert(run(q.replace('关注','投过'))[0].capital.missing)
assert(run(q,{round:'Pre-seed round'})[0].capital.matchedRound)
assert(!run(q.replace('pre-seed','种子轮'),{round:'Pre-seed round'})[0].capital.matchedRound)
assert(run(q.replace('关注','领投过'),{round:'Pre-seed round'})[0].capital.missing)
assert(C.strict('找一位投过数据库或数据基础设施的投资人，附上个人主页'))
assert(C.strict('Find an investor who backed database companies'))
assert(!C.strict('找一个关注数据库、所在基金投过种子轮的团队'))
const north=plan('做给牙科诊所的排班软件，准备融一百万美元种子轮，想找在北美投过的决策人。')
assert.equal(north.ctx.role,'investor')
assert.equal(north.ctx.region,'North America')
assert(north.ctx.investment.sectors.includes('dental care'))
const since=P.period('最近半年在 X 分享教程的设计师',new Date('2026-08-31'))
assert.equal(since,'2026-02-28')
assert(!P.period('给我他的 X 账号'))
const page={url:'https://x.com/jamie/status/123456789012345678',text:'Published Date: 2026-06-01 Text: This is my design tutorial.'}
const author={social:p.xAccount},topic={ctx:{dimensions:['design']},taskOK:t=>t.includes('design tutorial')}
const posted=patch=>P.recent({...page,...patch},author,topic,since,'2026-07-01')
assert(posted({}))
assert(!posted({url:page.url.replace('jamie','jamie2')}))
assert(!posted({url:'https://x.com/jamie'}))
for(const v of ['2025-06-01','2026-09-10','2026-02-31',''])assert(!posted({text:page.text.replace('2026-06-01',v)}))
assert(!posted({text:page.text.replace('This','RT @someone This')}))
assert(!posted({text:page.text.replace('design','movie')}))
const query='想找两位研究学术甲和课题乙的学者，给我公开资料。'
assert.deepEqual(Array.from(T.subjects(query)),['学术甲','课题乙'])
assert.equal(T.subjects('请找张教授的私人联系方式').length,0)
const map={query:{redirects:[{from:'课题乙',to:'課題乙'}],pages:[{ns:0,title:'課題乙',pageid:2,langlinks:[{lang:'en',title:'Second term'}]},{ns:0,pageid:1,title:'学术甲',langlinks:[{lang:'en',title:'First term'}]}]}}
const adapt=data=>T.adapt({...opts,tool:(_k,_name,fn)=>fn(),get:async url=>{
 assert.equal(new URL(url).searchParams.get('titles'),'学术甲|课题乙')
 return {json:async()=>data}
}},plan(query),query)
;(async()=>{
 const v=await adapt(map)
 assert(v.taskOK('First Term and second term'))
 assert(!v.taskOK('First term only'))
 assert(!v.taskOK('term second and first term'))
 map.query.pages[0].pageprops={disambiguation:''}
 assert(!(await adapt(map)).taskOK('First term and second term'))
 console.log('PASS sector, stage, personal responsibility, region, X and multilingual topic checks')
})().catch(e=>{console.error(e);process.exitCode=1})
