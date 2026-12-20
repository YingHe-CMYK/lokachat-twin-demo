// A private room has two bearer credentials. An invitation does not prove identity.
// No directory, mail transport, notifications, or third-party authorization.
import {DurableObject} from 'cloudflare:workers'

const origins=new Set(['https://yinghe-cmyk.github.io','http://127.0.0.1:8998'])
const fields={
 create:['id','text'],join:['room','invite','token'],send:['room','token','id','text'],
 read:['room','token'],invite:['room','token'],delete:['room','token']
}
const uuid=/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i
const week=7*24*3600*1000
const fail=(status,error)=>({status,data:{error}})
const ok=data=>({status:200,data})
const forbidden=()=>fail(403,'forbidden')
const missing=()=>fail(404,'not_found')
const tooBig=()=>fail(413,'too_large')
const invalid=()=>fail(400,'invalid')

async function parse(request,op){
 if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get('content-type')||''))return fail(415,'json_required')
 if(Number(request.headers.get('content-length'))>50000)return tooBig()
 const reader=request.body?.getReader()
 if(!reader)return invalid()
 const decoder=new TextDecoder('utf-8',{fatal:true})
 let json='',size=0,body
 try{
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if((size+=value.byteLength)>50000){await reader.cancel();return tooBig()}
   json+=decoder.decode(value,{stream:true})
  }
  body=JSON.parse(json+decoder.decode())
 }catch{return invalid()}
 if(!body||typeof body!=='object'||Array.isArray(body))return invalid()
 const keys=fields[op]
 if(Object.keys(body).some(k=>!keys.includes(k)&&!(op==='read'&&k==='after')))return invalid()
 for(const k of keys){
  if(typeof body[k]!=='string')return invalid()
  if(k==='text'){
   if(!body.text.trim()||body.text.includes('\0'))return invalid()
   if([...body.text].length>4000)return tooBig()
  }else if(!uuid.test(body[k]))return invalid()
 }
 if(Object.hasOwn(body,'after')&&(!Number.isSafeInteger(body.after)||body.after<0))return invalid()
 return {body}
}

export default {
 async fetch(request,env){
  const headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
  const respond=({status,data})=>Response.json(data,{status,headers})
  const origin=request.headers.get('Origin')
  const url=new URL(request.url)
  if(origins.has(origin)){
   headers['Access-Control-Allow-Origin']=origin
   headers['Access-Control-Allow-Methods']='POST, OPTIONS'
   headers['Access-Control-Allow-Headers']='Content-Type'
  }
  if(request.method==='GET'&&url.pathname==='/health'&&!url.search&&(!origin||origins.has(origin)))return respond(ok({ok:true}))
  if(!origins.has(origin))return respond(forbidden())
  const op=url.pathname.slice(1)
  if(url.search||!Object.hasOwn(fields,op))return respond(missing())
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(request.method!=='POST')return respond(fail(405,'post_required'))
  try{
   const limit=op==='create'?env.CREATE_LIMIT:env.CHAT_LIMIT
   const {success}=await limit.limit({key:request.headers.get('CF-Connecting-IP')||'anonymous'})
   if(!success)return respond(fail(429,'rate_limited'))
   const data=await parse(request,op)
   if(!data.body)return respond(data)
   const room=op==='create'?crypto.randomUUID():data.body.room
   const stub=env.ROOMS.getByName(room)
   return respond(await stub.handle(op,{...data.body,room}))
  }catch{return respond(fail(503,'unavailable'))}
 }
}

export class Room extends DurableObject {
 async purge(){
  await this.ctx.storage.deleteAll()
  await this.ctx.storage.deleteAlarm()
 }
 async alarm(){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const store=this.ctx.storage
   const room=await store.get('room')
   if(!room||room.expires<=Date.now())return this.purge()
   await store.setAlarm(room.expires)
  })
 }
 async handle(op,p){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const store=this.ctx.storage,sql=store.sql,now=Date.now()
   let changed=false
   let room=await store.get('room')
   if(room&&room.expires<=now){await this.purge();return missing()}
   if(!room&&op!=='create')return missing()
   if(op==='create'){
    if(room)return fail(409,'conflict')
    room={owner:crypto.randomUUID(),guest:null,invite:crypto.randomUUID(),expires:now+week}
    await store.setAlarm(room.expires)
    sql.exec('CREATE TABLE messages (seq INTEGER PRIMARY KEY, id TEXT UNIQUE, text TEXT, side TEXT, time INTEGER)')
    sql.exec('CREATE TABLE retired (id TEXT PRIMARY KEY)')
   }else if(op==='join'){
    if(room.guest&&room.guest!==p.token)return fail(409,'already_joined')
    if(room.invite!==p.invite||[room.owner,room.invite,p.room].includes(p.token))return forbidden()
    changed=!room.guest
    room.guest=p.token
   }else if(p.token!==room.owner&&p.token!==room.guest)return forbidden()
   const owner=op==='create'||p.token===room.owner
   if(op==='delete'||op==='invite'){
    if(!owner)return forbidden()
    if(op==='delete'){await this.purge();return ok({deleted:true})}
    if(room.guest)return fail(409,'already_joined')
    changed=true
    room.invite=crypto.randomUUID()
   }
   if(op==='send'||op==='create'){
    const side=owner?'owner':'guest'
    if([room.owner,room.guest,room.invite].includes(p.id))return invalid()
    const [prior]=sql.exec('SELECT text,side FROM messages WHERE id=?',p.id).toArray()
    if(prior){
     if(prior.side!==side||prior.text!==p.text)return fail(409,'conflict')
    }else{
     // Keep at most 100 bodies. Retired IDs prevent duplicate sends after pruning.
     if(sql.exec('SELECT id FROM retired WHERE id=?',p.id).toArray().length)return fail(409,'retired')
     const [{seq}]=sql.exec('SELECT COALESCE(MAX(seq),0)+1 AS seq FROM messages').toArray()
     if(seq>10000)return fail(429,'room_full')
     changed=true
     store.transactionSync(()=>{
      sql.exec('INSERT INTO messages VALUES (?,?,?,?,?)',seq,p.id,p.text,side,now)
      if(seq>100){
       sql.exec('INSERT INTO retired SELECT id FROM messages WHERE seq=?',seq-100)
       sql.exec('DELETE FROM messages WHERE seq=?',seq-100)
      }
     })
    }
   }
   // Polls and idempotent retries never write or prolong retention.
   if(changed){
    room.expires=now+week
    await store.put('room',room)
   }
   const messages=sql.exec('SELECT id,text,side,time,seq FROM messages WHERE seq>? ORDER BY seq',p.after??0).toArray()
   const data={messages,joined:!!room.guest}
   if(op==='create'){data.room=p.room;data.token=room.owner}
   if(owner&&!room.guest&&['create','read','invite'].includes(op))data.invite=room.invite
   return ok(data)
  })
 }
}
