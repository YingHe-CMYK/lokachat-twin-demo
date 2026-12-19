// Recalculate the public, anonymized evaluation. Not loaded by the finder.
// --capture /path/to/observations /path/to/heldout: new recordings require human grading.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const target=path.join(__dirname,'field13.json')
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const hashes=['a7188f40ea57785d263abc2f958d019ff11aa1d661e4c8fd963689befdde520c','b4afbb008197e3421824310b7cff0c293d286299af662f2fa0773fe4b7aa178c','36c5795587b2d73802f08e8863329bd42ddd30bd7e8e6dd388e2c1ca0ebb3083']
const read=f=>JSON.parse(fs.readFileSync(f))
function capture(dir,exam){
 const files=[path.join(exam,'questions.json'),path.join(exam,'rubric.json'),path.join(dir,'sealed')]
 assert.deepEqual(files.map(hash),hashes)
 const [questions,rubric]=files.slice(0,2).map(read)
 const known=read(path.join(dir,'core.json'))
 const observe=(run,i,q)=>{
  const a=read(path.join(dir,run+'custom'+i+'.json'))
  assert.equal(a.q,q)
  assert.equal(a.routes.length,a.results.length)
  const {ctx:c,stats:s}=a
  const refs=a.results.map((r,j)=>({
   name:r.name,profile:r.profile,proof:r.proof,title:r.title,evidence:r.evidence,work:r.work,
   x:r.links?.url,xSource:r.links?.source,email:a.routes[j].includes('mailto:'),
   issues:a.routes[j].find(u=>u.endsWith('/issues'))
  }))
  return {ms:a.ms,reason:a.reason,role:c.role,dimensions:c.dimensions,prompt:a.prompt,
    profiles:s.profiles,checked:s.reviewed,returned:refs.length,results:refs,
    limited:[...new Set(a.log.filter(x=>x.status==='limited').map(x=>x.name))],
    scan:c.guideScan||c.answerScan||c.changeScan||c.maintenanceScan}
 }
 const prior=({returned,ms,reason,dimensions,prompt})=>({returned,ms,reason,dimensions,prompt})
 const reviews=[
  '核对项目所有者及多条署名提交，README 写明并发说话的限制。公开提问由团队接收，不能保证本人回复。',
  '需要本人参与浏览器端持久化和锁实现的证据。未能定位合格开发者。',
  '首次误推五位涉及志愿服务的人。缺少台北、电器维修和本人主办的证据。',
  '未核实墨尔本杯子借还试点、当地负责人及合作渠道。',
  '没有核实论文采用手机视频跟踪下落物体的实验方法及作者联系方式。',
  '首次误推五位开源项目创始人。未找到街景照片重建与个人 X 同时满足的人。',
  '先追问希望改善的增长环节，没有擅自推断行业或列人。'
 ]
 const hold=questions.map(({q},i)=>{
  assert.equal(q,rubric[i].q)
  const before=observe('before',i,q),first=observe('first',i,q),after=observe('candidate',i,q)
  // Never carry false matches forward as recommendations in the public report.
  assert.equal(before.returned,[2,5].includes(i)?5:0)
  assert.equal(first.returned,before.returned)
  if(i===6)assert(before.prompt&&first.prompt&&after.prompt&&!after.returned)
  else if(i===0&&after.returned){
   assert.equal(after.returned,1)
   const r=after.results[0]
   assert(r.issues&&r.proof.endsWith('README.md')&&new Set(r.evidence.filter(v=>v.includes('/commit/'))).size>=2)
  }else assert.equal(after.returned,0)
  const pass=i===6||i===0&&after.returned===1
  return {q,group:'replay',before:prior(before),first:prior(first),...after,conditions:rubric[i].conditions,pass,
   review:i===0&&!pass?'本次没有同时核实具名维护者、重叠讲话限制和项目提问入口。':reviews[i]}
 })
 const notes=[
  '合并记录与实现文件指向同一提交者。未在设备上复现。',
  '提问者采纳过该作者的时区转换回答。',
  '通过 React Hooks 采纳记录回查回答者，不能据此认定商业项目履历。',
  '两位答题者各有对应的已采纳解答。',
  '两位署名作者均有覆盖两个主题的论文，不能据此确定个人贡献大小。',
  '核对文章、文中示例及作者主页自填的 X。',
  '未找到两位同时满足题意并列出本人 X 的作者。',
  '核对 FastAPI 文章与署名资料中的 X。',
  '两名作者有 JavaScript 文章和代码示例，未执行示例代码。',
  'Django 教程的引用账号与署名资料相符。',
  'TypeScript 技术讲解与作者自填账号相符。',
  '只确认了机构方向和公告署名。没有证据表明该投资人亲自投资该轮，按失败计。此后已收紧判定。',
  '有对应署名和学术资料页。学术索引页不代表可以直接联系。',
  '两人有论文和学术主页，只有一人另有论文邮箱。按两人都可直接联系的标准未通过。',
  '论文、署名与通讯邮箱相符。未测试投递。'
 ]
 const tests=known.map(({q},i)=>{
  const a=observe('core',i,q),need=[3,4,6,8,12,13].includes(i)?2:1
  assert.equal(a.returned,i===6?0:need)
  const x=i>=5&&i<=10
  if(x)assert(a.results.every(r=>r.x&&r.xSource&&r.proof!==r.profile))
  if(i===14)assert(a.results[0].email)
  return {q,group:'known',...a,need,requestedX:x,pass:![6,11,13].includes(i),fit:![6,11].includes(i),review:notes[i]}
 })
 return {hashes,rows:[...hold,...tests]}
}
function metrics(rows){
 const hold=rows.filter(r=>r.group==='replay'),search=hold.slice(0,6),known=rows.filter(r=>r.group==='known')
 const count=(a,test)=>a.filter(test).length
 const sum=(a,get)=>a.reduce((v,r)=>v+get(r),0)
 const guides=known.filter(r=>r.requestedX)
 return {
  before:count(hold,r=>!!r.before.prompt),blind:count(hold,r=>!!r.first.prompt),
  wrongBefore:sum(search,r=>r.first.returned),wrongAfter:sum(search,r=>r.pass?0:r.returned),
  replay:count(hold,r=>r.pass),replayPeople:count(search,r=>r.pass),known:known.length,
  recalled:count(known,r=>r.profiles>0),checked:count(known,r=>r.checked>0),
  returned:count(known,r=>r.returned>0),fit:count(known,r=>r.fit),pass:count(known,r=>r.pass),
  xRequests:guides.length,xPass:count(guides,r=>r.pass),
  accounts:new Set(guides.flatMap(r=>r.results.map(p=>p.x))).size,
  emails:sum(known,r=>count(r.results,p=>p.email)),median:known.map(r=>r.ms).sort((a,b)=>a-b)[7]
 }
}
if(process.argv[2]==='--capture'){
 const data=capture(...process.argv.slice(3))
 data.summary=metrics(data.rows)
 fs.writeFileSync(target,JSON.stringify(data,null,2)+'\n')
}
const data=read(target)
assert.deepEqual(data.hashes,hashes)
assert.deepEqual(metrics(data.rows),data.summary)
assert.equal(data.rows.length,22)
assert(!/mailto:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(JSON.stringify(data)))
for(const r of data.rows)for(const v of r.results){
 assert(v.profile!==v.proof)
 for(const url of [v.profile,v.proof,v.x,v.xSource,v.issues,...v.evidence].filter(Boolean))assert.equal(new URL(url).protocol,'https:')
}
console.log('Observed evidence and corrections',data.summary)
