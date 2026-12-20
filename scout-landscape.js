// Open discovery starts with the work, never a directory of people or a list of institutions.
// Index snippets can suggest where to look. They never carry credit for a person's work.
const ScoutLandscape=(()=>{
 const clean=s=>String(s||'').replace(/<[^>]+>|&\w+;/g,' ').replace(/\s+/g,' ').trim()
 const fold=s=>clean(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]/gu,' ')
 const key=s=>fold(s).replace(/\s/g,'')
 const has=(s,v)=>!!v&&(' '+fold(s).replace(/\s+/g,' ')+' ').includes(' '+fold(v).replace(/\s+/g,' ')+' ')
 const unique=xs=>[...new Set(xs.filter(Boolean))]
 const deny=/\b(?:never (?:launched|worked|joined|made|built|led|created)|not involved|did not|plans to|unrelated|aspiring|fictional|contrary to|not the|has not|hopes to|looking for|rumou?red)\b/i
 const library=[
  [/垂直农|vertical farm/i,'vertical farming',/vertical (?:farm|agricultur)|vertical(?:ly)? grown/i],
  [/草莓|strawberr/i,'strawberries',/strawberr/i],
  [/农业|农场|种植|farming/i,'farming',/farm|growing|agriculture/i],
  [/移动支付|mobile money/i,'mobile money',/mobile (?:money|payment|banking|phone.based money)/i],
  [/明信片|postcards?/i,'postcards',/postcards?/i],
  [/数据可视化|data visua/i,'data visualization',/data visuali[sz]ation|information design/i],
  [/数据|\bdata\b/i,'data',/\bdata\b/i],
  [/播客|podcasts?/i,'podcast',/podcast/i],
  [/气候|climate/i,'climate',/climate/i],
  [/海洋|ocean/i,'ocean',/ocean|marine/i],
  [/水质|water quality/i,'water quality',/water quality/i],
  [/塑料|plastics?/i,'plastic',/plastic/i],
  [/回收|recycling/i,'recycling',/recycl/i],
  [/面包|\bbread\b/i,'bread',/bread/i],
  [/食物浪费|food waste/i,'food waste',/food waste|waste food/i],
  [/航空|aviation/i,'aviation',/aviation|aircraft/i],
  [/电池|batter(?:y|ies)/i,'battery',/batter(?:y|ies)/i],
  [/太阳能|solar/i,'solar',/solar/i],
  [/自行车|bicycles?/i,'bicycle',/bicycl|bikes?/i],
  [/教育|education/i,'education',/education|learning/i],
  [/低收入|low.income/i,'low income',/low.income/i],
  [/盲人|视障|visual impairment/i,'blind',/blind|visually impaired/i],
  [/志愿者|volunteer/i,'volunteers',/volunteer/i],
  [/纪录片|documentary/i,'documentary',/documentar/i],
  [/插画|illustration/i,'illustration',/illustrat/i],
  [/建筑|architecture/i,'architecture',/architect/i]
 ]
 const details=[
  [/每周|按周|weekly|each week/i,'Weekly',/weekly|each week|every week|per week/i],
  [/手绘|hand.drawn|by hand/i,'Hand drawn',/hand.drawn|drawings?|by hand|hand.draw/i],
  [/交换|寄给|exchanged/i,'Exchange',/exchang|each other|sent|mail(?:ed|ing)/i],
  [/美国|United States|\bUSA\b/,'United States',/American|United States|\bUSA\b|\bU\.S\./i],
  [/试点|pilot\b/i,'Pilot',/\bpilot\b/i],
  [/创办|founder|founded/i,'Founder',/\bfound(?:er|ed)/i],
  [/共同创作|collaborat/i,'Collaboration',/co.author|collaborat/i]
 ]
 function plan(c,input){
  if(!input||c.fieldStudy||c.assistive||c.practice||c.pickupPlan||c.name||c.org||c.route||c.handle||c.foundedYear||c.investment||c.guestPlan?.interview||c.compareParts||c.excluded?.length||
    /https?:|@|[\w.+-]+@|\b(?:current|currently|today|since|before 20\d\d|past year)\b|现任|在职|近两年|最近|今年|不要|排除/i.test(input))return
  const signals=library.filter(([rx])=>rx.test(input)).filter(([,a],_,rows)=>!rows.some(([,b])=>a!==b&&b.includes(a)))
  const place=input.match(/\b(?:in|near|across|from) ([A-Z][a-z]{2,}(?: [A-Z][a-z]{2,})?)(?:\b|$)/)?.[1]
  const topics=(c.dimensionKeys||[]).filter(x=>/^[a-z][a-z -]{1,34}$/i.test(x)&&!/^open source$|^founder$|^app$|^platform$|^software$/i.test(x))
  const words=unique((input.match(/\b[a-z][a-z-]{3,}\b/ig)||[]).filter(x=>!/^(help(?:ed)?|from|about|need|could|with|give|find|made|looking|wants?|like|best|contact|their|worked|work|really|please|founders?|some(?:one)?|launched?|understand|person|where|what|have|before|that|which|this|should|would|built|created|experience|started|project|using|public|account|first|original|local|email|developer|author|paper|talk|recommend|speak|want|enough|expert|team|real|link|name|designer|engineer|company|working|into|around|related)$/i.test(x)))
  const localTerms=place&&!signals.length?words.filter(s=>!/^(getting|married|locally|assist|possible|without|need)$/i.test(s)):[]
  const query=unique([...signals.map(v=>v[1]),place,...localTerms,...topics,...words].map(v=>v?.toLowerCase())).slice(0,localTerms.length?6:signals.length>1||place?2:3).join(' ')
  if(query.length<5||!query.includes(' '))return
  const extra=details.filter(([rx])=>rx.test(input))
  const creator=/作者|创作|设计师|artist|designer|illustrator|author|creat(?:or|ed)/i.test(input)
  const launch=/上线|推出|启动|首发|试点|\b(?:launch(?:ed)?|pilot|initial team|original team)\b/i.test(input)
  const exec=/创始人|业务负责人|总经理|经营者|founder|chief executive|\bCEO\b/i.test(input)
  // Uninterpreted queries get discovery only. General web rankings must not
  // silently replace hard requirements we cannot represent as evidence tests.
  const mode=signals.length&&!/\b(?:CTO|CFO|COO|head of|chief|vice president|CMO|sales director)\b|首席|营销主管|渠道总监|技术负责人|销售总监|亲自谈|personally negotiated/i.test(input)&&(!c.technical&&!/researcher|developer|maintainer/.test(c.role))&&
   (creator&&signals.length>=2&&!exec?'creator':launch&&place&&c.scope&&!exec?'launch':exec&&c.scope&&/retail distribution/i.test(c.dimensionKeys?.join(' '))?'exec':'')
  return {query,mode,place,signals,extra}
 }
 const wiki=async(o,lane,label,params)=>o.tool(lane,label,async()=>{
  const res=await o.get('https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',origin:'*',format:'json',formatversion:2,...params}),{},9000)
  const d=await res.json()
  if(d.error)throw Error(d.error.code)
  return d.query?.pages||d.query?.search||[]
 },[])
 async function index(o,p){
  return o.tool('work','Mwmbl · '+p.query,async()=>{
   const res=await o.get('https://api.mwmbl.org/search/?'+new URLSearchParams({s:p.query}),{},5000)
   const out=[],domains=new Set()
   for(const r of await res.json()){
    const url=o.valid(r.url)
    if(!url)continue
    const name=clean(r.title?.map(t=>t.value).join('')).slice(0,105)
    const excerpt=clean(r.extract?.map(t=>t.value).join('')).slice(0,215)
    const s=name+' '+excerpt,domain=o.root(url)
    if(!name||domains.has(domain)||!excerpt||/jobs?|directory|find email|lookup|porn|casino|log in|sign in/i.test(name)||!p.query.split(' ').every(t=>fold(s).includes(t.replace(/s$/,''))))continue
    domains.add(domain);out.push({url,name,excerpt})
    if(out.length>=3)break
   }
   return out
  },[])
 }
 const prose=s=>clean(s.replace(/<!--[^]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^]*?<\/ref>/gi,' ')
  .replace(/\[\[([^\[\]]+?\|)?([^\[\]]+)\]\]/g,'$2').replace(/''+/g,'').replace(/\{\{[^{}]*\}\}/g,' '))
 function article(row,p,valid){
  const raw=row.revisions?.[0]?.slots?.main?.content||''
  if(!raw||row.ns!==0||row.pageprops?.disambiguation!=null||!row.pageprops?.wikibase_item||!row.title||/^(list|timeline|history|comparison|outline) of /i.test(row.title))return
  const org=row.title.replace(/ \([^()]+\)$/,'')
  if(org.length<3||org.length>60||!raw.includes("'''"))return
  const text=prose(raw.slice(raw.indexOf("'''")).split(/\n==\s*(?:References|Notes|Further reading|External links)/i)[0].slice(0,14500))
  if(!key(text).startsWith(key(org))||!p.signals.every(v=>v[2].test(text.slice(0,1400)))||p.place&&!has(text.slice(0,2000),p.place)||deny.test(text.slice(0,170)))return
  const authors=raw.match(/\|\s*(?:author|illustrator|creator|designer)\s*=\s*([^\n|]+(?:\|[^\n]+)?)/i)?.[1]||''
  const credits=p.mode==='creator'?unique([...authors.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map(m=>m[1]).filter(n=>ScoutSocial.full(n)&&has(text.slice(0,700),n))):[]
  if(p.mode==='creator'&&!credits.length)return
  if(p.mode==='exec'&&!/\b(?:company|enterprise|corporation|startup|nonprofit)\b/i.test(text.slice(0,280)))return
  if(p.mode==='launch'&&!/\b(?:launched|piloted|launched in|deployed|first introduced)\b/i.test(text.slice(0,1100)))return
  const url='https://en.wikipedia.org/wiki/'+encodeURIComponent(row.title.replace(/ /g,'_'))
  const home=valid(raw.match(/\{\{official website\s*\|\s*(https:\/\/[^\s|}]+)/i)?.[1]||raw.match(/\|\s*website\s*=\s*\[?(https:\/\/[^\s|\]}]+)/i)?.[1]||'')
  return {org,text,credits,url,home}
 }
 const episodes=(o,term)=>o.tool('people','Apple Podcasts · '+term,async()=>{
  const r=await o.get('https://itunes.apple.com/search?'+new URLSearchParams({term,media:'podcast',entity:'podcastEpisode',country:'us',limit:50}),{},7500)
  return (await r.json()).results.map(ScoutInterviews.episode).filter(Boolean)
 },[])
 // Keep the original market test for both sources. Use concrete product nouns
 // from the market vocabulary for discovery, never as substitutes for proof.
 function servicePlan(c,input){
  if(typeof ScoutMarket==='undefined'||c.role!=='founder'||!c.scope||c.region||c.must||c.technical||c.fallbackTerms||
   c.dimensionKeys?.length!==2||!c.dimensionKeys.includes('launched')||!/\bservices?\b|服务/i.test(input)||
   /[0-9%]|至少|只限|仅限|最近|独立|亲自|\b(?:only|alone|recently|personally|before|after|based|at least)\b/i.test(input))return
  const market=ScoutMarket.identify(input).find(row=>c.dimensionKeys.includes(row[1]))
  if(!market)return
  const [,topic,,hints,test]=market
  const stem=t=>t.toLowerCase().replace(/s$/,'')
  const allowed=new Set((topic+' '+hints+' launched launch').split(' ').map(stem))
  if(ScoutMarket.genericTerms(input).some(t=>!allowed.has(stem(t))))return
  const lead=topic.split(' ')[0]
  const objects=hints.split(' ').filter(t=>/^[a-z]{4,}s$/.test(t)&&!topic.includes(t))
  return {test,queries:unique([topic,...objects.map(t=>lead+' '+t)]).slice(0,3)}
 }
 const hypothetical=/\b(?:no|not|never|would|could|might|may|aims?|proposed|plans?|intends?|hopes?|wants?|prototype|trial|pilot|beta|testing|test|concept|rumou?r|former|previous(?:ly)?|competitor|sponsor(?:ed)?|unrelated|(?:other|another|different) (?:company|brand|business)|claim(?:s|ed)?|fictional)\b|n['’]t\b|[?@]|https?:/i
 // A launch is a named person's action. The organization's actual operation
 // must be described separately, by another show crediting the same founder.
 function serviceCredit(r,p,launch){
  const credit=/(\p{Lu}[\p{L}’'-]+(?: \p{Lu}[\p{L}’'-]+){1,2})(?: is (?:the |a )?|, )((?:CEO (?:and |& ))?(?:[Cc]o[- ]?)?[Ff]ounder(?: (?:and|&) CEO)?) (?:of|at) (\p{Lu}[\p{L}\d&-]+(?: \p{Lu}[\p{L}\d&-]+){0,2})(?=[.,]| [–—-])/u
  const m=credit.exec(r.intro.slice(0,390))
  if(!m)return
  const [,name,title,org]=m
  const before=r.intro.slice(0,m.index),intro=r.intro.slice(m.index).split(/(?<=[.!?])\s+/)
  if(!ScoutSocial.full(name)||has(r.guest,name)||has(name,org)||/^(?:The|This|Her|His|Their|Our|An|A)\b/.test(org)||
   before&&!/(?:with|welcome[sd]?|interview[sd]?|featuring|joined by|guest is|meet) $/i.test(before)||
   hypothetical.test(before)||launch&&!has(r.title,name)||intro[0].length>320)return
  const start=intro[0].slice(m[0].length)
  const inline=launch?/^, (?:has )?(?:launched|rolled out) /i:/^, (?:which |a (?:company|business) that )/i
  const same=inline.test(start)
  const excerpt=same?intro[0]:intro.slice(0,2).join(' ')
  if(!same&&!intro[1]||excerpt.length>560||hypothetical.test(excerpt))return
  let action=same?start.replace(/^, (?:which |a (?:company|business) that )?/i,''):intro[1]
  if(!same){
   if(launch)action=action.replace(/^(?:After|While|When) [^,;.!?]{1,120}, /,'')
   const subject=(launch?[name,name.split(' ')[0]]:[org]).find(s=>action.startsWith(s+' '))
   if(!subject)return
   action=action.slice(subject.length+1)
  }
  if(ScoutSocial.creditClause(action)!==action)return
  if(launch){
   const object=action.match(/^(?:and (?:her|his|their) (?:sister|brother|co-founder|team|partner) )?(?:has |have )?(?:launched|rolled out) (.+)/i)?.[1]
   if(!object||!p.test.test(object.split(/[,;]|\b(?:but|while|after|before|about|against|for another)\b/i)[0])||
    /\b(?:podcast|book|article|campaign|report|research|conference|course|fundraiser|survey|website)\b/i.test(object)||
    /\b(?:for|at|through|with) [A-Z][\w-]+/.test(object))return
  }else{
   if(!/^(?:delivers?|ships?|supplies|provides?|offers?|operates?|runs?|serves?)\b/i.test(action)||
    !p.test.test(action)||!/\b(?:customers?|consumers?|clients?|subscribers?|users?|households?)\b/i.test(action)||
    !/\b(?:deliver(?:s|y)|ships?|subscriptions?|pick[- ]?up|collections?|returns?|rentals?|service|refills?|refilling|repairs?)\b/i.test(action)||
    /\brefill\w*\b/i.test(action)&&!/\b(?:(?:return\w*|collect\w*)\b.{0,72}\brefill(?:s|ed|ing)?|refill (?:service|stations?|subscription)|refill[- ]by[- ]mail)\b/i.test(action))return
  }
  return {r,name,title,org,excerpt}
 }
 function serviceMatch(a,rows,p,brief){
  const headline=a.title+' · '+a.org
  if(!brief.roleOK(headline)||!brief.scopeOK(a.excerpt)||!brief.taskOK(a.excerpt))return
  for(const r of rows){
   if(a.r.id===r.id||a.r.guest===r.guest||a.r.url===r.url||key(a.r.title)===key(r.title))continue
   const b=serviceCredit(r,p,false)
   if(!b||fold(b.name)!==fold(a.name)||fold(b.org)!==fold(a.org)||key(a.excerpt)===key(b.excerpt))continue
   const cite=x=>({title:x.r.title,url:x.r.url,excerpt:x.excerpt})
   const text=a.excerpt+' '+b.excerpt
   return {name:a.name,org:a.org,via:'interview',headline,jobs:[headline],url:r.url,text,about:text,
    guests:{verified:true,count:2,proof:cite(a),records:[cite(b)]}}
  }
 }
 async function services(o,brief,p){
  const results=(await Promise.all(p.queries.map(term=>episodes(o,term)))).flat()
  const owners=new Map()
  for(const r of results){
   const a=serviceCredit(r,p,true)
   if(a)owners.set(key(a.name)+'|'+key(a.org),a)
  }
  brief.ctx.workDiscovery.mentions=owners.size
  const found=await Promise.all([...owners.values()].slice(0,3).map(async a=>{
   const more=await episodes(o,a.name+' '+a.org)
   return serviceMatch(a,[...results,...more],p,brief)
  }))
  return found.filter(Boolean)
 }
 const roleEvidence=(p,a,n,r)=>{
  const summary=r.title+' '+r.intro
  if(!has(summary,a.org)||!has(summary,n)||deny.test(summary.slice(0,360)))return false
  if(p.mode==='creator')return has(r.title,n)&&a.credits.includes(n)&&/designer|artist|author|wrote|co.creat|illustrator/i.test(summary)
  const near=summary.toLowerCase().lastIndexOf(n.toLowerCase(),r.title.length+310)
  if(near<0)return false
  if(!has(r.title,n)&&!has(r.intro.slice(0,210),n))return false
  const excerpt=summary.slice(Math.max(0,near-115),near+n.length+110)
  if(!has(excerpt,a.org)||deny.test(excerpt))return false
  if(p.mode==='exec'){
   if(!has(a.text.slice(0,800),n)||!has(r.intro,n)||!has(r.title,n))return false
   const at=r.intro.toLowerCase().indexOf(n.toLowerCase())
   const pre=r.intro.slice(Math.max(0,at-95),at),post=r.intro.slice(at+n.length,at+n.length+105)
   const before=pre.match(/(?:co[- ]?)?founder(?: and CEO)? (?:at|of) ([^,;.]{2,48}),?\s*$/i)
   const after=post.match(/^\s*[,–—-]?\s*(?:the )?(?:co[- ]?)?founder(?: and CEO)? (?:at|of) ([^,;.]{2,48})/i)
   return [before,after].some(m=>m&&key(m[1])===key(a.org))
  }
  if(!has(r.title,n)||!has(r.intro,n)||/\b(?:hosts?|speaks? with|sits? down with|interviews?|joined by|welcomes?)\b/i.test(summary.slice(near+n.length,near+n.length+25)))return false
  return /\b(?:member of the original|launch team|original team|helped launch|founding|co.creator|pioneer|co.founder|created|developer of|led the launch)\b/i.test(excerpt)
 }
 function social(rows,n){
  const routes=new Map(),explicit=new Set()
  for(const r of rows){
   if(!has(r.title,n)||deny.test(r.title))continue
   const linked=typeof ScoutInterviews==='undefined'?null:ScoutInterviews.routes(r,n)
   for(const h of linked?.x||[])explicit.add(h)
   const handles=[...r.body.matchAll(/(?:\b(?:twitter|x)\.com\/|(?:twitter|X)\s*:\s*@)([A-Za-z0-9_]{2,15})(?![\w/])/gi)].map(m=>m[1].toLowerCase())
   for(const h of unique([...handles,...(linked?.x||[])])){
    const near=r.body.split(/\r?\n/).some((line,i,lines)=>line.toLowerCase().includes(h)&&/twitter\.com|twitter:|x\.com|\bX:/i.test(line)&&
     !/\b(host|sponsor|show|podcast|team)[: ]/i.test(line)&&key(lines.slice(Math.max(0,i-3),i).join(' ')).includes(key(n)))
    if(!(linked?.x.has(h)||h===key(n)&&near)||!ScoutSocial.xAccount('https://x.com/'+h))continue
    if(!routes.has(h))routes.set(h,new Map())
    routes.get(h).set(r.id,r)
   }
  }
  if(routes.size!==1||explicit.size>1)return
  const [handle,sources]=[...routes][0]
  if(sources.size<2||new Set([...sources.values()].map(x=>x.guest)).size<2)return
  const [a,b]=sources.values()
  return {url:'https://x.com/'+handle,handle,source:a.url,method:'shows',sources:[a,b].map(r=>({url:r.url,title:r.title,excerpt:n+' · @'+handle}))}
 }
 function passage(text,terms){
  const parts=clean(text).replace(/^Episode Summary /i,'').split(/(?<=[.!?])\s+/)
  const scored=parts.map((s,i)=>({s,i,weight:terms.reduce((a,rx,j)=>a+(rx.test(s)?terms.length-j:0),0)}))
   .filter(v=>v.weight).sort((a,b)=>b.weight-a.weight||a.i-b.i).slice(0,2).sort((a,b)=>a.i-b.i)
  const first=scored[0],second=scored[1]
  const s=first?first.s+(second?(second.i>first.i+1?' … ':' ')+second.s:''):parts[0]
  return s.length>375?s.slice(0,366).replace(/\s+\S*$/,'')+'…':s
 }
 function match(p,a,n,rows,brief){
  const credited=rows.filter(r=>roleEvidence(p,a,n,r))
  if(!credited.length)return
  const first=credited.find(r=>has(r.title,n)&&has(r.intro.slice(0,480),a.org))||credited[0]
  const other=rows.filter(r=>r.id!==first.id&&r.guest!==first.guest&&has(r.title,n)&&has(r.intro,n)&&has(r.title+' '+r.intro,a.org)&&!deny.test(r.intro.slice(0,300)))
  if(p.mode==='launch'&&!other.some(r=>/\b(?:agent|pilot|launch|network|rollout|implementation)\b/i.test(r.intro)))return
  const relevant=[first,...other.slice(0,4)]
  const text=[a.text,...relevant.map(r=>r.title+' '+r.intro)].join(' ')
  if(!p.extra.every(v=>v[2].test(text))||brief.scopeOK&&!brief.scopeOK(text))return
  // Reject unrelated extra topic requirements, even if the role is convincing.
  const facets=brief.ctx.dimensionKeys||[]
  const scope=ScoutScope.rules(brief.ctx.core||brief.ctx.topic||'').rows.map(v=>v.en)
  if(!brief.ctx.fallbackTerms&&facets.some(v=>!scope.includes(v)&&!has(text,v)&&!p.signals.some(([,term])=>term===v)&&!(v==='agriculture'&&/farming/i.test(text))))return
  if(p.mode==='exec'&&!credited.some(r=>/grocer|retail|sold|selling|purchased|distribution|launched|customers?|business|stores?|commercial/i.test(r.intro+' '+r.title)))return
  const title=p.mode==='creator'?(a.credits.length>1?'Co-author':'Author'):p.mode==='launch'?'Original team member':'Founder'
  if(p.mode==='exec'&&!credited.some(r=>/\bfounder|cofounder/i.test(r.intro+' '+r.title)))return
  const occupation=title+' · '+a.org
  const facts=p.mode==='creator'?[/postcard|each week|weekly|hand.draw|collaboration/i,/designer|illustrator|author/i]:p.mode==='launch'?[/set up|cash|deposit|withdraw|agent\b/i,/original|pilot|rollout|team|launch/i]:[/grocers?|retail|grocery|sold|supermarkets?/i,/indoor|vertical|commercial/i]
  const record=r=>({url:r.url,title:r.title,excerpt:passage(r.intro,[new RegExp(n.replace(/[^\p{L} ]/gu,'.'),'iu'),...facts])})
  const xAccount=social(rows,n)
  const proof=record(first)
  const records=[{title:a.org,url:a.url,excerpt:passage(a.text,[...facts,...p.signals.map(v=>v[2])])},...other.slice(0,2).map(record),...(xAccount?.sources||[])]
  const profile=a.url
  return {name:n,via:'landscape',org:a.org,headline:occupation,jobs:[occupation],url:profile,place:p.place||(/\bAmerican\b/.test(a.text.slice(0,210))?'United States':''),text,about:text,
   landscape:{verified:true,mode:p.mode,proof,records:[...new Map(records.map(v=>[v.url,v])).values()],teamSite:p.mode==='exec'?a.home:''},xAccount}
 }
 async function explore(o,brief,p){
  const c=brief.ctx
  const hits=await wiki(o,'work','Wikipedia · '+p.query,{list:'search',srsearch:p.query,srlimit:8})
  const titles=hits.map(h=>h.title).filter(t=>t&&t.length<86&&!t.includes('|')).slice(0,5)
  if(!titles.length)return []
  const pages=await wiki(o,'work','Wikipedia · '+titles.length,{prop:'revisions|pageprops',rvprop:'content',rvslots:'main',titles:titles.join('|')})
  const articles=pages.map(r=>article(r,p,o.valid)).filter(Boolean).slice(0,3)
  c.workDiscovery.articles=articles.length
  const rows=[]
  await Promise.all(articles.map(async a=>{
   const terms=p.mode==='creator'?a.credits.slice(0,2):[p.mode==='exec'?a.org+' CEO':a.org+' '+p.query+' pilot']
   const shows=(await Promise.all(terms.map(q=>episodes(o,q)))).flat()
   const names=p.mode==='creator'?terms:unique(shows.flatMap(ScoutInterviews.names)).filter(n=>shows.some(r=>roleEvidence(p,a,n,r))).slice(0,2)
   c.workDiscovery.mentions+=names.length
   await Promise.all(names.map(async n=>{
    const more=p.mode==='creator'?[]:await episodes(o,n)
    const row=match(p,a,n,[...new Map([...shows,...more].map(r=>[r.url,r])).values()],brief)
    if(row)rows.push(row)
   }))
  }))
  return rows.sort((a,b)=>a.name.localeCompare(b.name))
 }
 // A conventional contact route is not evidence. Require an advertised same-origin
 // link, a business page and a form. No credentials, redirects or submissions.
 function official(site,org){
  try{
   const u=new URL(site),host=u.hostname.replace(/^www\./,'')
   return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname==='/'&&
    /^[a-z][a-z0-9-]{3,62}\.(?:com|org|net|io|co|ai|app|dev|us|uk|de|fr|ca|au)$/.test(host)&&key(host.split('.')[0])===key(org)
  }catch{return false}
 }
 function advertised(html,site){
  for(const m of html.matchAll(/<a\s[^>]*?\bhref\s*=\s*["']([^"'<>]+)["'][^>]*>([\s\S]{0,180}?)<\/a>/gi)){
   let u
   try{u=new URL(m[1],site)}catch{continue}
   if(u.origin!==new URL(site).origin||u.username||u.password||u.search||u.hash||!/^\/(?:[a-z]{2}\/)?(?:pages\/)?(?:contact(?:-us)?|partner-with-us|business-inquiries|wholesale)\/?$/i.test(u.pathname))continue
   if(/^(?:contact(?: us)?|partnerships?|partner with us|business inquiries|wholesale|get in touch|联系我们)$/i.test(clean(m[2])))return u.href
  }
 }
 async function channel(o,x){
  const site=x.landscape.teamSite
  if(!official(site,x.org))return
  await o.tool('contact',x.org+' · '+(o.b.cn?'官网合作入口':'Contact page'),async()=>{
   const read=async url=>{
    const r=await o.get(url,{redirect:'error',mode:'cors'},5200)
    if(!/^text\/html\b/i.test(r.headers.get('content-type'))||Number(r.headers.get('content-length'))>2500000)return ''
    const html=await r.text()
    return html.length<=2500000?html:''
   }
   const home=await read(site).catch(e=>{if(o.signal.aborted||e.name!=='TypeError')throw e;return ''})
   const url=home?advertised(home,site):new URL('/pages/contact',site).href
   if(!url)return []
   const page=await read(url)
   // A storefront can allow public access to its contact page only. In that
   // case require its own navigation to identify this exact contact URL.
   if(!home&&(advertised(page,site)!==url||!has(page.match(/<title[^>]*>([^<]*)/i)?.[1],x.org)))return []
   if(!/<(?:h[12]|title)\b[^>]*>[^<]*(?:contact|partnership|wholesale|inquir)/i.test(page)||!/(?:<form\b[^>]*(?:contact|inquir)|mailto:|<textarea\b|contact-form)/i.test(page))return []
   x.landscape.teamContact=url
   x.landscape.business=/partnerships? (?:\/|&|and) collab|wholesale inquir|business inquir/i.test(page)
   x.landscape.records.push({title:x.org+' · Contact',url,excerpt:x.landscape.business?'Partnerships / business inquiries':'Team contact form'})
   return [url]
  },[])
 }
 async function search(o,brief){
  const c=brief.ctx,p=plan(c,o.b.topic)
  if(!p)return []
  const service=servicePlan(c,o.b.topic)
  if(service)p.query=service.queries[0]
  c.workDiscovery={query:p.query,articles:0,mentions:0}
  const [leads,rows]=await Promise.all([index(o,p),service?services(o,brief,service):p.mode?explore(o,brief,p):[]])
  c.indexLeads=leads
  if(service)return rows
  await Promise.all(rows.map(row=>channel(o,row)))
  if(rows.length&&c.fallbackTerms){
   const known=ScoutScope.rules(o.b.topic).rows
   const labels={postcards:'明信片',data:'生活数据',Weekly:'每周记录','Hand drawn':'手绘',Exchange:'互寄',Collaboration:'共同创作','United States':'美国'}
   const keys=unique([...known.map(r=>r.en),...p.signals.map(v=>v[1]),...p.extra.map(v=>v[1])])
   c.dimensions=keys.map(k=>known.find(v=>v.en===k)?.label||(o.b.cn&&labels[k])||k)
   c.dimensionKeys=keys
  }
  return rows
 }
 return {plan,search,official,advertised,article,match,social,roleEvidence,servicePlan,serviceCredit,serviceMatch}
})()
