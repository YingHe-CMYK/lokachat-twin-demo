// Offline replay of observed runs, separate from the product, never a candidate input.
// --capture expects the browser transcripts and sealed prompts. Only export public
// references and the existence (not the value) of a correspondence address.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const target=path.join(__dirname,'field12.json')
const hashes=['229f9f035c5e4f817fb2963b6ccd9a878c4df28c26d09a47ba6657cfc13baa2b','82a3ab7282ad8b53ee7f2b3abc75bd5346f69191f28d58ab841b4ab5b7cb922a']
function capture(dir,exam){
 const read=(k,i)=>JSON.parse(fs.readFileSync(path.join(dir,k+'custom'+i+'.json')))
 const [questions,rubric]=['questions','rubric'].map((k,i)=>{
  const buf=fs.readFileSync(path.join(exam,k+'.json'))
  assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),hashes[i])
  return JSON.parse(buf)
 })
 const reviews={
  0:['正确追问','先询问最需要改善的增长环节，给出获客、付费和留存选项，未发起检索。'],
  1:['未通过','已识别北美、牙科、排班和种子轮。没有查到具名决策者和对应案例，融资总额没有当成个人出资。'],
  2:['未通过','已查到相关合并记录。文件或作者资料请求受限，未核实故障修复与提交人，不能据此推荐。'],
  3:['未通过','能识别无障碍设计教程和半年时间范围。未核实近期 X 原帖和作者。'],
  4:['未通过','没有同时查到两位英国快闪店操盘者及各自预算依据，不给出虚构排名。'],
  5:['部分匹配','署名的项目公告和机构 pre-seed 范围可核实。另有数据库的种子轮公告，不能据此证明由本人负责或同项目为 pre-seed。'],
  6:['方向匹配','本人分工和机构的直接空气捕集项目吻合。种子轮证据来自另一项目。可向基金提交项目，没有查到个人直联渠道。'],
  7:['方向匹配','在基金的合伙人主页找到 X 和 LinkedIn，核对了开源数据库项目公告，个人交易分工待核实。'],
  8:['保留线索','只有机构层面的业务和阶段依据。个人领投属于必要条件，未列为推荐。'],
  11:['找到作者','两份论文涉及意识模型。核对了署名，不代表已比较其完整学术履历。'],
  12:['找到作者','题名同时涉及语言模型和可信执行环境。多位候选共同署名，不能推断本人独立完成。'],
  13:['找到作者','两篇论文涉及脑机接口和语音解码。至少一位作者有另行核对的公开通讯邮箱。'],
  14:['找到作者','核对了论文标识、作者、署名机构及通讯邮箱。邮箱没有做投递测试。'],
  15:['找到作者','两篇论文分别涉及策略和受到污染的反馈。署名和研究方向可比较，未证明谁更适合实际合作。'],
  16:['未通过','未能解析全部术语。保留两个研究条件，没有只用第一个方向推荐人。']
 }
 return Object.entries(reviews).map(([k,[verdict,review]])=>{
  const i=+k,a=read('candidate',i),group=i<5?'blind':i<9?'capital':'research'
  const before=i===16?null:i<5?read('baseline',i):i<9?read('fundprior',i-5):read('prior',i-11)
  if(before)assert.equal(before.q,a.q)
  if(i<5){assert.equal(questions[i].q,a.q);assert.equal(rubric[i].q,a.q)}
  const count=v=>v?{ms:v.ms,reason:v.reason,n:v.results.length,prompt:v.prompt}:null
  return {group,q:a.q,...count(a),verdict,review,conditions:rubric[i]?.conditions,checks:rubric[i]?.conditions.map(()=>i===0),
   previous:count(before),first:i<5?count(read('rerun',i)):null,
   intent:{role:a.ctx.role,region:a.ctx.region,dimensions:a.ctx.dimensions,minimum:a.ctx.minimum,since:a.ctx.since,requireX:a.ctx.requireX},
   screened:a.stats.profiles,checked:a.stats.reviewed,phases:a.stats.phases,capital:a.ctx.capitalScan,changes:a.ctx.changeScan,
   unavailable:[...new Set(a.log.filter(v=>['limited','unavailable'].includes(v.status)).map(v=>v.name))],
   results:a.results.map(({name,work,profile,title,proof,evidence,links},k)=>({name,work,profile,title,proof,evidence,links,
    email:a.routes[k].some(u=>u.startsWith('mailto:')),routes:a.routes[k].filter(u=>u.startsWith('https:'))}))}
 })
}
function score(rows){
 const blind=rows.filter(r=>r.group==='blind'),capital=rows.filter(r=>r.group==='capital'),research=rows.filter(r=>r.group==='research')
 assert.deepEqual([blind.length,capital.length,research.length],[5,4,6])
 assert.equal(new Set(rows.map(r=>r.q)).size,rows.length)
 for(const r of rows){
  assert.equal(r.results.length,r.n)
  assert(r.screened>=r.checked&&r.checked>=r.n)
  if(r.conditions)assert.equal(r.conditions.length,r.checks.length)
  for(const p of r.results){
   assert(p.proof!==p.profile&&p.evidence.includes(p.proof))
   for(const url of [p.profile,p.proof,...p.evidence,...p.routes])assert.equal(new URL(url).protocol,'https:')
   if(p.links)assert(p.links.source&&p.routes.includes(p.links.url))
   if(p.email)assert(p.evidence.some(s=>/^https:\/\/(?:pubmed|pmc)\.ncbi\.nlm\.nih\.gov\//.test(s)))
   if(r.group==='research')assert(p.proof.startsWith('https://doi.org/')&&p.evidence.some(s=>s.startsWith('https://openalex.org/W')))
  }
 }
 assert(blind[0].reason==='clarify'&&blind[0].prompt&&!blind[0].n)
 assert(!blind.slice(1).some(r=>r.n))
 assert(capital[2].intent.requireX&&capital[2].results[0].links?.handle)
 assert(!capital[3].n&&capital[3].checked>0)
 assert(research[2].results.some(p=>p.email)&&research[3].results.some(p=>p.email))
 const n=(r,f)=>r.filter(f).length,queries=rows.filter(r=>!r.prompt)
 const median=a=>a.sort((a,b)=>a-b).slice(Math.floor((a.length-1)/2),Math.floor(a.length/2)+1).reduce((n,v,_,l)=>n+v/l.length,0)
 const people=queries.flatMap(r=>r.results)
 return {blind:n(blind,r=>r.first.prompt&&r.first.reason==='clarify'),repeat:n(blind,r=>r.checks.every(Boolean)),conditions:blind.flatMap(r=>r.checks).filter(Boolean).length,
  previousResearch:n(research,r=>r.previous?.n),pairedResearch:n(research,r=>r.previous&&r.n),research:n(research,r=>r.n),
  capital:n(capital,r=>r.n),previousCapital:n(capital,r=>r.previous.n),queries:queries.length,
  median:median(queries.map(r=>r.ms)),seen:n(queries,r=>r.screened),checked:n(queries,r=>r.checked),returned:n(queries,r=>r.n),
  emails:n(people,p=>p.email),personal:n(people,p=>p.email||p.links||p.routes.some(u=>u.includes('linkedin.com/in/'))),
  x:n(people,p=>p.links),people:people.length,limited:n(queries,r=>r.unavailable.length)}
}
if(process.argv[2]==='--capture'){
 const rows=capture(process.argv[3],process.argv[4])
 fs.writeFileSync(target,JSON.stringify({hashes,rows,summary:score(rows)},null,2)+'\n')
}
const r=JSON.parse(fs.readFileSync(target))
assert.deepEqual(r.hashes,hashes)
assert.deepEqual(r.summary,score(r.rows))
console.log('PASS recorded review',r.summary)
