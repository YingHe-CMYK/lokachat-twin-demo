// Reverse lookup from product capabilities. Wikipedia and Wikidata can share
// sources. A product feature never implies its founders personally built it.
const ScoutVentures=(()=>{
 const qid=s=>/^Q[1-9]\d*$/.test(s)
 const article=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const compact=s=>s.replace(/\s+/g,' ').trim()
 const bare=s=>s.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/'{2,}/g,'')
 const podcast=s=>/播客|podcast/i.test(s)
 const keys=ctx=>ctx.dimensionKeys||ctx.dimensions||[]
 const field=ctx=>keys(ctx).includes('field deployment')
 const destinations=ctx=>typeof ScoutMarket==='undefined'?[]:ScoutMarket.identify(ctx.topic||'')
  .filter(r=>keys(ctx).includes(r[1])&&r[4]?.test&&!(r[4] instanceof RegExp)).map(r=>r[1])
 const delivery=ctx=>keys(ctx).includes('drones')&&keys(ctx).includes('medical supplies')
 function queries(ctx){
  // Send topic words only, not messages, social handles or contact details.
  const topic=(ctx.dimensions||[]).join(' ')+' '+ctx.query
  const dimensions=keys(ctx)
  if(dimensions.includes('surplus food'))return ['"surplus food" app','"unsold food" discount app']
  if(dimensions.includes('web analytics'))return ['"web analytics" "cookies"','"web analytics" "privacy" founders']
  if(dimensions.includes('electronic signatures'))return ['"electronic signature" "open source"','"document signing" "self-hosted"']
  const identify=dimensions.find(d=>/^[a-z]+ recognition$/.test(d))
  if(identify&&dimensions.includes('mobile app')){
   const subject=identify.split(' ')[0]
   return [subject+' identification app',subject+' identify microphone app']
  }
  if(dimensions.includes('compensation claims')){
   const target=dimensions.find(k=>k!=='compensation claims'&&/^[a-z]+ [a-z]+$/.test(k))
   if(target)return [target+' compensation company',target.split(' ')[0]+' compensation claims founded']
  }
  if(dimensions.includes('newsletter'))return ['"newsletter" "publishing" platform','"open source" publishing newsletter']
  if(dimensions.includes('calendar availability')&&dimensions.includes('booking link'))return ['scheduling calendar link','appointment scheduling service founded']
  if(keys(ctx).includes('video dubbing'))return ['dubbing "voice cloning" founded','video dubbing "voice" company']
  if(keys(ctx).includes('food sharing'))return ['"food sharing" app founded','"food" "neighbours" app founder']
  if(keys(ctx).includes('global employment'))return ['"global" payroll founded','employment payroll hire platform']
  if(delivery(ctx))return ['drone delivery medical supplies company','drones medical deliveries '+(destinations(ctx)[0]||'hospitals')]
  if(podcast(topic)&&/剪辑|音频|后期|响度|降噪|audio|editing/i.test(topic))
   return ['podcast audio editing software founded','"podcast" "audio" "editing" "founded"']
  const omit=/^(?:founders?|entrepreneurs?|who|company|startups?|software|platform|building|based|please|would|from|with|their|that|projects?|product|find|help|want|have|shipped|at|the|what|looking|for|firms?|how|can|and|this|are|build|technical|partnership|least|three|people)$/i
  const tokens=(ctx.query||'').replace(/\S*(?:@|:\/\/)\S*/g,'').match(/[a-z][a-z0-9-]{1,25}/ig)||[]
  const terms=[...new Set(tokens.filter(v=>!omit.test(v)))].slice(0,4)
  if(!terms.length)return []
  if(ctx.business&&keys(ctx).length>=2){
   const primary=[...new Set(keys(ctx).map(k=>k.split(' ').at(-1)).filter(Boolean))].slice(0,3)
   const focus=keys(ctx).find(k=>/^[a-z]+(?:[- ][a-z]+){1,4}$/i.test(k))
   return [primary.join(' ')+' app',focus?'"'+focus+'" founded':terms.join(' ')+' company']
  }
  const subject=terms.join(' ')
  return [subject+' founded',subject+' company founders']
 }
 function founders(source){
  // Read only the founder field in the first infobox. Do not harvest names
  // from captions, citations, the leadership list, or an acquirer's history.
  const box=source.match(/\{\{\s*infobox[ _]+(?:company|business|organization|software|website)\b/i)
  if(!box)return []
  const lines=source.slice(box.index,box.index+6500).split('\n')
  const rows=[]
  for(const line of lines){
   if(/^\s*}}/.test(line)&&rows.length)break
   if(/^\s*\|\s*founders?\s*=/i.test(line))rows.push(line.replace(/^[^=]+=/,''))
   else if(rows.length){
    if(/^\s*\|\s*[\w -]+\s*=/.test(line))break
    rows.push(line)
   }
  }
  return [...new Set(bare(rows.join('\n'))
   .replace(/\{\{\s*(?:plainlist|flatlist|unbulleted list|ubl|hlist|bulleted list|nowrap)\s*\|/gi,'')
   .replace(/\{\{(?:,|·|•)\}\}/g,'\n').replace(/}}/g,'')
   .replace(/<br\s*\/?>|\s+(?:and|&)\s+|[,;*|•]/gi,'\n')
   .split('\n').map(compact).filter(s=>/^\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(s)
    &&!/\b(?:Inc|Corp|PLC|Ltd|LLC|Foundation|Media|Productions|Software|Technology|Group|Partners|Studios|Company|Records|Systems|University|Technologies)\b/i.test(s)
    &&ScoutSocial.full(s)))].slice(0,8)
 }
 // A full name must appear literally in a founding sentence about this
 // product. Never reconstruct a missing surname from a sibling's name.
 function narrative(lines,org,norm){
  const names=[]
  const orgKey=norm(org)
  const isOrg=s=>norm(s).replace(/ (?:inc|ltd|llc|limited|corp|corporation)$/,'')===orgKey
  for(const line of lines){
   if(transfer.test(line)||/\b(?:denied|mistakenly|allegedly|not|rumou?red)\b/i.test(line))continue
   const text=line.replace(/^(?:In (?:\w+ )?\d{4}|Originally),? /,'')
   const event=text.match(/^(.{2,75}?) (?:was|is) (?:originally )?(?:co[- ]?)?founded(?: in (?:\w+ )?\d{4})?(?: in [^,.;]{2,48}?)? by (?:brothers |sisters |siblings )?(.{3,215}?)(?:[.;]|$)/i)
   const agent=text.match(/^(.{3,180}?) (?:co[- ]?)?founded (.{2,75}?)(?: in |,|[.;]|$)/i)
   const group=event&&isOrg(event[1])?event[2]:agent&&isOrg(agent[2])?agent[1]:''
   for(const part of group.split(/\b(?:who|which|with funding|joined|and later|before|alongside investor|with help)\b/i)[0].split(/,| and | & /)){
    const name=part.trim().replace(/^(?:and |entrepreneur |engineer )/,'').replace(/ in (?:\w+ )?\d{4}$/,'')
    if(/^\p{Lu}[\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+){1,3}$/u.test(name)&&ScoutSocial.full(name)&&!/\b(?:Inc|LLC|Media|Records|Foundation|Software|Systems|Technologies|Studios|Ltd|Institute|University)\b/i.test(name))names.push(name)
   }
  }
  return [...new Set(names)].slice(0,8)
 }
 // Keep the action, delivered item and destination in the same sentence.
 // An address elsewhere, a planned contract or a simulation is not a delivery.
 const transfer=/\b(?:acquir(?:ed|es|ing)|acquisitions?|takeover|took over|bought|sold (?:off |to )|purchased|absorbed|merged with|parent company|subsidiary|competitors?|rivals?|partners? with|partnered with|investment in|invested in|discontinued|no longer|does not|instead of|future plans?|plans? to|hopes? to|not yet|will launch)\b/i
 function ownLines(lines,org,norm){
  // Keep business claims anchored to this article's subject. Pronouns inherit
  // at most two sentences, and never cross an acquisition or a new subject.
  const out=[],key=norm(org)+' '
  let remaining=0
  for(const text of lines){
   const direct=(norm(text)+' ').startsWith(key)
   if(transfer.test(text)){remaining=0;continue}
   if(direct)remaining=2
   else if(remaining&&/^(?:It|Its|The (?:company|application|app|software|service|platform|product|team|firm)|Users (?:share|can|select|choose|create|upload|invite|book|schedule|send|search|record|scan))\b/.test(text))remaining--
   else{remaining=0;continue}
   out.push(text)
  }
  return out
 }
 function implementation(lines,org,brief,o){
  const {ctx,taskOK}=brief
  const transit=delivery(ctx),markets=destinations(ctx)
  const excluded=/\b(?:simulat\w*|mock|dummy|hypothetical|plans?|planned|planning|propos\w*|future|targets?|intend\w*|aims?|hopes?|could|might|would|will|expects?|expected|seeks?|failed|never|not|no longer|denied|cancelled|headquarters?|headquartered|based in|offices? in|founded in)\b/i
  const completed=/\b(?:delivered|transported|flew|shipped|distributed|carried|deliver(?:s|ing)|carrying|transporting|completed|made (?:[\w,.]+ ){0,5}deliveries|began (?:deliveries|operations)|launched operations)\b/i
  const items=/\b(?:blood(?: products?)?|plasma|platelets?|vaccines?|doses?|medication|medicines?|drugs?|antibiotics?|medical (?:supplies|products|equipment)|test (?:kits?|samples?))\b/i
  const place=/\b(?:in|to|across|throughout|into)\s+(?:[\w-]+\s+){0,4}[A-Z][\p{L}’-]+\b/u
  const name=' '+o.norm(org)+' '
  const belongs=s=>(' '+o.norm(s)+' ').includes(name)||/^(?:In [^,]{2,28}, )?(?:[Tt]he company|[Ii]t|[Ii]ts (?:drones|aircraft))\b/.test(s)
  const list=[]
  for(const s of lines){
   if(!taskOK(s)||excluded.test(s)||transfer.test(s)||!belongs(s)||s.length>330)continue
   if(transit){
    const verb=s.search(completed)
    if(verb<0||!items.test(s))continue
    const outcome=s.slice(verb)
    if(!place.test(outcome))continue
    if(markets.some(region=>!brief.features(outcome).includes(ctx.dimensions[keys(ctx).indexOf(region)])))continue
   }
   if(transit&&/\b(?:agreement|contract|deal|permission|approval) to (?:provide|deliver|ship|supply)/i.test(s)&&!/\b(?:delivered|transported|shipped)\b/i.test(s))continue
   const match=typeof ScoutMarket!=='undefined'&&ctx.business?ScoutMarket.passage(brief,s):{v:s}
   if(!match?.v||!taskOK(match.v))continue
   const score=8*Number(/\b(?:delivered|shipped|transported|distributed|deployed)\b/i.test(s))+
    4*Number(/\b(?:blood|plasma|vaccines?|medicines?|medical supplies)\b/i.test(s))+
    2*Number(/\b(?:19|20)\d\d\b/.test(s))+2*Number(/\b(?:thousand|million|\d+,\d+)\b/i.test(s))+
    Number((' '+o.norm(s)+' ').includes(name))
   list.push({text:match.v,score})
  }
  return list.sort((a,b)=>b.score-a.score||a.text.length-b.text.length)[0]?.text
 }
 function product(p,brief,o){
  const {ctx,features,taskOK}=brief
  const id=p.pageprops?.wikibase_item
  if(!qid(id)||p.ns!==0||!p.title||p.pageprops?.disambiguation!=null)return
  const org=p.title.replace(/\s+\((?:[\w-]+ ){0,5}(?:company|app|software|website|platform|service|application)\)$/i,'')
  const raw=p.revisions?.[0]?.slots?.main?.content||''
  if(!raw||raw.length>180000)return
  const source=raw.replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,'')
  const body=bare(source.split(/^==\s*(?:References|See also|External links|Notes)\s*==/im)[0])
   .replace(/\{\{[^{}]*}}/g,' ').replace(/\{\{[^{}]*}}/g,' ')
   .replace(/^\s*(?:[|=*#!]|}}).*$/gm,'').replace(/<[^>]+>/g,' ')
  const lines=body.split(/\n+|(?<=[.?!]) +/).map(compact).filter(s=>s.length>18&&s.length<=680&&!/https?:|[{}|<>]/i.test(s))
  const boxNames=founders(source.split(/^==/m)[0])
  // The credited original software author can be a legal entity distinct
  // from the present developer. Never follow developer / owner / parent here.
  const author=compact(bare(source.split(/^==/m)[0].match(/^[ \t]*\|[ \t]*(?:author|original_author)[ \t]*=[ \t]*([^\n]+)/im)?.[1]||''))
  const branded=author.length<=95&&o.norm(author).startsWith(o.norm(org)+' ')&&!/[{}|<>]/.test(author)
  const people=boxNames.length?boxNames:narrative(lines,org,o.norm)
  const nameList=people.length?people:branded?narrative(lines,author.replace(/ (?:Inc|Ltd|LLC|Limited|Corp|Corporation)\.?$/i,''),o.norm):[]
  const names=nameList.filter(n=>!ctx.name||o.norm(ctx.name)===o.norm(n))
  const links=new Map()
  for(const [_,target,display] of source.matchAll(/\[\[([^\]|:#\n]{3,99})(?:\|([^\]\n]{2,75}))?\]\]/g)){
   const label=(display||target).replace(/\s+\([^()]+\)$/,'')
   const name=names.find(n=>o.norm(label)===o.norm(n)&&o.norm(target.replace(/\s+\([^()]+\)$/,''))===o.norm(n))
   if(name)links.set(name,target)
  }
  if(!names.length)return
  if(field(ctx)){
   const summary=implementation(lines,org,brief,o)
   if(summary)return {id,title:p.title,org,names,summary,operational:true}
   if(delivery(ctx))return
  }
  const audio=podcast((ctx.dimensions||[]).join(' '))&&/audio|音频|后期|剪辑/i.test(ctx.query+' '+ctx.topic)
  const scoped=ctx.business?ownLines(lines,org,o.norm):lines.filter(s=>!transfer.test(s))
  // A platform field belongs to this product. A phone mentioned in a
  // comparison, an investor's biography or a citation elsewhere does not.
  if(keys(ctx).includes('mobile app')){
   const platforms=source.split(/^==/m)[0].match(/^[ \t]*\|[ \t]*(?:operating_system|operating system|platforms?)[ \t]*=[ \t]*([\s\S]*?)(?=\n[ \t]*(?:\|[ \t]*[\w -]+[ \t]*=|}}))/im)?.[1]
   const value=compact(bare(platforms||'').split(/\b(?:deprecated|former|discontinued)\b/i)[0].replace(/\{\{(?:Plainlist|flatlist|ubl)\s*\|/i,'').replace(/<br\s*\/?>|\s*\*\s*/gi,', ').replace(/\b[A-Za-z]+:\s*,\s*/g,'').replace(/^,\s*|,\s*$/g,''))
   if(value.length<=180&&!/[{}|<>]/.test(value)&&/\b(?:iOS|iPhone|Android|Windows Phone|mobile)\b/i.test(value)&&!/\b(?:not|plans?|formerly)\b/i.test(value)){
    const line=scoped.findIndex(s=>features(s).length&&/\b(?:application|app|service|program|software|tool)\b/i.test(s))
    if(line>=0)scoped[line]+=' · Platforms · '+value
   }
  }
  const relevant=scoped.filter(s=>features(s).length||audio&&/transcri|audio|edit(?:ing|or)|speech|loudness|background noise/i.test(s))
  if(!relevant.length)return
  const text=relevant.join(' ')
  if(audio&&!/(?:audio|podcast|recording|music|speech).{0,45}(?:tool|platform|software|workstation|editor|editing|post.production|studio)|(?:software|platform|studio|create|edit|record).{0,34}(?:audio|podcasts?|multi.track)/i.test(body))return
  if(audio&&(!podcast(text)||!/transcri|edit(?:ing|or)|enhanc|noise|loudness|mastering/i.test(text)))return
  if(!audio&&!taskOK(text))return
  if(ctx.business&&!field(ctx)){
   // Require evidence of an offering. An article mentioning the problem in
   // a supplier, legal dispute, or acquisition is not product evidence.
   const offering=/\b(?:app|application|software|platform|tool|service|mobile application|product|users?|designed to|enables?|lets?|helps?|allows?|offers?|provides?|manufactures?|developed|launched|created)\b/i
   const connected=scoped.some((line,i)=>{
    const passage=scoped.slice(i,i+3).join(' ')
    return passage.length<=710&&offering.test(passage)&&taskOK(passage)
   })
   if(!connected)return
  }
  // Using a piece of equipment on a farm does not make a producer its developer.
  if(/设备|自动化硬件|机器人|equipment|robotics/i.test(ctx.topic)&&!lines.some(line=>
    /develop(?:ed|s|ing)|manufactur|design(?:s|ed)|built|produces?|makes?|sells?/i.test(line)&&
    /equipment|robot(?:ics|s)?|machin(?:ery|es?)|hardware|weeder/i.test(line)&&features(line).length))return
  if(/真正带到|实际落地|已交付|已部署|field-tested|deployed (?:at|in|on)/i.test(ctx.topic)&&!/operational|in the field|used by|acres|delivered|commercially|deployed/i.test(text))return
  // Prefer concrete implementation sentences to general descriptions.
  const weight=s=>features(s).length+(o.norm(s).startsWith(o.norm(org)+' ')?0.2:0)+(audio&&/automat.{0,50}(?:transcri|edit|speech|noise)|edit (?:a |the )?transcript|noise reduction|loudness/i.test(s)?5:0)
  const selected=[]
  const seen=new Set()
  for(const s of relevant.sort((a,b)=>weight(b)-weight(a))){
   const facets=features(s)
   if(!facets.some(v=>!seen.has(v))&&!(audio&&/transcri|edit(?:ing|or)|noise|loudness/i.test(s)&&!selected.some(t=>/transcri|edit(?:ing|or)|noise|loudness/i.test(t))))continue
   facets.forEach(v=>seen.add(v))
   selected.push(s)
   if(selected.length>=3)break
  }
  if(!selected.length)return
  const website=source.split(/^==/m)[0].match(/^[ \t]*\|[ \t]*(?:website|homepage)[ \t]*=[ \t]*([^\n]+)/im)?.[1]||''
  const domain=website.match(/^(?:\{\{\s*(?:URL|official website)\s*\|\s*|\[)?(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:$|[\/|}\]\s])/i)?.[1]
  const site=domain?'https://'+domain+'/':''
  return {id,title:p.title,org,names,links,site,summary:selected.join(' … ')}
 }
 // Reverse a founder name to a public person record. A name match alone
 // never establishes identity, even when the firm has a single founder.
 async function biographies(products,companies,o,read,entities,ids){
  const targets=[]
  for(const p of products){
   const company=companies[p.id]
   if(!p.links||!company||ids(company,'P31').includes('Q5'))continue
   for(const name of p.names){
    const title=p.links.get(name)||name
    if(o.valid?.(article(title))&&(!ids(company,'P112').length||p.links.has(name)))targets.push({p,name,title})
   }
  }
  if(!targets.length)return new Map()
  const titles=[...new Set(targets.map(t=>t.title))].slice(0,12)
  const pages=await o.tool('identity','Wikipedia · founder biographies',async()=>{
   const data=await read('en.wikipedia.org',{action:'query',titles:titles.join('|'),prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})
   return data.query?.pages||[]
  },[])
  const claims=[]
  for(const {p,name,title} of targets){
   const page=pages.find(page=>page?.ns===0&&page.title===title&&page.pageprops?.disambiguation==null&&!page.missing)
   const id=page?.pageprops?.wikibase_item
   if(!qid(id)||id===p.id)continue
   const source=page.revisions?.[0]?.slots?.main?.content||''
   const prose=bare(source.split(/^==/m)[0].replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,''))
    .replace(/\{\{[^{}]*}}/g,' ').replace(/\{\{[^{}]*}}/g,' ').replace(/^\s*(?:[|=*#!]|}}).*$/gm,'').replace(/<[^>]+>/g,' ')
   const lines=prose.split(/\n+|(?<=[.?!]) +/).map(compact).filter(s=>s.length>15&&s.length<530&&!/[{}|<>]/.test(s))
   const same=s=>(' '+o.norm(s)+' ').startsWith(' '+o.norm(name)+' ')
   const intro=lines.find(s=>same(s))
   if(!intro)continue
   for(const line of lines.slice(lines.indexOf(intro),lines.indexOf(intro)+3)){
    const subjectName=line.replace(/^(?:Before|After|In) [^,;]{1,45}, /,'')
    if(!same(subjectName)&&!/^(?:He|She|They)\b/.test(subjectName)&&!(subjectName.startsWith(name.split(' ')[0]+' was ')&&line!==intro))break
    if(/\b(?:never|not|allegedly|rumou?red|advisor|investor in|wife of|son of|daughter of|worked for|alongside the founder|unrelated)\b/i.test(line))continue
    const role=line.match(/\b(co[- ]?)?(?:founded|founding(?! (?:key|team|member|employee|partner|engineer)\b)|founder (?:of|at)|founder and (?:CEO|CTO|president|first CEO) of) (.+)/i)
    if(!role||transfer.test(line.slice(0,role.index)))continue
    const subject=role[2].replace(/^(?:(?:the|a|an) )?(?:[a-z-]+ ){0,4}(?:company|application|app|service|platform|startup|firm|software|business),? /,'')
    if(!(' '+o.norm(subject)+' ').startsWith(' '+o.norm(p.org)+' '))continue
    const roster=ids(companies[p.id],'P112')
    if(roster.length&&!roster.includes(id))continue
    const introBox=source.split(/^==/m)[0]
    const url=article(title)
    let site
    if(/\{\{\s*Infobox person\b/i.test(introBox)){
     const field=introBox.match(/^[ \t]*\|[ \t]*(?:website|homepage)[ \t]*=[ \t]*([^\n]+)/im)?.[1]||''
     const address=field.match(/^(?:\{\{\s*(?:url|official website)\s*\|\s*|\[)?(?:https?:\/\/)?((?:[a-z\d-]+\.)+[a-z]{2,}(?:\/[^\s}\]|<>]*)?)(?=[\s}\]|]|$)/i)?.[1]
     const safe=address&&o.valid('https://'+address)
     if(safe){
      const hostname=new URL(safe).hostname.replace(/^www\./,'')
      const identity=o.norm(name).split(' '),brand=o.norm(hostname.split('.')[0]).replace(/ /g,'')
      if(brand.startsWith(identity[0])&&brand.endsWith(identity.at(-1))&&!hostname.includes(o.norm(p.org).replace(/ /g,'')))
       site={url:safe,source:url}
     }
    }
    // Only exact-name citations to a dedicated person profile. Such a page
    // is biography evidence; never label it as a personal website or contact.
    let profile
    for(const [ref] of source.matchAll(/<ref\b[^>]*>(?:(?!<\/ref>)[\s\S]){1,2200}<\/ref>/ig)){
     const label=compact(ref.match(/\|\s*title\s*=\s*([^|}<>]{4,130})/i)?.[1]||'')
     const href=o.valid(ref.match(/\|\s*url\s*=\s*(https:\/\/[^\s|}<>]+)/i)?.[1])
     if(o.norm(label)!==o.norm(name)||!href)continue
     const u=new URL(href),path=u.pathname.split('/').filter(Boolean)
     if(!/\.(?:org|edu|ac\.[a-z]{2})$/.test(u.hostname)||!/(?:^|\/)(?:honorees?|speakers?|profiles?|people|staff|team|fellows?)\//i.test(u.pathname)||o.norm(path.at(-1))!==o.norm(name))continue
     profile={url:href,title:label+' · '+u.hostname,excerpt:label}
     break
    }
    claims.push({p,name,id,co:!!role[1],title,url,site,profile,excerpt:line===intro?line:intro+' '+line})
    break
   }
  }
  const people=await entities([...new Set(claims.map(r=>r.id))],'Wikidata · person identities')
  const output=new Map()
  for(const c of claims){
   const person=people[c.id]
   if(!person||person.id!==c.id||!ids(person,'P31').includes('Q5')||person.claims?.P570?.length)continue
   if(![person.labels?.en,...(person.aliases?.en||[])].some(v=>o.norm(v?.value||'')===o.norm(c.name)))continue
   output.set(c.p.id+'|'+c.name,{...c,person})
  }
  return output
 }
 // A directory is a second identity source, never the product proof.
 // Select it by an observed domain, then check both the live company record
 // and the named founder entry. Never construct a profile from someone's name.
 async function directory(products,companies,o,ids,deadline){
  const out=new Map()
  if(typeof ScoutDiscovery==='undefined'||!o.valid)return out
  const host=s=>{
   try{return new URL(o.valid(s.replace(/^http:/,'https:'))).hostname.replace(/^www\./,'')}catch{return ''}
  }
  const key=s=>o.norm(s).replace(/ (?:inc|ltd|llc|limited|corporation|corp)$/,'').replace(/ /g,'')
  const choices=[]
  for(const p of products){
   if(!p.links||ids(companies[p.id],'P31').includes('Q5'))continue
   const urls=(companies[p.id]?.claims?.P856||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
    .map(c=>c.mainsnak?.datavalue?.value).filter(s=>typeof s==='string').map(s=>s.replace(/^http:/,'https:'))
   const hosts=[...new Set([...urls,p.site].map(host).filter(Boolean))]
   // Language and country variants can have distinct domains. When more
   // than one is listed, only use the website given in the product article.
   const domain=host(p.site)|| (hosts.length===1?hosts[0]:'')
   if(domain)choices.push({p,domain})
  }
  if(!choices.length)return out
  const index=await o.tool('work','YC · company domain',()=>ScoutDiscovery.corpus(o),null)
  if(!index?.items)return out
  await Promise.all(choices.slice(0,4).map(({p,domain})=>o.tool('identity','YC · founding team',async()=>{
   const eligible=index.items.filter(row=>row[3]===domain)
   if(eligible.length!==1||Date.now()>=deadline-250)return
   const [id,batch,slug]=eligible[0]
   if(!/^[a-z]+-\d{4}$/.test(batch)||!/^[a-z0-9-]{1,149}$/.test(slug))return
   const path='https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json'
   const project=await (await o.get(path,{},Math.min(5500,deadline-Date.now()))).json()
   const url='https://www.ycombinator.com/companies/'+slug
   if(project.id!==id||project.slug!==slug||project.url!==url||host(project.website)!==domain||
    key(project.name)!==key(p.org)||!['Active','Public','Acquired'].includes(project.status)||!Array.isArray(project.founders))return
   for(const name of p.names){
    const people=project.founders.filter(f=>o.norm(f.full_name)===o.norm(name))
    if(people.length!==1)continue
    const f=people[0],role=compact(f.title||'')
    if(/\b(?:investor|advisor|chair of the board|founder in residence)\b/i.test(role))continue
    if(f.is_active!==true&&!/\bfounder\b/i.test(role))continue
    const profile=o.valid(f.linkedin_url)
    if(!/^https:\/\/(?:www\.)?linkedin\.com\/in\/[\w.-]{2,100}\/?$/i.test(profile)||project.founders.some(g=>g!==f&&o.valid(g.linkedin_url)===profile))continue
    out.set(p.id+'|'+name,{url,title:project.name+' · Y Combinator',excerpt:name+' · '+(role||'Founder'),profile,co:project.founders.length>1})
   }
  },null)))
  return out
 }
 async function search(o,brief){
  const {ctx}=brief,{get,tool,norm}=o
  if(ctx.role!=='founder'||ctx.org||ctx.region||!ctx.dimensions?.length)return []
  const deadline=Date.now()+(field(ctx)?18500:11000)
  async function read(domain,params){
   const time=deadline-Date.now()
   if(time<=0)throw Error('timeout')
   const url='https://'+domain+'/w/api.php?'+new URLSearchParams({...params,origin:'*',format:'json',formatversion:2})
   const data=await (await get(url,{},Math.min(6500,time))).json()
   if(data.error)throw Error(data.error.code)
   return data
  }
  const groups=await Promise.all(queries(ctx).map(gsrsearch=>tool('work','Wikipedia · product search',async()=>{
   const data=await read('en.wikipedia.org',{action:'query',generator:'search',gsrsearch,gsrnamespace:0,gsrlimit:gsrsearch.startsWith('"')?10:5,
    prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})
   return (data.query?.pages||[]).sort((a,b)=>a.index-b.index).map(p=>product(p,brief,o)).filter(Boolean)
  },[])))
  const products=[...new Map(groups.flat().map(p=>[p.id,p])).values()]
  if(!products.length)return []
  const entities=async(ids,label)=>ids.length?tool('work',label,async()=>{
   const data=await read('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|aliases|sitelinks',sitefilter:'enwiki',languages:'en'})
   if(!data.entities)throw Error('missing entities')
   return data.entities
  },{}):{}
  const ids=(entity,field)=>(entity?.claims?.[field]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
   .map(c=>c.mainsnak?.datavalue?.value?.id).filter(qid)
  const companies=await entities(products.map(p=>p.id),'Wikidata · founder claims')
  const founders=[...new Set(products.flatMap(p=>ids(companies[p.id],'P112')))].slice(0,30)
  const [people,bios,profiles]=await Promise.all([entities(founders,'Wikidata · people'),biographies(products,companies,o,read,entities,ids),directory(products,companies,o,ids,deadline)])
  const results=products.map(p=>{
   const ended=(entity,key)=>(entity?.claims?.[key]||[]).some(c=>c.rank!=='deprecated'&&c.mainsnak?.snaktype!=='novalue')
   if(ended(companies[p.id],'P576')||ids(companies[p.id],'P31').includes('Q5'))return []
   const credits=ids(companies[p.id],'P112')
   const names=credits.map(id=>people[id]).filter(v=>ids(v,'P31').includes('Q5')&&!ended(v,'P570'))
   return p.names.map(name=>{
    const companyURL=article(p.title)
    const matches=names.filter(v=>[v.labels?.en,...(v.aliases?.en||[])].some(label=>norm(label?.value||'')===norm(name)))
    const bio=bios.get(p.id+'|'+name)
    const person=matches.length===1?matches[0]:bio?.person
    const profile=profiles.get(p.id+'|'+name)
    const confirmed=!!(person||profile&&!matches.length)
    const routes=person&&typeof ScoutFirmResearch!=='undefined'&&ScoutFirmResearch.channels?ScoutFirmResearch.channels(person,companies[p.id],p.org,o):{}
    const {xAccount,github,linkedin}=routes
    const homepage=routes.homepage||(!person?.claims?.P856?.length?bio?.site:undefined)
    const record={title:'Wikidata · '+p.org+(confirmed?' · P112':''),
     url:'https://www.wikidata.org/wiki/'+p.id+(confirmed?'#P112':'')}
    const co=credits.length>1||bio&&(bio.co||p.names.length>1)||profile&&(profile.co||p.names.length>1)
    const headline=(co?'Co-founder':'Founder')+' - '+p.org
    const summary=!p.operational&&p.summary.length>310?p.summary.slice(0,307).replace(/ \S*$/,'')+'…':p.summary
    const proof={title:p.title+' · Wikipedia',url:companyURL,excerpt:headline+' · '+name+' · '+summary}
    const verified=confirmed&&brief.taskOK(p.summary)&&!ctx.technical&&
     (!/co[- ]?founder|联合创始人/i.test(ctx.topic)||co)&&(!ctx.requireX||!!xAccount)&&(!ctx.requireGitHub||!!github)&&
     !/亲自|本人(?:开发|实现)|亲手|现任|实际负责|personally|have shipped|\bcurrent\b/i.test(ctx.topic)
    const wd=person?'https://www.wikidata.org/wiki/'+person.id:''
    const personal=person?.sitelinks?.enwiki?.title
    const biography=personal&&o.norm(personal.replace(/\s+\([^()]+\)$/,''))===o.norm(name)?article(personal):''
    const url=linkedin||profile?.profile||homepage?.url||github?.url||xAccount?.url||bio?.url||biography||wd||companyURL
    const records=bio?[{title:bio.title+' · Wikipedia',url:bio.url,excerpt:bio.excerpt},{title:name+' · Wikidata',url:wd}]:profile?[]:[record]
    if(bio?.profile)records.push(bio.profile)
    if(profile)records.push({title:profile.title,url:profile.url,excerpt:profile.excerpt})
    if(linkedin)records.push({title:name+' · LinkedIn',url:wd+'#P6634'})
    for(const [key,route] of [['X',xAccount],['GitHub',github],['Website',homepage]])if(route&&!records.some(r=>r.url===route.source))records.push({url:route.source,title:name+' · '+key})
    const sites=(companies[p.id]?.claims?.P856||[]).filter(claim=>claim.rank!=='deprecated'&&!claim.qualifiers?.P582).map(claim=>claim.mainsnak?.datavalue?.value).filter(s=>typeof s==='string'&&s.startsWith('https://'))
    return {name,site:p.site,sites,org:p.org,via:'venture',personId:person?.id||'',headline,jobs:[headline],place:'',text:headline+' · '+p.summary,
     about:p.operational?p.summary:'',url,xAccount,github,homepage,venture:{proof,record:records[0],records,verified}}
   })
  })
  // Interleave projects so a single large founding team cannot fill the list.
  const out=[]
  for(let i=0;i<8;i++)for(const rows of results)if(rows[i])out.push(rows[i])
  if(typeof ScoutFirmResearch!=='undefined'&&ScoutFirmResearch.contacts)await ScoutFirmResearch.contacts(o,ctx,out,deadline)
  return out.sort((a,b)=>Number(b.venture.verified)-Number(a.venture.verified)).slice(0,16)
 }
 return {search}
})()
