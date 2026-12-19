// Discover software by category, then verify individual work and each
// requested capability against primary records. No brand or person seed.
const ScoutHandbook=(()=>{
 const key=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 const normal=s=>s.normalize('NFKC').replace(/’/g,"'").replace(/\s+/g,' ').trim()
 const unique=xs=>[...new Set(xs)]
 const negative=/\b(?:never|cannot|can't|not (?:yet |currently )?(?:possible|available|supported|allowed)|unsupported|no longer|discontinued|does not|instead of|planned|roadmap|coming soon|will soon|previously|formerly|unlike|competitor)\b/i
 const publishing=['newsletter','web and email publishing','paid preview']
 function plan(ctx){
  if(!ctx.practitioner||ctx.foundedYear||ctx.name||ctx.org||ctx.route||ctx.handle||ctx.region||ctx.technical||ctx.excluded?.length||ctx.requireGitHub||
   /现任|本人编写|亲自实现|写过代码|亲自开发|负责技术|current (?:cto|ceo)|coded|committed|personally implemented/i.test(ctx.core))return
  const dims=ctx.dimensionKeys||[]
  if(!dims.length)return
  if(publishing.some(v=>dims.includes(v))){
   const topics=[['publish','newsletter','email'],['preview','divider','paid','paywall','public']]
   return {topics,query:'intitle:blogging platform open source',publishing:true}
  }
  // For unfamiliar software, retrieve likely manuals by the strongest
  // category. A lead is shown only when the page text covers all dimensions.
  if(!ctx.derived||dims.length<2||!/如何操作|怎么操作|操作步骤|功能说明|使用说明|产品文档|how (?:can|do|would) (?:i|we)|documentation|user guide|manual|help center/i.test(ctx.core))return
  const topics=dims.map(s=>s.toLowerCase().match(/\b[a-z]{4,20}\b/g)).filter(Boolean).map(v=>v.slice(0,4)).slice(0,3)
  if(topics.length<2)return
  return {topics,query:'intitle:'+topics[0][0]+' '+topics[1][0]+' software'}
 }
 function project(page){
  const id=page.pageprops?.wikibase_item
  if(!/^Q[1-9]\d{0,9}$/.test(id)||page.ns!==0||page.pageprops.disambiguation!=null)return
  const raw=page.revisions?.[0]?.slots?.main?.content||''
  if(!/\{\{\s*infobox[ _]+(?:software|website|company|product)\b/i.test(raw))return
  const field=raw.match(/^\s*\|\s*(?:website|url)\s*=\s*(?:\{\{\s*url\s*\|\s*)?(?:https?:\/\/)?((?:www\.)?[a-z0-9-]+\.[a-z]{2,12})(?=\/?(?:\s|}|$))/im)?.[1]
  if(!field||key(field.replace(/^www\./,'').split('.')[0])!==key(page.title.split(' (')[0]))return
  const body=normal(raw.replace(/<!--[^]*?-->|<ref\b[^>]*\/>|<ref\b[^>]*>[^]*?<\/ref>/gi,' ').replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/'{2,}/g,''))
  return {id,title:page.title,host:field,body,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(page.title.replace(/ /g,'_'))}
 }
 function contribution(p,org,name){
  // A software founder might never have worked on the product. Require a
  // direct creation credit, or first public presentation of its concept.
  const sentences=p.body.split(/(?<=[.!?]) +/)
  const person=normal(name)
  for(let line of sentences){
   line=line.split(/==[^=]*==/g).at(-1).trim()
   if(line.length>460||!line.includes(person)||!line.includes(org)||negative.test(line)||/\b(?:not|denied|advised|critic|invested in|imitated|mistaken|claimed|suggested that)\b/i.test(line))continue
   const before=line.slice(0,line.indexOf(person)).trim(),after=line.slice(line.indexOf(person)+person.length).trim()
   if(before.includes(org)&&/\b(?:original|initial|concept|prototype|first version)\b/i.test(before)&&/\b(?:presented|announced|floated|developed|created|launched|designed|written)\b.{0,100}\bby (?:the )?(?:(?:project |co-?)?founder )?$/i.test(before+' '))return line
   if(before.includes(org)&&/\b(?:designed|built|developed|created|written|programmed)\s+by$/i.test(before))return line
   const object=after.match(/^(?:originally |first )?(?:created|designed|developed|wrote|built|launched)\s+(?:the (?:first |original )?(?:version|prototype) of )?(.+)$/i)?.[1]
   if(object?.startsWith(org)&&/^(?:[.,;]|$| (?:in |as |on |with |to |for |from |during |while |and ))/.test(object.slice(org.length)))return line
  }
  return ''
 }
 function evidence(doc,brief,mode,cn){
  const dims=brief.ctx.dimensionKeys
  const specs=[]
  const docs=doc.docs.filter(d=>d.url.startsWith(doc.site+'/')).map(d=>({...d,sentences:d.snippets.filter(t=>!negative.test(t))}))
  const lang=(zh,en)=>cn?zh:en
  const found=new Set()
  if(mode.publishing){
   for(const page of docs){
    const lines=page.sentences
    const both=lines.find(t=>/\bpublish (?:a |the |your )?post\b.{0,80}email newsletter.{0,30}\bboth\b/i.test(t))
    const menu=lines.some(t=>/\bpublishing menu\b.{0,100}\bsite\b.{0,55}\bemail\b/i.test(t))
    if(both&&menu&&!found.has('web and email publishing')){
     specs.push({title:lang('网页和邮件同步发布','Web and email'),url:page.url,excerpt:lang('打开发布菜单，同时选择发布到网站和发送邮件通讯。','In the publishing menu choose both website publishing and newsletter delivery.')})
     found.add('web and email publishing');found.add('newsletter')
    }
    const insert=lines.find(t=>/public preview.{0,100}(?:insert|add).{0,15}divider.{0,48}\/paywall/i.test(t))
    const gate=lines.find(t=>/paid.members only.{0,48}paid members.{0,25}full post.{0,52}free members.{0,45}above the preview/i.test(t))
    if(insert&&gate&&!found.has('paid preview')){
     specs.push({title:lang('给付费读者保留后半篇','Paid section'),url:page.url,excerpt:lang('在免费部分末尾另起一行输入 /paywall，插入公开预览分隔线。把文章访问权限设为 Paid-members only，分隔线以下仅付费会员可读。','Type /paywall on a new line after the free preview. Set post access to Paid-members only to restrict the rest of the article.')})
     found.add('paid preview')
     if(lines.some(v=>/free members.{0,120}paid members|paid members.{0,120}free members/i.test(v)))found.add('subscriptions')
    }
   }
   if(!dims.every(k=>found.has(k)))return []
   return specs
  }
  for(const d of docs){
   for(const sentence of d.sentences){
    if(brief.taskOK(sentence)&&brief.features(sentence).length===dims.length)
     return [{title:lang('产品操作说明','Product manual'),url:d.url,excerpt:sentence}]
   }
  }
  return []
 }
 function join(p,doc,brief,mode,o){
  if(!doc||p.id!==doc.id||p.title!==doc.title||'https://'+p.host!==doc.site||!o.valid(doc.site))return []
  const specs=evidence(doc,brief,mode,o.b.cn)
  if(!specs.length)return []
  const rows=[]
  for(const author of doc.authors){
   if(!author.source.startsWith(doc.site+'/')||!o.valid(author.source)||!o.valid(author.url)||!ScoutSocial.full(author.name))continue
   const line=contribution(p,doc.label,author.name)
   if(!line)continue
   const h=author.role+' - '+doc.label
   const proof={title:p.title,url:p.url,excerpt:line}
   const home={title:doc.label+' · '+author.role,url:author.source,excerpt:doc.label+' · '+author.name+' · '+author.role}
   const records=[home,{title:doc.label+' · Wikidata',url:'https://www.wikidata.org/wiki/'+doc.id+'#P856'},...specs]
   const website=!/github\.com\/|linkedin\.com\//.test(author.url)?{url:author.url,source:author.source}:undefined
   rows.push({via:'builder',name:author.name,org:doc.label,url:author.url,homepage:website,handbook:true,headline:h,jobs:[h],place:'',about:line,
    text:h+' '+line+' '+specs.map(v=>v.excerpt).join(' '),specs,builder:{verified:true,proof,records}})
  }
  return rows
 }
 async function search(o,brief){
  const mode=plan(brief.ctx)
  if(!mode||!o.api)return []
  const params={action:'query',generator:'search',gsrsearch:mode.query,gsrnamespace:0,gsrlimit:12,prop:'pageprops|revisions',rvprop:'content',rvslots:'main',format:'json',formatversion:2,origin:'*'}
  const projects=await o.tool('work','Wikipedia · software categories',async()=>{
   const r=await o.get('https://en.wikipedia.org/w/api.php?'+new URLSearchParams(params),{},7500)
   return ((await r.json()).query?.pages||[]).sort((a,b)=>a.index-b.index).map(project).filter(Boolean).slice(0,3)
  },[])
  const groups=await Promise.all(projects.map(p=>o.tool('identity',p.host+' · '+(o.b.cn?'使用说明与创建记录':'manual and creator'),async()=>{
   const r=await o.get(o.api+'/manual',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,topics:mode.topics})},18500)
   return join(p,await r.json(),brief,mode,o)
  },[])))
  return groups.flat()
 }
 return {plan,project,contribution,evidence,join,search}
})()
