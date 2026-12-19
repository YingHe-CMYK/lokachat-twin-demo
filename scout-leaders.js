// Resolve institutional leadership from a named organization, never from a
// directory of answers. An organization's office and a person's biography
// are separate records, but may share sources.
const ScoutLeaders=(()=>{
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const wiki=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const executive=/\bCEO\b|chief executive(?: officer)?|首席执行官/i
 const general=/director[- ]general|总干事|总署长|总局长/i
 const title=/\bdirector\b|馆长|总干事|总署长|总局长/i
 const chair=/\bchair(?:man|woman|person)?\b|董事长/i
 const invalid=/前任|曾任|首任|副馆长|副总干事|副董事长|离任|历任|\b(?:former|previous|past|deputy|vice|assistant|acting|interim|first|retired)\b/i
 const official=s=>/官网|官方网站|官方资料|官方(?:的)?(?:来源|信息|证据|介绍|页面|证明|履历)|\bofficial\b|(?:company|organization|institution)['’]?s? own|\bcompany (?:source|website)\b/i.test(s)
 function intent(raw){
  const input=tidy(raw),phrase=input.split(/[，。！？;；,!?]|\.(?=\s)/).filter(s=>title.test(s)||chair.test(s)&&executive.test(s)).at(-1)||''
  if(!phrase||invalid.test(phrase)||/director (?:of|for) (?:marketing|engineering|product|research|sales|operations|communications)\b/i.test(phrase))return null
  let org=''
  if(/馆长|总干事|总署长|总局长|董事长/.test(phrase)){
   const before=phrase.split(/现任|目前|现有|当前|担任|兼任|兼|CEO|首席执行官|馆长|总干事|总署长|总局长|董事长/i)[0]
   org=before.split(/(?:帮我|请)?(?:寻找|找到|找出|找|介绍|查一下|查找|联系|了解|邀请|请问|想知道|知道|认识|确认|查证)/).at(-1)
    .replace(/^(?:一下|一位|一下子|谁是|谁在|的)+/,'').replace(/的?\s*$/,'').trim()
  }else{
   const match=phrase.match(/\b(?:director(?:[- ]general)?|chair(?:man|woman|person)?|CEO|Chief Executive(?: Officer)?)(?: (?:and|&) (?:CEO|Chief Executive(?: Officer)?|chair(?:man|woman|person)?))? (?:at|of|for) (?:the )?([^?;!.,]+?)\s*[.]?$/i)||
    phrase.match(/(?:^|(?:find|contact|reach|who is|name) (?:the )?)([A-Z][\p{L}\d'& .-]+?)['’]s (?:current )?(?:director|chair)/iu)
   org=tidy(match?.[1])
   if(!/\p{Lu}/u.test(org))return null
  }
  if(org.length<2||org.length>90||/[|#@<>{}\[\]/\\]/.test(org))return null
  return {org,role:chair.test(phrase)&&executive.test(phrase)?'Chairman and CEO':general.test(phrase)?'Director General':executive.test(phrase)?'Director and CEO':'Director'}
 }
 function roleOK(s,role){
  if(invalid.test(s))return false
  if(role==='Chairman and CEO')return chair.test(s)&&executive.test(s)
  if(!title.test(s)||general.test(s)!==(role==='Director General'))return false
  return role!=='Director and CEO'||executive.test(s)
 }
 const clean=s=>tidy(s.replace(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g,(_,target,alias)=>alias||target)
  .replace(/'{2,}/g,'').replace(/\{\{[^{}]*}}/g,' ').replace(/<[^>]*>/g,' '))
 const content=p=>(p.revisions?.[0]?.slots?.main?.content||'').replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi,'')
 function fields(source){
  const pairs=[...source.matchAll(/^[ \t]*\|[ \t]*([\w ]+?)[ \t]*=[ \t]*([^\n]*)$/gm)]
  return Object.fromEntries(pairs.map(m=>[m[1].toLowerCase().replace(/[ _]/g,''),m[2].trim()]))
 }
 function holder(page,role){
  const data=fields(content(page)),found=new Set()
  const add=raw=>{
   const name=clean(raw).replace(/^(?:Dr\.?|Prof\.?)\s+/,'').replace(/(?:<br.*|, (?:PhD|MD).*| \((?:CEO|director|since \d{4})\))$/i,'').trim()
   if(ScoutSocial.full(name)&&/^\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(name))found.add(name)
  }
  if(role==='Chairman and CEO'){
   const key=content(page).match(/^\s*\|\s*key[ _]people\s*=([\s\S]*?)(?=\n\s*\|\s*[\w ]+\s*=|\n}}|(?![\s\S]))/im)?.[1]||''
   const items=key.replace(/\[\[([^\]]+)\]\]/g,(_,pair)=>pair.split('|').at(-1)).replace(/\{\{(?:ubl|ubli|plainlist|unbulleted list|flatlist)\s*/i,'')
   for(const item of items.split(/[|\n*]|<br\s*\/?>/i)){
    const row=clean(item).match(/^([^(),]+?)[,\s]*\(([^()]*)\)/)
    if(row&&roleOK(row[2],role))add(row[1])
   }
   return found.size===1?[...found][0]:''
  }
  for(const [key,value] of Object.entries(data)){
   if(/^(?:director|directorgeneral|directorname|directorceo)$/.test(key)&&((role==='Director General')===(key==='directorgeneral')))add(value)
   const m=key.match(/^(?:leader|chief|head)(\d*)name(\d*)$/)
   if(!m)continue
   const label=clean(data[key.replace('name','title')]||data[key.replace('name','position')]||'')
   if(roleOK(label,role==='Director and CEO'?'Director':role))add(value)
  }
  return found.size===1?[...found][0]:''
 }
 function tenure(p,org,role,norm){
  const text=content(p).split(/^==/m)[0],data=fields(text)
  if(data.deathdate||/\{\{\s*death date/i.test(text))return null
  const lead=clean(text.split('\n').filter(l=>l.startsWith("'''")).join(' '))
  const sentences=lead.split(/(?<=[.!?]) +/).slice(0,3)
  const present=sentences.some(s=>roleOK(s,role)&&norm(s).includes(norm(org))&&/\b(?:is|has served|serves|has been|serving)\b/i.test(s))
  if(!present)return null
  if(role==='Chairman and CEO'){
   // Both appointments must belong to this person, employer and current term.
   const terms=(data.title||'').replace(/\[\[([^\]]+)\]\]/g,(_,pair)=>pair.split('|').at(-1)).split('|')
   const roles=terms.flatMap(s=>{
    const m=s.match(/^\s*(.+?) (?:of|at) (.+?) \(since (\d{4})\)/i)
    if(!m||norm(m[2])!==norm(org)||Number(m[3])>new Date().getFullYear()||invalid.test(m[1]))return []
    return [{position:m[1],since:m[3]}]
   })
   if(!roles.some(t=>chair.test(t.position))||!roles.some(t=>executive.test(t.position)))return null
   return roles.map(t=>t.position+' · '+org+' ('+t.since+' – present)').join(' · ')
  }
  const keys=Object.keys(data).filter(k=>/^office\d*$/.test(k))
  for(const k of keys){
   const i=k.slice(6),office=clean(data[k])
   const start=clean(data['termstart'+i]||data['term'+i+'start']||'')
   const end=data['termend'+i]||data['term'+i+'end']
   if(end||data['successor'+i]||!start||!roleOK(office,role))continue
   if(norm(office.replace(/^.*? (?:at|of|for) (?:the )?/i,''))!==norm(org))continue
   const date=Date.parse(start)
   if(!Number.isFinite(date)||date>Date.now())continue
   return office+' · '+new Date(date).getUTCFullYear()+' – present'
  }
  return null
 }
 function domain(url){
  try{
   const u=new URL(url)
   if(!/^https?:$/.test(u.protocol)||u.port||u.username||u.password||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname))return ''
   const h=u.hostname.replace(/^www\./,'')
   return /^(?:co\.uk|co\.jp|com\.au|org\.uk|github\.io|wordpress\.com|blogspot\.com|wikipedia\.org|wikidata\.org)$/.test(h)?'':h
  }catch{return ''}
 }
 function website(page){
  const link=fields(content(page)).website||''
  const match=link.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i)?.[1]
  return match?domain('https://'+match):''
 }
 function references(raw,host,name,role,norm,personalSite){
  if(!host)return []
  for(const match of raw.matchAll(/<ref\b[^>]*>([^<>]{1,1300})<\/ref>/gi)){
   const ref=match[1]
   const link=ref.match(/(?:\[|\|\s*url\s*=\s*)(https:\/\/[^\s|}\]]+)/i)?.[1]
   const caption=ref.match(/\|\s*title\s*=\s*([^|}]+)/i)?.[1]||ref.match(/\[https:\/\/\S+ ([^\]]+)\]/)?.[1]
   if(!link||!caption||invalid.test(caption)||!(' '+norm(caption)+' ').includes(' '+norm(name)+' '))continue
   const h=domain(link)
   if(!h||h!==host&&!h.endsWith('.'+host))continue
   // A title omitting the office needs exact corroboration as the person's
   // official page, on an employer-hosted executive profile, not a blog post.
   const path=new URL(link).pathname
   const biography=personalSite===link&&/\/(?:exec|leaders?|leadership|executives?|management|team|people|bio)\/./i.test(path)&&norm(path).includes(norm(name))
   if(!roleOK(caption,role)&&!biography)continue
   return [{title:clean(caption).slice(0,180),url:link}]
  }
  return []
 }
 async function search(o,brief){
  const request=intent(o.b?.topic||brief.ctx.topic)
  if(!request)return []
  const {org,role}=request,{tool,get,norm}=o
  const needOfficial=official(o.b?.topic||brief.ctx.topic)
  const end=Date.now()+17500
  async function load(lang,params){
   const left=end-Date.now()
   if(left<1)throw Error('timeout')
   const api='https://'+lang+'.wikipedia.org/w/api.php?'
   const args={action:'query',format:'json',formatversion:2,origin:'*',redirects:1,converttitles:1,...params}
   const data=await (await get(api+new URLSearchParams(args),{},Math.min(7500,left))).json()
   if(data.error)throw Error(data.error.code)
   if(lang==='zh')return data.query
   const p=data.query?.pages?.[0]
   return p&&p.ns===0&&!p.missing&&!p.invalid&&p.pageprops?.disambiguation==null?p:null
  }
  const en=(titles,full=false)=>load('en',{titles,prop:'pageprops|revisions',rvslots:'main',rvprop:'content',...(!full&&{rvsection:0})})
  const page=await tool('work','Wikipedia · organization',async()=>{
   if(!/[\u3400-\u9fff]/.test(org))return en(org)
   // Try a geographic prefix only if it occurs in the institution lead.
   // MediaWiki supplies the simplified/traditional title equivalences.
   const sizes=[2,3,4].filter(n=>org.length-n>=5)
   const titles=[org,...sizes.flatMap(n=>[org.slice(n),org.slice(0,n)])].join('|')
   const q=await load('zh',{titles,prop:'pageprops|langlinks|revisions',rvsection:0,rvprop:'content',rvslots:'main',lllimit:10,lllang:'en'})
   const redirects=[...(q?.normalized||[]),...(q?.converted||[]),...(q?.redirects||[])]
   const forms=s=>redirects.reduce((known,m)=>known.includes(m.from)?known.concat(m.to):known,[s])
   const find=s=>q?.pages?.find(p=>!p.missing&&p.ns===0&&p.pageprops?.wikibase_item&&p.pageprops?.disambiguation==null&&forms(s).includes(p.title))
   let zh=find(org)
   if(!zh){
    const choices=sizes.flatMap(n=>{
     const hit=find(org.slice(n)),prefix=org.slice(0,n)
     const city=find(prefix)
     if(!hit||!city)return []
     const spellings=forms(prefix).concat(content(city).match(/'''([\u3400-\u9fff]{2,12})'''/)?.[1]||'')
     const address=fields(content(hit)).location||fields(content(hit)).headquarters||''
     if(!spellings.some(v=>v&&address.includes(v)))return []
     return [hit]
    })
    if(choices.length===1)zh=choices[0]
   }
   const target=zh?.langlinks?.find(v=>v.lang==='en')?.title
   if(!target)return null
   const p=await en(target)
   return p&&p.pageprops?.wikibase_item&&p.pageprops.wikibase_item===zh.pageprops?.wikibase_item?p:null
  },null)
  if(!page)return []
  const name=holder(page,role)
  if(!name||brief.ctx.name&&norm(name)!==norm(brief.ctx.name))return []
  const officialSite=id=>!/^Q[1-9]\d*$/.test(id)?'':tool('work','Wikidata · official website',async()=>{
   const left=end-Date.now()
   if(left<=0)throw Error('timeout')
   const u='https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbgetclaims',entity:id,property:'P856',format:'json',origin:'*'})
   const data=await (await get(u,{},Math.min(5200,left))).json()
   const claims=(data.claims?.P856||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
   return (claims.find(c=>c.rank==='preferred')||claims[0])?.mainsnak?.datavalue?.value||''
  },'')
  const [profile,site]=await Promise.all([
   tool('work','Wikipedia · current office',()=>en(name,needOfficial),null),
   needOfficial&&!website(page)?officialSite(page.pageprops?.wikibase_item):''
  ])
  if(!profile||norm(profile.title.replace(/ \([^)]+\)$/,''))!==norm(name))return []
  const office=tenure(profile,page.title,role,norm)
  if(!office)return []
  const host=website(page)||domain(site)
  const raw=profile.revisions[0].slots.main.content
  let refs=references(raw,host,name,role,norm)
  if(needOfficial&&!refs.length&&host){
   refs=references(raw,host,name,role,norm,await officialSite(profile.pageprops?.wikibase_item))
  }
  const biography={title:profile.title+' · Wikipedia',url:wiki(profile.title)}
  const primary=needOfficial&&refs.length?refs[0]:biography
  const records=[{url:wiki(page.title),title:page.title+' · Wikipedia'},...(primary===biography?refs:[biography])]
  const proof={...primary,excerpt:name+' · '+office}
  const headline=role+' - '+org
  return [{name,org,via:'leader',personId:profile.pageprops?.wikibase_item,headline,jobs:[headline],place:'',url:records[0].url,
   about:office,text:headline+' · '+proof.excerpt,leader:{proof,records,verified:!needOfficial||refs.length>0}}]
 }
 return {intent,search,roleOK}
})()
