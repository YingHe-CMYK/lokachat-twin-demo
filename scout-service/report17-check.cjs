const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const report=read('workflow.html'),scout=read('scout.html')
const panel={}
const env=vm.createContext({document:{querySelector:q=>q==='#field17'?panel:null},fetch:async url=>({ok:true,json:async()=>JSON.parse(read(url.split('?')[0]))})})
for(const helper of ['esc','link','time','refs'])vm.runInContext(report.split('\n').find(v=>v.startsWith('const '+helper+'=')),env)
;(async()=>{
 await vm.runInContext(read('scout-report17.js'),env)
 assert(panel.innerHTML.includes('原题通过'))
 assert.equal((panel.innerHTML.match(/<details>/g)||[]).length,25)
 assert(report.includes('id="field17"')&&report.includes('scout-report17.js?v=people17'))
 assert(!/undefined|NaN|mailto:|javascript:/.test(panel.innerHTML))
 assert(scout.includes('scout-maintainer.js?v=people17')&&!/field17|scout-report17/.test(scout))
 assert(!read('scout-maintainer.js').includes('field17'))
 const {rows,summary}=JSON.parse(read('scout-service/field17.json'))
 const {prior,extra,all}=summary
 assert(panel.innerHTML.includes('入口简化前'))
 for(const label of ['限流或冷却','读取失败','查询额度用尽','学术档案'])assert(panel.innerHTML.includes(label))
 assert.deepEqual(prior.preliminary.total,[12,19])
 assert.deepEqual(prior.total,[10,19])
 assert.deepEqual(extra.total,[1,6])
 assert.deepEqual(extra.preliminary.total,[1,6])
 assert.deepEqual(all.total,[11,25])
 assert.deepEqual(all.preliminary.total,[13,25])
 assert.deepEqual(all.success,[7,21])
 assert.deepEqual(all.clarified,[4,4])
 assert.deepEqual(all.contact,[6,8])
 assert.deepEqual(all.limited,[19,21])
 assert.deepEqual(all.failed,[7,21])
 assert.deepEqual(all.deferred,[4,21])
 assert.deepEqual(all.restricted,[20,21])
 const blocks=panel.innerHTML.split('<details>').slice(1).map(s=>s.split('</details>')[0])
 for(const [idx,r] of rows.entries()){
  const html=blocks[idx]
  assert(html.includes(r.q.replaceAll('&','&amp;')))
  assert(html.includes('上轮'+(r.preliminary.pass?'通过':'未通过')))
  assert(html.includes('本次复测'+(r.pass?'通过':'未通过')))
  for(const d of [r.preliminary.observation,r.observation]){
   for(const v of d.people)assert(html.includes(v.proof.replaceAll('&','&amp;')))
  }
  for(const v of r.observation.people)for(const u of v.links)assert(html.includes(u.replaceAll('&','&amp;')))
 }
 for(const [idx,n] of [[4,5],[9,7]]){
  const r=rows[idx],v=r.observation
  assert(r.preliminary.pass&&!r.pass&&!r.first&&v.people.length===0)
  assert.equal(v.failedSources.filter(name=>name.endsWith('README')).length,n)
  assert.equal(v.code.checked,0)
 }
 assert(rows[3].observation.people[0].links.some(u=>u.includes('linkedin.com/in/')))
 assert(rows[14].observation.limitedSources.includes('X · public index'))
 assert(!rows[14].pass&&rows[14].observation.profiles===0)
 assert(blocks[16].includes('学术档案')&&blocks[16].includes('没有核实到可用的联系入口'))
 console.log('PASS 25 matched questions, both recorded runs, provider statuses, source links and academic profiles')
})().catch(e=>{console.error(e);process.exitCode=1})
