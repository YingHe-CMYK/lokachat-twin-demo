// Start with a contribution. A title by itself never proves a contribution.
// Search snippets nominate pages. Read the pages back before assigning credit.
const ScoutWorkFirst=(()=>{
 const clean=s=>String(s||'').replace(/â€™/g,'’').replace(/\s+/g,' ').trim()
 const fold=s=>clean(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
 const has=(s,n)=>!!fold(n)&&(' '+fold(s)+' ').includes(' '+fold(n)+' ')
 const rejected=/\b(?:never|not|no longer|didn.t|doesn.t|hasn.t|former|previously|left|plans? to|looking for|would like|hopes? to|seeking|job opening|will be|alleged|rumou?red|fictional|hypothetical)\b/i
 const job=/\b(?:co[- ]?founder|founder|CTO|CEO|chief|head|director|manager|lead|engineer|scientist|professor|developer|designer|researcher|creator|president|VP|inventor|architect|operator|coordinator|supervisor)\b/i
 const did=/^,?\s*(?:who |also |personally |has |had |helped |she |he |they |successfully |jointly |first |co[- ])*(creat(?:ed|es)|buil[dt]s?|designed|implemented|developed|shipped|led|leads|managed|deployed|introduced|founded|invented|piloted|launched|wrote|operated|conducted|pioneered|directed|reduced|increased|scaled|delivered|tested|engineered|oversaw|runs?|ran|grew|expanded|administered|rolled out)\b/i
 // Keep "of Operations" in a title when an explicit employer follows.
 const roleOrg=/^(?:, | is | serves as | — | - | \()(?:(?:the |a |an ))?([a-zA-Z& .-]{2,55}?) (?:at|of(?! (?:[A-Z][\w-]* ){1,4}(?:at|for|with|@) [A-Z])|for|@|with) ([A-Z][\w’'-]{1,33}(?:\.[\w-]+)*(?: [A-Z][\w’'-]+){0,3})\b/
 const sameOrg=(a,b)=>fold(a).replace(/ (?:inc|ltd|llc)$/,'')===fold(b).replace(/ (?:inc|ltd|llc)$/,'')
 const badHost=/^(?:[\w-]+\.)*(?:linkedin\.com|x\.com|twitter\.com|facebook\.com|rocketreach\.co|zoominfo\.com|signalhire\.com|pinterest\.com|reddit\.com|quora\.com|medium\.com|scribd\.com|crunchbase\.com|yahoo\.com|prnewswire\.com|globenewswire\.com|businesswire\.com)$/i
 const ownership=/^(?:(?:co[- ]?)?owner(?:[- ]operator)?|proprietor)$/i
 const responsibility=/^(?:with (?:overall )?responsibility for|(?:is )?(?:directly )?responsible for)\b/i
 // A business owner can be an operator. Require the actual object of the
 // verb to be the requested work, not a report, a client or a colleague.
 function operated(action,org,expansion,loyalty,requireBakery){
  const verb=action.match(did)||loyalty&&action.match(responsibility)
  if(!verb||/\bhelped\b/i.test(verb[0]))return false
  const object=action.slice(verb[0].length).trim()
  if(/\b(?:advis\w+|consult\w+|agenc(?:y|ies)|client\w*|vendor\w*|software|competitor\w*|workshop\w*|webinar\w*|train(?:ing|ed)|hiring|recruit\w*|instead|would|could|planned|might|aims?|hopes?|another|other)\b/i.test(object))return false
  if(expansion){
   if(!/^(?:led|oversaw|grew|scaled|expanded)$/i.test(verb[1]))return false
   // Both endpoints refer to sites. "One store to six employees" and
   // "grew revenue from one to six million" are not store openings.
   const sites=object.match(/^(.*?)\bfrom (?:a single|one|1)(?: (store|shop|bakery|location|branch|outlet|site))? to (?:[2-9]|\d{2,}|two|three|four|five|six|seven|eight|nine|ten|multiple|many)\b(?: (stores|shops|bakeries|locations|branches|outlets|sites)\b|(?=[.,!?:]|$| (?:in|over|across|within|by|during|and)\b))/i)
   if(!sites||!(sites[2]||sites[3])||requireBakery&&!/\bbaker(?:y|ies)\b/i.test(sites[0]))return false
   const target=sites[1].trim().replace(/['’]s (?:growth|expansion)$/i,'')
   if(target&&!sameOrg(target,org)&&!/^(?:(?:the|its|her|his|their|our|a) )?(?:(?:family(?:-owned)?|retail|store|bakery|shop|local|regional) )?(?:business|chain|company|operations?|stores?|shops?|baker(?:y|ies)|locations?|branches|outlets?|sites?|expansion|footprint|store count|network)$/i.test(target))return false
  }
  if(loyalty){
   if(!responsibility.test(action)&&!/^(?:ran|runs?|managed|led|implemented|operated|oversaw|administered|rolled out|launched)$/i.test(verb[1]))return false
   const before=object.split(/\b(?:loyalty|rewards?|membership|points?|frequent[- ]buyer|punch cards?|repeat purchases?)\b/i)[0]
   if(requireBakery&&!/\bbaker(?:y|ies)\b/i.test(before))return false
   const qualifier=before.replace(/\b(?:new|first|digital|mobile|in-store|national|regional|retail|customer|member|storewide) /ig,'').trim()
   if(qualifier&&!sameOrg(qualifier.replace(/['’]s$/,''),org)&&!/^(?:the|a|its|her|his|their|our)(?: (?:company|chain|shop|store|bakery)['’]s)?$/i.test(qualifier))return false
  }
  return true
 }
 function rows(text,brief){
  const out=[],s=clean(text).slice(0,18000)
  const keys=brief.ctx.dimensionKeys||[],expansion=keys.includes('store expansion'),loyalty=keys.includes('managed a customer loyalty program')
  for(const m of s.matchAll(/\b(\p{Lu}[\p{Ll}’'-]{1,25}(?: (?:van |de |von )?\p{Lu}[\p{Ll}’'-]{1,25}){1,2})(?=, | is | serves as | — | - | \()/gu)){
   const name=m[1].replace(/^(?:Meet|With|Featuring|By|How|When|Today|And|About|From|For|Dr|Join) /,'')
   if(!ScoutSocial.full(name)||/\b(?:Team|Studio|Group|University|Department|Digital|Director|Marketing|Research|Institute|Ventures|School|Lab|News|Interview|Design|Product|Chief|Officer|Engineering|Founder|Technology|Solutions|Company|About|Project|The|Executive|Development|Software|Services|Manager|Business)\b/.test(name))continue
   const start=m.index+m[0].length-name.length
   const prefix=s.slice(Math.max(0,start-50),start).split(/[.!?]/).at(-1)
   const tail=s.slice(start+name.length,start+name.length+420)
   const at=tail.match(roleOrg)
   if(!at||rejected.test(prefix+' '+at[0])||/^(?:The|A|An|Dr|His|Her|Their|Our|New|This)$/.test(at[2]))continue
   const org=at[2],role=clean(at[1])
   const owner=brief.ctx.role==='operations'&&(expansion||loyalty)&&ownership.test(role)
   if(!owner&&(!job.test(role)||!brief.roleOK(role)))continue
   const next=tail.slice(at[0].length).replace(/^\)?(?:[.]\s+(?=(?:She|He|They) )|[, ]+)/,'')
   const action=ScoutSocial.creditClause(next)
   const excerpt=s.slice(start,start+name.length+at[0].length+Math.max(0,tail.indexOf(next,at[0].length)-at[0].length)+action.length)
   if(rejected.test(excerpt)||/\b(?:currently|now)\b|目前|现任|当前|最近|今年|去[年]|这[个]?月|近[一二三\d]+年|\b20\d\d\b|\b(?:last|this) (?:month|year)\b/i.test(brief.ctx.core||'')||/^(?:[A-Z][a-z]+ [A-Z][a-z]+) /.test(action)&&!did.test(action))continue
   // The named employer can establish the sector of its own stores only.
   // Keep the action and its quantities in the same attributed clause.
   const sector=(expansion||loyalty)&&keys.includes('bakery')&&org.match(/\bbaker(?:y|ies)$/i)?.[0]
   const claim=loyalty?action.replace(responsibility,'responsible for'):action
   const evidence=sector?sector+' · '+claim:claim
   const credit=(did.test(action)||loyalty&&responsibility.test(action))&&!(/\b(?:article|interview|book|review|report|talk|panel|conference|news story|podcast|tutorial|blog post|survey) (?:about|on|discussing|covering)\b/i.test(action)||/\b(?:how|while|although|but|whereas|unlike|instead of|without|according to)\b|[;“”]/i.test(action))&&action.length>=14&&action.length<=320&&
     !/\b(?:how|that|when|whether|if) (?:[A-Z][\w-]+|another|the (?:team|company)) (?:built|created|implemented|launched|led)\b/.test(action)&&
     (!(expansion||loyalty)||operated(action,org,expansion,loyalty,!sector&&keys.includes('bakery')))&&brief.taskOK(evidence)&&brief.features(evidence).length===brief.ctx.dimensions.length
   out.push({name,org,role,action,excerpt,credit,ownerOperated:owner&&credit})
  }
  return out
 }
 function distinct(a,b){
  if(a.show&&b.show&&a.show===b.show||a.site===b.site||!a.site||!b.site||a.url===b.url||fold(a.name)!==fold(b.name)||!sameOrg(a.org,b.org)||fold(a.excerpt)===fold(b.excerpt))return false
  const words=fold(a.action).split(' '),other=fold(b.action)
  if(fold(a.action)===other||words.length>=6&&words.some((_,i)=>i+6<=words.length&&has(other,words.slice(i,i+6).join(' '))))return false
  const tokens=s=>fold(s).replace(/\bco /g,'').split(' ').filter(t=>job.test(t)&&!/^(?:lead|chief|head)$/.test(t))
  if(fold(a.role)===fold(b.role))return true
  // A common rank does not reconcile two explicitly different functions.
  const specialty=s=>fold(s).split(' ').filter(t=>!job.test(t)&&!/^(?:of|and|the|senior|junior|vice|co)$/.test(t))
  const left=specialty(a.role),right=specialty(b.role)
  if(left.length&&right.length&&!left.some(t=>right.includes(t)))return false
  return tokens(a.role).some(t=>tokens(b.role).includes(t))
 }
 function eligible(c){
  return !!(c.dimensions?.length&&!c.name&&!c.org&&!c.route&&!c.fieldStudy&&!c.practice&&!c.assistive&&!c.investment&&!c.foundedYear&&!c.staff&&!c.pickupPlan&&!c.compareParts&&!c.guestPlan?.interview&&!c.region&&!c.technical&&!c.requireGitHub&&!c.since&&!c.handle)
 }
 // The description must name the contributor and the act. No title-only matches.
 async function interviews(o,brief,term,lane){
  if(typeof ScoutInterviews==='undefined'||!o.tool||!o.get||!term||o.signal?.aborted)return []
  const shows=await o.tool(lane,'Interview credits · '+term,async()=>{
   const url='https://itunes.apple.com/search?'+new URLSearchParams({term,entity:'podcastEpisode',country:'us',limit:50})
   const data=await (await o.get(url,{},6600)).json()
   return data.results.map(ScoutInterviews.episode).filter(Boolean)
  },[])
  return shows.flatMap(r=>rows(r.intro,brief).filter(a=>!has(r.guest,a.name)&&(has(r.title,a.name)||has(r.intro.slice(0,190),a.name))).map(a=>({
   ...a,url:r.url,site:'podcast:'+r.id,show:r.guest,title:r.title,links:ScoutInterviews.routes(r,a.name)
  })))
 }
 function routes(pair,org){
  const unique=k=>[...new Set(pair.flatMap(v=>[...(v.links?.[k]||[])]))]
  const x=unique('x'),li=unique('li')
  const handle=x.length===1&&!sameOrg(x[0],org)&&x[0]!==fold(org).replace(/ /g,'')?x[0]:''
  const source=handle&&pair.find(v=>v.links?.x.has(handle))?.url
  return {accountConflict:x.length>1,xAccount:source?{handle,source,url:'https://x.com/'+handle,method:'guest'}:null,profile:li.length===1?li[0]:''}
 }
 async function search(o,brief,primary,domainOK){
  const c=brief.ctx
  if(!eligible(c))return []
  const subject=clean((c.dimensionKeys||[]).join(' ')||c.must||c.topic).slice(0,115)
  if(!subject||!/\p{L}/u.test(subject))return []
  const scan=c.creditScan={interviewCredits:0,read:0,credited:0,checked:0,verified:0}
  const safe=r=>domainOK(r)&&o.valid(r.url)&&!badHost.test(o.host(r.url))&&!/\b(?:press release|sponsored content|job openings?)\b/i.test(r.title)
  // Reuse the work search. Reserve the final web call for an independent
  // byline, an author account or a professional contact.
  const [other,episodes]=await Promise.all([primary,interviews(o,brief,subject,'work')])
  const articles=other.some(safe)||c.requireX?[]:await o.exa('work',subject+' '+(c.role||'')+' built launched led case study',
   'Find first-hand accounts identifying a person, their role, employer and work. Exclude jobs and directories.')
  const seen=new Set(),identity=a=>o.exa('identity','"'+a.name+'" "'+a.org+'" '+a.role,'Find an independent professional biography or interview identifying this person’s role and organization.')
  let paired=false
  async function read(pages){
   const links=[...new Set(pages.filter(safe).map(r=>r.url))].filter(u=>!seen.has(u)).slice(0,3)
   if(!links.length)return []
   links.forEach(u=>seen.add(u))
   // X or an identity search may already have occupied a discovery slot.
   // Reading the named sources still shares the overall call cap.
   const fetched=await o.exa(c.requireX||paired?'identity':'work','','',links)
   return fetched.filter(r=>safe(r)&&links.includes(r.url)&&r.text.length>140).flatMap(r=>{
    scan.read++
    const body=r.text.replace(/^Title: .*?(?:Text: |Content: |Published Date: [^ ]+ )/,'')
    return rows(body,brief).map(row=>({...row,url:r.url,site:o.root(r.url),title:r.title.slice(0,130)}))
   })
  }
  const pages=[...articles,...other].filter(safe)
  if(!pages.length&&!episodes.length)return []
  // Loose cues only allocate the three read-back slots. None can credit a person.
  const hints=pages.map(page=>{
   const text=page.text,people=rows(text,brief),credit=people.find(r=>r.credit)
   const role=people.find(r=>responsibility.test(r.action))
   const expansion=c.dimensionKeys?.includes('store expansion')&&/\b(?:second|another|multiple|additional) (?:stores?|storefronts?|shops?|locations?|branches|outlets?)\b/i.test(text)&&/\b(?:expan\w+|grew|open\w*)\b/i.test(text)
   const match=brief.taskOK(text)
   const lead=credit||match&&role||expansion&&people.find(r=>/\b(?:founder|owner|operations)\b/i.test(r.role))
   return {page,lead,rank:credit?5:lead?4:match?3:expansion?2:0}
  }).sort((a,b)=>b.rank-a.rank)
  const ordered=hints.map(h=>h.page),first=hints[0]
  if(first?.lead){
   const a=first.lead,site=o.root(first.page.url)
   const bestBio=list=>{
    const options=list.filter(r=>safe(r)&&o.root(r.url)!==site&&has(r.text,a.name)&&has(r.text,a.org))
    const original={...a,site,url:first.page.url}
    return options.find(r=>rows(r.text,brief).some(b=>distinct(original,{...b,site:o.root(r.url),url:r.url})))||options[0]
   }
   let alt=bestBio(ordered)
   // A separate lookup after extracting the work used the final request
   // without leaving one for the biography. Read both original pages together.
   if(!alt&&!c.requireX&&!articles.length&&!episodes.some(r=>has(r.name,a.name)&&sameOrg(r.org,a.org))){
    paired=true
    alt=bestBio(await identity(a))
   }
   if(alt)ordered.splice(1,0,alt)
  }
  const found=[...await read(ordered),...episodes]
  scan.interviewCredits=episodes.length
  const credits=[...new Map(found.filter(x=>x.credit).map(x=>[fold(x.name),x])).values()]
  scan.credited=credits.length
  const result=await Promise.all(credits.slice(0,2).map(async a=>{
   scan.checked++
   let check=found.find(b=>distinct(a,b))
   if(!check){
    const [candidates,shows]=await Promise.all([identity(a),interviews(o,brief,a.name+' '+a.org,'identity')])
    check=shows.find(b=>distinct(a,b))||(await read(candidates.filter(r=>o.root(r.url)!==a.site&&has(r.text,a.name)&&has(r.text,a.org)))).find(b=>distinct(a,b))
   }
   if(!check)return null
   const cite=r=>({title:r.title,url:r.url,excerpt:r.excerpt})
   const {xAccount,profile,accountConflict}=routes([a,check],a.org)
   scan.verified++
   return {via:'web',name:a.name,org:a.org,jobs:[a.role+' - '+a.org],headline:a.role+' · '+a.org,place:'',about:a.excerpt,
    url:profile||check.url,xAccount,accountConflict,text:a.excerpt+' '+check.excerpt,workFirst:{verified:true,ownerOperated:a.ownerOperated,proof:cite(a),records:[cite(check)],shows:!!(a.show&&check.show)}}
  }))
  return result.filter(Boolean)
 }
 return {search,rows,distinct,eligible,routes}
})()
