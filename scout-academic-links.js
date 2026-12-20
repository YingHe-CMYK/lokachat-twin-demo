// Enrich an already verified publication byline. Only the ORCID public registry
// is queried. Neither the original link nor a social profile is ever fetched.
const ScoutAcademicLinks=(()=>{
 const clean=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
 const visible=s=>typeof s==='string'&&s.toLowerCase()==='public'
 function identifier(x){
  if(!x?.confirmed||!x.supported||x.conflict||!x.proof?.url||!x.name||
    !(x.paperEvidence?.url&&x.paperRecord?.url||x.attribution?.verified||x.methods?.verified||x.fieldstudy?.verified))return
  const id=x.url?.match(/^https:\/\/orcid\.org\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\/?$/)?.[1]
  if(!id)return
  const digits=id.replace(/-/g,'')
  let total=0
  for(const digit of digits.slice(0,15))total=(total+Number(digit))*2
  const check=(12-total%11)%11
  if(digits[15]===String(check===10?'X':check))return id
 }
 function declared(value){
  // Some public records still list HTTP or Twitter. Canonicalize the exact
  // account path only. Reject redirects, credentials, ports and arbitrary hosts.
  if(typeof value!=='string'||value.length>260)return
  const li=value.match(/^https?:\/\/(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\/([a-z0-9_-]{3,110})\/?(?:\?originalSubdomain=[a-z]{2})?$/i)
  if(li)return ['li','https://www.linkedin.com/in/'+li[1].toLowerCase()]
  const social=value.match(/^https?:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([a-z0-9_]{1,15})\/?$/i)
  if(social){
   const handle=social[1].toLowerCase()
   if(!ScoutSocial.xAccount('https://x.com/'+handle)||/^(?:team_|official_|careers|support|helpdesk|jobs)|(?:careers|support|helpdesk)$/.test(handle))return
   return ['x',handle]
  }
  const git=value.match(/^https?:\/\/(?:www\.)?github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/?$/i)
  if(git&&!/^(?:login|settings|search|explore|organizations|orgs|topics|marketplace|features|issues|notifications|pulls|about|enterprise)$/i.test(git[1]))return ['github',git[1].toLowerCase()]
 }
 function read(x,id,row){
  const name=row?.name
  if(row?.path!=='/'+id+'/person'||!visible(name?.visibility)||!name['given-names']?.value||!name['family-name']?.value||
    clean(name['given-names'].value+' '+name['family-name'].value)!==clean(x.name))return
  const records=row['researcher-urls']?.['researcher-url']
  if(!Array.isArray(records)||records.length>100)return
  const channels={li:new Set(),x:new Set(),github:new Set()}
  for(const entry of records){
   if(!visible(entry?.visibility)||entry.source?.['source-orcid']?.path!==id||
     !Number.isSafeInteger(entry['put-code'])||entry['put-code']<1||entry.path!=='/'+id+'/researcher-urls/'+entry['put-code'])continue
   const profile=declared(entry.url?.value)
   if(!profile)continue
   const [channel,value]=profile
   const label=entry['url-name']||''
   if(/\b(?:team|lab|group|department|company|project|organization|university|institute|former|old|inactive|retired)\b|团队|课题组|实验室|机构|学校|旧号/i.test(label))continue
   if(channel!=='li'&&clean(x.org).replace(/ /g,'')===value.replace(/[-_]/g,''))continue
   channels[channel].add(value)
  }
  const one=s=>s.size===1?[...s][0]:''
  return {li:one(channels.li),handle:one(channels.x),login:one(channels.github),conflictingX:channels.x.size>1}
 }
 function attach(x,id,links){
  if(!links||identifier(x)!==id)return []
  const source='https://orcid.org/'+id,added=[]
  if(links.li&&!x.li){
   x.li=links.li
   added.push(x.li)
  }
  if(links.login&&!x.github){
   const login=links.login
   x.github={login,url:'https://github.com/'+login,source}
   added.push(x.github.url)
  }
  if(!x.social&&!x.xAccount&&!x.accountConflict){
   if(links.conflictingX)x.accountConflict=true
   else if(links.handle){
    const handle=links.handle
    x.social={handle,url:'https://x.com/'+handle,method:'orcid',source}
    added.push(x.social.url)
   }
  }
  if(added.length){
   if(!Array.isArray(x.evidence))x.evidence=[]
   if(!x.evidence.some(r=>r?.url===source))x.evidence.push({title:x.name+' · ORCID',url:source,excerpt:added.join(' · ')})
  }
  return added
 }
 async function enrich(o,shown,ctx={}){
  const grouped=new Map()
  for(const x of shown){
   const id=identifier(x)
   if(!id||x.li&&x.social&&x.github)continue
   if(!grouped.has(id))grouped.set(id,[])
   grouped.get(id).push(x)
  }
  const pending=[...grouped].filter(([,people])=>new Set(people.map(x=>clean(x.name))).size===1).slice(0,ctx.requireX?8:5)
  if(!pending.length)return
  const stats=ctx.academicLinkScan={read:0,matched:0,linked:0}
  const queue=pending.values(),stop=Date.now()+(ctx.requireX?7400:5200)
  const worker=async()=>{
   for(const [id,people] of queue){
    const left=stop-Date.now()
    if(o.signal?.aborted||left<150)return
    await o.tool('contact','ORCID · public profile',async()=>{
     const reply=await o.get('https://pub.orcid.org/v3.0/'+id+'/person',
      {credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',headers:{Accept:'application/json'}},Math.min(4600,left))
     if(reply.redirected||reply.ok===false)return []
     const row=await reply.json()
     if(o.signal?.aborted)return []
     stats.read++
     const out=[]
     for(const x of people){
      const links=read(x,id,row)
      if(!links)continue
      stats.matched++
      const added=attach(x,id,links)
      if(added.length)stats.linked++
      out.push(...added)
     }
     return out
    },[])
   }
  }
  await Promise.all(Array.from({length:Math.min(2,pending.length)},worker))
 }
 return {enrich}
})()
