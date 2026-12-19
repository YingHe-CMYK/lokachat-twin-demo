// Build-time only. Index public repositories by capability, with no names
// or URLs in the input. Save short excerpts and public authorship fields.
const fs=require('node:fs'),path=require('node:path'),{promisify}=require('node:util')
const execFile=promisify(require('node:child_process').execFile)
const topics=['uptime self-hosted','uptime monitoring notification','screenshots step guides in:name,description,readme','screenshots step workflow in:name,description,readme','website monitoring notifications','status page self-hosted']
const sources=new Map()
async function api(route,raw=false){
 if(!/^(?:repos|users|search)\/[a-zA-Z0-9&%=+_.?\/-]+$/.test(route)||route.includes('..'))throw Error('invalid path')
 const args=['api','--hostname','github.com',route]
 if(raw)args.push('-H','Accept: application/vnd.github.raw+json')
 const {stdout}=await execFile('gh',args,{maxBuffer:1800000,timeout:15500})
 return raw?stdout:JSON.parse(stdout)
}
const safe=s=>String(s||'').replace(/https?:\/\/\S+|\S+@\S+\.\S+/g,'').trim()
async function gather(){
 for(const q of topics){
  const {items}=await api('search/repositories?'+new URLSearchParams({q:q+' archived:false fork:false is:public',per_page:24}))
  const selected=items.filter(r=>r.visibility==='public'&&!r.private&&!r.archived&&!r.fork&&/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(r.full_name)&&
   !/awesome|curated|collection of|list of/i.test(r.description+' '+r.name)&&
   /monitor|uptime|status page|step.by.step|screenshots?|guides?|walkthrough/i.test(r.description||'')).slice(0,6)
  for(const item of selected)sources.set(item.id,item)
 }
 const records={}
 async function capture(r){
  const root='repos/'+r.full_name+'/'
  const doc=await api(root+'readme',true)
  const useful=doc.split(/^#{1,5} +(?:roadmap|future|todo|planned|related|alternatives|comparison|credits|installation|contributing|references)/im)[0]
  const lines=useful.slice(0,12000).split(/\r?\n/).filter(s=>s.length<450&&!/!\[|<img|<!--|<svg|^\s*\||badge|@/i.test(s))
  const notes=lines.filter(s=>/self.host|monitor|telegram|notifications?|alerts?|capture|step.by.step|guides?|screenshots?|record|browser|actions?|clicks?|documentation|status pages?/i.test(s))
  const readme=notes.slice(0,12).map(t=>safe(t.replace(/\[([^\]]+)\]\(https?:\/\/[^)]*\)/g,'$1'))).join('\n').slice(0,1650)
  if(!/monitor|uptime|status page|captur|workflow|record(ing)? (your|a) screen/i.test(readme))return
  const rec={id:r.id,slug:r.full_name,readme,people:[]}
  const person=p=>({login:p.login,id:p.id,type:p.type,html_url:p.html_url})
  const short=c=>({sha:c.sha,html_url:c.html_url,parents:c.parents.map(()=>({})),author:person(c.author),
    commit:{message:safe(c.commit.message.split('\n')[0]).slice(0,145),author:{date:c.commit.author.date}}})
  async function load(login){
   const p=await api('users/'+login)
   if(p.type==='User'&&p.login===login&&p.name&&p.name===safe(p.name))return {...person(p),name:p.name}
  }
  if(r.owner.type==='User'&&/monitor|uptime|status page/i.test(r.description)){
   const until=new Date(Date.parse(r.created_at)+172800000).toISOString()
   const [license,p,commits]=await Promise.all([api(root+'license',true).catch(()=>''),load(r.owner.login),api(root+'commits?'+new URLSearchParams({until,per_page:100}))])
   const roots=commits.filter(c=>!c.parents.length&&c.author?.type==='User')
   const lines=license.split(/\r?\n/).filter(s=>/^\s*copyright\s+/i.test(s)&&s.length<150&&!s.includes('@'))
   if(p&&roots.length===1&&lines.length===1)Object.assign(rec,{owner:p,initial:short(roots[0]),copyright:lines[0]})
  }
  if(/screenshots?|step.by.step/i.test(readme)){
   const contributors=await api(root+'contributors?per_page=8')
   for(const a of contributors.slice(0,2).filter(x=>x.type==='User'&&/^[a-z0-9-]+$/i.test(x.login)&&x.contributions>=3)){
    const p=await load(a.login)
    if(!p)continue
    const changes=await api(root+'commits?author='+a.login+'&per_page=45')
    const saved=changes.filter(c=>c.author?.id===a.id&&c.parents.length<=1&&/screenshots?|capture|step|guides?|record|workflow/i.test(c.commit.message.split('\n')[0])).slice(0,8).map(short)
    if(saved.length)rec.people.push({profile:p,contributor:{...person(a),contributions:a.contributions},changes:saved})
   }
  }
  if(rec.people.length||rec.initial)records[r.id]=rec
 }
 const queue=sources.values()
 await Promise.all(Array.from({length:3},async()=>{for(const r of queue)try{await capture(r)}catch(e){console.log(r.full_name,e.code)}}))
 const archive={asOf:new Date().toISOString().slice(0,10),records}
 console.log('Checked',sources.size,'repositories. Saved',Object.values(records).map(r=>r.slug))
 if(!Object.keys(records).length)throw Error('No public metadata')
 fs.writeFileSync(path.join(__dirname,'public-evidence.json'),JSON.stringify(archive,null,2)+'\n')
}
gather().catch(e=>{console.error(e.message.slice(0,260));process.exitCode=1})
