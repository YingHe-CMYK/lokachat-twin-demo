// Discover by functionality, then require project control, first-year credit and
// authorship of the original repository. A top contributor is not a creator.
const ScoutCreatorSearch=(()=>{
 const monitor=/\b(?:uptime|availability|downtime|health[ -]?checks?|monitor(?:ing)?)\b|监测|监控|可用性检测|宕机/i
 const features=[
  [/self[- ]host|自托管|自行部署|私有部署/i,'self-hosted',/self[- ]host/i],
  [/\bhttps?\b/i,'HTTP',/\bhttps?\b/i],
  [/\btelegram\b|电报/i,'Telegram',/\btelegram\b/i],
  [/\bdiscord\b/i,'Discord',/\bdiscord\b/i],
  [/\bslack\b/i,'Slack',/\bslack\b/i],
  [/\bSMTP\b|邮件通知/i,'SMTP',/\bSMTP\b/i],
  [/\bping\b/i,'ping',/\bping\b/i],
  [/\bwebsockets?\b/i,'websocket',/\bwebsockets?\b/i],
  [/\bdocker\b/i,'Docker',/\bdocker\b/i],
  [/status pages?|状态页/i,'status pages',/status pages?/i]
 ]
 function intent(s){
  if(!monitor.test(s)||!/open[- ]source|开源/i.test(s)||!/创作者|原作者|谁开发|谁做|开发者|创建者|作者|creator|who (?:built|created|wrote|developed)|original author/i.test(s))return
  if(/\b(?:without|exclude|excluding|not|only in|founder|CEO|CTO|written in|maintainer|based in|author of|built [A-Z][\w-]+ on)\b|排除|不要|创始人|维护者|位于|只要/i.test(s))return
  const needs=features.filter(([cue])=>cue.test(s)).map(([,term])=>term)
  if(needs.length<2)return
  return {route:'creator',role:'developer',dimensions:['uptime','open source',...needs],needs,requireGitHub:true}
 }
 const strip=s=>s.replace(/\[([^\]]{1,140})\]\(https?:\/\/[^)]*\)/g,'$1').replace(/!\[[^\]]*\]\([^)]*\)|<[^>]*>|https?:\/\/\S+|[*_#]/g,' ').replace(/\s+/g,' ').trim()
 function match(r,needs,md){
  const intro=md.split(/^#{1,4} +(?:Roadmap|Plans|Future|Credits|Similar projects|Alternatives|Development)/im)[0].slice(0,14000)
  const lines=[r.description||'',...intro.split(/\n/)].map(strip).filter(v=>v.length>3&&v.length<560&&!/\b(?:except|instead|unlike|not|no longer|planned|coming soon|unsupported|todo|alternative to|future|will support|cannot|doesn.t)\b/i.test(v))
  const subject=lines.find(v=>/\b(?:uptime|monitoring|availability monitoring|website monitor|downtime|health checks?)\b/i.test(v))
  if(!subject)return
  const hits=[subject]
  for(const key of needs){
   const re=features.find(([,v])=>key===v)?.[2]
   const line=lines.find(v=>re?.test(v)&&(!/Telegram|Discord|Slack|SMTP/.test(key)||/alert|notif/i.test(v))&&
    (!/HTTP|websocket|ping/.test(key)||/monitor|check|uptime|probe/i.test(v)))
   if(!line)return
   hits.push(line)
  }
  const text=[...new Set(hits)].join(' · ')
  return text.length<770?text:''
 }
 function credited(r,p,license,commits,norm){
  if(!p?.name||p.type!=='User'||p.id!==r.owner.id||p.login!==r.owner.login||p.html_url!=='https://github.com/'+p.login||!ScoutSocial.full(p.name))return
  const start=Date.parse(r.created_at)
  if(!Number.isFinite(start))return
  const copyrights=license.split(/\r?\n/).map(v=>v.match(/^\s*Copyright\s*(?:\(c\)|©)?\s*(\d{4})(?:[-–]\d{4})?\s+(.{3,120})$/i)).filter(Boolean)
  if(copyrights.length!==1||Number(copyrights[0][1])!==new Date(start).getUTCFullYear()||norm(copyrights[0][2])!==norm(p.name))return
  const roots=commits.filter(c=>Array.isArray(c.parents)&&!c.parents.length)
  if(roots.length!==1)return
  const c=roots[0]
  if(!/^[a-f0-9]{40}$/.test(c.sha)||c.html_url!==r.html_url+'/commit/'+c.sha||c.author?.id!==p.id||c.author?.login!==p.login||
   !(Date.parse(c.commit?.author?.date)<=start+2*86400000&&new Date(c.commit?.author?.date).getUTCFullYear()===Number(copyrights[0][1])))return
  return c.html_url
 }
 async function search(o,brief){
  const {needs}=brief.ctx
  const gh='https://api.github.com/'
  const read=async path=>(await o.get(gh+path,{},7300)).json()
  const q='uptime '+needs.slice(0,5).map(x=>'"'+x.toLowerCase()+'"').join(' ')+' in:readme archived:false fork:false'
  const items=await o.tool('work','GitHub · '+needs.join(' + '),async()=>{
   const data=await read('search/repositories?'+new URLSearchParams({q,sort:'stars',per_page:'24'}))
   return data.items.filter(r=>r.owner?.type==='User'&&/^[\w-]+\/[\w.-]+$/.test(r.full_name)&&r.full_name.startsWith(r.owner.login+'/')&&r.html_url==='https://github.com/'+r.full_name&&
    r.fork===false&&r.archived===false&&r.license?.spdx_id&&!['NOASSERTION','NONE'].includes(r.license.spdx_id)&&monitor.test(r.description)&&!/\b(?:awesome|curated|catalog|collection|client for|plugin for|guide|template)\b/i.test(r.description+' '+r.name)).slice(0,3)
  },[])
  const groups=await Promise.all(items.map(r=>o.tool('identity',r.full_name+' · README / license / history',async()=>{
   const path='repos/'+r.full_name+'/'
   const raw=async key=>(await o.get(gh+path+key,{headers:{Accept:'application/vnd.github.raw+json'}},6400)).text()
   let text,p,license,commits,cached
   try{
    text=match(r,needs,await raw('readme'))
    if(!text)return []
    const until=new Date(Date.parse(r.created_at)+2*86400000).toISOString()
    ;[p,license,commits]=await Promise.all([read('users/'+r.owner.login),raw('license'),read(path+'commits?'+new URLSearchParams({until,per_page:100}))])
   }catch(e){
    cached=await ScoutEvidence.lookup(o,r,e)
    text=match(r,needs,cached.readme)
    if(!text||!cached.initial||!cached.copyright)return []
    p=cached.owner
    license=cached.copyright
    commits=[cached.initial]
   }
   const root=credited(r,p,license,commits,o.norm)
   if(!root)return []
   const proof={title:r.full_name,url:r.html_url,excerpt:r.license.spdx_id+' · '+text}
   const records=[{title:'Initial commit · '+p.login,url:root},{title:'Copyright · '+p.name,url:r.html_url+'#license'}]
   const headline='Original developer - '+r.name
   return [{via:'creator',sourceDate:cached?.asOf,name:p.name,url:p.html_url,org:r.name,headline,jobs:[headline],text,about:text,github:{url:p.html_url,login:p.login,source:root},
    builder:{verified:true,proof,records}}]
  },[])))
  return groups.flat()
 }
 return {intent,search,match,credited}
})()
