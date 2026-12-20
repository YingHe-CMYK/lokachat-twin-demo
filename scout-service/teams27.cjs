// Isolate name, team and account retrieval during a web outage. References
// come from a separate read of the public YC pages; the app only sees its
// released directory. Missing references are counted separately, never filled.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {createHash}=require('node:crypto')
const root=path.resolve(process.env.SCOUT_ROOT||path.join(__dirname,'..'))
const references=process.argv[2]
if(!references)throw Error('Pass a folder from collect-teams27.py')
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const names=v=>v.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const digest=text=>createHash('sha256').update(text).digest('hex')
const holdout=process.argv.includes('--holdout')
const selection=[...new Map(JSON.parse(read('directory.json')).projects.filter(p=>/^https:\/\/www\.ycombinator\.com\/companies\/[a-z0-9-]+$/.test(p.founder_source)).map(p=>[p.founder_source,p.name]))]
 .sort(([a],[b])=>digest('people27:founder:'+a).localeCompare(digest('people27:founder:'+b))).slice(holdout?100:0,holdout?150:100)
const ref=filename=>JSON.parse(fs.readFileSync(path.join(references,filename),'utf8'))
assert.deepEqual(selection,ref('selection.json'))
const allowed=new Set(['profiles.json','directory.json','scout-projects.json','scout-track-records.json'])
const cache=new Map()
const fetch=async url=>{
 const f=String(url).split('?')[0].replace(/^\.\//,'')
 if(!allowed.has(f)||!fs.existsSync(path.join(root,f)))return new Response('',{status:503})
 if(!cache.has(f))cache.set(f,JSON.parse(read(f)))
 return {ok:true,json:async()=>cache.get(f)}
}
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout,fetch})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const engine=vm.runInContext('OpenScout',env)
const search=async q=>(await engine.create(q,new AbortController().signal,()=>{},'people')).candidates.filter(c=>c.confirmed)
const tally=()=>({tasks:0,first:0,complete:0,expected:0,returned:0,correct:0,missed:[],wrong:[]})
const teams=tally(),accounts=tally(),missing=[]
function score(group,i,found,target,company){
 const seen=new Set()
 group.tasks++
 group.expected+=target.length
 for(const [j,p] of found.entries()){
  group.returned++
  if(!target.includes(p)||seen.has(p)){group.wrong.push(i);continue}
  group.correct++
  if(!j)group.first++
  seen.add(p)
 }
 if(seen.size===target.length&&seen.size===found.length)group.complete++
 else group.missed.push(i)
}
;(async()=>{
 for(const [i,[url,company]] of selection.entries()){
  const f='ref'+String(i).padStart(3,'0')+'.json'
  if(!fs.existsSync(path.join(references,f))){missing.push(i);continue}
  const truth=ref(f)
  assert.equal(truth.url,url)
  assert.equal(truth.company,company)
  assert(truth.people.length)
  const key=x=>names(x.full_name)+'|'+names(company)
  const target=truth.people.map(key)
  const query='Who are the founders of '+company+'?'
  const listed=await search(query)
  const id=x=>names(x.name)+'|'+names(x.org)
  score(teams,i,listed.map(id),target)
  const want=truth.people.flatMap(x=>{
   const handle=x.twitter_url?.match(/^https?:\/\/(?:www\.)?(?:twitter|x)\.com\/([A-Za-z\d_]{1,15})\/?(?:[?#].*)?$/i)?.[1]
   return handle?[key(x)+'|'+handle.toLowerCase()]:[]
  })
  if(!want.length)continue
  const withX=await search(query+' Include their personal X accounts.')
  score(accounts,i,withX.map(x=>id(x)+'|'+(x.social?.handle||'').toLowerCase()),want)
 }
 console.log(JSON.stringify({sample:selection.length,missing,teams,accounts},null,1))
})().catch(e=>{console.error(e);process.exitCode=1})
