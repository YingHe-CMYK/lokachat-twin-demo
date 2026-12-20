// Project evidence is scoped to the project. A founder record is not a personal
// claim of having engineered, financed or operated everything the company does.
const ScoutCatalog=(()=>{
 let cachedProfiles,owners
 const endpoint='https://exchange.loka.cash/api/discovery'
 // Older founder exports include http URLs and trailing spaces. Only upgrade
 // the scheme before the existing strict profile parsers inspect the route.
 const cleanLink=v=>typeof v==='string'?v.trim().replace(/^http:\/\//i,'https://'):''
 const handleOf=v=>ScoutSocial.xAccount(cleanLink(v)).toLowerCase()
 const profileOf=v=>PeopleScout.profileURL(cleanLink(v.linkedin_url))
 // Check the whole roster, including people filtered out of this search.
 // A founder can have multiple projects with the same professional ID.
 function ownerIndex(profiles,norm){
  const claims=new Map(),accounts=new Map()
  for(const [key,v] of Object.entries(profiles)){
   const h=handleOf(v?.twitter_url)
   if(!h)continue
   const profile=profileOf(v).toLowerCase()
   const owner=profile?profile+'|'+norm(key.split('|')[1]):key
   if(!claims.has(h))claims.set(h,new Set())
   claims.get(h).add(owner)
   if(!accounts.has(owner))accounts.set(owner,new Set())
   accounts.get(owner).add(h)
  }
  return h=>claims.get(h)?.size===1&&accounts.get(claims.get(h).values().next().value)?.size===1
 }
 function brandAccount(h,org,site,source,norm,name){
  if(!h)return false
  const slug=source?.match(/^https:\/\/www\.ycombinator\.com\/companies\/([a-z0-9-]+)\/?$/)?.[1]
  const host=new URL(site).hostname.replace(/^www\./,'')
  const plain=value=>norm(value).replace(/ /g,'')
  const company=norm(org).replace(/(?: (?:inc|llc|ltd|limited|corp|corporation|gmbh|plc|co))+$/,'')
  const key=plain(h)
  if(/^(?:team_|support|careers|helpdesk|official_)|(?:support|careers|helpdesk|_team)$/i.test(h))return true
  if(/_official$/i.test(h)&&plain(h.slice(0,-9))!==plain(name))return true
  return [company,org,host,host.split('.')[0],slug].filter(Boolean).some(s=>{
   const brand=plain(s)
   return key===brand||brand.length>=3&&key.startsWith(brand)&&/^(?:inc|ltd|llc|corp|official|team|hq)$/.test(key.slice(brand.length))
  })
 }
 async function search(o,brief){
  const {tool,get,valid,norm}=o,{ctx,has,taskOK,roleOK}=brief
  const rows=[],seen=new Set()
  if(!ctx.dimensions.length&&!ctx.org&&!ctx.name)return rows
  function accept({name,org,role,summary,bio='',source,site,li,social,kind,location='',domain}){
   const id=norm(name)
   if(!name||!org||!ScoutSocial.full(name)||seen.has(id)||!valid(source)||!valid(site))return
   if(ctx.org&&norm(ctx.org)!==norm(org)||ctx.name&&norm(ctx.name)!==id||!roleOK(role)||ctx.region&&!brief.placeOK(location))return
   const passage=ctx.business&&kind!=='fund'?ScoutMarket.passage(brief,summary):undefined
   if(passage===null)return
   if(passage)summary=passage.v
   const scope=[summary,bio,org].join(' ')
   if(!taskOK(scope))return
   const url=PeopleScout.profileURL(li)||source
   const ref=handleOf(social),host=new URL(site).hostname.replace(/^www\./,'')
   const attributable=host===domain&&(/^https:\/\/www\.ycombinator\.com\/companies\/[a-z0-9-]+\/?$/.test(source)||
    new URL(source).hostname.replace(/^www\./,'')===host)
   const accountConflict=!!ref&&(!owners(ref)||brandAccount(ref,org,site,source,norm,name))
   const handle=attributable&&!accountConflict&&ref
   const catalog={kind,summary,quality:passage?.points,source,site,social:handle?{handle,url:'https://x.com/'+handle,source,method:'catalog'}:null}
   const occupation=role+' - '+org
   rows.push({name,org,via:'catalog',catalog,url,headline:occupation,jobs:[occupation],place:location||'',text:scope,about:bio,accountConflict})
   seen.add(id)
  }
  if(/investor|partner/.test(ctx.role)&&window.TwinInvestorContacts){
   const entries=window.TwinPeopleCollections?.find(x=>x.id==='seed-investors')?.entries||[]
   await tool('work','Loka · seed funds',async()=>{
    for(const {rank,name} of entries){
     const c=window.TwinInvestorContacts[rank],p=c?.person
     if(!p?.name||!p.role||!p.reason||!p.profile)continue
     // This collection describes the fund's stage, not the partner's personal deals.
     accept({name:p.name,org:name,role:p.role,summary:p.reason,bio:'Pre-seed and seed fund',source:p.evidence||p.profile,site:p.profile,li:p.linkedin,kind:'fund'})
    }
    return rows
   },[])
  }
  if(!/founder|technical lead|executive|cto|ceo/i.test(ctx.role))return rows
  const load=async url=>(await get(url,{},url===endpoint?7200:22000)).json()
  const live=tool('work','Loka Exchange',async()=>{
   const data=await load(endpoint)
   if(!Array.isArray(data.projects)||!data.projects.length)throw Error()
   return data.projects
  },[])
  const projects=await live
  const directory=projects.length?projects:await tool('work','Exchange · snapshot',async()=>(await load('directory.json')).projects,[])
  // Avoid downloading thousands of bios for a company or product outside this directory.
  const listed=directory.filter(p=>(!ctx.org||norm(ctx.org)===norm(p.name))&&taskOK([p.name,p.description,p.category].join(' ')))
  if(!listed.length)return rows
  const profiles=await tool('people','Loka · public bios',async()=>{
   if(!cachedProfiles){
    const data=await load('profiles.json')
    if(!data||!Object.keys(data).length)throw Error('bios')
    owners=ownerIndex(data,norm)
    cachedProfiles=data
   }
   return cachedProfiles
  },{})
  for(const p of listed){
   if(!p.domain||!p.name||!p.founder_source||!p.description||typeof p.founder!=='string')continue
   for(const name of p.founder.split(',').map(n=>n.trim())){
    const v=profiles[p.domain+'|'+name]
    if(!v||!v.title||!v.linkedin_url&&!v.twitter_url)continue
    accept({name,org:p.name,role:v.title.replace('/',' & '),summary:p.description,bio:v.founder_bio||'',source:p.founder_source,
     site:p.url,domain:p.domain,li:v.twitter_url?profileOf(v):v.linkedin_url,social:v.twitter_url,kind:projects.length?'exchange':'snapshot',location:p.location_label})
   }
  }
  return rows
 }
 return {search,brandAccount}
})()
