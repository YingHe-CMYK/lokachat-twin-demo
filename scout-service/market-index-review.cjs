// Offline scorer for the locally captured Chrome traces. The UI never reads
// test cases, expected results or this score. Score first attempts separately.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
if(!process.argv[2])throw Error('Pass the local verification folder')
const read=name=>JSON.parse(fs.readFileSync(path.join(process.argv[2],name+'.json'),'utf8'))
const rate=(rows,f)=>rows.filter(f).length+'/'+rows.length
const funding=x=>x?.hit?.capital||x?.refs?.some(r=>/verified-funds|acquired-webinar-recap/.test(r.url))
const tasks={
 '':x=>x.model==='receivables'&&x.work.includes('bids'),
 buyer:x=>x.work.includes('buyer')&&x.team&&x.team!==x.live[0]?.url,
 buyers:x=>x.work.includes('buyers')&&x.model==='business'&&x.refs.some(r=>/ama|buyer/i.test(r.url)),
 funds:funding,launch:x=>x.work.includes('launch')
}
function check(label,set){
 const rows=read(set).map(({q,need,mode},i)=>{
  const r=read(label+'custom'+i),p=r.ctx?.exchange,results=r.results,first=results[0]
  assert.equal(r.q,q)
  assert.equal(results.length,r.routes.length)
  const dev=set==='check',hold=set==='extra'
  if(dev)need=['','buyer','vet','deals','funds','launch'][i]
  const reject=mode==='abstain',other=mode==='other'
  const proof=hold?['billing','','duration',''][i]:dev?['','','ads','','',''][i]:['','conversion','','current'][i]
  const target=need==='vet'?x=>proof==='billing'?x.hit?.billing:x.hit?.ad:
   need==='deals'?x=>x.record?.direct&&x.record.count>=100:tasks[need]
  const understood=other?!p:p?.market==='cash'&&p.need===need&&(!proof||p.proof===proof)&&
   (!dev||[true,p.type==='receivables',true,p.count===100&&p.handsOn,p.capital&&p.requireX,p.preferPost&&p.requireX][i])
  const two=!!first&&new Set(first.evidence.map(u=>new URL(u).hostname.replace(/^www\./,''))).size>=2
  const relevant=!!(first?.operator&&target?.(first.operator))
  const correctSet=!!first&&(!need||results.every(x=>target?.(x.operator)))
  const route=!!r.routes[0]?.some(u=>u.startsWith('https://')||u==='mailto:')
  const personalX=!!(first?.links?.source&&r.routes[0].includes(first.links.url)&&first.links.url==='https://x.com/'+first.links.handle)
  const post=!!(personalX&&first.operator?.post?.url.startsWith(first.links.url+'/status/')&&
   r.log.some(l=>l.name.includes('@'+first.links.handle+' · original post')&&l.status==='ok'))
  const archived=!!first?.operator?.asOf
  const labeled=!archived||!!(first.operator.archived.length>=2&&first.operator.live.length===0)
  const passed=!!understood&&(other?true:reject?
   !results.length&&r.reason==='mismatch'&&r.stats.unsupported===proof:
   !!(r.reason==='ok'&&two&&relevant&&correctSet&&route&&labeled&&(!dev||i<4||personalX)&&(!dev||i!==5||post)))
  return {i,need,proof,understood,expected:other?'other':reject?'hold':'match',asked:!!r.prompt,
   first:first?.name||null,found:results.length,ms:r.ms,route,two,relevant,correctSet,personalX,post,archived,labeled,
   index:r.log.filter(v=>v.name==='Exa · web').map(v=>v.status),passed}
 })
 const positive=rows.filter(v=>v.expected==='match')
 return {label,set,understood:rate(rows,r=>r.understood),noExtraInput:rate(rows,r=>!r.asked),
  firstRelevant:rate(positive,r=>r.relevant),twoHosts:rate(positive,r=>r.two),route:rate(positive,r=>r.route),
  archived:rate(positive,r=>r.archived),allChecks:rate(rows,r=>r.passed),rows}
}
const reports=[['before','check'],['accept','check'],['blind','all'],['proof','all'],['transfer','extra'],['reviewed','extra'],['revision','extra'],['verified','extra']].map(args=>check(...args))
console.log(JSON.stringify(reports,null,2))
