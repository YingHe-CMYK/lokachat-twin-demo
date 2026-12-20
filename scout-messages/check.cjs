// Run with Miniflare installed. Two independent clients, in memory, no external requests.
const {Miniflare,convertV4MiniflareOptions=v=>v}=require('miniflare')
const assert=require('node:assert/strict')
const path=require('node:path')
const config=JSON.parse(require('node:fs').readFileSync(path.join(__dirname,'wrangler.jsonc'),'utf8'))
const uuid=()=>crypto.randomUUID()
const origin='https://yinghe-cmyk.github.io'
const mf=new Miniflare(convertV4MiniflareOptions({
 compatibilityDate:config.compatibility_date,
 modules:true, scriptPath:path.join(__dirname,'index.mjs'),modulesRoot:__dirname,
 durableObjects:{ROOMS:{className:'Room',useSQLite:true}},
 ratelimits:Object.fromEntries(config.ratelimits.map(({name,namespace_id,simple})=>[name,{namespace_id,simple}]))
}))
async function post(action,data,expected=200,source=origin){
 const res=await mf.dispatchFetch('http://localhost/'+action,{method:'POST',headers:{origin:source,'content-type':'application/json'},body:JSON.stringify(data)})
 assert.equal(res.headers.get('Cache-Control'),'no-store')
 assert.equal(res.headers.get('Access-Control-Allow-Origin'),source===origin||source==='http://127.0.0.1:8998'?source:null)
 const result=await res.json()
 assert.equal(res.status,expected,action+' '+(result.error||''))
 return result
}
async function test(){
 assert.equal((await mf.dispatchFetch('http://localhost/health')).status,200)
 assert.equal((await mf.dispatchFetch('http://localhost/read')).status,403)
 const first={id:uuid(),text:'First message'}
 const created=await post('create',first)
 const owner={room:created.room,token:created.token}
 const guest={room:owner.room,token:uuid()}
 assert.equal(created.joined,false);assert.ok(created.invite)
 assert.equal(created.messages[0].seq,1)
 await post('read',owner,403,'https://example.com')
 await post('read',{...owner,email:'secret@example.org'},400)
 await post('read',{...owner,after:-1},400)
 await post('read',{...owner,room:uuid()},404)
 await post('read',guest,403)
 await post('send',{...guest,...first},403)
 const {invite}=await post('invite',owner)
 assert.notEqual(invite,created.invite)
 assert.equal((await post('read',owner)).invite,invite)
 await post('join',{...guest,invite:created.invite},403)
 const joined=await post('join',{...guest,invite},200,'http://127.0.0.1:8998')
 assert.equal(joined.joined,true);assert.deepEqual(joined.messages,created.messages)
 assert.deepEqual(Object.keys(joined).sort(),['joined','messages'])
 assert.deepEqual(await post('join',{...guest,invite}),joined)
 await post('join',{...guest,invite,token:uuid()},409)
 await post('invite',owner,409)
 await post('delete',guest,403)
 await post('send',{...guest,...first},409)
 const reply={...guest,id:uuid(),text:'Thank you'}
 const both=await Promise.all([post('send',reply),post('send',reply)])
 assert.deepEqual(both[0],both[1])
 await post('send',{...reply,text:'changed'},409)
 await post('send',{...reply,text:'a'.repeat(4001)},413)
 const delta=await post('read',{...owner,after:1})
 assert.equal(delta.messages.length,1)
 assert.equal(delta.messages[0].side,'guest')
 assert.equal(delta.messages[0].seq,2)
 assert.equal(delta.messages[0].text,reply.text)
 assert.equal(delta.invite,undefined)
 assert.deepEqual(await post('delete',owner),{deleted:true})
 await post('read',guest,404)
 await post('send',reply,404)
 console.log('Private room, one-time invite, two-way messaging, duplicate protection, deletion and origin checks passed.')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose())
