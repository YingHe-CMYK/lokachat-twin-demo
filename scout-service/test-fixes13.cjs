const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams})
for(const key of ['social','github','fixes'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+key+'.js'),'utf8'),env)
const F=vm.runInContext('ScoutFixes',env)
const query='Who fixed an iOS recording problem when a Bluetooth headset disconnects?'
const ctx=F.intent(query)
const slug='sample/mobile',hash='b'.repeat(40),url='https://github.com/'+slug+'/pull/12',change='https://github.com/'+slug+'/commit/'+hash
const account={type:'User',id:77,login:'example',html_url:'https://github.com/example'}
const item={html_url:url,number:12,user:account,title:'Fix iOS recording on Bluetooth disconnect',body:'Restart recording after the microphone is lost.',pull_request:{html_url:url,merged_at:'2025-08-04T16:00:00Z'},state:'closed'}
const commit={sha:hash,html_url:change,repository:{id:4,full_name:slug,fork:false,private:false},author:account,commit:{author:{name:'Casey Sample',email:'hidden@example.org'},message:item.title+' (#12)'}}
const result={slug,hash,file:'src/Audio.swift',author:'Casey Sample'}
const other={...item,title:'Fix iOS Bluetooth picker',body:'Only fixes the picker. Manually test recording, microphone disconnect and playback separately.'}
assert(F.lead(item,ctx).score>F.lead(other,ctx).score)
assert(require('../scout-fixes.js').keys.includes('Bluetooth'))
const ws=F.intent('Who fixed Android WebSocket reconnect?')
const restore=F.lead({...item,title:'Recover stale Android WebSocket connections',body:'Reconnect from a stale socket.'},ws)
const exercise=F.lead({...item,title:'Exercise Android WebSocket reconnect in sample app',body:'Test recovery in the sample.'},ws)
assert(restore.score>exercise.score)
assert(!F.lead({...item,title:'[Draft] '+item.title},ctx))
const swift={filename:'ios/Engine+Route.swift',additions:1,patch:'+ if reason == .oldDeviceUnavailable { try audioEngine.start() }'}
assert.equal(F.implementation([swift],ctx),swift.filename)
for(const patch of ['+ logger.debug("oldDeviceUnavailable audioEngine.start()")','+ try audioEngine.start() // oldDeviceUnavailable','+ NSLog("oldDeviceUnavailable audioEngine.start()")']){
 assert(!F.implementation([{...swift,patch}],ctx))
}
async function run({record=commit,worker=result,code='403',success=false}={}){
 const paths=[],brief={ctx:{...ctx}}
 const o={api:'https://demo.example',tool:async(l,n,f,empty)=>{try{return await f()}catch(e){if(!['403','429'].includes(e.message))throw e;return empty}},
  get:async (path,options)=>{
   paths.push(path)
   if(path.includes('/search/issues?'))return {json:async()=>({items:[item,{...item,user:{...account,id:78},number:120,html_url:url+'0',pull_request:{...item.pull_request,html_url:url+'0'}}]})}
   if(path.includes('/pulls/'))throw Error(code)
   if(path.includes('/search/commits?')){
    const q=new URL(path).searchParams.get('q')
    assert(q.includes('repo:'+slug)&&!q.includes(query))
    return {json:async()=>({items:[record]})}
   }
   assert.equal(path,o.api+'/repair')
   const data=JSON.parse(options.body)
   assert.deepEqual(data,{slug,hash,dimensions:[...ctx.dimensions],author:'Casey Sample'})
   return {json:async()=>worker}
  }}
 const rows=await F.search(o,brief)
 assert.equal(rows.length,Number(success))
 assert.equal(paths.filter(p=>p.includes('/pulls/')).length,1)
 assert.equal(brief.ctx.changeScan.files,Number(success))
 assert(!JSON.stringify([brief,rows]).includes('hidden@example.org'))
 if(success){
  assert.equal(rows[0].fixes.proof.url,url)
  assert.equal(rows[0].fixes.record.url,change)
  assert.equal(rows[0].name,'Casey Sample')
  assert.equal(rows[0].url,account.html_url)
  assert(!rows[0].xAccount)
 }else{
  assert.equal(brief.ctx.softwareLeads[0].url,url)
  assert.equal(brief.ctx.softwareLeads[0].profile,account.html_url)
 }
 return {paths,brief}
}
;(async()=>{
 await run({success:true})
 for(const invalid of [{author:{...account,id:79}},{repository:{...commit.repository,full_name:'other/mobile'}},{repository:{...commit.repository,fork:true}},{html_url:change+'bad'},{commit:{...commit.commit,message:item.title+' (#123)'}},{commit:{...commit.commit,author:{name:'bot'}}}]){
  const {paths}=await run({record:{...commit,...invalid}})
  assert(!paths.some(p=>p.endsWith('/repair')))
 }
 for(const invalid of [{slug:'another/project'},{hash:'a'.repeat(40)},{file:'../untrusted.swift'},{author:'Other Person'}]){
  const {brief}=await run({worker:{...result,...invalid}})
  assert.equal(brief.ctx.softwareLeads[0].change,change)
 }
 assert(!(await run({code:'429'})).paths.some(p=>p.includes('search/commits')))
 console.log('PASS issue → exact PR byline → immutable file; rejects forged authors, alternate PRs, unrelated patches and rate-limit retries')
})().catch(e=>{console.error(e);process.exitCode=1})
