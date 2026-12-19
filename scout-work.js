// Look up public work before looking up names. Search is deliberately broader
// than admission: only a product's own feature description can pass the brief.
const ScoutWork=(()=>{
 function allowed(c){
  return !!(c.practitioner&&!c.technical&&!c.name&&!c.org&&!c.route&&!c.handle&&!c.foundedYear&&c.dimensionKeys?.length>=2)
 }
 function queries(c){
  if(!allowed(c))return []
  const stop=/^(?:the|for|and|can|your|new|open|source|software|github|tools?|team|project|app|product|use|users?|system|based|online|platform|solution|services?|free|fast|easy|auto|automatic|ai|using|developer|customer|data)$/i
  const groups=c.dimensionKeys.map(s=>[...new Set((s.toLowerCase().match(/[a-z0-9]{3,28}/g)||[]).filter(w=>!stop.test(w))) ]).filter(g=>g.length)
  if(groups.length<2)return []
  const heads=[...new Set(groups.map(g=>g[0]))]
  const focus=groups.slice(0,2).flat()
  // When the issue is broader than a job title, search implementation records
  // as well as product announcements. Never insert a name or a target domain.
  return [...new Set([focus.slice(0,4).join(' '),heads.slice(0,3).join(' ')])].filter(s=>s.split(' ').length>=2)
 }
 const invalid=/\b(?:awesome|curated (?:list|collection)|alternative[s]? to try|example projects|resources|collection of|interview questions|tutorial series|course materials|weekly links|inspiration|other tools|competitors?|references|case studies|related projects|libraries and tools|feedback wanted|sample project|proof of concept|project ideas|wish list|research papers|readings|to[ -]?do|roadmap|coming soon|planned|future features|upcoming|not (?:yet|available|supported)|doesn.t|can.t|does not|do not|unsupported|not implemented|no longer|experimental fork|work in progress|discontinued|archived|deprecated|unmaintained)\b/i
 const cleanup=v=>String(v||'').replace(/<!--[\s\S]*?-->|```[\s\S]*?```|<[^>]+>|!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.\w+/g,' ').replace(/[*_`#>|]/g,' ').replace(/\s+/g,' ').trim()
 function passage(brief,raw,description=''){
  if(typeof raw!=='string'||raw.length>500000||invalid.test(description))return ''
  const text=raw.slice(0,20000).replace(/<!--[\s\S]*?-->|```[\s\S]*?```/g,' ')
  if(invalid.test(cleanup(text.slice(0,420))))return ''
  const stop=text.search(/^#{1,5} +(?:Roadmap|Installation|Future|Backlog|To[ -]?do|Related|Alternatives|Comparison|Credits|Others|Planned|Upcoming|References|Getting started|Sponsors|Limitations|Contributing|FAQ)\b/im)
  const intro=text.slice(0,stop<0?7000:Math.min(stop,7000))
  const sections=intro.split(/^#{1,5}\s+/m)
  for(const s of sections){
   if(invalid.test(s.slice(0,110))||/\b(?:why not|compared to|unlike|thanks to|inspired by|plan to|would like to|issues? with)\b/i.test(s))continue
   const lines=s.split(/\n+/).map(cleanup).filter(t=>t.length>=12&&t.length<490&&!/(?:Deutsch|English|Español|Português|中文).{0,70}(?:Français|Italiano|中文|English|Deutsch|日本語|한국어)/i.test(t))
   for(let i=0;i<lines.length;i++){
    for(let j=1;j<=3&&i+j<=lines.length;j++){
     const v=lines.slice(i,i+j).join(' ')
     if(v.length>520||v.length<32||invalid.test(v)||/[?？]|\b(?:tutorial|course|how to build|internship|curriculum|patrons|I recommend)\b/i.test(v))continue
     if(!brief.taskOK(v)||brief.features(v).length!==brief.ctx.dimensions.length)continue
     return v
    }
   }
  }
  return ''
 }
 async function repositories(o,brief,parse){
  const qs=queries(brief.ctx)
  if(!qs.length)return []
  const refs=new Map()
  const groups=await Promise.all(qs.map(q=>o.tool('work','GitHub · '+q,async()=>{
   const params=new URLSearchParams({q:q+' in:name,description,readme archived:false fork:false',per_page:'18'})
   const url='https://api.github.com/search/repositories?'+params
   const raw=await (await o.get(url,{},5100)).json()
   return (raw.items||[]).flatMap(row=>{
    const id=parse(row,{...brief,taskOK:()=>true},o.norm)
    if(!id||!Number.isSafeInteger(row.id)||!row.description||invalid.test(row.description)||row.size<5||!row.language||!row.default_branch)return []
    const desc=cleanup(row.description)
    const hits=brief.features(desc).length
    if(!hits||/^(?:awesome|best|resources|list|tutorials?|examples?|learn|course|interview)[_-]/i.test(row.name))return []
    return [{id,desc,hits,row,base:'https://github.com/'+id.slug}]
   })
  },[])))
  for(const v of groups.flat())refs.set(v.row.id,v)
  const shortlist=[...refs.values()].sort((a,b)=>b.hits-a.hits).slice(0,5)
  const docs=await Promise.all(shortlist.map(({id,base,desc,row})=>o.tool('work',id.slug+' · README',async()=>{
   let readme,cached
   try{
    const response=await o.get('https://api.github.com/repos/'+id.slug+'/readme',{headers:{Accept:'application/vnd.github.raw+json'}},4100)
    if(Number(response.headers?.get('Content-Length'))>500000)return []
    readme=await response.text()
   }catch(e){
    cached=await ScoutEvidence.lookup(o,row,e)
    readme=cached.readme
   }
   const excerpt=passage(brief,readme,desc)
   if(!excerpt)return []
   const record={url:base+'#readme',title:id.slug+' · README',excerpt}
   // The same publisher is one evidence family; the log and profile only
   // establish contribution and identity, not authorship of each feature.
   return [{...id,cached,score:brief.features(excerpt).length,about:id.slug+' · '+excerpt,record}]
  },[])))
  const verified=docs.flat()
  brief.ctx.workScan={projects:refs.size,checked:shortlist.length,matched:verified.length}
  return verified.slice(0,2)
 }
 // A product match is useful even if the founding role is not proved.
 // A repo owner's login or commit rank is never a shortcut to that role.
 function softwareQuery(c){
  const d=c.dimensionKeys||[]
  if(c.role!=='founder'||!c.business||c.org||c.name||c.handle||c.region||c.foundedYear||c.route||c.excluded?.length||d.length<2)return ''
  if(d.includes('self hosted')&&d.includes('electronic signatures'))return '"document signing" self-hosted in:name,description,readme'
  if(d.includes('web analytics')&&d.includes('cookieless'))return 'topic:web-analytics cookieless'
  if(!d.includes('open source')&&!d.includes('self hosted'))return ''
  const words=d.filter(t=>/^[a-z][a-z -]+$/i.test(t)&&!['open source','self hosted','AI','PDF files'].includes(t))
  return words.length?words.slice(0,2).map(t=>'"'+t+'"').join(' ')+' in:name,description,readme':''
 }
 function softwareLead(brief,r,readme=''){
  if(!r||r.archived||r.fork||r.private||!r.description||r.description.length>460||!r.language||
    !/^[\w-]+\/[\w.-]+$/.test(r.full_name)||r.html_url!=='https://github.com/'+r.full_name||
    /^(?:awesome|best|resources|list|tutorials?|examples?|learn|course|interview)[_-]/i.test(r.name)||invalid.test(r.description))return
  const title=cleanup(r.description)
  const raw=readme.slice(0,14000).split(/^#{1,6} +(?!features|installation|deployment|self.host|getting started)(?:other|alternatives|comparisons?|roadmap|planned|credits|sponsors|links|related|references)/im)[0]
  const lines=raw.split('\n').map(cleanup).filter(x=>x.length>=15&&x.length<=225&&!invalid.test(x)&&
    !/\b(?:coming soon|not yet|requested|planned|might|possibly|unlike|compared to|not supported|does not support|competitors?|inspired by)\b|\[ \]|[?]/i.test(x))
  const facts=[title]
  for(const line of lines){
   if(facts.join(' ').length+line.length>580)continue
   if(brief.features(facts.join(' ')+' '+line).length>brief.features(facts.join(' ')).length)facts.push(line)
  }
  const excerpt=facts.join(' … '),covered=brief.features(excerpt)
  if(covered.length<2||covered.length<Math.ceil(brief.ctx.dimensions.length/2))return
  const missing=brief.ctx.dimensions.filter(t=>!covered.includes(t))
  missing.push(/[\u3400-\u9fff]/.test(brief.ctx.topic)?'创办人或原作者及本人渠道':'Creator identity and personal contact')
  return {name:r.full_name,url:r.html_url+'#readme',excerpt,covered,missing}
 }
 async function software(o,brief){
  const query=softwareQuery(brief.ctx)
  if(!query)return []
  const rows=await o.tool('work','GitHub · '+query,async()=>{
   const p=new URLSearchParams({q:query+' archived:false fork:false',per_page:10})
   const d=await (await o.get('https://api.github.com/search/repositories?'+p,{},5400)).json()
   return (d.items||[]).filter(r=>r?.description&&!invalid.test(r.description)&&r.language&&!r.private&&!r.fork&&!r.archived&&
    /^[\w-]+\/[\w.-]+$/.test(r.full_name)&&r.html_url==='https://github.com/'+r.full_name)
  },[])
  const ranked=rows.sort((a,b)=>brief.features(b.description).length-brief.features(a.description).length)
  const leads=await Promise.all(ranked.slice(0,3).map(async r=>{
   const md=await o.tool('work',r.full_name+' · README',async()=>{
    const res=await o.get('https://api.github.com/repos/'+r.full_name+'/readme',{headers:{Accept:'application/vnd.github.raw+json'}},4200)
    if(Number(res.headers?.get('Content-Length'))>500000)return ''
    return res.text()
   },'')
   return softwareLead(brief,r,md)
  }))
  brief.ctx.softwareLeads=leads.filter(Boolean).sort((a,b)=>b.covered.length-a.covered.length).slice(0,2)
  return []
 }
 function contribution(rows,repo,author,brief){
  if(!Array.isArray(rows))return
  const terms=new Set(brief.ctx.dimensionKeys.flatMap(k=>k.toLowerCase().match(/[a-z]{4,24}/g)||[]).filter(k=>!/^(?:product|service|source|open|users|data|automatic|based|free|self)$/.test(k)).map(w=>w.replace(/s$/,'')))
  const candidates=[]
  for(const c of rows.slice(0,45)){
   if(!c.author||c.author.id!==author.id||c.author.login!==author.login||c.author.type!=='User'||c.parents?.length>1||!/^[0-9a-f]{40}$/.test(c.sha)||c.html_url!=='https://github.com/'+repo.slug+'/commit/'+c.sha)continue
   const msg=cleanup(String(c.commit?.message||'').split('\n')[0]).slice(0,175)
   if(!msg||/^(?:ci|build|test|docs?|chore|merge|revert|bump|translations?|style|i18n|l10n|deps|release)\b|readme|dependenc(y|ies)|\.md\b|\b(?:license|minor typo|copyright|typos?|translation|locali[zs]ation|documentation|version bump|bump version|lint)\b/i.test(msg))continue
   if(!/\b(?:feat(?:ure)?|add(?:s|ed)?|support|implement\w*|fix(?:ed|es)?|enable\w*|refactor|improve\w*|introduce\w*|handle\w*|perf)\b/i.test(msg))continue
   const matches=brief.features(msg).length
   const overlap=new Set((msg.toLowerCase().match(/[a-z]{4,24}/g)||[]).map(w=>w.replace(/s$/,'')).filter(k=>terms.has(k))).size
   if(!matches&&!overlap)continue
   candidates.push({score:matches*2+overlap,title:repo.slug+' · '+c.sha.slice(0,7),url:c.html_url,excerpt:msg})
  }
  return candidates.sort((a,b)=>b.score-a.score)[0]
 }
 return {allowed,queries,passage,repositories,contribution,software,softwareQuery,softwareLead}
})()
