// Public account references only. An X handle is never inferred from a name,
// GitHub login, title, or search rank. No requests are made to X itself.
const ScoutX=(()=>{
 let githubPausedUntil=0
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const safeText=s=>tidy(s).replace(/https?:\/\/\S+|\S+@\S+\.\S+/ig,'').trim()
 const validName=s=>s.length<80&&ScoutSocial.full(s)&&!/^(?:Find|Show|Search|Who|What|Please|Twitter|Help|Tell|Which|Where|Get|Identify|Locate|Public|Looking|Official|Open|Check|Verify|LinkedIn|GitHub|Investor|Real|Send|Give) /i.test(s)&&
  !/\b(?:AI|LLM|API|SDK|VC|CEO|CTO|Software|Developer|Research|Researcher|Engineering|Engineer|Account|Profile)\b/.test(s)
 const account=s=>typeof s==='string'&&/^[a-z\d_]{1,15}$/i.test(s)&&ScoutSocial.xAccount('https://x.com/'+s)&&!/^(?:team_|support|careers)|(?:support|careers)$/i.test(s)?s.toLowerCase():''
 const orgKey=(s,norm)=>norm(s).replace(/(?: (?:inc|llc|ltd|limited|corp|corporation|gmbh|plc|co))+$/,'').replace(/ /g,'')
 function intent(input){
  const raw=tidy(input)
  const record=raw.match(/(?:^|[^\w.+-])@([a-z\d_]{1,15})(?![a-z\d_])/i)?.[1]||
   raw.match(/(?:^|\s)https:\/\/(?:www\.)?(?:x|twitter)\.com\/([a-z\d_]{1,15})\/?(?=[?#\s]|$)/i)?.[1]||''
  const handle=account(record)?record:''
  const social=!!handle||/(?:\b(?:twitter|x)\b|推特|[Xx]\s*账[号戶])/i.test(raw)
  const clean=raw.replace(/^(?:(?:can you |please |help me )*(?:find|verify|look up|search for|show me|identify|who is|where is|what is|what's|get|contact|give me)\s+)?(?:the\s+)?(?:(?:official |public )?(?:x|twitter)(?: (?:account|handle|profile|username))? (?:for|of|belonging to) )?/i,'')
  // Names often follow a role or field of work mid-sentence. The personal
  // name immediately preceding "on X" can include initials and particles.
  const targets=[...clean.matchAll(/(?:^|[\s,，:：\u3400-\u9fff(“"])(\p{Lu}[\p{L}'’-]+(?: (?:(?:de|van|von|da|del|der) )?\p{Lu}(?:\.|[\p{L}'’-]+)){1,3})(?=['’]s\s+(?:personal |public |official )?(?:X|Twitter)\b|\s+(?:on|via)\s+(?:X|Twitter)\b|\s*(?:的|在)\s*(?:X|推特|Twitter))/gu)]
   .map(m=>m[1]).filter(validName)
  const distinct=single(targets)
  const person=distinct.length===1?distinct[0]:distinct.length?'':clean.match(/(?:^|[\u3400-\u9fff：:，,]\s*|(?:for|of|is|called|at|to|on)\s+)(\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3})(?=\s*(?:$|[\u3400-\u9fff?？,，。！!:：@.]|['’]s\b|\bon\b|\bat\b|\bfrom\b|\bX\b|\bTwitter\b))/u)?.[1]?.replace(/['’]s$/,'').replace(/ Twitter$/,'').replace(/\.$/,'')
  const name=person&&validName(person)&&(social||raw===person)?person:''
  return {name,handle,requireX:!!handle||!!name&&social,coOwner:ownershipQuery(raw)}
 }
 const ownershipQuery=s=>/\bco[ -]?own(?:s|er|ers|ership|ed)?\b|共同拥有|共同所有|共同持有/i.test(s||'')
 // The employment field alone cannot establish ownership. Require an
 // explicit present-tense statement about this subject and exactly one firm.
 function ownership(bio,person,norm){
  const companies=[]
  for(const sentence of bio.split(/(?<=[.!?])\s/)){
   if(!/\bco[- ]?own/i.test(sentence)||/\b(?:prior|formerly|former|previously|until|was|were|not|no longer|ex|resigned|sold|left|acquired)\b/i.test(sentence))continue
   const subject=norm(sentence),surname=norm(person).split(' ').at(-1)
   if(![norm(person),surname,'he','she','they'].some(n=>subject.startsWith(n+' ')))continue
   const m=sentence.match(/\b(?:is (?:a |the )?co[- ]?owner(?: and (?:the )?(?:chief [\w ]{2,26} officer|CEO|CTO|founder|president))? of|co[- ]?owns?) (?:the )?(?:(?:software|technology|design|media) (?:company|firm) )?([\p{Lu}\d][\p{L}\d&-]*(?: [\p{Lu}\d][\p{L}\d&-]*){0,4})(?=[.,;:()]|$)/u)
   if(!m||m[1].length<2)continue
   const prefix=norm(sentence.slice(0,m.index))
   // Reject statements about a third party embedded in the subject's bio.
   const direct=[norm(person),surname,'he','she','they'].includes(prefix)
   if(direct||/ and$/.test(prefix)&&!/\b(?:who|where|whose|that|which|partner|spouse|wife|husband)\b/.test(prefix))companies.push(m[1])
  }
  const unique=single(companies)
  return unique.length===1?unique[0]:''
 }
 const active=(v,p)=>(v?.claims?.[p]||[]).filter(c=>{
  const start=c.qualifiers?.P580?.[0]?.datavalue?.value?.time
  return c.rank!=='deprecated'&&!c.qualifiers?.P582&&(!start||start.slice(1,11)<=new Date().toISOString().slice(0,10))
 }).map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)
 const idOK=id=>/^Q[1-9]\d*$/.test(id)
 const canonical=(s,norm)=>norm(s).replace(/ /g,'')
 const single=values=>[...new Set(values.filter(Boolean))]
 function explicit(handles,org,norm){
  const v=single(handles.filter(Boolean).map(h=>String(h).replace(/^@/,'').toLowerCase()))
  if(v.length!==1||!account(v[0])||org&&canonical(v[0],norm)===orgKey(org,norm))return ''
  return v[0]
 }
 function result(name,org,headline,place,profile,handle,method,evidence,record,about){
  const xAccount={url:'https://x.com/'+handle,handle,method,source:record.url}
  return {via:'x',name,org,headline,place,url:profile,jobs:org?[headline+' - '+org]:[],
   about,text:[name,org,headline,about].join(' '),xEvidence:evidence,xRecord:record,xAccount}
 }
 async function wiki(ctx,read,norm){
  const {name,handle,org,coOwner}=ctx
  const request=params=>read('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...params,origin:'*',format:'json'}))
  const entities=async(ids,props)=>Object.values((await request({action:'wbgetentities',ids:ids.join('|'),props,languages:'en',sitefilter:'enwiki'})).entities||{})
  let ids
  if(handle){
   const input=await request({action:'query',list:'search',srnamespace:'0',srlimit:'5',srprop:'',srsearch:'haswbstatement:P2002='+handle})
   ids=(input.query?.search||[]).map(item=>item.title)
  }else{
   const input=await request({action:'wbsearchentities',search:name,language:'en',type:'item',limit:'6'})
   ids=(input.search||[]).filter(item=>norm(item.label)===norm(name)).map(item=>item.id)
  }
  ids=single(ids.filter(idOK))
  if(!ids.length)return []
  const matches=(await entities(ids,'labels|descriptions|sitelinks|claims')).flatMap(v=>{
   const person=v.labels?.en?.value||''
   if(!validName(person)||name&&norm(person)!==norm(name)||!active(v,'P31').some(q=>q.id==='Q5')||active(v,'P570').length)return []
   const linked=explicit(active(v,'P2002'),org,norm)
   if(!linked||handle&&linked!==handle.toLowerCase())return []
   return [{v,person,linked,title:v.sitelinks?.enwiki?.title,orgIds:active(v,'P108').map(c=>c.id).filter(idOK)}]
  })
  if(!matches.length||!org&&matches.length>1)return []
  const employers=org?single(matches.flatMap(m=>m.orgIds)).slice(0,16):[]
  if(org&&!employers.length)return []
  const orgs=org?(await entities(employers,'labels')).filter(v=>orgKey(v.labels?.en?.value,norm)===orgKey(org,norm)).map(v=>v.id):[]
  const hits=matches.filter(m=>!org||m.orgIds.some(i=>orgs.includes(i)))
  if(hits.length!==1)return []
  const {v,person,linked,title}=hits[0]
  if(!title){
   // A Wikidata account is a lookup key only. Require the same full name and
   // an explicit self-linked Twitter field on a separate public profile.
   if(org||coOwner)return []
   const user=await read('https://dev.to/api/users/by_username?'+new URLSearchParams({url:linked}))
   if(!user||norm(user.name)!==norm(person)||!/^[-a-z0-9_]{1,50}$/i.test(user.username)||
    user.username.toLowerCase()!==linked||explicit([user.twitter_username,ScoutSocial.xAccount(user.website_url)],'',norm)!==linked||
    account(user.twitter_username)!==linked)return []
   const headline=safeText(v.descriptions?.en?.value),about=safeText(user.summary).slice(0,400)
   if(!headline||!about)return []
   const profile='https://dev.to/'+user.username
   const record={title:person+' · DEV · @'+linked,url:profile,excerpt:person+' · @'+linked}
   const proof={title:person+' · Wikidata P2002',url:'https://www.wikidata.org/wiki/'+v.id+'#P2002',excerpt:person+' · '+headline+' · @'+linked}
   const item=result(person,'',headline,'',profile,linked,'dev',proof,record,about)
   item.personId=v.id
   if(/^https:\/\/[a-z\d.-]+\.[a-z]{2,}(?:\/|$)/i.test(user.website_url)&&!ScoutSocial.xAccount(user.website_url))
    item.homepage={url:user.website_url,source:profile}
   return [item]
  }
  const params=new URLSearchParams({action:'query',titles:title,prop:'extracts|pageprops',exintro:'1',explaintext:'1',exsentences:'5',format:'json',formatversion:'2',origin:'*'})
  const page=(await read('https://en.wikipedia.org/w/api.php?'+params)).query?.pages?.[0]
  if(!page||page.pageprops?.wikibase_item!==v.id||page.pageprops.disambiguation!==undefined)return []
  const bio=safeText(page.extract).slice(0,900)
  if(!bio||norm(page.title.replace(/ \([^)]*\)$/,''))!==norm(person)&&!norm(bio).includes(norm(person)))return []
  // A historical employer in an article cannot establish a current role.
  if(org&&!bio.split(/(?<=[.!?])\s/).some(line=>(' '+norm(line)+' ').includes(' '+norm(org)+' ')&&
   /\b(?:is|serves|leads|works)\b/i.test(line)&&!/\b(?:was|previously|left|former|retired|resigned|formerly|until|ex|past|before|joined|prior|stepped down)\b/i.test(line)))return []
  const owned=coOwner?ownership(bio,person,norm):''
  if(coOwner&&(!owned||org&&orgKey(owned,norm)!==orgKey(org,norm)))return []
  let headline=owned?'Co-owner':safeText(v.descriptions?.en?.value).replace(/\s*\(born \d+\)$/i,'')
  if(!headline||!bio.includes(' '))return []
  const software=bio.split(/(?<=[.!?])\s/).find(s=>norm(s).startsWith(norm(person)+' ')&&/\bis (?:an? )?(?:\w+ ){0,4}(?:software (?:developer|engineer)|programmer)\b/i.test(s))
  if(software&&!owned&&!/engineer|programmer|developer/i.test(headline))headline+=' · '+software.match(/software (?:developer|engineer)|programmer/i)[0]
  const url='https://www.wikidata.org/wiki/'+v.id
  const excerpt=owned?person+' · Co-owner of '+owned:bio.split(/\s+/).slice(0,24).join(' ')+(bio.split(/\s+/).length>24?'…':'')
  const evidence={title:person+' · Wikipedia',url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(page.title.replace(/ /g,'_')),excerpt}
  const record={title:person+' · Wikidata P2002',url:url+'#P2002',excerpt:person+' · @'+linked}
  return [{...result(person,owned||org||'',headline,'',url,linked,'wikidata',evidence,record,bio),personId:v.id}]
 }
 async function github(ctx,read,norm){
  const {name,handle,org}=ctx,base='https://api.github.com/'
  const login=s=>/^[a-z0-9][a-z0-9-]{0,38}$/i.test(s)&&!/-bot$/i.test(s)
  // A handle provided by the user is a lookup key only. Require a literal
  // X link on the resulting public profile before accepting any association.
  const q=name?'"'+name+'" in:fullname type:user':handle+' in:login type:user'
  const found=await read(base+'search/users?'+new URLSearchParams({q,per_page:'4'}))
  const ids=single((found.items||[]).filter(r=>r.type==='User'&&login(r.login)&&
   (name||r.login.toLowerCase()===handle.toLowerCase())&&r.html_url==='https://github.com/'+r.login).map(r=>r.login)).slice(0,3)
  const profiles=await Promise.all(ids.map(id=>read(base+'users/'+id)))
  const matches=profiles.filter((p,i)=>p.type==='User'&&p.login===ids[i]&&p.html_url==='https://github.com/'+p.login&&
    validName(p.name||'')&&(!name||norm(p.name)===norm(name))&&(!org||orgKey(p.company,norm)===orgKey(org,norm)))
  if(matches.length!==1)return []
  const user=matches[0],root=base+'users/'+user.login
  const company=tidy(user.company).replace(/^@/,'')
  const affiliation=/^[\p{L}\d .&+-]{2,60}$/u.test(company)?company:''
  if(org&&!affiliation)return []
  const links=[user.twitter_username,ScoutSocial.xAccount(user.blog)]
  if(!links.some(Boolean)){
   const accounts=await read(root+'/social_accounts')
   links.push(...accounts.map(a=>ScoutSocial.xAccount(a.url)))
  }
  const h=explicit(links,affiliation,norm)
  if(!h||handle&&h!==handle.toLowerCase())return []
  if(ctx.coOwner){
   // Used only to corroborate a separately established company relationship.
   return affiliation?[{name:user.name,org:affiliation,url:user.html_url,xAccount:{handle:h,method:'github',source:user.html_url,url:'https://x.com/'+h}}]:[]
  }
  const repos=await read(root+'/repos?type=owner&sort=pushed&per_page=30')
  const repo=repos.find(r=>r.owner?.id===user.id&&r.owner?.login===user.login&&r.fork===false&&!r.archived&&!r.private&&!r.disabled&&
    /^[a-z\d._-]{1,100}$/i.test(r.name)&&!/^\.{1,2}$/.test(r.name)&&r.html_url===user.html_url+'/'+r.name&&r.name!==user.login)
  if(!repo)return []
  const commits=await read(base+'repos/'+user.login+'/'+repo.name+'/commits?author='+user.login+'&per_page=1')
  const commit=commits[0]
  if(!commit||commit.author?.id!==user.id||!/^[0-9a-f]{40}$/.test(commit.sha)||commit.html_url!==repo.html_url+'/commit/'+commit.sha)return []
  const work='GitHub contributor · '+user.login+'/'+repo.name
  const excerpt=user.name+' · '+user.login+'/'+repo.name+' · '+commit.sha.slice(0,8)
  const evidence={title:repo.name+' · GitHub commit',url:commit.html_url,excerpt}
  const record={title:user.name+' · GitHub',url:user.html_url,excerpt:user.name+' · @'+h}
  const item=result(user.name,affiliation,work,safeText(user.location).slice(0,90),user.html_url,h,'github',evidence,record,
   [safeText(user.bio),work,safeText(repo.description).slice(0,200)].join(' '))
  item.website=user.blog
  item.github={url:user.html_url,login:user.login,source:user.html_url}
  return [item]
 }
 async function search({get,norm,tool,signal,b},brief){
  const {name='',handle='',org=''}=brief.ctx
  const coOwner=brief.ctx.coOwner||ownershipQuery(b?.topic||brief.ctx.topic)
  if(!name&&!handle||name&&!validName(name)||handle&&!account(handle))return []
  const deadline=Date.now()+16000
  async function read(url){
   const gh=url.startsWith('https://api.github.com/')
   if(gh&&Date.now()<githubPausedUntil)throw Error('429')
   for(let attempt=0;attempt<2;attempt++){
    const ms=deadline-Date.now()
    if(ms<=0)throw Error('timeout')
    try{
     const r=await (await get(url,{},Math.min(ms,7500))).json()
     if(r.error)throw Error(r.error.code)
     return r
    }catch(e){
     if(gh&&/^(?:403|429|API rate limit exceeded)/i.test(e.message)){
      githubPausedUntil=Date.now()+120000
      throw Error('429')
     }
     // Retry a transport failure once. Service rejections, timeouts and
     // cancelled searches never trigger another request.
     if(attempt||signal?.aborted||!/failed to fetch|load failed|networkerror|connection reset|ECONNRESET|Recv failure/i.test(e.message))throw e
    }
   }
  }
  const [wd,gh]=await Promise.all([
   tool('x','Wikidata · P2002',()=>wiki({name,handle,org,coOwner},read,norm),[]),
   tool('x','GitHub · X',()=>github({name,handle,org,coOwner},read,norm),[])
  ])
  // A public account may expose only a pseudonym. Keep that as an
  // unconfirmed lead and never turn it into a person's name or a draft.
  if(!wd.length&&!gh.length&&!coOwner&&!name&&!org&&handle){
   const handleKey=handle.toLowerCase()
   const notes=await tool('x','DEV · public X reference',async()=>{
    const dev=await read('https://dev.to/api/users/by_username?'+new URLSearchParams({url:handleKey}))
    if(dev?.username?.toLowerCase()!==handleKey||account(dev.twitter_username)!==handleKey||
       explicit([dev.twitter_username,ScoutSocial.xAccount(dev.website_url)],'',norm)!==handleKey)return []
    const text=safeText(dev.summary).replace(/\(\s*\)?$/,'').trim().slice(0,180)
    if(!text)return []
    return [{url:'https://dev.to/'+handleKey,text,handle:handleKey}]
   },[])
   if(notes.length)brief.ctx.publicNote=notes[0]
  }
  if(coOwner&&!wd.length)return []
  if(wd.length&&gh.length){
   if(wd[0].xAccount.handle!==gh[0].xAccount.handle||norm(wd[0].name)!==norm(gh[0].name))return []
   if(coOwner){
    if(orgKey(wd[0].org,norm)!==orgKey(gh[0].org,norm))return []
    return [{...wd[0],url:gh[0].url,xAccount:gh[0].xAccount}]
   }
   return brief.features?.(gh[0].text).length>brief.features?.(wd[0].text).length?gh:wd
  }
  return wd.length?wd:gh
 }
 // Resolve only an identifier already tied to this person, never a name-only hit.
 async function resolve({tool,get,norm,valid},rows){
  for(const x of rows){
   if(x.website&&x.github&&valid(x.website)&&!ScoutSocial.xAccount(x.website)&&
    !/(^|\.)(?:github|twitter|x|linkedin)\.com$/.test(new URL(x.website).hostname)){
    x.homepage={url:valid(x.website),source:x.github.source}
   }
  }
  const pairs=rows.map(x=>[x,x.personId||x.attribution?.records.find(v=>/^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/.test(v.url))?.url.split('/').pop()])
   .filter(([,id])=>/^Q[1-9]\d*$/.test(id))
  if(!pairs.length)return
  await tool('contact','Wikidata · public links',async()=>{
   const params=new URLSearchParams({action:'wbgetentities',ids:pairs.map(([,id])=>id).join('|'),props:'labels|claims',languages:'en',format:'json',origin:'*'})
   const data=await (await get('https://www.wikidata.org/w/api.php?'+params,{},5000)).json()
   const linked=[]
   for(const [x,id] of pairs){
    const v=data.entities?.[id]
    if(!v||norm(v.labels?.en?.value)!==norm(x.name)||!active(v,'P31').some(q=>q.id==='Q5'))continue
    const source='https://www.wikidata.org/wiki/'+id
    const handles=[...new Set(active(v,'P2002').map(account).filter(Boolean))]
    const sites=[...new Set(active(v,'P856').map(valid).filter(Boolean))]
    if(x.social&&handles.some(h=>h.toLowerCase()!==x.social.handle.toLowerCase())){
     x.social=null
     x.accountConflict=true
    }else if(handles.length===1&&!x.social)x.social={handle:handles[0],url:'https://x.com/'+handles[0],source:source+'#P2002',method:'wikidata'}
    if(sites.length===1)x.homepage={url:sites[0],source:source+'#P856'}
    if(x.social||x.homepage)linked.push(id)
   }
   return linked
  },[])
 }
 // For requests that explicitly require a personal-site confirmation the
 // directory is only a lead. Never contact arbitrary websites from the browser.
 async function confirmSites(o,rows){
  const linked=rows.filter(x=>x.homepage?.url&&x.social?.handle)
  if(!linked.length)return
  const pages=await o.exa('contact','',null,linked.map(v=>v.homepage.url).slice(0,3))
  for(const x of linked){
   const u=new URL(x.homepage.url)
   const proof=pages.find(p=>{
    if(!o.valid(p.url))return false
    const ref=new URL(p.url)
    if(ref.hostname.replace(/^www\./,'')!==u.hostname.replace(/^www\./,'')||ref.pathname.replace(/\/$/,'')!==u.pathname.replace(/\/$/,''))return false
    const names=' '+o.norm(p.title+' '+p.text)+' '
    if(!names.includes(' '+o.norm(x.name)+' '))return false
    const urls=[...p.text.matchAll(/https:\/\/(?:www\.)?(?:twitter|x)\.com\/([a-z\d_]{1,15})\/?(?=[\s?#)\]]|$)/gi)]
    const accounts=[...new Set(urls.map(m=>m[1].toLowerCase()))]
    return accounts.length===1&&accounts[0]===x.social.handle.toLowerCase()
   })
   if(proof){
    x.websiteProof=proof.url
    x.evidence.push({title:x.name+' · @'+x.social.handle,url:proof.url})
   }
  }
 }
 return {search,intent,resolve,confirmSites}
})()
