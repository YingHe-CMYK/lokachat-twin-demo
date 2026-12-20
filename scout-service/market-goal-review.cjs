// Scores recorded UI output offline. No cases or expected answers are read by the app.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
if(!process.argv[2])throw Error('Pass the local verification folder as the first argument.')
const read=id=>JSON.parse(fs.readFileSync(path.join(process.argv[2],id+'.json'),'utf8'))
const rate=(rows,f)=>rows.filter(f).length+'/'+rows.length
const proof=x=>x?.operator?.live?.length>0&&new Set(x.evidence).size>=2
const xOK=(x,row,i)=>x.links?.source&&row.routes[i]?.includes(x.links.url)&&/^https:\/\/x\.com\/[\w]+$/i.test(x.links.url)
const known=[
 {need:'',accept:x=>x.operator?.model==='receivables'&&x.operator.work.includes('bids')},
 {need:'deals',accept:x=>x.operator?.record?.count>=100&&x.operator.record.direct,all:x=>x.operator?.record?.count>=100},
 {need:'deals',mode:'abstain'},
 {need:'bids',accept:x=>x.operator?.model==='receivables'&&x.operator.work.includes('bids')},
 {need:'buyers',accept:x=>x.operator?.model==='business'&&x.operator.work.includes('buyers')},
 {need:'',accept:x=>x.operator?.model==='receivables'&&x.operator.work.includes('bids')}
]
const reviewed={
 tradable:x=>x.operator?.model==='receivables'&&x.operator.work.includes('tradable'),
 funds:x=>x.operator?.hit?.capital||x.operator?.work.includes('funds')&&x.operator.refs.some(r=>r.url.includes('verified-funds')||r.url.includes('acquired-webinar-recap')),
 vet:x=>!!x.operator?.hit?.ad
}
function score(label,id){
 const source=read(id),dev=id==='check'
 const rows=source.map((v,i)=>{
  const r=read(label+'custom'+i),p=r.ctx.exchange,res=r.results,first=res[0]
  assert.equal(r.q,v.q)
  assert.equal(r.routes.length,res.length)
  const item=dev?known[i]:v
  const understood=!!(p?.market==='cash'&&p.need===item.need&&(dev?
   [true,p.count===100,p.count===1000&&p.handsOn,p.type==='receivables',p.type==='business',p.requireX&&p.preferPost][i]:
   [p.type==='receivables',p.capital,p.proof==='ads',p.proof==='price'&&p.handsOn,p.proof==='metric'&&p.measure==='delinquency'&&p.ceiling===1][i]))
  const abstain=item.mode==='abstain'
  const accept=item.accept||reviewed[item.need]
  const noWrongPerson=dev&&(i===0||i===5)?true:res.every(x=>!!(item.all||accept)?.(x))
  const routes=!!r.routes[0]?.some(u=>u.startsWith('https://'))
  const x=dev&&i===5&&!!res.length&&res.every((x,i)=>xOK(x,r,i))
  const relevant=!!(first&&proof(first)&&accept?.(first))
  const passed=abstain?understood&&r.reason==='mismatch'&&!res.length:
    r.reason==='ok'&&relevant&&noWrongPerson&&(!dev||i!==5||x)
  const original=!!res.some((x,i)=>xOK(x,r,i)&&x.operator?.post?.url?.startsWith(x.links.url+'/status/')&&
   r.log.some(a=>a.status==='ok'&&a.name.includes('@'+x.links.handle+' · original post')))
  return {i,understood,asked:!!r.prompt,abstain,first:first?.name||null,returned:res.length,reason:r.reason,
   twoSources:!!proof(first),routes,x,original,relevant,passed,ms:r.ms}
 })
 const positive=rows.filter(x=>!x.abstain)
 return {summary:{oneTurn:rate(rows,x=>!x.asked),understood:rate(rows,x=>x.understood),
  referencedLead:rate(positive,x=>x.twoSources),relevantLead:rate(positive,x=>x.relevant),
  leadRoute:rate(positive,x=>x.routes),originalIfRequested:dev?rows[5].original:undefined,
  checkedAbstention:rate(rows.filter(x=>x.abstain),x=>x.passed),
  pass:rate(rows,x=>x.passed),unavailable:rows.filter(x=>x.reason==='offline').length},rows}
}
const report={}
for(const label of ['before','after','blind','revisit','final'])report[label]=score(label,['before','after'].includes(label)?'check':'all')
console.log(JSON.stringify(report,null,2))
