const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const v=vm.createContext({URL,URLSearchParams})
for(const name of ['social','github','fixes'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+name+'.js'),'utf8'),v)
const F=vm.runInContext('ScoutFixes',v)
const ctx=F.intent('Who fixed iOS recording loss when a Bluetooth headset disconnects?')
assert.equal(ctx.dimensions.length,4)
assert(F.intent('谁修复过安卓 WebSocket 断连问题？'))
assert(F.intent('找两位解决过 SQLite 死锁的工程师').minimum===2)
assert(!F.intent('找位开发者帮我做蓝牙耳机'))
const user={type:'User',id:11,login:'sample',html_url:'https://github.com/sample'}
const url='https://github.com/sample/audio/pull/7'
const item={html_url:url,number:7,user,title:'Fix iOS recording after Bluetooth disconnect',pull_request:{html_url:url,merged_at:'2025-03-01T00:00:00Z'},state:'closed'}
const d=F.lead(item,ctx),profile={...user,name:'Jamie Hope'}
const files=[{filename:'ios/Engine.swift',additions:2,patch:'+ if reason == .oldDeviceUnavailable {\n+   try audioEngine.start()\n+ }'}]
assert(F.verify(d,profile,files,ctx))
for(const bad of [{pull_request:null},{state:'open'},{draft:true},{title:'Reverted iOS recording fix for Bluetooth disconnect'},{user:{...user,type:'Bot'}},{title:'Fix iOS playback after Bluetooth disconnect'},{title:'Docs about iOS recording Bluetooth disconnect fix'}])assert(!F.lead({...item,...bad},ctx))
assert(!F.verify(d,{...profile,id:1},files,ctx))
for(const bad of [{filename:'EngineTests.swift'},{patch:'+ // routeChange audioEngine.start()'},{patch:'+ audioEngine.start()'},{patch:'+ if reason == .oldDeviceUnavailable { recordError() }'}])assert(!F.verify(d,profile,[{...files[0],...bad}],ctx))
assert(d.score>F.lead({...item,title:'Handle iOS audio recording',body:item.title},ctx).score)
console.log('PASS intent, PR status, user identity, source and unrelated playback negatives')
if(process.argv.includes('--live')){
 const o={tool:async(lane,name,fn,fallback)=>{try{const result=await fn();console.log(name,Array.isArray(result)?result.length:'ok');return result}catch(e){console.log(name,e.message);return fallback}},
 get:async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(String(r.status));return r}}
 F.search(o,{ctx}).then(rows=>{console.log(ctx.changeScan,rows.map(r=>[r.name,r.url,r.fixes.proof,r.fixes.detail]));if(!rows.length)process.exitCode=1})
}
const websocket=F.intent('Can you find two developers who fixed WebSocket reconnect problems on Android?')
const source={...item,title:'Fix Android WebSocket reconnect after a network handoff'}
const files2=[{filename:'src/client/Connection.kt',status:'modified',additions:1,patch:'+ webSocket.reconnect()'}]
assert.equal(websocket.minimum,2)
assert(F.verify(F.lead(source,websocket),profile,files2,websocket))
assert(!F.verify(F.lead(source,websocket),profile,[{...files2[0],patch:'+ log.debug("reconnecting WebSocket")'}],websocket))
;(async()=>{
 const paths=[]
 const o={tool:(l,n,f)=>f(),get:async url=>{
  paths.push(url)
  return {json:async()=>url.includes('search/issues')?{items:[item,item]}:url.includes('/users/')?profile:files}
 }}
 const test={...ctx}
 assert.equal((await F.search(o,{ctx:test})).length,1)
 assert.equal(test.changeScan.read,1)
 assert.equal(test.changeScan.checked,1)
 assert.equal(paths.length,4)
 assert(paths.every(s=>s.startsWith('https://api.github.com/')))
 assert(paths.slice(0,2).every(s=>!s.includes('interviews')&&!s.includes('records')&&!s.includes('sample')))
 const alias={...ctx}
 const anonymous={...o,get:async url=>url.includes('/users/')?{json:async()=>({...profile,name:null})}:o.get(url)}
 assert.equal((await F.search(anonymous,{ctx:alias})).length,0)
 assert.equal(alias.softwareLeads[0].profile,profile.html_url)
 assert.equal(alias.softwareLeads[0].url,url)
 console.log('PASS cross-repo search, objective minimization, duplicate suppression and separate Android defect')
})().catch(e=>{console.error(e);process.exitCode=1})
