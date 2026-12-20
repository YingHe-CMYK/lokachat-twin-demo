// Does the evaluation page render all the observations, including misses?
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const workflow=src('workflow.html'),app=src('scout.html')
const panel={}
const env=vm.createContext({document:{querySelector:s=>s==='#field15'?panel:null},
 fetch:async url=>({ok:true,json:async()=>JSON.parse(src(url.split('?')[0]))})})
for(const helper of ['esc','link','time','refs'])vm.runInContext(workflow.split('\n').find(v=>v.startsWith('const '+helper+'=')),env)
;(async()=>{
 await vm.runInContext(src('scout-report15.js'),env)
 assert.equal((panel.innerHTML.match(/<details>/g)||[]).length,24)
 assert.equal((panel.innerHTML.match(/try=/g)||[]).length,3)
 assert(panel.innerHTML.includes('草莓')&&panel.innerHTML.includes('Karthik')&&panel.innerHTML.includes('Lupi'))
 assert(!/mailto:|javascript:|undefined|NaN/.test(panel.innerHTML))
 assert(workflow.includes('id="field15"')&&workflow.includes('scout-report15.js?v=people17'))
 for(const file of [app,workflow])for(const [,name] of file.matchAll(/<(?:script src|link rel="stylesheet" href)="([\w-]+\.(?:js|css))/g))assert(src(name))
 for(const file of ['branches','landscape','channels','practice','fieldstudy','assistive','demopost'])assert(new RegExp('scout-'+file+'\\.js\\?v=people\\d+').test(app))
 console.log('PASS report render, recorded queries, required assets, source links')
})().catch(err=>{console.error(err);process.exitCode=1})
