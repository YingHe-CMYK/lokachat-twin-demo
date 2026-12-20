const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const report=read('workflow.html'),scout=read('scout.html')
const panel={}
const env=vm.createContext({document:{querySelector:q=>q==='#field16'?panel:null},fetch:async url=>({ok:true,json:async()=>JSON.parse(read(url.split('?')[0]))})})
for(const helper of ['esc','link','time','refs'])vm.runInContext(report.split('\n').find(v=>v.startsWith('const '+helper+'=')),env)
;(async()=>{
 await vm.runInContext(read('scout-report16.js'),env)
 assert.equal((panel.innerHTML.match(/<details>/g)||[]).length,19)
 assert(report.includes('id="field16"')&&report.includes('scout-report16.js?v=people16'))
 assert(!/undefined|NaN|mailto:|javascript:/.test(panel.innerHTML))
 assert(scout.includes('scout-work-first.js?v=people16')&&!/field16|scout-report16/.test(scout))
 assert(!read('scout-work-first.js').includes('field16'))
 const rows=JSON.parse(read('scout-service/field16.json')).rows
 for(const {observation:d} of rows)for(const v of d.people)assert(panel.innerHTML.includes(v.proof.replaceAll('&','&amp;')))
 console.log('PASS 19 records rendered, source links, no fixture injection')
})().catch(e=>{console.error(e);process.exitCode=1})
