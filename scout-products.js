// An unofficial, regularly refreshed YC directory. Fetch public topic slices,
// never full company dumps or a list of predetermined companies or people.
const ScoutProducts=(()=>{
 const base='https://devasheeshg.github.io/yc-api/'
 const clean=s=>String(s||'').replace(/!?\[([^\]]*)\]\([^)]+\)/g,'$1').replace(/[*_#]/g,' ').replace(/https?:\/\/\S+|\S+@\S+\.\S+/ig,'').replace(/\s+/g,' ').trim()
 const synonyms=[
  [/agricultur|agritech|farming|weeding|农业|种植|农田|除草/i,['agriculture','agtech','robotics']],
  [/solar|光伏|太阳能|碳捕|carbon (capture|removal)/i,['climate','energy','renewable-energy']],
  [/medical imaging|医疗|医学影像|radiology/i,['medical-devices','healthcare','diagnostics']],
  [/warehouse|仓储|物流/i,['logistics','supply-chain','robotics']],
  [/podcast|audio|speech|播客|音频|人声/i,['podcasts','creator-economy','speech-recognition','media']],
  [/inference|serving|deploy|推理|部署|开放权重|开源模型|open[- ]weight/i,['infrastructure','open-source','machine-learning']],
  [/gateway|developer|open[- ]source|开发者|开源|网关/i,['open-source','infrastructure','developer-tools']],
  [/video|视频/i,['video','creator-economy','media']],
  [/robot|机器人/i,['robotics','hardware']],
  [/educat|edtech|教育/i,['education','edtech']],
  [/fintech|financial|金融/i,['fintech','payments']],
  [/securit|安全/i,['security','cybersecurity']]
 ]
 function tags(ctx,meta,norm){
  const target=[ctx.query,ctx.topic,ctx.must,...(ctx.dimensions||[])].join(' ')
  const exact=' '+norm(target)+' '
  const related=synonyms.filter(([pattern])=>pattern.test(target)).flatMap(([,terms])=>terms)
  const category=Object.entries(meta.tags||{}).flatMap(([slug,v])=>{
   if(!/^[a-z0-9][a-z0-9-]{0,72}$/.test(slug)||!(v.count>0&&v.count<=650))return []
   const hits=[norm(slug),norm(v.name)].filter(s=>s.length>=3&&exact.includes(' '+s+' '))
   const index=related.indexOf(slug)
   if(!hits.length&&index<0)return []
   const open=slug==='open-source'&&/开源|开放权重|open[ -](?:weights?|source|models?)/i.test(target)
   const score=open?150:hits.length?100+hits[0].length:50-index
   return [{slug,score,count:v.count}]
  })
  // A large tag already includes hundreds of companies and their release notes.
  // Prefer the closest category over waiting for multiple multi-megabyte transfers.
  const chosen=[]
  let size=0
  for(const t of category.sort((a,b)=>b.score-a.score||a.count-b.count)){
   if(chosen.length>=3)break
   if(size&&size+t.count>150)continue
   chosen.push(t);size+=t.count
  }
  return chosen
 }
 function evidence(project,brief,o){
  const {ctx,taskOK,features}=brief
  const topic=(ctx.dimensions||[]).join(' ')
  const audio=/podcast|播客/i.test(topic)&&/音频处理|audio processing/i.test(topic)
  const deployment=/model inference|推理部署/i.test(topic)||/\b(?:deploy(?:ment|ing)?|serving)\b|部署/i.test(ctx.topic)&&/open weights|开放权重/i.test(topic)
  const open=/open weights|开放权重/i.test(topic)
  // A company can pivot. Do not transfer a past launch from an unrelated product.
  const domain=new URL(project.website).hostname.replace(/^www\./,'')
  const company=o.norm(project.name)
  const release=(project.launches||[]).filter(p=>/^https:\/\/www\.ycombinator\.com\/launches\/[\w-]+$/.test(p.url))
   .filter(p=>(' '+o.norm([p.title,p.tagline,p.body].join(' '))+' ').includes(' '+company+' ')||
    String(p.body||'').toLowerCase().includes('://'+domain+'/'))
   .slice(0,10).map(p=>({text:clean([p.title,p.tagline,p.body].join(' ')).slice(0,9000),launch:p.url}))
  const current={text:clean([project.one_liner,project.long_description].join(' · '))}
  const docs=ctx.technical||/shipped|上线|已发布/i.test(ctx.topic)?[...release,current]:[current,...release]
  // A news headline can corroborate a deployment or market. A founder bio,
  // headquarters location or weak industry tag cannot substitute for that proof.
  if(ctx.business){
   const headline=(project.news||[]).flatMap(n=>{
    const title=clean(n.title).slice(0,220),url=o.valid(n.url)
    if(!url||company.length<3||!(' '+o.norm(title)+' ').includes(' '+company+' '))return []
    return [{url,title}]
   })
   const snippets=(project.official?.excerpts||[]).map(clean)
   const lines=current.text.split(/(?<=[.!?]) | · /).filter(v=>v.length>10)
   const useful=lines.sort((a,b)=>features(b).length-features(a).length).slice(0,3)
   for(const news of headline){
    if(features(news.title).length)for(const line of useful)docs.push({text:line+' … '+news.title,news})
   }
   for(const snippet of snippets){
    docs.push({text:snippet,website:project.official.url})
    const deployment=snippet.match(/\b(?:[A-Z][\w’'-]* ){0,5}(?:are |is )?(?:[Nn]ow )?(?:[Aa]vailable|[Rr]olled [Oo]ut|[Dd]eployed|[Ll]aunched|[Ii]nstalled|[Uu]sed) (?:at|across|in|by) [A-Z][\w'’.-]*(?: (?:in |of |and )?[A-Z][\w'’.-]*){0,5}/)?.[0]?.replace(/ (?:A|The|We|And)$/,'')
    for(const line of useful){
     if(deployment)docs.push({text:line+' … '+deployment,website:project.official.url})
     docs.push({text:line+' … '+snippet,website:project.official.url})
    }
   }
  }
  for(const doc of docs){
   const text=doc.text
   if(!text||!taskOK(text))continue
   if(!ctx.business&&/真正带到|已部署|已交付|实际落地|deployed (?:at|on|in)|field-tested/i.test(ctx.topic)&&!/(?:deployed|already (?:in use|using)|customers? (?:use|include)|installed|operating in|working on farms|in production|operational|in the field|have (?:sold|served|shipped)|acres)/i.test(text))continue
   if(audio&&!/(?:edit|mix|enhanc|post.production|clean[ -]?up|denois|mastering|improv|remov|levell?ing).{0,60}(?:speech|audio|voice|podcast|noise)|(?:speech|audio|voice|podcast|noise).{0,60}(?:edit|mix|enhanc|post.production|clean[ -]?up|denois|mastering|remov|levell?ing)/i.test(text))continue
   if(deployment&&!/deploy|inferenc|serv(?:e|ing)|host(?:ing)?\b|run (?:an? |open )?(?:llm|model)/i.test(text))continue
   const openModels=[...text.matchAll(/\bopen[- ](?:weights?|(?:source )?(?:frontier |language |ai )?(?:models?|llms?))\b(?! (?:evaluation|monitoring|optimization|observability))/ig)]
   if(open&&!openModels.length)continue
   const action=/\b(?:deploy(?:ment|ing|s|ed)?|run(?:s|ning)?|serv(?:e|ing|ed|es)|host(?:ing|s|ed)?|inference (?:engine|cloud|api|infrastructure|runtime|platform|server))\b/i
   if(open&&deployment&&!openModels.some(m=>action.test(text.slice(Math.max(0,m.index-145),m.index+m[0].length+145))))continue
   if(ctx.business&&typeof ScoutMarket!=='undefined'){
    const evidence=ScoutMarket.passage(brief,text)
    if(!evidence)continue
    return {text,summary:evidence.v,quality:evidence.points+Number(!!doc.website),launch:doc.launch,news:doc.news,website:doc.website}
   }
   const chunks=text.split(/(?<=[.?!])\s+| · /).filter(v=>v.length>12)
   const important=chunks.map((v,i)=>({v,i,hits:features(v).length+Number(open&&/open[- ](?:models?|source (?:models?|llms?)|weights?)/i.test(v))*3+Number(deployment&&action.test(v))*2})).filter(a=>a.hits)
    .sort((a,b)=>b.hits-a.hits).slice(0,2).sort((a,b)=>a.i-b.i)
   const excerpt=important.map(a=>a.v).join(' … ')||text
   const summary=(doc.launch?(o.b?.cn?'项目发布 · ':'Launch · '):'')+(excerpt.length>340?excerpt.slice(0,337)+'…':excerpt)
   return {text,summary,launch:doc.launch}
  }
 }
 function matches(project,brief,o){
  const {ctx}=brief,{norm,valid}=o
  const org=clean(project.name),slug=project.slug
  const historical=project.status==='Acquired'
  if(historical&&(!ctx.business||ctx.role!=='founder'||/现任|目前|至今|在任|仍在|currently|today|still at/i.test(ctx.topic)))return []
  if(!org||!['Active','Public','Acquired'].includes(project.status)||!/^[a-z0-9][a-z0-9-]{0,149}$/.test(slug))return []
  const source='https://www.ycombinator.com/companies/'+slug
  if(valid(project.url)!==source||!valid(project.website)||ctx.org&&norm(ctx.org)!==norm(org))return []
  const doc=evidence(project,brief,o)
  if(!doc)return []
  const location=[...new Set(clean(project.all_locations).split(/[,;] */).filter(Boolean))].join(', ')
  if(ctx.region&&!brief.placeOK(location))return []
  return (project.founders||[]).flatMap(founder=>{
   const name=clean(founder.full_name),title=clean(founder.title)
   const role=historical&&/^(?:co[- ]?)?founder\b/i.test(title)?'Founder':title&&!/founder/i.test(title)&&!/(?:ex|former|previous|advisor|retired|investor)\b/i.test(title)?'Founder & '+title:title
   const url=PeopleScout.profileURL(founder.linkedin_url)
   if(founder.is_active!==true||!url||!role||!ScoutSocial.full(name)||!brief.roleOK(role)||ctx.name&&norm(ctx.name)!==norm(name))return []
   if(/\b(?:former|ex|previous|retired|advisor|investor)\b/i.test(role))return []
   const occupation=role+' - '+org
   const bio=clean(founder.founder_bio).slice(0,650)
   const handle=ScoutSocial.xAccount(founder.x_url)
   const social=handle&&handle.toLowerCase()!==ScoutSocial.xAccount(project.x_url).toLowerCase()?
    {handle,url:'https://x.com/'+handle,source,method:'catalog'}:null
   const catalog={kind:'yc',historical,news:doc.news,website:doc.website,quality:doc.quality,summary:doc.summary,launch:doc.launch,source,site:valid(project.website),social}
   return [{name,org,via:'catalog',catalog,url,occupation,headline:occupation,jobs:[occupation],place:location,
    text:[occupation,doc.text,bio].join(' '),about:bio}]
  })
 }
 async function search(o,brief){
  const {get,tool,norm}=o,{ctx}=brief
  if(!/founder|technical lead|executive|ceo|cto/i.test(ctx.role)||!ctx.dimensions?.length&&!ctx.must)return []
  const end=Date.now()+20500
  async function load(path){
   const left=end-Date.now()
   if(left<=0)throw Error('timeout')
   return (await get(base+path,{},Math.min(left,19000))).json()
  }
  const wide=typeof ScoutMarket!=='undefined'?ScoutMarket.search(o,brief,matches):Promise.resolve([])
  const selected=await tool('work','YC · topic index',async()=>tags(ctx,await load('meta.json'),norm),[])
  const batches=await Promise.all(selected.map(({slug})=>tool('work','YC · '+slug,async()=>{
   const data=await load('tags/'+slug+'.json')
   if(!Array.isArray(data))throw Error('invalid directory')
   return data.flatMap(p=>matches(p,brief,o))
  },[])))
  const people=[...batches.flat(),...await wide]
  const unique=new Map(people.map(p=>[p.url+'|'+p.catalog.source,p]))
  return [...unique.values()].filter(p=>!people.some(t=>t!==p&&(
   t.url===p.url&&norm(t.name)!==norm(p.name)||
   norm(t.name)===norm(p.name)&&t.url!==p.url&&p.catalog.source===t.catalog.source
  ))).sort((a,b)=>Number(/\bcto\b|head of engineering/i.test(b.headline))-Number(/\bcto\b|head of engineering/i.test(a.headline))).slice(0,24)
 }
 return {search}
})()
