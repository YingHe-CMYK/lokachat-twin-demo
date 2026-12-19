// Replay the recorded review. The app does not import this file or its data.
// With --capture, supply the directory with before/blind/repeat outputs and the sealed question directory.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const target=path.join(__dirname,'field11.json')
const hashes=["419c3bd11d08319ea8d190c5fec73e41370fa114f5eed9ca42c093e74272aefd","99096b88b08d0c5df580a24596658695453b105f17f398374b43defe115a35aa"]
function capture(dir,exam){
 const read=(f,i)=>JSON.parse(fs.readFileSync(path.join(dir,f+'custom'+i+'.json')))
 const [questions,rubric]=['questions','rubric'].map((n,i)=>{
  const raw=fs.readFileSync(path.join(exam,n+'.json'))
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),hashes[i])
  return JSON.parse(raw)
 })
 const review=[
  '提交中有浏览器本地模型的加载改动，项目说明支持本地去背景。不能据此保证接入后的整条客服流程不会上传图片。',
  '实际提交修改了回放中的错误预览。项目说明补充了自托管和错误排查能力。',
  '保留了美国、pre-seed、开源和数据库条件。网页索引限流，未查到符合全部条件的个人和投资案例。',
  '作品有署名和可操作的滑块，出版方作者页快照与本次 DEV 资料指向相同的 X 和 GitHub 账号。此题用到了已有公开索引。',
  '两位都有具体提交。优先展示这次代码中同时检测到焦点范围约束、Tab 操作和原焦点处理的人。未评价授课能力，也不推断另一人不具备这些经验。',
  '没有猜测 Alex 的身份。先询问产品、活动链接或演示内容。'
 ]
 return rubric.map((r,i)=>{
  assert.equal(r.q,questions[i].q)
  const [old,first,now]=['before','blind','repeat'].map(n=>read(n,i))
  for(const a of [old,first,now])assert.equal(a.q.replace(/ · $/,''),r.q)
  const initial=v=>({reason:v.reason,ms:v.ms,names:v.results.map(p=>p.name),prompt:v.prompt||''})
  const {ctx,ms,reason,log,stats,results,prompt='',routes,ranking='',visible}=now
  return {...r,previous:initial(old),blind:initial(first),review:review[i],checks:r.conditions.map(()=>i!==2),ms,reason,
   intent:{role:ctx.role,dimensions:ctx.dimensionKeys||ctx.dimensions,region:ctx.region,minimum:ctx.minimum,requireX:ctx.requireX},
   screened:stats.profiles,checked:stats.reviewed,phases:stats.phases,limited:log.some(s=>s.status==='limited'),
   sources:log.map(({name,status,ms})=>({name,status,ms})),results,routes,visible,prompt,ranking}
 })
}
function score(rows){
 assert.equal(rows.length,6)
 for(const [i,r] of rows.entries()){
  for(const run of [r.previous,r.blind]){
   assert(!run.names.length&&!run.prompt)
  }
  assert.equal(r.checks.length,r.conditions.length)
  assert.equal(r.results.length,r.routes.length)
  for(const [j,p] of r.results.entries()){
   assert(p.profile.startsWith('https://')&&r.routes[j].includes(p.profile)&&r.visible[j].includes(p.name))
   assert(p.proof!==p.profile&&p.evidence.includes(p.proof)&&p.evidence.includes(p.profile))
   if(i!==3)assert(p.proof.includes('/commit/')&&p.evidence.some(s=>s.includes('/blob/'+p.proof.split('/').at(-1)+'/')))
  }
  if(i===0)assert(r.visible[0].includes('客服')&&r.visible[0].includes('本地处理'))
  if(i===1)assert(/self-hosting/i.test(r.visible[0])&&/replay/i.test(r.visible[0])&&/error/i.test(r.visible[0]))
  if(i===2)assert(r.intent.region==='United States'&&['pre-seed','open source','databases'].every(k=>r.intent.dimensions.includes(k))&&!r.results.length)
  if(i===3){
   const p=r.results[0]
   assert(r.intent.requireX&&r.routes[0].includes('https://x.com/'+p.links.handle)&&p.evidence.includes(p.links.source))
   assert(new Set(p.evidence.map(s=>new URL(s).hostname)).size>=3&&/slider/.test(p.workSample))
  }
  if(i===4)assert(r.intent.minimum===2&&new Set(r.results.map(p=>p.profile)).size===2&&r.results.every(p=>r.ranking.includes(p.name))&&/键盘/.test(r.ranking)&&/焦点/.test(r.ranking))
  if(i===5)assert(r.reason==='clarify'&&/product|event link|demonstrated/.test(r.prompt)&&!r.results.length&&!r.sources.length)
  r.pass=r.checks.every(Boolean)
 }
 const search=rows.filter(r=>r.kind!=='clarify'),people=search.flatMap(r=>r.results)
 const n=(a,f)=>a.filter(f).length
 return {previous:0,blind:0,full:n(rows,r=>r.pass),matched:n(search,r=>r.pass),median:search.map(r=>r.ms).sort((a,b)=>a-b)[2],
  screened:n(search,r=>r.screened>0),checked:n(search,r=>r.checked>0),shown:people.length,
  accounts:n(people,p=>p.github?.url===p.profile||!!p.links?.url),limited:n(search,r=>r.limited),
  criteria:rows.flatMap(r=>r.conditions).length,met:rows.flatMap(r=>r.checks).filter(Boolean).length}
}
const create=process.argv[2]==='--capture'
const data=create?{hashes,rows:capture(process.argv[3],process.argv[4])}:require(target)
assert.deepEqual(data.hashes,hashes)
const summary=score(data.rows)
if(create)fs.writeFileSync(target,JSON.stringify({...data,summary},null,2)+'\n')
else assert.deepEqual(data.summary,summary)
console.log('Recorded browser review',JSON.stringify(summary))
