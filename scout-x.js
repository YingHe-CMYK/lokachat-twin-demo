// Public account references only. An X handle is never inferred from a name,
// GitHub login, title, or search rank. No requests are made to X itself.
const ScoutX=(()=>{
 let githubPausedUntil=0
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const safeText=s=>tidy(s).replace(/https?:\/\/\S+|\S+@\S+\.\S+/ig,'').trim()
 const validName=s=>s.length<80&&ScoutSocial.full(s)&&!/[\p{L}]{2,}\. (?:Who|What|Where|How|Please|Can|Include|Send|Show|Give|Share|Add)\b/u.test(s)&&!/^(?:Find|Show|Search|Who|What|Please|Twitter|Help|Tell|Which|Where|Get|Identify|Locate|Public|Looking|Official|Open|Check|Verify|LinkedIn|GitHub|Investor|Real|Send|Give) /i.test(s)&&
  !/\b(?:AI|LLM|API|SDK|VC|CEO|CTO|Software|Developer|Research|Researcher|Engineering|Engineer|Account|Profile)\b/.test(s)
 const account=s=>typeof s==='string'&&/^[a-z\d_]{1,15}$/i.test(s)&&ScoutSocial.xAccount('https://x.com/'+s)&&!/^(?:team_|support|careers|helpdesk|official_)|(?:support|careers|helpdesk)$/i.test(s)?s.toLowerCase():''
 const orgKey=(s,norm)=>norm(s).replace(/(?: (?:inc|llc|ltd|limited|corp|corporation|gmbh|plc|co))+$/,'').replace(/ /g,'')
 // A referenced work can precede a pronoun ("follow her on X"). Only
 // treat explicit authorship as a name cue, not a name in a quoted title.
 function writers(s){
  const text=s.replace(/“[^”]*”|"[^"]*"|《[^》]*》|「[^」]*」/g,' ')
  const people=[]
  for(const m of text.matchAll(/(?:^|[\s，,:：\u3400-\u9fff])(\p{Lu}[\p{L}'’-]+(?: (?:(?:de|van|von|da|del|der) )?\p{Lu}(?:\.|[\p{L}'’-]+)){1,3})(?=['’]s\s+(?:(?:new|latest|recent|famous|classic|original|popular|published)\s+){0,2}(?:essay|article|post|newsletter|book|blog|writing|column|paper)s?\b|\s+(?:wrote|authored|published)\b|\s*(?:写的|撰写的|的)(?:那篇|那本|这篇|一本|一篇|最新)?(?:文章|随笔|专栏|博客|书|论文|著作))/gu))people.push(m[1])
  for(const m of text.matchAll(/(?:\b(?:essay|article|book|post|newsletter|paper|blog|column)\s+(?:written\s+)?by\s+|(?:作者|作家|撰稿人)\s*)(\p{Lu}[\p{L}'’-]+(?: (?:(?:de|van|von|da|del|der) )?\p{Lu}(?:\.|[\p{L}'’-]+)){1,3})(?=$|[.,，。?!\u3400-\u9fff]|\s+(?:and|on|who|from|about)\b)/gu))people.push(m[1])
  return single(people.map(v=>v.replace(/^(?:Author|Writer|Professor|Dr|Read|Essayist) /,'')).filter(validName))
 }
 // A requested route can belong to the person we have yet to identify.
 // Do not mistake where someone heard about a problem for a requirement.
 function asksForAccount(s){
  const required=typeof ScoutIntent!=='undefined'&&ScoutIntent.requiredText?ScoutIntent.requiredText(s):s
  // Keep a short optional qualifier attached across an adjacent comma.
  const text=required.replace(/(if possible|if available|如果可以|方便的话|可能的话)\s*[,，]/ig,'$1 ')
   .replace(/[,，]\s*(?=if possible|if available|(?:但)?没有也|有的话|可选)/ig,' ')
  return text.split(/[.!?。！？,，;；]/).some(part=>{
   if(/\b(?:optional(?:ly)?|preferably|ideally|unnecessary|not|without|no need|if possible|if available|don['’]t|or (?:an? )?(?:email|linkedin))\b|最好|可能的话|如果有|如果可以|方便的话|没有也|有的话|可选|不(?:需要|必|用|要|想)|无须|无需|或(?:者)?(?:领英|邮件|邮箱)/i.test(part))return false
   // “Include their X” is a contact requirement. Anchor it to the end of
   // the clause so a product that manages X posts or ads stays a work query.
   const clause=part.trim()
   if(/\b(?:include|give me|add|want|need|send me|provide|show me|what['’]s|what is|share|link me to) (?:(?:a )?link to |their name and )?(?:their|his|her|the (?:co-?)?founder['’]s) (?:(?:own|personal|public) )?(?:X|Twitter)(?: (?:link|url))?(?: please)?$/i.test(clause)||
      /\b(?:only if they have|must have) (?:a )?personal (?:X|Twitter)$/i.test(clause))return true
   if(!/\b(?:already|used to|currently|still|regularly)\b/i.test(clause)&&
      /\b(?:reach|follow|message|contact|dm) (?:them|her|him|the (?:co-?)?founder) (?:on|via|through) (?:X|Twitter)$/i.test(clause))return true
   const zh=clause.replace(/\s+/g,'')
   if(/(?:附上?|带上|给我|需要|想要|要|提供|发我|给出)(?:这位|那个)?(?:他|她|TA|创始人|作者|负责人|开发者|创业者)(?:本人)?的?(?:个人)?(?:X|推特|Twitter)(?:链接|主页|账号)?$|(?:他|她|TA|创始人|负责人)的?(?:X|推特|Twitter)(?:在哪[里儿]?|是什么|给我)$|(?:想|需要|能|可以|希望|要)在(?:X|推特|Twitter)上?(?:关注|私信|联系|联络)(?:到|一下)?(?:他|她|TA|创始人|负责人)(?:本人)?$/i.test(zh))return true
   return /(?:['’]s|their|her|his|with|must have|need|provide|include|share|give me) (?:(?:their|his|her|an?|own|personal|verified|public) ){0,3}(?:twitter|x) (?:accounts?|handles?|profiles?|usernames?)\b|\b(?:developers?|founders?|creators?|authors?|engineers?|researchers?|investors?|someone|people|experts?|designers?|operators?|builders?) (?:active )?on (?:Twitter|X)\b|(?:本人|个人|自己|创始人|作者|开发者|研究员|工程师|投资人|他|她)的?\s*(?:推特|Twitter|X)\s*(?:账号|帐号|主页|账户|链接)|(?:找|位|名|个|推荐)\s*在\s*(?:推特|Twitter|X)\s*上(?:发|分|写|活跃)/i.test(part)
  })
 }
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
  // A professional lookup may ask for city or role ahead of the account.
  if(social&&!targets.length&&/(?:\b(?:city|role|location|work|occupation|job|based|verify|employer)\b|职务|职位|职业|城市|工作|所在地|核实|核验)/i.test(raw)){
   for(const m of clean.matchAll(/(?:^|[\s,，:：\u3400-\u9fff(“"])(\p{Lu}[\p{Ll}][\p{L}'’-]*(?: (?:(?:de|van|von) )?\p{Lu}(?:\.|[\p{Ll}][\p{L}'’-]*)){1,3})(?=\s*(?:['’]s\b|[,，?？.。\u3400-\u9fff])|\s+(?:list|work|live|use|currently|based|and|is|do|share|say|have)\b)/gu)){
    const n=m[1].replace(/['’]s$/,'')
    if(validName(n)&&!/\b(?:Role|Job|City|Name|Location|Account|Profile|Source|San|New|Current|Check|Find|Official|Public|Twitter|Real)\b/.test(n))targets.push(n)
   }
  }
  if(social&&!targets.length){
   const narrative=clean.replace(/“[^”]*”|"[^"]*"|《[^》]*》|「[^」]*」/g,' ')
   for(const m of narrative.matchAll(/(?:\b(?:follow|following|contact|reach|look up|read about|interviewed|heard from|came across|listened to)\s+|(?:想关注|联系一下|想联系|想找|请核查|听过|采访了)\s*)(\p{Lu}[\p{L}'’-]+(?: (?:(?:de|van|von|da|del|der) )?\p{Lu}(?:\.|[\p{L}'’-]+)){1,3})(?=$|[。！？,，?!.;；]|\s+(?:and|via|online|on|but|who|from)\b)/gu)){
    if(validName(m[1]))targets.push(m[1])
   }
  }
  if(social&&!targets.length){
   for(const m of clean.matchAll(/[\u3400-\u9fff]{2,}[（(]\s*(\p{Lu}[\p{L}'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}'’-]+){1,3})\s*[）)]/gu)){
    if(validName(m[1]))targets.push(m[1])
   }
  }
  const authors=social?writers(raw):[]
  if(!targets.length)targets.push(...authors)
  const distinct=single(targets)
  const person=distinct.length===1?distinct[0]:distinct.length?'':clean.match(/(?:^|[\u3400-\u9fff：:，,]\s*|(?:for|of|is|called|at|to|on)\s+)(\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3})(?=\s*(?:$|[\u3400-\u9fff?？,，。！!:：@.]|['’]s\b|\bon\b|\bat\b|\bfrom\b|\bX\b|\bTwitter\b))/u)?.[1]?.replace(/['’]s$/,'').replace(/ Twitter$/,'').replace(/\.$/,'')
  const name=person&&validName(person)&&(social||raw===person)?person:''
  return {name,handle,requireX:!!handle||social&&(!!name||asksForAccount(raw)),coOwner:ownershipQuery(raw),writer:!!name&&authors.includes(name)}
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
 // Compare the full URL (including the path), not just a shared hosting domain.
 function site(value){
  try{
   const u=new URL(value)
   if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port||u.search||u.hash||
    !/^[a-z\d.-]+\.[a-z]{2,}$/i.test(u.hostname)||/(^|\.)(?:github\.com|dev\.to|twitter\.com|x\.com|linkedin\.com)$/.test(u.hostname))return ''
   u.protocol='https:'
   return u.href
  }catch{return ''}
 }
 const siteKey=s=>s.replace(/^https:\/\/www\./,'https://').replace(/\/$/,'')
 async function wiki(ctx,read,norm){
  const {name,handle,org,coOwner}=ctx
  const request=params=>read('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...params,origin:'*',format:'json'}))
  const entities=async(ids,props)=>Object.values((await request({action:'wbgetentities',ids:ids.join('|'),props,languages:'en',sitefilter:'enwiki'})).entities||{})
  let ids
  if(handle&&!name){
   const input=await request({action:'query',list:'search',srnamespace:'0',srlimit:'5',srprop:'',srsearch:'haswbstatement:P2002='+handle})
   ids=(input.query?.search||[]).map(item=>item.title)
  }else{
   const input=await request({action:'wbsearchentities',search:name,language:'en',type:'item',limit:'6'})
   ids=(input.search||[]).filter(item=>norm(item.label)===norm(name)).map(item=>item.id)
  }
  ids=single(ids.filter(idOK))
  if(!ids.length)return []
  const matches=(await entities(ids,'labels|aliases|descriptions|sitelinks|claims')).flatMap(v=>{
   const person=v.labels?.en?.value||''
   // A company account is not a founder's public profile. Do not let a
   // second directory override an explicit organization or deceased owner.
   if(handle&&ids.includes(v.id)&&active(v,'P2002').some(h=>account(h)===account(handle))){
    if(active(v,'P570').length||active(v,'P31').length&&!active(v,'P31').some(q=>q.id==='Q5'))ctx.conflict=true
    if(active(v,'P31').some(q=>q.id==='Q5')&&validName(person))ctx.holders.add(norm(person))
   }
   if(!validName(person)||name&&norm(person)!==norm(name)||!active(v,'P31').some(q=>q.id==='Q5')||active(v,'P570').length)return []
   const handles=active(v,'P2002')
   const linked=explicit(handles,org,norm)
   // An asserted username cannot override conflicting current statements,
   // even if a different professional directory reports the supplied name.
   if(name&&handles.length&&(!linked||handle&&linked!==handle.toLowerCase()))ctx.conflict=true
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
  if(!idOK(v.id)||!ids.includes(v.id)||ctx.writer&&!title)return []
  if(!title){
   // DEV must explicitly bind X. A pseudonymous byline additionally needs
   // a matching alias, a separate GitHub identity and the exact same site.
   if(org||coOwner)return []
   const user=await read('https://dev.to/api/users/by_username?'+new URLSearchParams({url:linked}))
   if(!user||!/^[-a-z0-9_]{1,50}$/i.test(user.username)||user.username.toLowerCase()!==linked||
     explicit([user.twitter_username,ScoutSocial.xAccount(user.website_url)],'',norm)!==linked||
     account(user.twitter_username)!==linked)return []
   const gh=String(user.github_username||'').toLowerCase()
   const githubIds=single(active(v,'P2037').map(h=>String(h).toLowerCase()))
   const sameGithub=/^[a-z0-9][a-z0-9-]{0,38}$/.test(gh)&&githubIds.length===1&&githubIds[0]===gh
   const home=site(user.website_url),sites=single(active(v,'P856').map(site).filter(Boolean).map(siteKey))
   const sameSite=home&&sites.length===1&&sites[0]===siteKey(home)
   if(gh&&githubIds.length&&!sameGithub||home&&sites.length&&!sameSite)return []
   const alias=norm(user.name)!==norm(person)
   if(alias&&(!sameSite||!sameGithub||account(user.name)!==linked||
    !v.aliases?.en?.some(a=>account(a.value)===linked)))return []
   const headline=safeText(v.descriptions?.en?.value),about=safeText(user.summary).slice(0,400)
   if(!headline||!about)return []
   const profile='https://dev.to/'+user.username,entity='https://www.wikidata.org/wiki/'+v.id
   const place=alias?'':safeText(user.location).slice(0,90)
   const links=['@'+linked,sameGithub&&'GitHub @'+gh,sameSite&&new URL(home).hostname].filter(Boolean).join(' · ')
   const record={title:user.name+' · DEV · @'+linked,url:profile,excerpt:[user.name,links,place].filter(Boolean).join(' · ')}
   const proof={title:person+' · Wikidata P2002',url:entity+'#P2002',excerpt:person+' · '+headline+' · '+links}
   const item=result(person,'',headline,place,profile,linked,'dev',proof,record,about)
   item.personId=v.id
   item.developerProof=profile
   item.publicNameOnly=alias
   item.xRecords=[]
   if(sameGithub){
    item.github={url:'https://github.com/'+gh,login:gh,source:entity+'#P2037'}
    item.xRecords.push({title:person+' · GitHub @'+gh,url:entity+'#P2037'})
   }
   if(home)item.homepage={url:home,source:profile}
   if(sameSite)item.xRecords.push({title:person+' · '+new URL(home).hostname,url:entity+'#P856'})
   return [item]
  }
  const params=new URLSearchParams({action:'query',titles:title,prop:'extracts|pageprops',exintro:'1',explaintext:'1',exsentences:'5',format:'json',formatversion:'2',origin:'*'})
  const page=(await read('https://en.wikipedia.org/w/api.php?'+params)).query?.pages?.[0]
  if(!page||page.pageprops?.wikibase_item!==v.id||page.pageprops.disambiguation!==undefined)return []
  const bio=safeText(page.extract).slice(0,900)
  if(!bio||norm(page.title.replace(/ \([^)]*\)$/,''))!==norm(person)&&!norm(bio).includes(norm(person)))return []
  if(ctx.writer&&!/\b(?:author|writer|essayist|journalist|novelist|columnist|blogger|writes|wrote|authored|essays?)\b/i.test((v.descriptions?.en?.value||'')+' '+bio))return []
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
  const matches=profiles.filter((p,i)=>p.type==='User'&&!p.suspended_at&&Number.isSafeInteger(p.id)&&p.id>0&&p.login===ids[i]&&p.html_url==='https://github.com/'+p.login&&
    validName(p.name||'')&&(!name||norm(p.name)===norm(name))&&(!org||orgKey(p.company,norm)===orgKey(org,norm)))
  if(matches.length!==1)return []
  const user=matches[0],root=base+'users/'+user.login
  const company=tidy(user.company).replace(/^@/,'')
  const affiliation=/^[\p{L}\d .&+-]{2,60}$/u.test(company)?company:''
  if(org&&!affiliation)return []
  const links=[user.twitter_username,ScoutSocial.xAccount(user.blog)]
  if(!links.some(Boolean)){
   const accounts=await read(root+'/social_accounts')
   links.push(...accounts.filter(a=>/^(?:x|twitter|generic)$/i.test(a?.provider||'')).map(a=>ScoutSocial.xAccount(a.url)))
  }
  const h=explicit(links,affiliation,norm)
  if(!h||handle&&h!==handle.toLowerCase())return []
  if(ctx.coOwner){
   // Used only to corroborate a separately established company relationship.
   return affiliation?[{name:user.name,org:affiliation,url:user.html_url,developerProof:user.html_url,xAccount:{handle:h,method:'github',source:user.html_url,url:'https://x.com/'+h}}]:[]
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
  item.developerProof=user.html_url
  item.website=user.blog
  item.github={url:user.html_url,login:user.login,source:user.html_url}
  return [item]
 }
 const link=v=>typeof v==='string'?v.trim().replace(/^http:\/\//i,'https://'):''
 const social=v=>ScoutSocial.xAccount(link(v)).toLowerCase()
 const profile=f=>PeopleScout.profileURL(link(f.linkedin_url)).toLowerCase()
 // A handle or an already credited founder can point to a public roster.
 // In either direction, require one exact website, project, person and profile.
 async function roster({host,name,org:employer,source:credit,li,h},read,norm){
  const entries=(await read('scout-projects.json?v=projects2')).items.filter(r=>r[3]===host)
  if(entries.length!==1)return []
  const [id,batch,slug]=entries[0]
  if(!Number.isSafeInteger(id)||!/^[a-z]+-\d{4}$/.test(batch)||!/^[a-z0-9-]{1,149}$/.test(slug))return []
  const source='https://www.ycombinator.com/companies/'+slug
  if(credit&&credit!==source)return []
  const url='https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json'
  const p=await read(url),org=safeText(p.name)
  let site
  try{site=new URL(link(p.website))}catch{return []}
  if(p.id!==id||p.slug!==slug||p.url!==source||!['Active','Public'].includes(p.status)||!org||
    site.protocol!=='https:'||site.hostname.replace(/^www\./,'')!==host||site.username||site.password||site.port||
    employer&&orgKey(org,norm)!==orgKey(employer,norm)||!Array.isArray(p.founders))return []
  const fields=f=>[f.x_url,f.twitter_url].filter(v=>v!=null&&v!=='').map(social)
  const people=p.founders.filter(f=>f&&norm(f.full_name)===norm(name))
  if(people.length!==1)return []
  const f=people[0],role=safeText(f.title),handles=fields(f)
  h=h||account(handles[0])
  li=li||profile(f)
  if(!h||!li||f.is_active!==true||profile(f)!==li||!handles.includes(h)||handles.some(v=>v!==h)||
    !/\b(?:co[- ]?)?founder\b/i.test(role)||/\b(?:past|former|previous|ex|advisor|investor|retired)\b/i.test(role)||
    ScoutCatalog.brandAccount(h,org,site.href,source,norm,name)||
    [p.x_url,p.twitter_url].some(v=>social(v)===h||account(tidy(v).replace(/^@/,''))===h)||
    p.founders.some(v=>v&&v!==f&&(profile(v)===li||fields(v).includes(h))))return []
  const occupation=role+' - '+org,summary=name+' · '+occupation+' · @'+h
  const catalog={kind:'yc',summary,site:site.href,source,
   social:{handle:h,url:'https://x.com/'+h,method:'catalog',source}}
  return [{name,org,via:'catalog',catalog,url:PeopleScout.profileURL(link(f.linkedin_url)),occupation,
   headline:occupation,jobs:[occupation],place:'',about:'',text:summary}]
 }
 // For a reverse lookup, use the snapshot only as a pointer. Both public
 // records must bind the exact same person, profile and handle.
 async function founder(ctx,read,norm){
  const h=account(ctx.handle)
  const profiles=Object.entries(await read('profiles.json'))
  const hits=profiles.filter(([,v])=>social(v?.twitter_url)===h)
  if(hits.length!==1)return []
  const [key,ref]=hits[0],[host,name]=key.split('|'),li=profile(ref)
  if(!host||!validName(name||'')||!li||ctx.name&&norm(name)!==norm(ctx.name)||
    profiles.some(([k,v])=>k!==key&&v?.twitter_url&&profile(v)===li))return []
  return roster({host,name,org:ctx.org,li,h},read,norm)
 }
 // A directly named author need not discuss every post topic in a profile.
 // Add contribution evidence only after identity is established separately.
 // The later contact pass checks the account again, reusing the read-back.
 async function withPost(o,brief,rows){
  const c=brief.ctx
  if(rows.length!==1||!c.requireOriginalPost||!c.name&&!c.handle||c.org||c.role||c.region||
     c.workIntent||c.investment||c.business||brief.taskOK(rows[0].text))return rows
  const x=rows[0]
  if(!x.xEvidence?.url||!x.xRecord?.url||x.xEvidence.url===x.xRecord.url||!x.xAccount)return rows
  const records=[x.xEvidence,x.xRecord,...(x.xRecords||[])]
  const posts=await ScoutPosts.verify(o,brief,{...x,confirmed:true,social:x.xAccount},records)
  if(!posts.length)return rows
  return [{...x,xEvidence:posts[0],xRecords:[x.xEvidence,...(x.xRecords||[]),...posts.slice(1)],
   text:[x.text,...posts.map(p=>p.excerpt)].join(' ')}]
 }
 async function search(o,brief){
  const {get,norm,tool,signal,b}=o
  const {name='',handle='',org=''}=brief.ctx
  const writer=brief.ctx.writer||brief.ctx.requireX&&writers(b?.topic||brief.ctx.topic||'').some(n=>norm(n)===norm(name))
  const coOwner=brief.ctx.coOwner||ownershipQuery(b?.topic||brief.ctx.topic)
  if(!name&&!handle||name&&!validName(name)||handle&&!account(handle))return []
  const deadline=Date.now()+16000
  async function fetchRecord(url){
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
  const cache=new Map()
  const read=url=>{
   if(!cache.has(url))cache.set(url,fetchRecord(url))
   return cache.get(url)
  }
  const lookup={name,handle,org,coOwner,writer,holders:new Set()}
  const c=brief.ctx
  const direct=handle&&!writer&&!coOwner&&!c.route&&!c.foundedYear&&!c.requireOriginalPost&&!c.requireDemoPost&&
   !/(?:\b(?:tweets?|posted|posts?|reposts?|retweets?)\b|发帖|原帖|推文|转推)/i.test(b?.topic||'')&&
   single([...(b?.topic||'').matchAll(/@([a-z0-9_]{1,15})\b/ig)].map(m=>m[1].toLowerCase())).length<2&&
   !c.requireGitHub&&!c.region&&!c.dimensions?.length&&(!c.role||/^(?:founder|ceo|cto)$/.test(c.role))&&
   typeof ScoutCatalog!=='undefined'&&ScoutCatalog.brandAccount&&typeof PeopleScout!=='undefined'
  const [wd,gh,yc]=await Promise.all([
   tool('x','Wikidata · P2002',()=>wiki(lookup,read,norm),[]),
   tool('x','GitHub · X',()=>github({name,handle,org,coOwner},read,norm),[]),
   direct?tool('x','YC · founder profile',()=>founder(lookup,read,norm),[]):[]
  ])
  if(lookup.conflict)return []
  if(yc.length){
   if([...lookup.holders,...wd.map(x=>norm(x.name)),...gh.map(x=>norm(x.name))].some(n=>n!==norm(yc[0].name)))return []
   if(!wd.length&&!gh.length||c.role==='founder')return yc
  }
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
  if((coOwner||writer)&&!wd.length)return []
  if(wd.length&&gh.length){
   if(wd[0].xAccount.handle!==gh[0].xAccount.handle||norm(wd[0].name)!==norm(gh[0].name))return []
   if(coOwner){
    if(orgKey(wd[0].org,norm)!==orgKey(gh[0].org,norm))return []
    return [{...wd[0],url:gh[0].url,xAccount:gh[0].xAccount,developerProof:gh[0].developerProof}]
   }
   const a=wd[0],g=gh[0]
   if(a.github&&a.github.login.toLowerCase()!==g.github.login.toLowerCase())return []
   const chosen=brief.features?.(g.text).length>brief.features?.(a.text).length?g:a
   const place=a.place&&g.place&&norm(a.place).split(' ')[0]!==norm(g.place).split(' ')[0]?'':g.place||a.place
   return withPost(o,brief,[{...chosen,place,github:g.github,website:g.website,personId:a.personId,homepage:a.homepage,
    developerProof:g.developerProof,xRecords:[...(a.xRecords||[]),...(chosen===a?[g.xEvidence,g.xRecord]:[a.xEvidence,a.xRecord])]}])
  }
  return withPost(o,brief,wd.length?wd:gh)
 }
 // Resolve only an identifier already tied to this person, never a name-only hit.
 async function resolve(o,rows){
  await Promise.all([identifiers(o,rows),founderAccounts(o,rows)])
 }
 // Only enrich an existing work match. A company link, a different founder
 // on the team or an X spelling similar to the name is never a contact.
 async function founderAccounts(o,rows){
  if(o.signal?.aborted||typeof ScoutCatalog==='undefined'||!ScoutCatalog.brandAccount||typeof PeopleScout==='undefined')return
  const missing=x=>x.confirmed&&x.supported&&!x.accountConflict&&!x.conflict&&!x.linkedinConflict&&
   !x.social&&!x.xAccount&&!x.catalog?.social&&!x.personId&&x.proof?.url&&validName(x.name||'')&&x.org
  const pending=rows.filter(missing).flatMap(x=>{
   const c=x.catalog
   if(!c||!o.valid(c.site)||!o.valid(c.source)||!(/\b(?:co[- ]?)?founder\b/i.test(x.occupation)))return []
   const host=new URL(c.site).hostname.replace(/^www\./,'')
   const roleHost=new URL(c.source).hostname.replace(/^www\./,'')
   const source=roleHost==='ycombinator.com'?c.source:''
   if(c.kind==='documentation'){
    if(typeof ScoutWorkLibrary==='undefined'||!ScoutWorkLibrary.credited(x)||!source&&roleHost!==host)return []
   }else if(!['exchange','snapshot'].includes(c.kind)||!source||!PeopleScout.profileURL(x.url))return []
   const links=single([x.url,x.li,...(x.also||[])].map(v=>PeopleScout.profileURL(v).toLowerCase()))
   return links.length>1?[]:[{x,query:{host,source,name:x.name,org:x.org,li:links[0]}}]
  }).slice(0,4)
  if(!pending.length)return
  const end=Date.now()+4200,cache=new Map()
  const read=url=>{
   const left=end-Date.now()
   if(left<100||o.signal?.aborted)throw Error('timeout')
   if(!cache.has(url))cache.set(url,url==='scout-projects.json?v=projects2'&&typeof ScoutDiscovery!=='undefined'&&ScoutDiscovery.corpus?
    ScoutDiscovery.corpus({get:u=>o.get(u,{redirect:'error'},left)}):o.get(url,{redirect:'error'},left).then(r=>r.json()))
   return cache.get(url)
  }
  const results=await Promise.all(pending.map(({query})=>o.tool('contact','YC · '+query.org,()=>roster(query,read,o.norm),[])))
  if(o.signal?.aborted)return
  for(const [i,{x}] of pending.entries()){
   const ref=results[i][0],s=ref?.catalog.social
   if(!s||!missing(x))continue
   if(results.some(([r])=>r&&r!==ref&&(r.catalog.social.handle===s.handle||r.url.toLowerCase()===ref.url.toLowerCase()))||
    rows.some(y=>y!==x&&y.social?.handle?.toLowerCase()===s.handle)){
    x.accountConflict=true
    continue
   }
   x.social=s
   x.evidence??=[]
   if(!x.evidence.some(v=>v.url===s.source))x.evidence.push({title:x.name+' · X @'+s.handle,url:s.source})
  }
 }
 async function identifiers({tool,get,norm,valid},rows){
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
    if(!v||v.id!==id||norm(v.labels?.en?.value)!==norm(x.name)||!active(v,'P31').some(q=>q.id==='Q5')||
       x.conflict||x.accountConflict)continue
    if(active(v,'P570').length){
     x.social=null
     x.accountConflict=true
     continue
    }
    const source='https://www.wikidata.org/wiki/'+id
    const handles=active(v,'P2002'),handle=explicit(handles,x.org,norm)
    const sites=[...new Set(active(v,'P856').map(valid).filter(Boolean))]
    if(handles.length&&(!handle||x.social&&handle!==x.social.handle?.toLowerCase())){
     x.social=null
     x.accountConflict=true
    }else if(handle&&!x.social)x.social={handle,url:'https://x.com/'+handle,source:source+'#P2002',method:'wikidata'}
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
    const accounts=ScoutSocial.profileHandles(p.text||'')
    return accounts.length===1&&accounts[0]===x.social.handle.toLowerCase()
   })
   if(proof){
    x.websiteProof=proof.url
    x.evidence.push({title:x.name+' · @'+x.social.handle,url:proof.url})
   }
  }
 }
 return {search,intent,resolve,confirmSites,github}
})()
