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
 // A joint match needs two distinct attributable passages naming the same
 // concrete product or workflow. A common company, industry or theme is not
 // enough. Check the original text and every normal task gate again below.
 function* joined(project,brief,o,docs){
  const {ctx,taskOK,features}=brief
  if(!ctx.business||ctx.name||ctx.org||ctx.handle||ctx.dimensions.length<2||typeof ScoutMarket==='undefined')return
  const company=o.norm(project.name),brand=new Set(company.split(' '))
  const unsupported=/\b(?:no|not|never|without|unable|instead of|unlike|cannot|can['’]t|\w+n['’]t|unsupported|discontinued|previously|former(?:ly)?|pivot\w*|shut down|in the past|historically|used to (?:build|sell|make|offer)|another|other|separate\w*|different|secondary|second (?:product|platform|service)|as opposed to|alongside|whereas|in contrast|rather than|while|and (?:also |our |their )|competitor\w*|partner\w*|alternatives?|compared (?:to|with)|for example|case study|looking (?:for|to)|coming (?:soon|to)|soon|upcoming|roadmap|waitlist|will|would|could|might|may|planning|planned|plans?|hope\w*|intend\w*|expect\w*|aim\w*|future|vision is|want to|working (?:to|on)|designing|developing|prototyp\w*|testing|explor\w*|potential|challenge\w*|struggl\w*|opportunit\w*|headquarter\w*|based in|offices? in)\b|[?？]|(?:没有|尚未|不支持|计划|希望|将来|即将|其他公司|竞争对手|合作伙伴|已停止|曾经)/
  const generic=/^(?:the|and|with|from|for|that|this|now|are|has|our|its|your|their|who|can|new|all|build\w*|built|help\w*|us(?:e|ed|es|ing|ers?)|offer\w*|work\w*|allow\w*|provide\w*|make\w*|making|teams?|products?|services?|projects?|compan\w*|solution\w*|startup\w*|customers?|business\w*|industry|first|world|best|fast\w*|leading|powered|data|software|technology|tools?|systems?|platforms?|apps?|artificial|intelligence|automated|large|models?|online|across|every|today|support\w*|people|enterprise|global|simple|seamless\w*)$/
  const anchors=text=>{
   const words=o.norm(text).split(' ').map(w=>w.length>=3&&!brand.has(w)&&!generic.test(w)?w.replace(/s$/,''):'')
   return new Set(words.slice(1).flatMap((w,i)=>w&&words[i]&&w.length+words[i].length>=9?[words[i]+' '+w]:[]))
  }
  const parts=[]
  for(const doc of docs){
   if(!doc.url||!doc.joinable||unsupported.test(doc.text.toLowerCase()))continue
   const raw=doc.lines||[doc.text]
   for(const excerpt of raw.flatMap(s=>s.split(/(?<=[.?!;])\s+| · /)).slice(0,35)){
    if(excerpt.length<20||excerpt.length>275||taskOK(excerpt))continue
    const line=o.norm(excerpt),owned=line===company||line.startsWith(company+' ')||/^(?:we|our)\b/.test(line)
    // A title on the company listing may be a noun phrase. Every second
    // record must identify the product's owner, not merely mention it.
    if(!owned&&(!doc.current||!/^(?:the|an?|automatic|automated|ai)\b/.test(line)))continue
    if(/^(?:we (?:saw|heard|know|noticed|interviewed|surveyed|observed|believe|think|recommend|advise|invested in)|our (?:client|customer|portfolio|peer|supplier|vendor)s?)\b/.test(line))continue
    if(/\b(?:according to|also sells?|separately|unrelated|other tools?|other services?|integrates? with|integration with|announc\w* a second|for example)\b/.test(line))continue
    const hits=features(excerpt)
    if(!hits.length)continue
    const keys=anchors(excerpt)
    if(!keys.size)continue
    const ref={title:doc.title,url:doc.url,excerpt}
    parts.push({doc,ref,keys,hits})
   }
  }
  for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
   const a=parts[i],b=parts[j],pair=[a,b]
   if(a.ref.url===b.ref.url||!pair.some(p=>p.doc.current||p.doc.website))continue
   if(!a.hits.some(h=>!b.hits.includes(h))||!b.hits.some(h=>!a.hits.includes(h)))continue
   if(![...a.keys].some(k=>b.keys.has(k)))continue
   const text=a.ref.excerpt+' … '+b.ref.excerpt
   if(text.length>325||!taskOK(text))continue
   yield {text,joint:pair.map(p=>p.ref),launch:a.doc.launch||b.doc.launch,
    website:a.doc.website||b.doc.website,news:a.doc.news||b.doc.news}
  }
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
   .slice(0,10).map(p=>{
    const title=clean(p.title)
    return {text:clean([p.title,p.tagline,p.body].join(' ')).slice(0,9000),launch:p.url,url:p.url,title,
     lines:[title,clean(p.tagline),clean(p.body).slice(0,9000)],joinable:(' '+o.norm(title)+' ').includes(' '+company+' ')}
   })
  const current={text:clean([project.one_liner,project.long_description].join(' · ')),current:true,
   url:project.url,title:clean(project.name)+' · YC',joinable:true}
  const docs=ctx.technical||/shipped|上线|已发布/i.test(ctx.topic)?[...release,current]:[current,...release]
  // A news headline can corroborate a deployment or market. A founder bio,
  // headquarters location or weak industry tag cannot substitute for that proof.
  if(ctx.business){
   const headline=(project.news||[]).flatMap(n=>{
    const title=clean(n.title).slice(0,220),url=o.valid(n.url)
    if(!url||company.length<3||!(' '+o.norm(title)+' ').includes(' '+company+' '))return []
    return [{url,title}]
   })
   const official=project.official
   if(official&&Number.isSafeInteger(project.id)&&official.id===project.id&&Array.isArray(official.excerpts)&&
    ['https://'+domain+'/','https://www.'+domain+'/'].includes(official.url)){
    for(const v of official.excerpts){
     if(typeof v!=='string'||v.length>=350)continue
     // Do not splice a menu of unrelated site links onto the product claim.
     const snippet=clean(v).replace(/^.{0,228}\b(?:LinkedIn|YouTube|Facebook|Instagram)(?: (?:Instagram|Facebook|LinkedIn|Twitter|TikTok|YouTube|Pinterest)){2,6}\s+/i,'')
     docs.push({text:snippet,title:domain,url:official.url,website:official.url,joinable:true})
    }
   }
   for(const news of headline)docs.push({text:news.title,...news,news,joinable:true})
  }
  function* candidates(){
   yield* docs.filter(d=>!d.news)
   yield* joined(project,brief,o,docs)
  }
  for(const doc of candidates()){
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
    if(!evidence||doc.joint&&evidence.v!==text)continue
    return {text,joint:doc.joint,summary:evidence.v,quality:evidence.points+Number(!!doc.website),launch:doc.launch,news:doc.news,website:doc.website}
   }
   const chunks=text.split(/(?<=[.?!])\s+| · /).filter(v=>v.length>12)
   const important=chunks.map((v,i)=>({v,i,hits:features(v).length+Number(open&&/open[- ](?:models?|source (?:models?|llms?)|weights?)/i.test(v))*3+Number(deployment&&action.test(v))*2})).filter(a=>a.hits)
    .sort((a,b)=>b.hits-a.hits).slice(0,2).sort((a,b)=>a.i-b.i)
   const excerpt=important.map(a=>a.v).join(' … ')||text
   const summary=(doc.launch?(o.b?.cn?'项目发布 · ':'Launch · '):'')+(excerpt.length>340?excerpt.slice(0,337)+'…':excerpt)
   return {text,summary,launch:doc.launch}
  }
 }
 // A YC company page describes a roster, not an individual. Only trust
 // accounts attributed to the founder on that roster, never its company link.
 const attestations=new WeakMap()
 function personalX(x){
  const c=x?.catalog,s=c?.social,record=attestations.get(c)
  return !!(record&&c.kind==='yc'&&s?.method==='catalog'&&
   record.name===x.name&&record.org===record.norm(x.org)&&record.source===c.source&&
   s.source===c.source&&s.handle===record.handle&&s.url==='https://x.com/'+record.handle&&
   x.url===record.url)
 }
 const handles=row=>[row?.x_url,row?.twitter_url].filter(v=>typeof v==='string'&&v.trim())
  .map(v=>ScoutSocial.xAccount(v.trim().replace(/^http:\/\//i,'https://')).toLowerCase())
 function rosterIndex(norm){
  const owners=new Map(),accounts=new Map(),brands=new Set()
  const key=v=>norm(v).replace(/ /g,'')
  const person=(source,name)=>source+'|'+norm(name)
  function remember(map,id,value){
   if(!map.has(id))map.set(id,new Set())
   map.get(id).add(value)
  }
  function register(project,source){
   const host=new URL(project.website).hostname.replace(/^www\./,'')
   const org=norm(project.name).replace(/(?: (?:inc|llc|ltd|limited|corp|corporation|gmbh|plc|co))+$/,'')
   const aliases=[project.x_url,project.twitter_url].filter(v=>typeof v==='string'&&/^@?[a-z0-9_]{1,15}$/i.test(v.trim()))
   for(const brand of [org,project.name,project.slug,host,host.split('.')[0],...handles(project),...aliases])if(brand)brands.add(key(brand))
   // Check even inactive and out-of-scope people. Filtering by role first
   // would hide other owners of a shared handle.
   for(const f of project.founders){
    const id=person(source,clean(f?.full_name))
    for(const h of handles(f)){
     remember(accounts,id,h)
     if(h)remember(owners,h,id)
    }
   }
  }
  function unique(source,name,h){
   return !!h&&owners.get(h)?.size===1&&accounts.get(person(source,name))?.size===1&&
    !brands.has(key(h))&&!/^(?:team_|support|careers|helpdesk|official_)|(?:support|careers|helpdesk|_official|_team)$/.test(h)
  }
  return {register,unique,person}
 }
 function matches(project,brief,o,roster,lead){
  const {ctx}=brief,{norm,valid}=o
  // Older records used a plain HTTP homepage. Keep the host fixed and
  // never offer a plain HTTP link or relax the URL validator.
  if(typeof project.website==='string'&&/^http:\/\/[a-z0-9.-]+(?:\/|$)/i.test(project.website))
   project={...project,website:project.website.replace(/^http:/i,'https:')}
  const org=clean(project.name),slug=project.slug
  const historical=project.status==='Acquired'
  if(historical&&(!ctx.business||ctx.role!=='founder'||/现任|目前|至今|在任|仍在|currently|today|still at/i.test(ctx.topic)))return []
  if(!org||!['Active','Public','Acquired'].includes(project.status)||!/^[a-z0-9][a-z0-9-]{0,149}$/.test(slug))return []
  const source='https://www.ycombinator.com/companies/'+slug
  if(valid(project.url)!==source||!valid(project.website)||ctx.org&&norm(ctx.org)!==norm(org))return []
  if(!Array.isArray(project.founders))return []
  roster.register(project,source)
  const doc=lead?{summary:lead,text:lead}:evidence(project,brief,o)
  if(!doc)return []
  const location=[...new Set(clean(project.all_locations).split(/[,;] */).filter(Boolean))].join(', ')
  if(ctx.region&&!brief.placeOK(location))return []
  return project.founders.flatMap(founder=>{
   if(!founder)return []
   const name=clean(founder.full_name),title=clean(founder.title).replace(/^(?:co[- ]?)?founder\s*\/\s*title$/i,'Founder')
   const role=historical&&/^(?:co[- ]?)?founder\b/i.test(title)?'Founder':title&&!/founder/i.test(title)&&!/(?:ex|former|previous|advisor|retired|investor)\b/i.test(title)?'Founder & '+title:title
   const profile=typeof founder.linkedin_url==='string'?founder.linkedin_url.trim().replace(/^http:\/\//i,'https://'):founder.linkedin_url
   const li=PeopleScout.profileURL(profile)
   // A supplied but invalid profile cannot be silently substituted.
   if(profile&&!li)return []
   if(founder.is_active!==true||!role||!ScoutSocial.full(name)||!brief.roleOK(role)||ctx.name&&norm(ctx.name)!==norm(name))return []
   if(/\b(?:former|ex|previous|retired|advisor|investor)\b/i.test(role))return []
   const occupation=role+' - '+org
   const bio=clean(founder.founder_bio).slice(0,650)
   const [handle]=handles(founder)
   const brand=typeof ScoutCatalog!=='undefined'&&ScoutCatalog.brandAccount?.(handle,org,project.website,source,norm,name)
   const social=!brand&&roster.unique(source,name,handle)?{handle,url:'https://x.com/'+handle,source,method:'catalog'}:null
   if(!li&&!social)return []
   const url=li||source
   const catalog={kind:'yc',historical,joint:doc.joint,news:doc.news,website:doc.website,quality:doc.quality,summary:doc.summary,launch:doc.launch,source,site:valid(project.website),social}
   return [{name,org,via:'catalog',catalog,url,occupation,headline:occupation,jobs:[occupation],place:location,accountConflict:!!brand,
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
  const roster=rosterIndex(norm),match=p=>matches(p,brief,o,roster)
  const wide=typeof ScoutMarket!=='undefined'?ScoutMarket.search(o,brief,match):Promise.resolve([])
  const selected=await tool('work','YC · topic index',async()=>tags(ctx,await load('meta.json'),norm),[])
  const batches=await Promise.all(selected.map(({slug})=>tool('work','YC · '+slug,async()=>{
   const data=await load('tags/'+slug+'.json')
   if(!Array.isArray(data))throw Error('invalid directory')
   return data.flatMap(match)
  },[])))
  const people=[...batches.flat(),...await wide]
  const unique=new Map(),conflicts=new Set(),profiles=new Map()
  for(const x of people){
   const c=x.catalog,id=roster.person(c.source,x.name)
   // Other topic batches may have revealed a conflict after matches ran.
   if(c.social&&!roster.unique(c.source,x.name,c.social.handle))c.social=null
   if(x.url===c.source&&!c.social)continue
   if(x.url!==c.source){
    const url=x.url.toLowerCase(),previous=profiles.get(url)
    if(previous&&previous!==norm(x.name))conflicts.add(url)
    profiles.set(url,norm(x.name))
   }
   const prev=unique.get(id)
   if(prev&&prev.url!==x.url&&prev.url!==c.source&&x.url!==c.source)conflicts.add(id)
   const keep=prev&&x.url===c.source?prev:x
   // A repeated tag may omit one profile. Merge only after checking all
   // handle claims, the company and the exact profile owner.
   if(prev&&prev.name===x.name&&prev.org===x.org&&prev.catalog.site===c.site)
    keep.catalog.social??=c.social||prev.catalog.social
   unique.set(id,keep)
  }
  return [...unique].flatMap(([id,x])=>{
   if(conflicts.has(id)||conflicts.has(x.url.toLowerCase()))return []
   const c=x.catalog
   if(c.social)attestations.set(c,{name:x.name,norm,org:norm(x.org),source:c.source,url:x.url,handle:c.social.handle})
   return [x]
  }).sort((a,b)=>Number(/\bcto\b|head of engineering/i.test(b.headline))-Number(/\bcto\b|head of engineering/i.test(a.headline))).slice(0,24)
 }
 // The same project, name, active role, profile and attribution gates also
 // apply to leads. Relevance never substitutes for evidence of a full fit.
 function related(o,brief,items){
  const {ctx}=brief,roster=rosterIndex(o.norm)
  const b={...brief,ctx:{...ctx,business:true,role:'founder'},roleOK:s=>/\b(?:co[- ]?)?founder\b/i.test(s)}
  const rows=items.map(r=>({...r,people:matches(r.p,b,o,roster,r.passage)}))
  const profiles=new Map(),seen=new Set(),out=[]
  for(const {people} of rows)for(const x of people){
   const profile=PeopleScout.profileURL(x.url)?.toLowerCase()
   if(!profile)continue
   const key=o.norm(x.name)
   profiles.set(profile,profiles.has(profile)&&profiles.get(profile)!==key?'conflict':key)
  }
  for(const {people,fit,cos,relevance,passage} of rows){
   const eligible=[]
   for(const x of people){
    const {source,site}=x.catalog,li=PeopleScout.profileURL(x.url)
    let social=x.catalog.social
    if(social&&!roster.unique(source,x.name,social.handle))social=x.catalog.social=null
    if(!li&&!social||li&&profiles.get(li.toLowerCase())==='conflict'||ctx.requireX&&!social)continue
    if(ctx.contactNeed==='linkedin'&&!li&&!(social&&ctx.linkedinRoutes?.includes('X')))continue
    const name=o.norm(x.name)
    if(seen.has(name)||name===o.norm(x.org))continue
    const proof={title:x.org+' · Product & founding team',url:source,excerpt:passage}
    const involvement=ScoutDiscovery.fit(x.about,ctx)
    eligible.push({...x,kind:'yc',li,social,proof,profileOnly:true,confirmed:false,supported:false,missing:[],
     evidence:[proof,{title:x.org,url:site}],relevant:[],pref:[],similar:{fit,cos,relevance,involvement}})
   }
   const lead=eligible.sort((a,b)=>b.similar.involvement-a.similar.involvement||
    (ctx.preferences?.includes('Personal X')?Number(!!b.social)-Number(!!a.social):0))[0]
   if(!lead)continue
   seen.add(o.norm(lead.name))
   delete lead.text
   out.push(lead)
  }
  return out.slice(0,9)
 }
 return {search,personalX,related}
})()
