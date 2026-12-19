// Match stage and vertical on *one* investment. Do not combine evidence from
// unrelated deals, or infer that a listed partner led the round.
const ScoutPortfolio=(()=>{
 const groups=[
  ['document workspace','协作文档','如何判断个人使用开始转为团队协作？','Which signal shows individual use has turned into team adoption?'],
  ['spreadsheet apps','表格应用','从表格迁到团队应用时，哪个环节最能推动付费？','What drives a team to pay when moving beyond spreadsheets?'],
  ['workflow automation','流程自动化','做垂直协作软件，先打通哪个审批环节最容易让团队留下来？','Which approval workflow would you validate first to retain teams?'],
  ['automated timekeeping','自动工时管理','如何证明节约的工时足以让团队长期付费？','How would you prove the time saved justifies a recurring team plan?'],
  ['collaborative design','协同设计','如何判断协作功能在带来自然增长？','How would you measure adoption through collaboration?']
 ]
 const type=d=>groups.find(g=>d.topics.includes(g[0]))
 // Fallback for sectors absent from the structured portfolio. A fund
 // statement is evidence of its remit only. Do not credit an individual deal.
 function mandate(page,brief,valid){
  if(!page?.text||!valid(page.url))return
  const u=new URL(page.url),host=u.hostname.replace(/^www\./,'')
  if(!/^(?:[a-z0-9][a-z0-9-]*\.)[a-z]{2,15}$/.test(host)||/^(?:linkedin|twitter|x|youtube|medium|substack|wikipedia|crunchbase|pitchbook|wellfound|techcrunch|forbes)\./.test(host))return
  const body=page.text.replace(/^Title:.*?(?:Highlights:|Text:|Published: [^ ]+ )/i,'').replace(/https?:\/\/\S+/ig,'')
  const quote=body.split(/(?<=[.!?]) +|[。！？;；]/).map(s=>s.trim()).find(s=>
   s.length>=25&&s.length<=340&&brief.taskOK(s)&&
   /\bwe (?:have |actively |primarily |typically )?(?:invest(?:ed)? in|invest at|back(?:ed)?|led |co-led |participated in|fund(?:ed)? )|\bour (?:first |initial )?(?:investment|fund|portfolio)\b/i.test(s)&&
   !/\b(?:not|no|other funds|former|previously|instead|unlike|excluding|rumou?rs?|might|plan to|hope to|will|except|never|avoid|didn.t|don.t)\b/i.test(s))
  if(quote)return {host,url:page.url,title:page.title,excerpt:quote}
 }
 // Reverse lookup when the fund's round announcement names the company
 // but its product is described on a *different* official portfolio page.
 // Restrict each join to the exact company and fund domain. A sector-wide
 // marketing page, or a different company at that stage, cannot qualify.
 function sentences(page){
  return page.text.replace(/^Title:.*?(?:Highlights:|Text:|Published: [^ ]+ )/i,'').trim().split(/(?<=[.!?])\s+|[\n;；]/).map(s=>s.trim())
 }
 function projectMandates(docs,brief,o){
  const out=[]
  for(const p of docs){
   if(!p?.text||!o.valid(p.url))continue
   const u=new URL(p.url),host=o.host?o.host(p.url):u.hostname.replace(/^www\./,'')
   if(!/^[a-z0-9-]+\.[a-z]{2,15}$/i.test(host))continue
   const slug=u.pathname.match(/^\/(?:company|companies|portfolio|investments)\/([a-z0-9-]{3,60})\/?$/i)?.[1]
   const name=(p.title||'').split(/(?:\s+[|–—-]\s+|, )/)[0].trim()
   if(!slug||!/^[A-Z][A-Za-z0-9.-]+(?: [A-Za-z0-9.-]+){0,4}$/.test(name)||o.norm(slug)!==o.norm(name))continue
   const line=sentences(p).find(s=>s.length<360&&s.startsWith(name+' ')&&
    !/\b(?:never|not|unlike|previously|planned|hopes|will|could|competitors?|instead|without|acquired|pivoted)\b/i.test(s)&&
    brief.taskOK(brief.ctx.investment.stage+' '+s))
   if(!line)continue
   for(const d of docs){
    if(!d?.text||!o.valid(d.url)||new URL(d.url).hostname.replace(/^www\./,'')!==host||new URL(d.url).pathname===u.pathname)continue
    const quote=sentences(d).find(s=>{
     const m=s.match(/^\s*We (?:led|backed|co-led|invested in|participated in) (.{3,65}?)['’]s ((?:pre[- ]?)?seed|series [A-Z]) (?:round|financing|investment)\b/i)
     return m&&m[1]===name&&brief.stageOK(m[2])&&s.length<360&&!/\b(?:not|never|excluding|formerly|no longer|rumou?rs?)\b/i.test(s)
    })
    if(!quote)continue
    out.push({host,url:d.url,title:d.title,excerpt:quote,scope:quote.replace(/[.!?]+$/,'')+' · '+line,
     more:{title:p.title,url:p.url,excerpt:line}})
   }
  }
  return out
 }
 function teamMember(page,proof,brief,o){
  if(!page?.text||!o.valid(page.url)||page.url===proof.url)return
  const u=new URL(page.url)
  if(u.hostname.replace(/^www\./,'')!==proof.host||!/^\/(?:people|team|partners|investors|our-team)\/(?:investing\/)?[\w.-]+\/?$/i.test(u.pathname))return
  const [name,...rest]=page.title.split(/(?:\s+[|–—-]\s+|, )/)
  const org=rest.at(-1)?.trim()
  if(!org||!ScoutSocial.full(name)||!/^\p{Lu}[\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+){1,3}$/u.test(name))return
  const fold=s=>o.norm(s).replace(/ /g,'')
  const suffix=fold(org).replace(/(?:capital|ventures|partners|fund|investments|vc)$/,'')
  if(suffix.length<3||![suffix,fold(org)].includes(fold(proof.host.split('.')[0]))||!fold(u.pathname.split('/').filter(Boolean).at(-1)).includes(fold(name)))return
  const intro=page.text.slice(0,650),position=intro.match(/\b(?:(?:general|managing|founding|investment|venture) )?partner\b/i)?.[0]
  if(!position||!brief.roleOK(position)||!intro.includes(name)||/\b(?:former|retired|left|stepped down|ex-|operating partner|talent partner|limited partner|marketing partner|platform partner|not a partner)\b/i.test(intro))return
  const links=[...new Set([...page.text.matchAll(/https:\/\/(?:www\.)?linkedin\.com\/in\/([a-z0-9-]+)\/?(?=[\s)?#\],]|$)/ig)].map(m=>m[1]))]
  if(links.length!==1||!fold(links[0]).includes(fold(name)))return
  const title=position+' - '+org
  const records=[{title:proof.title,url:proof.url,excerpt:proof.excerpt},{title:page.title,url:page.url,excerpt:name+' · '+title}]
  if(proof.more)records.push(proof.more)
  const scope=proof.scope||proof.excerpt
  if(!brief.taskOK(scope))return
  return {name,org,via:'portfolio',url:'https://www.linkedin.com/in/'+links[0],place:'',jobs:[title],headline:title,text:scope,about:'',
   catalog:{kind:'fund',summary:scope,source:proof.url,site:page.url,joint:records}}
 }
 async function fundSearch(o,brief){
  const {ctx}=brief,{stage,sectors}=ctx.investment||{}
  if(!stage||!sectors?.length||ctx.name||ctx.org||ctx.handle||ctx.region||!o.exa||/亲自|本人投|投过|实绩|personally|specific (?:deal|investment)/i.test(o.b.topic))return []
  const query=['"'+stage+'"',...sectors.slice(0,3).map(t=>'"'+t+'"'),'venture fund "we invest" OR "we led"'].join(' ')
  const docs=await o.exa('work',query,'First-party venture firm statements about investments made at the specified stage and in the specified sector. Exclude directories and press coverage.')
  const proofs=docs.map(p=>mandate(p,brief,o.valid)).filter(Boolean)
  if(!proofs.length&&brief.stageOK){
   const isProject=p=>p?.text&&o.valid(p.url)&&/^\/(?:company|companies|portfolio|investments)\/[a-z0-9-]{3,60}\/?$/i.test(new URL(p.url).pathname)
   const projects=docs.filter(isProject)
   if(!projects.length){
    const alternatives=await o.exa('work',sectors.slice(0,3).map(t=>'"'+t+'"').join(' ')+' venture portfolio companies','Portfolio company records hosted by venture capital firms. Require a specific company and explicit product description.')
    projects.push(...alternatives.filter(isProject))
   }
   const sites=[...new Set(projects.map(p=>new URL(p.url).hostname))].slice(0,2)
   const additional=await Promise.all(sites.map(host=>o.exa('work','site:'+host+' "'+stage+'" '+projects.filter(p=>new URL(p.url).hostname===host).slice(0,2).map(p=>new URL(p.url).pathname.split('/').filter(Boolean).at(-1)).join(' OR '),'Official announcement identifying the portfolio company and the exact stage in which this fund invested.')))
   proofs.push(...projectMandates([...new Set([...docs,...projects,...additional.flat()])],brief,o))
  }
  const found=await Promise.all([...new Map(proofs.map(p=>[p.host,p])).values()].slice(0,2).map(async proof=>{
   const pages=await o.exa('identity','site:'+proof.host+' partner team LinkedIn','Individual current investing partner page on the same fund website. Include public professional profile links.')
   return pages.map(p=>teamMember(p,proof,brief,o)).filter(Boolean)
  }))
  return found.flat()
 }
 async function search(o,brief){
  const {b,tool,get,norm,valid}=o
  const {ctx,taskOK,roleOK}=brief
  if(ctx.investment?.unresolved||!/investor|partner/.test(ctx.role)||!ctx.dimensions.length||ctx.region||!roleOK('Partner'))return []
  if(/领投|主导投资|个人出资|天使投资人|lead investor|personally funded|angel investor|led (?:the )?(?:round|investment)/i.test(b.topic))return []
  const data=await tool('work','First Round · portfolio',async()=> (await get('scout-portfolio.json?v=people6')).json(),null)
  if(!Array.isArray(data?.deals)||ctx.org&&norm(ctx.org)!==norm(data.org))return fundSearch(o,brief)
  const deals=new Map()
  for(const d of data.deals){
   if(brief.stageOK&&!brief.stageOK(d.stage||''))continue
   // A company name (e.g. a word containing "seed") isn't a stage or sector.
   const scope=[d.stage,...d.category,...d.topics,type(d)?'productivity':''].join(' ')
   if(!taskOK(scope))continue
   const text=d.company+' '+scope
   for(const name of d.partners){
    const p=data.partners[name]
    if(!p||!valid(p.url)||!valid(d.url)||ctx.name&&norm(name)!==norm(ctx.name))continue
    if(!deals.has(name))deals.set(name,[])
    deals.get(name).push({...d,text})
   }
  }
  if(!deals.size)return fundSearch(o,brief)
  const roster=await tool('identity','First Round · team',async()=>{
   const s=await (await get('https://www.firstround.com/team/',{},6500)).text()
   if(!s.includes('/team/investing/'))throw Error('roster')
   return s
  },'')
  const rows=[]
  for(const [name,ds] of deals){
   const p=data.partners[name], live=!!roster
   if(live&&!roster.includes(new URL(p.url).pathname.replace(/\/$/,'')))continue
   ds.sort((a,b)=>brief.preference(b.text).length-brief.preference(a.text).length||Number(!!type(b))-Number(!!type(a)))
   const d=ds[0],handle=ScoutSocial.xAccount(p.x)
   const detail=ds.slice(0,3).map(v=>[v.company,v.stage,type(v)&&b.cn?type(v)[1]:[...v.topics,...v.category].join(', ')].filter(Boolean).join(' · ')).join(' / ')
   const title='Partner - '+data.org
   rows.push({via:'portfolio',name,org:data.org,url:p.li||p.url,place:'',jobs:[title],headline:title,text:d.text,about:detail,
    deal:{date:data.date,live,company:d.company,question:type(d)?.slice(2),count:ds.length,direct:type(d)?.[0]==='document workspace',
     proof:{title:data.org+' · '+d.company,url:d.url,excerpt:detail},records:[{title:name+' · '+data.org,url:p.url},
      ...ds.slice(0,3).filter(v=>valid(v.site)).map(v=>({title:v.company,url:v.site}))]},
    xAccount:handle?{url:'https://x.com/'+handle,handle,source:p.url,method:'firm'}:null})
  }
  return rows
 }
 return {search}
})()
