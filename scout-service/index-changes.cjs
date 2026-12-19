// Optional build-time materialization of public attribution under anonymous
// API throttling. No organization, person or ranking is an input. Never store
// diffs, private data, email addresses, or raw query text.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const exec=require('node:util').promisify(require('node:child_process').execFile)
const scope=vm.createContext({URL,URLSearchParams})
for(const name of ['social','github','changes'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../scout-'+name+'.js'),'utf8'),scope)
const C=vm.runInContext('ScoutChanges',scope)
const terms=['prompt caching Anthropic','sliding window flash attention','resumable upload S3','resumable upload','tool calling','offline sync','speculative decoding','tensor parallel','rate limiting','vector search']
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'')
const api=async route=>{
 if(!/^(?:search\/issues\?|users\/[a-z\d-]+$|repos\/[\w.-]+\/[\w.-]+\/pulls\/\d+\/files\?)/i.test(route)||route.includes('..'))throw Error('route')
 const {stdout}=await exec('gh',['api','--hostname','github.com',route],{maxBuffer:6000000,timeout:18000})
 return JSON.parse(stdout)
}
async function build(){
 const records={}
 for(const term of terms){
  const input='Find developers who implemented '+term,b=C.brief(C.plan(input),{ctx:{}},input,norm)
  const q='is:pr is:merged is:public in:title '+b.ctx.dimensions.map(s=>'"'+s+'"').join(' ')
  const data=await api('search/issues?'+new URLSearchParams({q,per_page:80}))
  const {selected}=C.collect(data.items||[],b)
  for(const d of selected.slice(0,6)){
   if(records[d.url])continue
   try{
    const p=await api('users/'+d.user.login)
    if(!p?.name)continue
    const files=await api('repos/'+d.slug+'/pulls/'+d.n+'/files?per_page=40')
    const r=C.person(d,p,files,b,norm)
    if(r)records[d.url]={merged:d.merged,title:d.title,author:p.id,login:p.login,name:r.name,file:r.contribution.excerpt,terms:b.ctx.dimensions.slice(0,b.plan.checks.length),handle:r.xAccount?.handle}
   }catch(e){console.warn(d.slug,d.n,e.code)}
  }
  console.log(term,Object.keys(records).length)
 }
 if(!Object.keys(records).length)throw Error('No records')
 fs.writeFileSync(path.join(__dirname,'merged-evidence.json'),JSON.stringify({asOf:new Date().toISOString().slice(0,10),records},null,2)+'\n')
}
build().catch(e=>{console.error(e.message.slice(0,160));process.exitCode=1})
