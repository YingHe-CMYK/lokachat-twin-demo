// Run without arguments to verify/recompute the published counts.
// --capture <directory of anonymous observations> <directory of sealed questions>
// Human judgements are specific to this recording and require review on every new run.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto')
const file=path.join(__dirname,'field14.json')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const url=s=>{if(!s)return '';const u=new URL(s);assert(u.protocol==='https:'&&!u.username&&!u.password);return s}
function capture(dir,exam){
 const get=(name,i)=>read(path.join(dir,name+'custom'+i+'.json'))
 const hashes=[path.join(exam,'questions.json'),path.join(exam,'rubric.json'),path.join(dir,'ready'),path.join(dir,'official.json')].map(digest)
 assert.deepEqual(hashes,['e80aca08d256fe09111b5d03a6689a038a95c01889d43034bd853f67896a8b2d','f641496cd9fa818d1e59f89e7096db3ba226d0ecb7e005bbf82b53337b8e4a8b','74065e7b654874e33164eaa00367ec916f9e2bb0c9285a21d1824e3c627ed86e','c1df2e13e2e3da9b92a0c8962a0cd17cb8de4cfb906823d37bdfd06614bdc308'])
 const rows=[]
 const rerun='browser'

 function observation(d){
  assert.equal(d.stats.confirmed,d.results.length)
  return {discovered:d.stats.profiles,checked:d.stats.reviewed,returned:d.results.length,ms:d.ms,phases:d.stats.phases,
   limited:[...new Set(d.log.filter(v=>['unavailable','limited'].includes(v.status)).map(v=>v.lane))],
   prompt:d.prompt||'',people:d.results.map((x,j)=>({name:x.name,work:x.work,title:x.title,profile:url(x.profile),
    proof:url(x.proof),evidence:x.evidence.map(url),x:url(x.links?.url),source:url(x.links?.source),email:d.routes[j].includes('mailto:'),
    issues:url(d.routes[j].find(u=>u.endsWith('/issues')))}))}
 }
 const blindNotes=[
 '缺少从垂直种植到超市上架及本人职责的完整记录。',
 '没有把当地网点的具体工作核实到个人。',
 '中途一次复测读取文档超时。增加超时回退，排除纯版本号后重测，核对到同一开发者的正则与忽略规则改动。Issues 是公开提问入口。',
 '首次把 App 识别成了机构。修正后，应用商店条目与两期访谈指向同一款产品，节目介绍注明了创始人、视障用户与志愿者实时视频。',
 '摘要同时描述了研究现象和肠道力学。按 DOI、题名和署名顺序核对 OpenAlex 与 Crossref，给出作者档案。',
 '没有同时核实手绘作品、两位创作者的合作和个人 X。',
 '首次给出的两人未覆盖两类工作。复测要求分别证明两类能力，缺一类就不推荐顺序。',
 '首次直接检索，未问清合作方向。复测需先询问城市、用途和分工。']
 const rubric=read(path.join(exam,'rubric.json'))
 for(const [i,r] of rubric.entries()){
  const first=get('first',i),before=get('before',i),after=read(path.join(dir,([2,3,4].includes(i)?'accepted':'review')+i+'.json'))
  for(const d of [first,before,after])assert.equal(d.q,r.q)
  const pass=i===7?after.reason==='clarify'&&!!after.prompt&&!after.results.length:
   i===2?after.results.length===1&&after.routes[0].some(u=>u.endsWith('/issues'))&&after.results[0].evidence.filter(u=>u.includes('/commit/')).length>=2:
   i===3?after.results.length===1&&after.results.every(p=>/founder of /i.test(p.description)&&p.profile.startsWith('https://www.linkedin.com/in/')&&p.evidence.some(u=>u.startsWith('https://apps.apple.com/'))):
   i===4?after.results.length>0&&after.results.every(p=>/intestin|wombat/i.test(p.title)&&p.evidence.length>=2):false
  rows.push({group:'exam',q:r.q,conditions:r.conditions,review:blindNotes[i],before:observation(before),first:observation(first),initialPass:false,...(i===2?{intermediate:observation(read(path.join(dir,'review2.json')))}:{}),pass,...observation(after)})
 }
 const core=read(path.join(dir,'core.json'))
 const notes=[
  '维护者、提交和 Issues 可核对。文档只说明了重叠语音的限制，未证实做过处理方案，保守不计通过。',
  '未核实本人参与浏览器文件系统及锁处理。','缺当地组织记录与合作入口。','缺本地项目主导者及渠道。',
  '未同时核实指定材料、拍摄方法和联系方式。','缺本人开发记录与同一人的 X。','先询问要改善的增长环节。',
  '两位创始人分别有不同节目佐证。访谈不能当作联系方式。','两个不同节目均能核对创始人和产品。',
  '两个团队的创始人均有相关访谈，未要求当前在职。','节目资料对上个人 X。未核查发帖频率或私信可用性。',
  '摘要能核对手机视频与重力实验，署名与 DOI 一致。','能查到时区转换后重建索引的采纳回答。',
  '教程和个人账号可查。留档缺代码片段，未计入完整通过。','有两份学术档案，缺独立个人主页，未计通过。',
  '页面提供论文通讯邮箱入口。留档不含地址，未计为独立复核通过，也没有测试投递。']
 for(const [i,item] of core.entries()){
  const d=get('finalrun',i)
  assert.equal(item.q,d.q)
  const pass=[6,7,8,9,10,11,12].includes(i)
  rows.push({group:'practice',q:d.q,review:notes[i],pass,...observation(d)})
 }
 const official=read(path.join(dir,'official.json'))
 const seen=new Map()
 for(const [i,item] of official.entries()){
  const d=get('recheck',i),first=get('official',i)
  assert.equal(item.q,d.q);assert.equal(first.q,d.q)
  const id='det_'+String(3+4*i).padStart(4,'0')
  if(seen.has(item.q)){seen.get(item.q).ids.push(id);continue}
  const row={group:'external',q:item.q,ids:[id],first:observation(first),pass:false,
   review:i===4?'首轮三人中两人仅有创始记录。收紧后仅保留一名有任职依据的人，未证明员工名单完整。':'无可核实的完整结果。',...observation(d)}
  rows.push(row);seen.set(item.q,row)
 }
 return {hashes,rerun,rows}
}
function summarize(data){
 const {rows}=data
 const group=name=>rows.filter(r=>r.group===name)
 const [exam,practice,external]=['exam','practice','external'].map(group)
 assert.deepEqual([exam.length,practice.length,external.length],[8,16,6])
 assert.equal(new Set(external.map(r=>r.q)).size,6)
 assert.equal(external.flatMap(r=>r.ids).length,7)
 for(const r of rows)for(const d of [r,r.first,r.before,r.intermediate].filter(Boolean)){
  assert.equal(d.returned,d.people.length)
  assert(d.ms>=0&&d.checked>=d.returned)
  for(const p of d.people){
   assert(p.name&&p.proof&&p.evidence.length)
   for(const u of [...p.evidence,p.proof,p.profile,p.x,p.source,p.issues])if(u)url(u)
   if(p.x)assert(p.source&&/^https:\/\/x\.com\/[\w]{1,15}\/?$/.test(p.x))
  }
  if(r.pass)assert(r.prompt||r.returned>0)
 }
 const n=(rows,f)=>rows.filter(f).length
 const searches=exam.slice(0,7)
 const median=a=>{a.sort((i,j)=>i-j);return Math.round((a[(a.length-1)>>1]+a[a.length>>1])/2)}
 return {initial:n(exam,r=>r.initialPass),retest:n(exam,r=>r.pass),practice:n(practice,r=>r.pass),practiceHits:n(practice,r=>r.returned),
  externalHits:n(external,r=>r.returned),externalPass:n(external,r=>r.pass),clarify:n(exam,r=>r.pass&&r.prompt),firstHits:n(searches,r=>r.first.returned),
  discover:n(searches,r=>r.discovered),verify:n(searches,r=>r.checked),shortlist:n(searches,r=>r.returned),complete:n(searches,r=>r.pass),
  restricted:n(searches,r=>r.limited.length),medianMs:median(searches.map(r=>r.ms)),xRequests:n(practice,r=>/ X /.test(r.q)),
  xEvidence:n(practice,r=>/ X /.test(r.q)&&r.people.some(p=>p.x&&p.source))}
}
const capturing=process.argv[2]==='--capture'
const data=capturing?capture(process.argv[3],process.argv[4]):read(file)
const summary=summarize(data)
if(capturing)fs.writeFileSync(file,JSON.stringify({...data,summary},null,1)+'\n')
else assert.deepEqual(data.summary,summary)
console.log('Field 14',summary)
