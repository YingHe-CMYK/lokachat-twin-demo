// Project evidence is scoped to the project. A founder record is not a personal
// claim of having engineered, financed or operated everything the company does.
const ScoutCatalog=(()=>{
 let cachedProfiles
 const endpoint='https://exchange.loka.cash/api/discovery'
 async function search(o,brief){
  const {tool,get,valid,norm}=o,{ctx,has,taskOK,roleOK}=brief
  const rows=[],seen=new Set()
  if(!ctx.dimensions.length&&!ctx.org&&!ctx.name)return rows
  function accept({name,org,role,summary,bio='',source,site,li,social,kind,location=''}){
   const id=norm(name)
   if(!name||!org||!ScoutSocial.full(name)||seen.has(id)||!valid(source)||!valid(site))return
   if(ctx.org&&norm(ctx.org)!==norm(org)||ctx.name&&norm(ctx.name)!==id||!roleOK(role)||ctx.region&&!brief.placeOK(location))return
   const passage=ctx.business&&kind!=='fund'?ScoutMarket.passage(brief,summary):undefined
   if(passage===null)return
   if(passage)summary=passage.v
   const scope=[summary,bio,org].join(' ')
   if(!taskOK(scope))return
   const url=PeopleScout.profileURL(li)||source
   const handle=ScoutSocial.xAccount(social)
   const catalog={kind,summary,quality:passage?.points,source,site,social:handle?{handle,url:'https://x.com/'+handle,source,method:'catalog'}:null}
   const occupation=role+' - '+org
   rows.push({name,org,via:'catalog',catalog,url,headline:occupation,jobs:[occupation],place:location||'',text:scope,about:bio})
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
     site:p.url,li:v.linkedin_url,social:v.twitter_url,kind:projects.length?'exchange':'snapshot',location:p.location_label})
   }
  }
  return rows
 }
 return {search}
})()
