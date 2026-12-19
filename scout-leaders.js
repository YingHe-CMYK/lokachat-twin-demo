// Resolve institutional leadership from a named organization, never from a
// directory of answers. An organization's office and a person's biography
// are separate records, but may share sources.
const ScoutLeaders=(()=>{
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const wiki=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const executive=/\bCEO\b|chief executive(?: officer)?|首席执行官/i
 const president=/\bpresident\b|总裁/i
 const combined=/\b(?:president\s*(?:,?\s*and|&|\/)\s*(?:CEO|chief executive(?: officer)?)|(?:CEO|chief executive(?: officer)?)\s*(?:,?\s*and|&|\/)\s*president)\b|总裁\s*(?:兼任?|和|及|与|&|、)\s*(?:CEO|首席执行官)|(?:CEO|首席执行官)\s*(?:兼任?|和|及|与|&|、)\s*总裁/i
 const dual='President and CEO'
 // Do not split a company's legal suffix into a separate clause.
 const clauses=s=>s.split(/[，,](?!\s*(?:Inc|Corp|Ltd|LLC|plc|Co)\b)|[。！？;；!?]|(?<!\bInc|\bCorp|\bLtd|\bCo)\.(?=\s)|(?<=\.)\s+(?=(?:Please|Give|Provide|Include|Show|Use|请|要求))/i)
 const shortOrg=s=>s.replace(/,?\s+(?:Inc\.?|Corporation|Corp\.?|LLC|Ltd\.?|Limited|plc)$/i,'')
 const general=/director[- ]general|总干事|总署长|总局长/i
 const title=/\bdirector\b|馆长|总干事|总署长|总局长/i
 const chair=/\bchair(?:man|woman|person)?\b|董事长/i
 const invalid=/前任|曾任|首任|副馆长|副总干事|副董事长|离任|历任|\b(?:former|previous|past|deputy|vice|assistant|acting|interim|first|retired)\b/i
 const official=s=>/公司(?:自己|自行|亲自|官网)(?:公布|发布|披露)|公司(?:的)?公开(?:资料|页面|信息|来源|证据)|官网|官方网站|官方资料|官方(?:的)?(?:来源|信息|证据|介绍|页面|证明|履历)|\bofficial\b|(?:company|organization|institution)['’]?s? own|\bcompany (?:source|website)\b/i.test(s)
 // Company roles are parsed only when a named employer is attached to
 // the title. Other people searches must remain available to the caller.
 const offices={
  CEO:executive,
  CTO:/\bCTO\b|chief (?:technology|technical) officer|首席技术官|首席科技官/i,
  CFO:/\bCFO\b|chief financial officer|首席财务官/i,
  COO:/\bCOO\b|chief operating officer|首席运营官/i,
  CIO:/\bCIO\b|chief information officer|首席信息官/i,
  CMO:/\bCMO\b|chief marketing officer|首席营销官/i
 }
 const founder=/\b(?:co[- ]?)?founder\b|\b(?:co[- ]?)?founded\b|创始人|创办人|创立者/i
 const joint=/\bco[- ]?found(?:ed|er)\b|联合创始人|共同创办人|联合创办人/i
 const officeKey=role=>role===dual?'CEO':Object.keys(offices).find(k=>role===k||role.endsWith(' and '+k)&&/^(?:Co-founder|Founder) and /.test(role))
 const departed=/\b(?:former|previous|ex[- ]|retired|interim|acting|deputy|assistant|outgoing|incoming|designate|resigned|resigns|departed|replaced|stepping down|stepped down|served as|used to be|previously|until|succeeded by|was|were|had been|will be|will become)\b|前任|首任|历任|卸任|代理|离职|已辞任|曾任|曾经|上一任|候任/i
 // Only carry over a named organization in the immediately preceding
 // clause. An open-ended topic or a comparison is not a named employer.
 function previousOrg(input,phrase){
  const prior=clauses(input.slice(0,input.lastIndexOf(phrase))).map(tidy).filter(Boolean).at(-1)||''
  const en=prior.match(/^(?:at |for |regarding |about |(?:i(?:'m| am) (?:researching|looking at|interested in) ))?([A-Z][\p{L}\d'&.-]*(?: (?:of |the )?[A-Z][\p{L}\d'&.-]*){0,5}(?:, (?:Inc|Corp|Ltd|LLC|plc)\.?)?)$/iu)?.[1]
  if(en&&/^\p{Lu}/u.test(en)&&!/\b(?:and|or|versus|vs|compare|who|what|company|startup|team|review|the)\b/i.test(en))return en
  const cn=prior.replace(/^(?:关于|对于|我(?:正在|想|在)(?:了解|研究|关注|考察|看看|查一下)|请帮我查一下)/,'').replace(/的(?:财务|运营|管理|技术)(?:目前|现在|如今)?由谁负责$/,'').trim()
  if(/^[\u3400-\u9fff]{2,20}$/.test(cn)&&!/(?:和|还是|对比|分别|这家|那家|公司有|我|找|查|问|知道|想|需要|具体|帮助|董事长|首席)/.test(cn))return cn
  return ''
 }
 function chineseOrg(input,phrase,before){
  const prefix=before.split(/(?:帮我|请)?(?:寻找|找到|找出|找|介绍|查一下|查找|联系|了解|邀请|请问|想知道|知道|认识|确认|查证)/).at(-1)
   .replace(/^(?:\s*(?:一下子|一下|下|一位|目前|现在|现任|当前|如今|谁是|谁正在|谁在|谁担任|谁|担任|同时|在|兼任|出任|的))+/,'')
   .replace(/(?:\s*(?:的|是|现在|当前|现任|目前|如今|现有|由谁|由哪一位|由哪位|是谁|谁在|谁|哪一位|哪位|来|负责|兼任|兼|也是|同时|担任|出任|联合创始人|共同创办人|联合创办人|创始人|创办人|创立者|和|那位|且|在))+\s*$/,'').trim()
  return !prefix||/^(?:它|这家企业|这家公司|该公司|该机构|其|这家机构)$/.test(prefix)?previousOrg(input,phrase):prefix
 }
 function englishOrg(input,phrase,prefix){
  const before=prefix.match(/\b(?:at|for|of|within|with)\s+(?:the\s+)?(.+?)\s+(?:(?:now|currently|also|both)\s+)*(?:(?:serves?|serving|acts?|working)\s+)?as(?:\s+(?:its|their|the|current))*$/i)
  if(before&&!/\b(?:and|or|from|as|in|who|is|at|for|leads?|runs?)\b/i.test(before[1]))return before[1]
  const possessive=prefix.replace(/^.*?\b(?:find|contact|reach|who is|name|identify|to|connect with)\s+(?:the\s+)?/i,'')
   .match(/^([A-Z][\p{L}\d'& ,.-]+?)['’]s(?:\s+(?:current|present))?$/iu)
  if(possessive)return possessive[1]
  if(/\b(?:its|their|the|current|as|both|who|is)\s*$/i.test(prefix)||!prefix)return previousOrg(input,phrase)
  return ''
 }
 function corporateIntent(input){
  const parts=clauses(input)
  const rows=parts.filter(s=>Object.values(offices).some(re=>re.test(s)))
  if(rows.length!==1)return null
  const phrase=tidy(rows[0])
  const matches=Object.keys(offices).filter(k=>offices[k].test(phrase))
  if(matches.length!==1||invalid.test(phrase)||departed.test(phrase)||chair.test(phrase)||title.test(phrase))return null
  // Do not discard a requirement just because it follows a comma.
  if(/\b(?:former|ex-)\s*(?:co[- ]?)?founder|非创始人|不是.{0,4}创始人/i.test(input))return null
  const key=matches[0],founding=founder.test(input)
  const double=combined.test(phrase)
  if(president.test(phrase)&&(!double||founding||/副总裁/i.test(phrase)))return null
  const pattern=double?combined:offices[key]
  const role=double?dual:(founding?joint.test(input)?'Co-founder and ':'Founder and ':'')+key
  const after=phrase.slice(phrase.search(pattern)).replace(pattern,'')
  const tail=after.match(/^(?:\s+(?:&|and)\s+(?:co[- ]?)?founder)?\s+(?:of|at|for)\s+(?:the\s+)?(.+?)(?=\s+(?:who|that|and |to |for |with |as |on |in |right now|today|currently)\b|$)/i)
  let org=tail?.[1]||''
  if(!org){
   const prefix=phrase.slice(0,phrase.search(pattern))
    .replace(/(?:\s+(?:and|&)\s*)?$/i,'')
    .replace(/(?:the |current )?(?:co[- ]?)?founder\s*$/i,'').trim()
   if(/[\u3400-\u9fff]/.test(phrase))org=chineseOrg(input,phrase,prefix)
   else{
    org=englishOrg(input,phrase,prefix)
    const bare=prefix.replace(/^.*?\b(?:find|contact|reach|who is|name|identify|to|connect with)\s+(?:the\s+)?/i,'')
     .replace(/^(?:the |current )+| (?:current|present)$/gi,'')
    if(!org&&!after.trim()&&/^[A-Z][\p{L}\d'&.-]+(?: [A-Z][\p{L}\d'&.-]+){0,4}$/u.test(bare))org=bare
   }
  }
  org=tidy(org).replace(/(?<!\bInc|\bCorp|\bLtd|\bCo)[.。]$/i,'')
  if(/^(?:总裁|董事长|首席执行官|首席技术官|首席财务官|president|CEO|CTO|CFO|Inc\.?|Corp\.?|Ltd\.?)$/i.test(org))return null
  if(!org||org.length<2||org.length>76||!/(?:\p{Lu}|[\u3400-\u9fff])/u.test(org)||/[|#@<>{}\[\]/\\]/.test(org)||
   /\b(?:who|what|which|whose|select|recommend|suggest|search|find|me|looking|help|the CEO|please|founder|their|startups?|company|companies|firms?|team|current|new CEO|SaaS tools)\b|这些|某家|多家|几家|哪些|团队的|创始人|业务|负责人|专家|一家|几位|多位|做过|做.*的|负责|从事|平台的|领域|方向|创业公司/i.test(org))return null
  return {org,role}
 }
 function intent(raw){
  const corporate=corporateIntent(tidy(raw).replace(/[,，]\s*(?=(?:Inc|Corp|Ltd|LLC|plc|Co)\b)/ig,', '))
  if(corporate)return corporate
  const input=tidy(raw),phrase=clauses(input).filter(s=>title.test(s)||chair.test(s)&&executive.test(s)).at(-1)||''
  if(!phrase||invalid.test(phrase)||departed.test(phrase)||/director (?:of|for) (?:marketing|engineering|product|research|sales|operations|communications)\b/i.test(phrase))return null
  let org=''
  if(/馆长|总干事|总署长|总局长|董事长/.test(phrase)){
   const before=phrase.split(/CEO|首席执行官|馆长|总干事|总署长|总局长|董事长/i)[0]
   org=chineseOrg(input,phrase,before)
  }else{
   const match=phrase.match(/\b(?:director(?:[- ]general)?|chair(?:man|woman|person)?|CEO|Chief Executive(?: Officer)?)(?: (?:and|&) (?:CEO|Chief Executive(?: Officer)?|chair(?:man|woman|person)?))? (?:at|of|for) (?:the )?([^?;!.,]+?)\s*[.]?$/i)
   const prefix=phrase.split(/\bdirector\b|\bchair(?:man|woman|person)?\b|CEO|Chief Executive/i)[0].trim()
   org=tidy(match?.[1]||englishOrg(input,phrase,prefix))
   if(!/\p{Lu}/u.test(org))return null
  }
  if(org.length<2||org.length>90||/(?:及其|分别|或是|以及|与|和|相关|多家|\band\b|\bor\b|\bwho\b)/i.test(org)||/[|#@<>{}\[\]/\\]/.test(org))return null
  return {org,role:chair.test(phrase)&&executive.test(phrase)?'Chairman and CEO':general.test(phrase)?'Director General':executive.test(phrase)?'Director and CEO':'Director'}
 }
 function roleOK(s,role){
  const key=officeKey(role)
  if(role===dual)return combined.test(s)&&!invalid.test(s)&&!departed.test(s)&&!/副总裁/.test(s)
  if(key)return offices[key].test(s)&&!departed.test(s)&&(!founder.test(role)||founder.test(s))&&(!joint.test(role)||joint.test(s))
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
 function fieldRows(source,field){
  const pattern=new RegExp('^[ \\t]*\\|[ \\t]*(?:'+field+')[ \\t]*=([\\s\\S]*?)(?=\\n[ \\t]*\\|[ \\t]*[\\w ]+[ \\t]*=|\\n[ \\t]*}}|(?![\\s\\S]))','im')
  const raw=source.match(pattern)?.[1]||''
  return raw.replace(/\[\[([^\]]+)\]\]/g,(_,pair)=>pair.split('|').at(-1))
   .replace(/\{\{\s*(?:indented plainlist|plainlist|ubl|ubli|ublist|unbulleted list|flatlist|hlist|bulleted list)\b/ig,'')
   // Some rosters present a person's office on a second visual line.
   // Join only a parenthetical label, never two separate names.
   .replace(/<br\s*\/?>\s*(?=\()/ig,' ')
   .replace(/[{}]/g,'').split(/[|\n*]|<br\s*\/?>/i).map(clean).filter(Boolean)
 }
 function peopleInOffice(page,role,norm){
  const key=officeKey(role)
  const source=content(page)
  const company=fields(source)
  if(company.defunct||company.dissolved||company.dissolution||company.fate&&/\b(?:defunct|dissolved|closed|liquidated)\b/i.test(company.fate))return ''
  const found=new Set()
  function add(raw,label){
   if(!label||departed.test(label)||/\bco[- ]?(?:ceo|chief executive)|\bvice[- ](?:ceo|cto|cfo)\b|\b(?:19|20)\d\d\s*[-–—]\s*(?:19|20)\d\d\b/i.test(label))return
   if(key&&role!==dual?!offices[key].test(label):!roleOK(label,role))return
   const name=tidy(raw)
   if(ScoutSocial.full(name)&&!/\band\b| & /.test(name))found.add(name)
  }
  for(const item of fieldRows(source,'key[ _]people')){
   const match=item.match(/^([^(),:]+?)[,\s]*\(([^()]*)\)$/)||item.match(/^(.+?)\s*(?:,| – | — |: )\s*(.+)$/)
   if(match)add(match[1],match[2])
  }
  // An embedded infobox may use numbered title and value pairs while
  // key_people lists earlier executives only. Never join distinct rows.
  for(const k of Object.keys(company).filter(k=>/^label\d+$/.test(k))){
   add(clean(company['data'+k.slice(5)]||''),clean(company[k]))
  }
  const names=[...found]
  if(names.length!==1)return ''
  if(founder.test(role)){
   const list=fieldRows(source,'founders?').flatMap(s=>s.split(/, *| and | & /i))
   if(!list.some(s=>norm(s)===norm(names[0])))return ''
   if(joint.test(role)&&list.filter(s=>ScoutSocial.full(s)).length<2)return ''
  }
  return names[0]
 }
 function companyTenure(page,profile,role,norm){
  const text=content(profile).split(/^==/m)[0],data=fields(text)
  if(data.deathdate||/\{\{\s*death date/i.test(text))return null
  const key=officeKey(role),match=role===dual?combined:offices[key]
  const orgKey=s=>norm(s).replace(/ (?:corporation|inc|llc|limited|ltd|plc|corp|ag|gmbh|s a)$/,'').trim()
  const aliases=[...new Set([page.title.replace(/ \((?:company|business|organization|software)\)$/i,''),clean(fields(content(page)).name||'')].map(orgKey).filter(t=>t.length>1))]
  const refers=s=>aliases.some(n=>(' '+norm(s)+' ').includes(' '+n+' '))
  const link=(s,pattern)=>{
   for(const m of s.matchAll(new RegExp(pattern.source,'gi'))){
    const tail=s.slice(m.index+m[0].length).split(/[.;]/)[0].slice(0,115)
    const at=tail.replace(/\bfor (?:[a-z-]+ ){1,5}(?=at\b)/,'').match(/^(?:(?!\b(?:was|until|former|left|previously|stepped down)\b).){0,65}?\b(?:of|at|for)\s+(.+)/i)
    if(!at)continue
    const employer=norm(at[1].replace(/^(?:the )?(?:(?:[a-z-]+ ){0,3}(?:company|provider|firm|startup|platform) )?/i,''))
    if(aliases.some(n=>(' '+employer+' ').startsWith(' '+n+' ')))return true
   }
   return false
  }
  const lead=text.split('\n').filter(l=>l.startsWith("'''")||/^(?:He|She|They) /.test(l))
    .map(l=>clean(l.replace(/\{\{[^{}]+}}/g,'')).replace(/\b([A-Z])\. /g,'$1 ')).join(' ')
  const sentences=lead.split(/(?<=[.!?]) +/).slice(0,5)
  const roles=fieldRows(text,'title')
  const titles=[...roles,clean(data.title||''),clean(data.knownfor||'')].filter(Boolean)
  const expired=s=>/\b(?:19|20)\d\d\s*(?:to|[-–—])\s*(?:19|20)\d\d\b/.test(s)||
   [...s.matchAll(/(?:^|\bsince |\bfrom |\()((?:19|20)\d\d)\b/gi)].some(m=>+m[1]>new Date().getFullYear())
  const current=sentences.filter(s=>/\b(?:is|has served|serves|has been|serving|best known as)\b/i.test(s)&&
   !departed.test(s.replace(/\bhas served as\b/ig,'is'))&&!expired(s))
  // A company roster anchors the exact person and job. A current-tense
  // biography must separately connect the job and this employer.
  const currentRole=current.some(s=>link(s,match))
  const currentTitle=titles.some(s=>link(s,match)&&!departed.test(s)&&!expired(s))
  if(!currentRole&&!currentTitle)return null
  // Separate prior positions from later ongoing roles in the same sentence.
  const ongoing=s=>!expired(s)&&/\b(?:since\s+\d{4}|\d{4}\s*[-–—]\s*present)\b/i.test(s)&&!departed.test(s)
  const currentTerm=ongoing(clean(data.term||''))||sentences.some(s=>refers(s)&&s.split(/,\s+(?:and )?as (?:its |the )?/i).some(part=>match.test(part)&&ongoing(part)))
  if(!currentRole&&!currentTerm)return null
  if(sentences.some(s=>link(s,match)&&/\b(?:former|previous|retired|outgoing|deputy|interim|no longer|used to be)\b/i.test(s)))return null
  if(expired(data.term||'')||data.successor||data.termend)return null
  if(titles.some(s=>link(s,match)&&expired(s)))return null
  if(sentences.some(s=>refers(s)&&/\b(?:left|resign(?:ed|s)|step(?:ping|ped) down|no longer|departed|replaced by|succeeded by)\b/i.test(s)))return null
  if(founder.test(role)){
   const creation=joint.test(role)?joint:founder
   const named=[...titles,...sentences].some(s=>link(s,creation)||creation.test(s)&&/\bco[- ]?founded\b/i.test(s)&&aliases.some(n=>(' '+norm(s.split(/\bco[- ]?founded\b/i)[1].replace(/^(?:\s*the )?(?:[a-z-]+ ){0,3}(?:company|startup|firm) /i,''))+' ').startsWith(' '+n+' ')))
   if(!named)return null
  }
  return role+' · '+page.title
 }
 function holder(page,role){
  const data=fields(content(page)),found=new Set()
  const add=raw=>{
   const name=clean(raw).replace(/^(?:Dr\.?|Prof\.?)\s+/,'').replace(/(?:<br.*|, (?:PhD|MD).*| \((?:CEO|director|since \d{4})\))$/i,'').trim()
   if(ScoutSocial.full(name)&&/^\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(name))found.add(name)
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
   for(const k of Object.keys(data).filter(k=>/^office\d*$/.test(k))){
    const suffix=k.slice(6), position=clean(data[k]).replace(/\bof (?:the )?board(?: of directors)?\b/i,'').trim()
    if(!chair.test(position)&&!executive.test(position))continue
    const employer=position.match(/\b(?:of|at|for)\s+(?:the\s+)?(.+)$/i)?.[1]
    if(!employer||norm(employer)!==norm(org))continue
    const start=Date.parse(clean(data['termstart'+suffix]||data['term'+suffix+'start']||''))
    if(data['termend'+suffix]||data['term'+suffix+'end']||data['successor'+suffix]||!Number.isFinite(start)||start>Date.now()||invalid.test(position))continue
    roles.push({position:position.replace(/\s+(?:of|at|for)\s+.+$/i,''),since:new Date(start).getUTCFullYear()})
   }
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
   if(!roleOK(caption,role)&&(role===dual||!biography))continue
   return [{title:clean(caption).slice(0,180),url:link}]
  }
  return []
 }
 // When the user requests an official citation, look for an up-to-date
 // employer-hosted biography. A result title, directory row, or an archived
 // announcement by itself cannot confirm the office.
 function officialBio(pages,host,org,name,role,norm){
  const contains=(s,label)=>(' '+norm(s)+' ').includes(' '+norm(label)+' ')
  for(const p of pages){
   const h=domain(p.url)
   if(!h||h!==host&&!h.endsWith('.'+host)||!/^https:\/\//i.test(p.url)||!contains(p.title,name))continue
   const path=new URL(p.url).pathname
   if(!contains(path,name)||!/(?:^|\/)(?:exec|executives?|bios?|leaders?|leadership|management|team|people|profiles?|corporate-officers|officers)(?:\/|\.|$)/i.test(path))continue
   const bio=tidy(p.text).replace(/\b(Inc|Corp|Ltd|Co)\.(?=\s)/gi,'$1').split(/(?<=[?!。！？])\s*|(?<=\.)\s+(?=[A-Z])/).slice(0,15)
   const sentence=bio.find(s=>s.length<=580&&contains(s,name)&&contains(s,shortOrg(org))&&
    /\b(?:is|serves as|has served as|has been)\b/i.test(s)&&roleOK(s,role)&&!departed.test(s.replace(/\bhas served as\b/i,'is')))
   if(sentence)return [{title:tidy(p.title).slice(0,180),url:p.url}]
  }
  return []
 }
 async function search(o,brief){
  const request=intent(o.b?.topic||brief.ctx.topic)
  if(!request)return []
  const {org,role}=request,{tool,get,norm}=o
  const needOfficial=official(o.b?.topic||brief.ctx.topic)
  const end=Date.now()+17500
  async function load(lang,params,multiple=false){
   const left=end-Date.now()
   if(left<1)throw Error('timeout')
   const api='https://'+lang+'.wikipedia.org/w/api.php?'
   const args={action:'query',format:'json',formatversion:2,origin:'*',redirects:1,converttitles:1,...params}
   const url=api+new URLSearchParams(args)
   let response
   try{response=await get(url,{},Math.min(7500,left))}
   catch(e){
    if(o.signal?.aborted||end-Date.now()<2400||!(e.name==='TypeError'||e.name==='TimeoutError'||/^50[0234]$/.test(e.message)))throw e
    response=await get(url,{},Math.min(5200,end-Date.now()))
   }
   const data=await response.json()
   if(data.error)throw Error(data.error.code)
   if(lang==='zh')return data.query
   if(multiple)return (data.query?.pages||[]).filter(p=>p.ns===0&&!p.missing&&!p.invalid&&p.pageprops?.disambiguation==null)
   const p=data.query?.pages?.[0]
   return p&&p.ns===0&&!p.missing&&!p.invalid&&p.pageprops?.disambiguation==null?p:null
  }
  const en=(titles,full=false)=>load('en',{titles,prop:'pageprops|revisions',rvslots:'main',rvprop:'content',...(!full&&{rvsection:0})})
  const page=await tool('work','Wikipedia · organization',async()=>{
   if(!/[\u3400-\u9fff]/.test(org)){
    const named=await en(org)
    if(!officeKey(role)&&role!=='Chairman and CEO')return named
    const base=shortOrg(org),expected=norm(base)
    const company=s=>shortOrg(s.replace(/ \((?:company|corporation|business|organization)\)$/i,''))
    const matches=t=>norm(company(t))===expected
    const suffix=s=>norm(s.replace(/ \((?:company|corporation|business|organization)\)$/i,'')).replace(expected,'').trim()
    const compatible=t=>matches(t)&&(base===org||!suffix(t)||suffix(t)===suffix(org))
    const box=/\{\{\s*infobox[ _]+(?:company|corporation|business|organization)\b/i
    if(named){
     const source=content(named),legal=clean(fields(source).name||'')
     // A company record with conflicting/ambiguous management cannot be
     // replaced with another organization just to obtain a usable name.
     if(box.test(source)||/^[ \t]*\|\s*(?:key[ _]people|label\d+)\s*=/im.test(source))
      return compatible(named.title)&&(!legal||compatible(legal))?named:null
    }
    // Ordinary words can lead to animal, object or place articles. Request
    // generic legal variants together and accept only one distinct entity
    // whose own company infobox and canonical title agree with this query.
    const spelled=base.replace(/\b[A-Z]{3,}\b/g,w=>w[0]+w.slice(1).toLowerCase())
    const titles=[...new Set([base,spelled].flatMap(v=>[v,v+' (company)',v+' Inc.',v+', Inc.',v+' Corporation',v+' Corp.',v+' Ltd.']))]
    const alternatives=await load('en',{titles:titles.join('|'),prop:'pageprops|revisions',rvslots:'main',rvprop:'content',rvsection:0},true)
    const candidates=new Map()
    for(const p of alternatives){
     const id=p.pageprops?.wikibase_item,raw=content(p)
     if(!/^Q[1-9]\d*$/.test(id)||!box.test(raw)||!matches(p.title))continue
     const legal=clean(fields(raw).name||'')
     if(!legal||!compatible(legal)||base!==org&&suffix(legal)!==suffix(org))continue
     candidates.set(id,p)
    }
    return candidates.size===1?[...candidates.values()][0]:null
   }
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
  const name=officeKey(role)||role==='Chairman and CEO'?peopleInOffice(page,role,norm):holder(page,role)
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
  const host=website(page)||domain(site)
  // A named officer need not have a separate encyclopedia article. In that
  // case require a first-party biography with the name, employer AND role.
  // Do not override an existing contradictory article or a founder condition.
  if(!profile&&host&&officeKey(role)&&!founder.test(role)&&o.exa&&end>Date.now()){
   const pages=await o.exa('work','site:'+host+' "'+name+'" '+role+' '+page.title,
    'Current corporate leadership biography. Include the statement naming the person, employer and current job. Exclude news releases.')
   const [primary]=officialBio(pages,host,page.title,name,role,norm)
   if(!primary)return []
   const headline=role+' - '+org,proof={...primary,excerpt:name+' · '+headline}
   const records=[{url:wiki(page.title),title:page.title+' · Wikipedia'}]
   return [{name,org,via:'leader',headline,jobs:[headline],place:'',url:records[0].url,
    about:headline,text:proof.excerpt,leader:{proof,records,verified:true}}]
  }
  if(!profile||norm(profile.title.replace(/ \([^)]+\)$/,''))!==norm(name))return []
  const office=officeKey(role)?companyTenure(page,profile,role,norm):tenure(profile,page.title,role,norm)
  if(!office)return []
  const raw=profile.revisions[0].slots.main.content
  let refs=references(raw,host,name,role,norm)
  if(needOfficial&&!refs.length&&host){
   refs=references(raw,host,name,role,norm,await officialSite(profile.pageprops?.wikibase_item))
  }
  if(needOfficial&&!refs.length&&host&&o.exa&&end>Date.now()){
   // Search only for already public identity attributes; no original brief.
   const pages=await o.exa('work','site:'+host+' "'+name+'" '+role+' '+page.title,
    'Find the current executive biography on the organization website, including the sentence with the name, position and employer. Exclude old announcements and archives.')
   refs=officialBio(pages,host,page.title,name,role,norm)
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
