// Score local browser traces. These labels are development judgments,
// not part of the browser bundle, web search terms or discovery prompts.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
if(!process.argv[2])throw Error('Provide the verification folder with saved browser traces.')
const read=id=>JSON.parse(fs.readFileSync(path.join(process.argv[2],id+'.json'),'utf8'))
const queries=read('check')
const needs=['vet','funds','','buyers','auction','funds','vet','tradable','']
const named=['Dave Slutzkin','Andrew Gazdecki','Harry Hurst','Andrew Gazdecki','Jeff Schneider','Andrew Gazdecki','Andrew Gazdecki','Harry Hurst','Harry Hurst']
const requiresX=new Set([0,6,7,8])
const xOK=(row,i)=>!!row.results[i]?.links?.source&&row.routes[i].some(u=>u===row.results[i].links.url&&/^https:\/\/x\.com\/[\w]+$/i.test(u))
const fraction=(a,f)=>a.filter(f).length+'/'+a.length
function sample(label,i,j=i){
 const r=read(label+'custom'+j),p=r.ctx.exchange
 assert.equal(r.q,queries[i].q)
 assert.equal(r.results.length,r.routes.length)
 const top=r.results[0],op=top?.operator,linked=new Set([...(op?.live||[]),...(op?.refs||[])].map(v=>v.url))
 const understood=p?.market==='cash'&&p.need===needs[i]&&(!requiresX.has(i)||p.requireX)&&
  (![1,5].includes(i)||p.capital)&&(!(i===0||i===6)||p.earnings)&&(!(i===6)||p.software)
 const channel=requiresX.has(i)&&!!top&&r.results.every((_,id)=>xOK(r,id))
 const taskMatch=!!op&&(!needs[i]||op.work.includes(needs[i]))&&
  (i!==6||!!op.hit?.billing&&op.hit.software)
 const matched=!!understood&&top?.name===named[i]&&taskMatch&&linked.size>=2&&(!requiresX.has(i)||channel)
 return {i,understood,asked:!!r.prompt,first:top?.name||null,ms:r.ms,results:r.results.length,
   limited:r.log.some(s=>s.lane!=='plan'&&s.name!=='Published interviews · reference notes'&&['limited','unavailable'].includes(s.status)),
   taskMatch,matched,firstHasTwoRecords:linked.size>=2,firstWithNoNotes:!!op&&!op.refs.length,
   firstWithContact:!!r.routes[0]?.length,requiredX:requiresX.has(i),channel,
   hits:r.results.map((x,id)=>({name:x.name,task:x.operator?.topic,routeCount:r.routes[id].length,post:x.operator?.post?.url||null}))}
}
function score(rows){
 const elapsed=rows.map(r=>r.ms).sort((a,b)=>a-b)
 return {withoutFollowUp:fraction(rows,r=>!r.asked),understood:fraction(rows,r=>r.understood),
  found:fraction(rows,r=>r.results>0),firstWithTwoRecords:fraction(rows,r=>r.firstHasTwoRecords),
  topMatch:fraction(rows,r=>r.matched),publicRouteOnFirst:fraction(rows,r=>r.firstWithContact),
  allReturnedHaveRequiredX:fraction(rows.filter(r=>r.requiredX),r=>r.channel),
  limited:fraction(rows,r=>r.limited),medianMs:elapsed[Math.floor(rows.length/2)],slowestMs:elapsed.at(-1),rows}
}
const batch=key=>score(queries.map((_,i)=>sample(key,i)))
const raw=score([0,1,2].map(i=>sample('raw',i)))
assert(raw.rows.every(r=>r.firstWithNoNotes&&r.firstHasTwoRecords))
const other=[1,2].map(i=>read('publiccustom'+i)).map(r=>({q:r.q,reason:r.reason,count:r.results.length}))
const data={before:batch('before'),after:batch('after'),withoutNotes:raw,
 secondary:{billingAfterLimit:sample('billing',6,0),postCheck:sample('current',8,0),directLink:sample('earnings',0,0),other}}
process.stdout.write(JSON.stringify(data,null,2)+'\n')
