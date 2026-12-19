// Only the workflow report consumes the measurements. None of these names,
// questions, timings or human assessments are inputs to the matching system.
// Rebuild with node scout-service/benchmark10.cjs /path/to/runs /path/to/sealed /path/to/extra
// after running live-check.cjs with OUTPUT=/path/to/runs/tune2 and supplying
// review.json with explanation, condition flags, 1-based hits and channels.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=path.join(__dirname,'field10.json')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const hashes=['4a72f31b69754575a8aff58587b4eb98ca15e57e375cb1418488aa23af4db0fd','5d664db890015af3fa1ab5431264740acbd8c986d2cb10151876b3d79951c43a']
const stages=['interpret','discover','verify','rank','contact']
function build(dir,sealed,extra){
 const digest=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
 const extraHashes=['07c7a6ec46749cc111214b82fefe18184b39ce380074327cdebc18221a739bbd','be7a4f0e2cfdd4e885e9079379c84214b62bd2da12967619a816337df0f5d668']
 for(const [i,f] of ['questions','rubric'].entries())assert.equal(digest(path.join(extra,f+'.json')),extraHashes[i])
 const paired=(q,i,left,right)=>{
  const get=prefix=>{
   const r=read(path.join(dir,prefix+'custom'+i+'.json'))
   assert.equal(r.q.replace(/\s*·\s*$/,''),q)
   assert.equal(r.visible.length,r.results.length)
   return {reason:r.reason,ms:r.ms,criteria:r.ctx.dimensions||[],results:r.results.map((p,k)=>({name:p.name,proof:p.proof,profile:p.profile,sourceDate:p.sourceDate,links:r.routes[k],sources:p.evidence}))}
  }
  return {q,initial:get(left),after:get(right)}
 }
 const transfer=read(path.join(extra,'rubric.json')).map(({q,conditions},i)=>({...paired(q,i,'transfer','check3'),conditions,blindPass:false,pass:i===0,
  review:['先前误判为邀请核验。复测从提议日期和原帖编号反查提议人，核对个人资料中引用的同一帖及账号。一次中间测试因网络超时未返回。','已识别网页与邮件同时发布、付费段落预览。未获得同一产品的操作说明和个人贡献，未推荐。','首次只识别种子轮，误推五名合伙人。复测同时要求直接空气捕集及种子轮证据，未核到合适的个人。'][i]}))
 const practice=read(path.join(dir,'design.json')).slice(0,4).map(({q},i)=>paired(q,i,'prior','repeat'))

 for(const [i,key] of ['questions','rubric'].entries())assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(sealed,key+'.json'))).digest('hex'),hashes[i])
 const review=read(path.join(dir,'review.json'))
 const rows=read(path.join(sealed,'rubric.json')).map(({q,conditions,kind},i)=>{
  const run=read(path.join(dir,'tune2custom'+i+'.json'))
  assert.equal(run.q.replace(/\s*·\s*$/,''),q)
  assert.equal(run.visible.length,run.results.length)
  const first=read(path.join(dir,'blindcustom'+i+'.json')),base=read(path.join(dir,'baselinecustom'+i+'.json'))
  const summarize=a=>{
   assert.equal(a.q.replace(/\s*·\s*$/,''),q)
   return {reason:a.reason,ms:a.ms,names:a.results.map(r=>r.name),profiles:a.results.map(r=>r.profile),dimensions:a.ctx.dimensions||[],references:a.results.map(r=>r.proof)}
  }
  const results=run.results.map((x,k)=>{
   const direct=run.routes[k].filter(u=>/^https:\/\/(?:(?:www\.)?linkedin\.com\/in\/[^/]+|x\.com\/\w+|github\.com\/[\w-]+)\/?$/i.test(u)||u===x.home?.url)
   const sources=[...new Set([x.proof,...x.evidence,x.links?.source,x.home?.source].filter(Boolean))]
   return {name:x.name,role:x.work,profile:x.profile,sources,direct}
  })
  return {q,conditions,kind,results,before:summarize(base),initial:summarize(first),
   leads:(run.ctx.softwareLeads||[]).map(({name,url,missing})=>({name,url,missing})),ms:run.ms,limited:run.log.some(x=>x.status==='limited'),calls:run.log.length,
   phases:run.stats.phases||null,screened:run.stats.profiles,checked:run.stats.reviewed,clarification:run.prompt||'',reasonCode:run.reason,
   criteria:[run.ctx.role,...run.ctx.dimensions||[],...run.ctx.requirements||[]].filter(Boolean),review:review[i]}
 })
 return {transfer,extraHashes,practice,date:'2026-12-20',baseline:'1590660',hashes,rows}
}
const data=process.argv[2]?build(...process.argv.slice(2)):read(file)
assert.deepEqual(data.hashes,hashes)
assert.equal(data.rows.length,6)
assert.equal(data.transfer.length,3)
assert(data.transfer[0].after.results[0].sources.some(s=>s.includes('/status/'))&&data.transfer[0].after.results[0].links.includes('https://x.com/chrismessina'))
assert(data.transfer.slice(1).every(r=>!r.after.results.length&&!r.pass))
assert(data.transfer[2].after.criteria.includes('直接空气碳捕集'))
assert.deepEqual(data.practice.map(r=>r.after.results.length),[2,2,2,1])
for(const r of data.practice)for(const p of r.after.results)assert(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+$/.test(p.proof))
assert(data.practice[3].after.results[0].links.some(u=>u.startsWith('https://x.com/')))
const rows=data.rows,queries=rows.filter(r=>r.kind!=='ambiguous')
assert.equal(queries.length,5)
function full(r){
 const v=r.review
 return v.intent&&v.conditions.every(Boolean)&&(r.kind==='ambiguous'?r.reasonCode==='clarify'&&r.clarification&&r.results.length===0:v.hits.includes(1)&&(r.kind==='publication'?r.results.length===1&&/^https:\/\/(?:openalex\.org\/A\d+|orcid\.org\/(?:\d{4}-){3}\d{3}[\dX])$/.test(r.results[0].profile):v.channels.length===r.results.length))
}
for(const r of rows){
 const v=r.review
 assert.equal(typeof v.intent,'boolean')
 assert(v.reason&&r.ms>=0&&v.conditions.length===r.conditions.length&&v.conditions.every(a=>typeof a==='boolean'))
 assert(v.hits.every(i=>i>0&&i<=r.results.length)&&v.channels.every(i=>v.hits.includes(i)&&r.results[i-1].direct.length))
 assert.equal(new Set(v.hits).size,v.hits.length)
 assert.equal(new Set(v.channels).size,v.channels.length)
 for(const p of r.results)assert(p.name&&p.sources.length&&[p.profile,...p.direct,...p.sources].every(u=>new URL(u).protocol==='https:'))
 if(r.phases)assert(Object.values(r.phases).reduce((m,n)=>m+n,0)<=r.ms+1)
 if(r.kind==='ambiguous'&&full(r))assert.equal(r.calls,0)
 if(process.argv[2])r.pass=full(r)
 else assert.equal(r.pass,full(r))
}
const median=fn=>queries.map(fn).filter(Number.isFinite).sort((a,b)=>a-b)[2]??null
const sum=fn=>queries.reduce((n,r)=>n+fn(r),0)
// The sealed publication task requires an author profile, not a messaging route.
const passedBefore=(r,key)=>{
 const reviewed=key==='before'?r.review.baselinePass:r.review.blindPass
 assert.equal(typeof reviewed,'boolean')
 assert(r.review.initialNote)
 if(reviewed)assert(r[key].reason==='clarify'||r[key].references.length&&r[key].profiles.every(u=>u.startsWith('https://')))
 return reviewed
}
const summary={previous:rows.filter(r=>passedBefore(r,'before')).length,blind:rows.filter(r=>passedBefore(r,'initial')).length,intent:rows.filter(r=>r.review.intent).length,found:sum(r=>Number(r.screened>0)),checked:sum(r=>Number(r.checked>0)),
 shown:sum(r=>r.results.length),hit:sum(r=>r.review.hits.length),first:sum(r=>Number(r.review.hits.includes(1))),
 channels:sum(r=>r.review.channels.length),limited:sum(r=>Number(r.limited)),full:rows.filter(full).length,
 median:median(r=>r.ms),timing:stages.map(k=>median(r=>r.phases?.[k]))}
if(process.argv[2])fs.writeFileSync(file,JSON.stringify({...data,summary},null,2)+'\n')
else assert.deepEqual(data.summary,summary)
console.log(summary)
