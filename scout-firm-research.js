// Discover companies from a problem, then join public product and role
// evidence by item ID. No raw prompt, email or search history is transmitted.
const ScoutFirmResearch=(()=>{
 const unique=a=>[...new Set(a)]
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const id=s=>/^Q[1-9]\d*$/.test(s)
 const wd=q=>'https://www.wikidata.org/wiki/'+q
 const values=(e,k)=>unique((e?.claims?.[k]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
  .map(c=>c.mainsnak?.datavalue?.value).map(v=>v?.id||v).filter(v=>typeof v==='string'))
 const ids=(e,k)=>values(e,k).filter(id)
 // Time statements contain structured values, not plain text or entity IDs.
 const ended=(e,k)=>(e?.claims?.[k]||[]).some(c=>c.rank!=='deprecated'&&c.mainsnak?.snaktype!=='novalue')
 const one=a=>a.length===1?a[0]:''
 const names=e=>unique(['en','de'].flatMap(lang=>[e?.labels?.[lang],...(e?.aliases?.[lang]||[])]).map(v=>v?.value).filter(Boolean))
 const label=(e,lang)=>e?.labels?.[lang]?.value||e?.labels?.en?.value||e?.labels?.de?.value||''
 const stop=/^(?:[a-z]|the|this|that|who|with|for|and|or|from|are|was|have|has|had|how|his|her|their|your|our|please|can|find|works?|products?|companies|company|founded|building|built|startup|tools?|software|founders?|platforms?|help|people|what|need|look|person|source|real|contact|email|linkedin|twitter|support|new|industry|based|original|business|team|experience|personal|someone|current|field|deployment|der|die|das|und|ein|einen|eine|einer|mit|ich|für|von|hat|wer|den|gründer(?:in|innen)?|firma|unternehmen|suche|finde|zum|einem|eines|oder|wie|aus|mir|deren|ihre|auf|sich|bei|bitte)$/i
 const terms=v=>unique((String(v||'').replace(/\S*(?:@|:\/\/|www\.)\S*/gi,' ').toLowerCase().match(/[a-zäöüß][a-zäöüß\d-]{1,28}/gi)||[]).filter(w=>!stop.test(w)))
 function plans(ctx){
  if(ctx.dimensionKeys?.includes('surplus food'))return [['en','"surplus food" app'],['en','"unsold food" discount app']]
  if(ctx.dimensionKeys?.includes('web analytics'))return [['en','"web analytics" "cookies"'],['en','"web analytics" "privacy" founded']]
  if(ctx.dimensionKeys?.includes('electronic signatures'))return [['en','"electronic signature" "open source"'],['en','"document signing" "self-hosted"']]
  const german=/德国|德语|\b(?:germany|german|gründer\w*|gegründet|unternehmen|suche|deutschland|hersteller|entwicklung|entwickelt|gründen|hergestellt)\b/i.test(ctx.topic+' '+ctx.region+' '+(ctx.dimensionKeys||[]).join(' '))
  const groups=(ctx.dimensionKeys?.length?ctx.dimensionKeys:ctx.dimensions||[]).map(terms).filter(t=>t.length)
  const hints=(ctx.searchHints||[]).map(h=>terms(h.words?.[0])).flat()
  const chips=unique([...groups.flat(),...hints]).slice(0,5)
  if(!chips.length)return []
  const market=typeof ScoutMarket!=='undefined'?ScoutMarket.identify(ctx.topic):[]
  const short=unique([...(groups.length===1?groups[0]:market.map(v=>terms(v[3])[0]).filter(Boolean)),...groups.map(g=>g[0]),...hints]).slice(0,4)
  // A phrase query protects the task from results containing only its
  // generic last word. The parallel query still permits loose wording.
  const focus=groups.slice(0,3).map(g=>g.length>1?'"'+g.slice(0,3).join(' ')+'"':g[0]).join(' ')
  const primary=groups[0]
  const precise=groups.length>2&&primary.length>=2?'"'+primary.join(' ')+'"':groups.length>1?short.join(' '):focus||chips.join(' ')
  const searches=[['en',precise+' hastemplate:"Infobox company"']]
  if(!german&&groups.some(g=>g.join(' ')==='mobile app')&&groups.length>1){
   const focus=groups.find(g=>g.join(' ')!=='mobile app').slice(0,3).join(' ')
   return [['en','"'+focus+'" app'],['en',focus+' hastemplate:"Infobox software"']]
  }
  if(!german&&groups.some(g=>g.includes('claims'))&&groups.length>1)return [searches[0],['en',short.slice(0,3).join(' ')+' claims']]

  if(german){
   const de={packaging:'Verpackung',reusable:'Mehrweg',cups:'Mehrwegbecher',deposit:'Pfand',returns:'Rückgabe',coffee:'Kaffee',food:'Lebensmittel',energy:'Energie',electric:'elektrisch',batteries:'Batterien',cars:'Autos',construction:'Bau',solar:'Solarenergie',video:'Video',healthcare:'Gesundheit',software:'Software',invoice:'Rechnung',retail:'Einzelhandel',customer:'Kunden',recycling:'Recycling',online:'Online',medicine:'Medizin',shipping:'Versand'}
   const translated=unique([...short,...chips].map(w=>de[w]).filter(Boolean)).slice(0,2)
   const local=unique([...(ctx.dimensions||[]).flatMap(terms),...terms(ctx.topic)]).slice(0,3)
   searches.push(['de',(translated.length?translated:local.length?local:chips).join(' ')+' gegründet'])
  }else searches.push(['en',short.slice(0,3).join(' ')+' '+(groups.length>1?'software':'founded')])
  return searches
 }
 const plain=s=>tidy(s.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/'{2,}/g,'')
  .replace(/\{\{[^{}]*}}/g,' ').replace(/\{\{[^{}]*}}/g,' ').replace(/<[^>]*>/g,' ').replace(/ +([.,])/g,'$1'))
 const deny=/\b(?:discontinued|shut down|defunct|liquidated|never|does not|did not|not yet|no longer|plans? to|hopes? to|intends? to|would like|competitors?|unrelated|allegedly|merely|denied|failed to|nicht|keine?|eingestellt|ehemalig\w*|wollte|sollte|geplant)\b/i
 const offering=/\b(?:app|application|software|platform|provides?|offers?|develops?|developed|sells?|service|products?|designed|helps?|supports?|enables?|allows?|developing|automates?|produces?|makes?|manufactures?|launched|manufacturing|specializes?|tool|builds?|built|hersteller|anbiet\w*|bietet|entwickel\w*|produzier\w*|spezialisiert|ermöglicht|plattform|anwendung|dienst|produkt\w*|stellt)\b/i
 const actor=/^(?:It|Its|The (?:company|firm|business|startup|platform|app|product|service)|Das Unternehmen|Die (?:Firma|Plattform)|Es|Sie)\b/i
 // A software article's current "developer", parent and owner may all be
 // acquisition records. Follow only explicit origin language with a cited
 // release by the same named firm. The citation title is metadata, not an
 // assertion that the external page was fetched.
 const transfer=/\b(?:purchased|purchase of|bought|acquired|acquisition|takeover|took over|sold to|sold by|invested in|licensed from|distributed by|resells?|rivals?|übernahm|konkurrent)\b/i
 const stripped=s=>s.replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,'')
 const articleURL=(title,lang='en')=>'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const starts=(s,name,norm)=>!!name&&(' '+norm(s)+' ').startsWith(' '+norm(name)+' ')
 function releases(raw,org,norm){
  const out=[]
  for(const row of raw.split(/\n+/).slice(0,90)){
   if(!/<ref\b/i.test(row)||row.length>12000)continue
   const passage=plain(stripped(row))
   const maker=stripped(row).match(/\b(?:developed|created|built|launched|designed|manufactured|released)(?: and (?:developed|created|built|launched|designed|manufactured|released))? by (?:the (?:company|startup) )?\[\[([^\]|:<>#{}\n]{2,90})(?:\|[^\]]+)?\]\]/i)?.[1]
   if(!maker||norm(maker)===norm(org))continue
   const firm=maker.replace(/ \([^()]+\)$/,'')
   const sentence=passage.split(/(?<=[.!?]) +/).find(s=>(' '+norm(s)+' ').includes(' '+norm(firm)+' ')&&/\b(?:developed|created|built|launched|designed|manufactured|released) by\b/i.test(s))
   if(!sentence||deny.test(sentence)||transfer.test(sentence)||sentence.length>450)continue
   const at=sentence.toLowerCase().indexOf(firm.toLowerCase())
   if(at<0)continue
   const quoted=sentence.slice(at+firm.length)
   const founder=quoted.match(/^[^.;]{0,150}?\b(?:[Cc]o[- ]?)?[Ff]ound(?:er|ed by)(?: and (?:CEO|CTO))?[, ]+(\p{Lu}[\p{L}.’'-]+(?: (?:de |van |von )?\p{Lu}[\p{L}’'-]+){1,3})(?=[,.;: ]|$)/u)?.[1]
   if(!founder||!ScoutSocial.full(founder)||!starts(sentence,org,norm)&&!actor.test(sentence))continue
   for(const [ref] of row.matchAll(/<ref\b[^>]*>(?:(?!<\/ref>)[\s\S]){1,2200}<\/ref>/ig)){
    const url=ref.match(/\|\s*url\s*=\s*(https:\/\/[^\s|}<>]+)/i)?.[1]
    const title=tidy(ref.match(/\|\s*title\s*=\s*([^|}<>]{4,240})/i)?.[1])
    if(!url||!title||transfer.test(title)||deny.test(title))continue
    const subject=norm(title).slice(norm(firm).length).trim()
    const release=subject.match(/^(?:launch(?:es|ed)?|unveils?|unveiled|introduces?|introduced|releases?|released|created|developed|built|debuts?) (.+)$/)
    if(!starts(title,firm,norm)||!release||!starts(release[1],org,norm))continue
    out.push({maker,firm,founder,sentence,title,url})
   }
  }
  return out
 }
 // The originating organization's own founding roster must name the same
 // full person. A key-people field or a founder of the buyer is insufficient.
 function firmCredit(page,record,norm){
  if(page?.ns!==0||page.title!==record.maker||!id(page.pageprops?.wikibase_item)||page.pageprops?.disambiguation!=null)return
  const raw=stripped(page.revisions?.[0]?.slots?.main?.content||''),intro=raw.split(/^==/m)[0]
  const box=intro.match(/\{\{\s*infobox[ _]+(?:company|organization|business)\b/i)
  if(!box||/^\s*\|\s*(?:defunct|dissolved)\s*=[ \t]*\S/im.test(intro))return
  const roster=intro.slice(box.index).match(/^[ \t]*\|[ \t]*founders?[ \t]*=[ \t]*([\s\S]*?)(?=\n[ \t]*(?:\|[ \t]*[\w -]+[ \t]*=|}}))/im)?.[1]
  if(!roster)return
  const names=roster.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1')
   .replace(/\{\{\s*(?:plainlist|flatlist|unbulleted list|ubl|hlist|bulleted list|nowrap)\s*\|/gi,'').replace(/}}/g,'')
   .split(/\n|<br\s*\/?>|\s+(?:and|&)\s+|[,;*|•]/i).map(tidy)
  if(!names.some(n=>norm(n)===norm(record.founder)))return
  return {url:articleURL(page.title),title:page.title+' · Wikipedia',excerpt:'Founder · '+record.founder}
 }
 function parse(p,lang,brief,norm){
  const q=p.pageprops?.wikibase_item
  if(!id(q)||!p.title||p.ns!==0||p.pageprops?.disambiguation!=null||p.missing)return
  const org=p.title.replace(/ \([^()]+\)$/,'')
  const raw=(p.revisions?.[0]?.slots?.main?.content||'').slice(0,64000)
   .replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,'')
   .split(/^==\s*(?:References|See also|Notes|External links|Weblinks|Einzelnachweise|Literatur|Kritik|Competitors|Controversies)\s*==/im)[0]
  const intro=raw.split(/^==/m)[0]
  if(!/\{\{\s*infobox[ _]+(?:company|business|organization|website|software|unternehmen|produkt|marke|verkehrsunternehmen)\b/i.test(intro)||
   /^\s*\|\s*(?:defunct|dissolved|aufloesungsdatum|auflösungsdatum)\s*=[ \t]*\S/im.test(intro))return
  const usage=raw.split(/^==+\s*(?:Features|Overview|Products?|Usage|Use|Functionality|How it works|Function|Operations|Funktion(?:sweise)?|Anwendung|Konzept|Geschäftsmodell|Prinzip|System)\s*==+\s*$/im).slice(1).map(s=>s.split(/^==[^=]/m)[0]).join('\n')
  const usageText=plain(usage)
  const articles=raw.replace(/\{\{[^{}]*}}/g,' ').replace(/\{\{[^{}]*}}/g,' ')
   .split(/\n+/).filter(s=>/^[\p{Lu}\['’"„\d]/u.test(s.trim())).map(plain)
   .filter(s=>s.length>=24&&!/[|{}<>]|https?:\/\//i.test(s))
  const contains=(s,t)=>(' '+norm(s)+' ').includes(' '+norm(t)+' ')
  const orgIn=s=>contains(s,org)
  const product=[]
  const founding=[]
  let continued=false
  for(const [index,paragraph] of articles.entries()){
   let anchored=continued&&index<3
   const lines=paragraph.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ\d])/).filter(s=>s.length>10&&s.length<660)
   for(const [i,s] of lines.entries()){
    const feature=usageText.includes(s)
    const anchor=starts(s,org,norm)||actor.test(s)&&anchored||feature&&/^(?:Users?|Customers?|The (?:user|device)|Nutzer|Kunden)\b/i.test(s)
    anchored=anchor&&!transfer.test(s)&&!deny.test(s)
    if(!anchor)continue
    if(/\b(?:co[- ]?)?founded by|\bfounded .{0,70}\bby\b|\bgründete[n]?\b|\bgegründet\b|\bgründer(?:in)?\b/i.test(s))founding.push(s)
    if(!anchored||deny.test(s))continue
    const second=lines[i+1]
    const local=v=>v&&!deny.test(v)&&!transfer.test(v)&&(actor.test(v)||starts(v,org,norm)||feature&&/^(?:Users?|Customers?|The (?:user|device)|Nutzer|Kunden)\b/i.test(v))
    const span=local(second)?[s,s+' '+second]:[s]
    if(feature&&local(lines[i+2])&&span.length===2)span.push(span[1]+' '+lines[i+2])
    for(const excerpt of span){
     if(excerpt.length>540||!offering.test(excerpt)&&!(feature&&/\b(?:starts|connects?|assigned|users?|customers?|can|enables|können|kann|zurückgegeben|Nutzer)\b/i.test(excerpt))||!brief.taskOK(excerpt)||!brief.features(excerpt).length)continue
     // Keep an actual supplied product distinct from a customer's use of
     // another firm's equipment, and a shipment from a pilot announcement.
     if(/\b(?:customer of|purchased|uses? (?:an?|another)|partnered with|trial of|to acquire|plans? to|pilot study)\b/i.test(excerpt))continue
     if(brief.ctx.dimensionKeys?.includes('field deployment')&&!/\b(?:deployed|delivered|deliveries|serves|operates|used by|in operation|ausgeliefert|eingesetzt)\b/i.test(excerpt))continue
     product.push(excerpt)
    }
   }
   continued=anchored
  }
  if(!product.length)return
  const summary=product.sort((a,b)=>brief.features(b).length-brief.features(a).length||Math.abs(a.length-280)-Math.abs(b.length-280))[0]
  const fields=[...intro.matchAll(/^[ \t]*\|[ \t]*(founders?|creators?|gründer(?:in)?|gründung|developers?|manufacturers?|hersteller|entwickler)[ \t]*=[ \t]*([\s\S]*?)(?=\n[ \t]*(?:\|[ \t]*[\wäöüß -]+[ \t]*=|}}))/gim)]
  const field=test=>fields.filter(m=>test.test(m[1])).map(m=>plain(m[2]
   .replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1')
   .replace(/\{\{(?:unbulleted list|plainlist|hlist|ubl|flatlist)\s*\|/ig,'').replace(/[|}*]/g,' '))).join(' ')
  const roster=field(/^(?:founder|creator|gründer|gründung)/i)
  const credit=name=>contains(roster,name)||founding.some(s=>{
   const parts=s.split(/\b(?:co[- ]?)?founded(?: in \d{4})? by\b|\bvon\b/i)
   if(parts.length===2&&orgIn(parts[0])&&contains(parts[1].split(/\b(?:and became|which|who|where|wurde|gegründet)\b/i)[0],name))return true
   const de=s.split(/\bgründeten?\b/i)
   return de.length===2&&contains(de[0],name)&&orgIn(de[1])
  })
  const built=articles.flatMap(s=>s.split(/(?<=[.!?]) +/)).flatMap(s=>{
   if(deny.test(s)||!(orgIn(s)||/^The (?:app|company|platform|software|service)\b/i.test(s)))return []
   const name=s.match(/\bwas (?:first |originally )?(?:developed|created|built|launched)(?: and (?:marketed|designed|developed))? by ([\p{L}.'’ -]{5,65}?)(?:[.,;]|$)/u)?.[1]
   return name&&ScoutSocial.full(name)&&contains(field(/^founders?$/i),name)?[{name,excerpt:s}]:[]
  })
  const origins=lang==='en'?releases((p.revisions[0].slots.main.content||'').slice(0,46000),org,norm):[]
  return {q,lang,org,summary,credit,built,origins,article:{url:'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_')),title:p.title+' · Wikipedia'}}
 }
 function channels(person,firm,org,o){
  const individual=key=>{
   const value=one(values(person,key))
   if(!value||values(firm,key).some(s=>o.norm(s)===o.norm(value))||o.norm(value).replace(/ /g,'')===o.norm(org).replace(/ /g,''))return ''
   return value
  }
  const source=wd(person.id),handle=individual('P2002'),login=individual('P2037'),li=individual('P6634')
  const xAccount=handle&&ScoutSocial.xAccount('https://x.com/'+handle)===handle?{handle,url:'https://x.com/'+handle,source:source+'#P2002',method:'wikidata'}:undefined
  const github=/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(login)?{login,url:'https://github.com/'+login,source:source+'#P2037'}:undefined
  const linkedin=/^[\w.-]{2,100}$/i.test(li)?'https://www.linkedin.com/in/'+li:''
  let homepage
  try{
   const url=new URL(individual('P856')),host=u=>new URL(u).hostname.replace(/^www\./,'')
   if(url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&o.valid?.(url.href)&&
    !values(firm,'P856').some(s=>host(url)===host(s)))homepage={url:url.href,source:source+'#P856'}
  }catch{}
  return {xAccount,github,linkedin,homepage}
 }
 // Fill missing personal channels only after the founding role has been
 // established. Two distinct programmes must attribute the same account to
 // the guest. Never infer a handle from a name or use the host's links.
 const interviews=new WeakMap()
 async function contacts(o,ctx,rows,end){
  if(!ctx.business||!o.valid||!/(?:本人|个人|公开|主页|联系方式|联系他|profile|personal|online|contact|reach|website|handle)/i.test(ctx.topic||''))return
  if(!interviews.has(o))interviews.set(o,new Map())
  const cache=interviews.get(o)
  const requests=rows.filter(x=>x.personId&&!x.github&&!x.homepage&&!x.xAccount&&
   (x.venture||x.company)?.verified&&/^https:\/\/(?:www\.wikidata\.org\/wiki\/Q\d+|en\.wikipedia\.org\/wiki\/)/.test(x.url)).slice(0,2)
  await Promise.all(requests.map(async x=>{
   const key=x.personId+'|'+o.norm(x.org)
   if(Date.now()>end-700||o.signal?.aborted)return
   if(!cache.has(key)){
    if(cache.size>=3)return
    cache.set(key,o.tool('contact','Podcast interviews · guest profiles',async()=>{
     const term=x.name.split(' ').at(-1)+' '+x.org
     const url='https://itunes.apple.com/search?'+new URLSearchParams({entity:'podcastEpisode',country:'us',term,limit:'25'})
     const data=await (await o.get(url,{},Math.min(3400,Math.max(300,end-Date.now())))).json()
     const mentions=[]
     for(const episode of (data.results||[]).slice(0,25)){
      const title=tidy(episode.trackName),publisher=o.norm(episode.collectionName),source=o.valid(episode.trackViewUrl)
      if(!publisher||!episode.collectionId||!/^https:\/\/podcasts\.apple\.com\/[^?#]+\?i=\d+/.test(source))continue
      const words=' '+o.norm(title)+' '
      if(![x.name,x.org].every(v=>words.includes(' '+o.norm(v)+' ')))continue
      const note=String(episode.description||'').slice(0,12500).replace(/<br\s*\/?>/gi,'\n')
      const seen=[]
      let guest=false
      for(const row of note.split(/\n+/).map(tidy).filter(Boolean)){
       if(/^(?:(?:today['’]s|our|this week['’]s|featured) )?guest(?: links?| profiles?)?\s*[:：]$/i.test(row)){guest=true;continue}
       if(guest&&!/^(?:website|linkedin|twitter|x|facebook|instagram)\s*[:：]/i.test(row))guest=false
       const direct=o.norm(row).startsWith(o.norm(x.name)+' ')
       if(!direct&&!guest||row.length>155||!/(?:\bon )?(?:twitter|\bX)\s*[:：]/i.test(row))continue
       const m=row.match(/(?:twitter|\bX)\s*[:：]\s*(?:https?:\/\/(?:www\.)?(?:twitter|x)\.com\/|@)([a-z0-9_]{1,15})\/?$/i)
       if(!m||direct&&!/^(?:on )?(?:twitter|x)\s*[:：]/i.test(row.slice(x.name.length).trim()))continue
       const handle=m[1],id=handle.toLowerCase()
       if(!ScoutSocial.xAccount('https://x.com/'+handle)||id===o.norm(x.org).replace(/ /g,''))continue
       seen.push({id,handle,direct,publisher,show:episode.collectionId,record:{url:source,title,excerpt:row}})
      }
      if(seen.length===1)mentions.push(seen[0])
     }
     const direct=mentions.find(s=>s.direct)
     if(!direct||mentions.some(s=>s.id!==direct.id))return null
     const second=mentions.find(s=>s.show!==direct.show&&s.publisher!==direct.publisher&&s.record.url!==direct.record.url)
     if(!second)return null
     return {account:{handle:direct.handle,url:'https://x.com/'+direct.handle,source:direct.record.url,method:'guest'},records:[direct.record,second.record]}
    },null))
   }
   const result=await cache.get(key)
   if(!result)return
   x.xAccount=result.account
   x.url=result.account.url
   const evidence=x.venture||x.company
   evidence.records.push(...result.records)
  }))
 }
 async function discover(o,brief){
  const {ctx}=brief,role=ctx.role||'',topic=o.b?.topic||ctx.topic||''
  if(ctx.org||ctx.name||ctx.handle||ctx.route||ctx.foundedYear||!ctx.dimensions?.length||
   !(/^(?:co[- ]?)?founders?$|^gründer(?:in)?$/i.test(role)||!role&&/gründer(?:in)?\b/i.test(topic)))return []
  const tasks=plans(ctx)
  if(!tasks.length)return []
  const end=Date.now()+14000
  const read=async(host,params)=>{
   const left=end-Date.now()
   if(left<100||o.signal?.aborted)throw Error('timeout')
   const url='https://'+host+'/w/api.php?'+new URLSearchParams({...params,format:'json',formatversion:2,origin:'*'})
   const data=await (await o.get(url,{},Math.min(6200,left))).json()
   if(!data||data.error)throw Error('unavailable')
   return data
  }
  const batch=async(list,title)=>{
   const keys=unique(list.filter(id)).slice(0,32)
   if(!keys.length)return {}
   return o.tool('work','Wikidata · '+title,async()=>{
    const data=await read('www.wikidata.org',{action:'wbgetentities',ids:keys.join('|'),props:'claims|labels|aliases|sitelinks',sitefilter:'enwiki|dewiki',languages:'en|de'})
    return Object.fromEntries(keys.filter(k=>data.entities?.[k]?.id===k).map(k=>[k,data.entities[k]]))
   },{})
  }
  const groups=await Promise.all(tasks.map(([lang,gsrsearch])=>o.tool('work','Wikipedia · '+lang+' product evidence',async()=>{
   const data=await read(lang+'.wikipedia.org',{action:'query',generator:'search',gsrnamespace:0,gsrlimit:7,gsrsearch,prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})
   return (data.query?.pages||[]).slice(0,7).sort((a,b)=>a.index-b.index).map(p=>parse(p,lang,brief,o.norm)).filter(Boolean)
  },[])))
  const docs=groups.flat()
  if(!docs.length)return []
  // Product evidence can stand on its own, but must not confer a role on
  // a parent company's founders, a distributor or a successor's executives.
  ctx.productRecords=[...new Map(docs.map(d=>[d.q,{name:d.org,url:d.article.url,excerpt:d.summary}])).values()].slice(0,2)
  const entities=await batch(docs.map(d=>d.q),'organization records')
  const firms=[]
  for(const d of docs){
   const source=entities[d.q]
   if(!source||ended(source,'P576')||ids(source,'P31').includes('Q5'))continue
   if(ids(source,'P112').length)firms.push({d,firm:source,org:d.org})
  }
  // If no founder statement exists, require BOTH the explicit founding
  // field and a separately worded development credit. Resolve the second
  // language via the same entity, then verify an exact personal role.
  const alternates=docs.filter(d=>d.lang==='en'&&d.built.length===1&&entities[d.q]?.sitelinks?.dewiki?.title&&
   !ids(entities[d.q],'P112').length&&!ended(entities[d.q],'P576')).slice(0,4)
  const related=alternates.length?await o.tool('work','Wikipedia · de role cross-check',async()=>{
   const data=await read('de.wikipedia.org',{action:'query',titles:unique(alternates.map(d=>entities[d.q].sitelinks.dewiki.title)).join('|'),
    prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})
   return data.query?.pages||[]
  },[]):[]
  const origins=docs.flatMap(d=>d.origins.map(r=>({...r,d}))).filter(r=>o.valid?.(r.url)&&
   !/(?:^|\.)(?:wikipedia\.org|wikidata\.org|facebook\.com|x\.com|twitter\.com|linkedin\.com)$/.test(new URL(r.url).hostname)).slice(0,4)
  const originalPages=origins.length?await o.tool('identity','Wikipedia · original developer',async()=>{
   const data=await read('en.wikipedia.org',{action:'query',titles:unique(origins.map(r=>r.maker)).join('|'),
    prop:'pageprops|revisions',rvprop:'content',rvslots:'main',rvsection:0})
   return data.query?.pages||[]
  },[]):[]
  const originalFirms=await batch(originalPages.map(p=>p.pageprops?.wikibase_item),'original firm')
  // Resolve only public first-party URLs already listed for these entities.
  // A website link alone is a navigation aid, not a verification.
  const sites=unique(Object.values(originalFirms).map(e=>one(values(e,'P856').map(s=>o.valid(s.replace(/^http:/,'https:'))).filter(Boolean))).filter(Boolean)).slice(0,3)
  const lookup=sites.length&&o.exa&&Date.now()<end-3000?Promise.resolve().then(()=>o.exa('identity','',null,sites)).catch(()=>[]):[]
  const people=await batch([...firms.map(v=>v.firm),...Object.values(originalFirms)].flatMap(f=>ids(f,'P112').slice(0,5)),'founding team')
  const pages=await lookup
  const places=ctx.region?await batch(Object.values(people).flatMap(p=>ids(p,'P551')),'residence statements'):{}
  const restricted=ctx.technical||/亲自|本人开发|本人设计|技术创始人|现任|现职|\b(?:personally|currently|current|technical co[- ]?founder|himself|herself|selbst|heute|derzeit)\b/i.test(topic)
  const rows=[],seen=new Set()
  if(!ctx.region&&!restricted&&!/co[- ]?founder|联合创始人|mitgründer/i.test(topic))for(const d of alternates){
   const entry=related.find(p=>p.ns===0&&p.pageprops?.wikibase_item===d.q&&p.pageprops?.disambiguation==null&&p.title===entities[d.q].sitelinks.dewiki.title)
   const raw=entry?.revisions?.[0]?.slots?.main?.content||''
   const {name,excerpt}=d.built[0],org=d.org,headline='Founder - '+org
   const role=[...raw.matchAll(/^[ \t]*\|[ \t]*(Gründer(?:in)?)[ \t]*=[ \t]*(.+)$/gim)].find(m=>o.norm(plain(m[2]))===o.norm(name))
   if(!role||seen.has(d.q)||brief.roleOK&&!brief.roleOK(headline))continue
   const url=one(values(entities[d.q],'P856').filter(v=>o.valid?.(v)))||wd(d.q)
   const records=[{title:entry.title+' · Wikipedia (de)',url:'https://de.wikipedia.org/wiki/'+encodeURIComponent(entry.title.replace(/ /g,'_')),excerpt:role[1]+' · '+name},
    {title:org+' · Wikidata',url:wd(d.q)}]
   const proof={...d.article,excerpt:excerpt+' '+d.summary}
   const company={proof,records,product:d.summary,shared:true,verified:!ctx.requireX&&!ctx.requireGitHub}
   rows.push({via:'company',org,name,headline,jobs:[headline],occupation:headline,about:d.summary,text:headline+' · '+proof.excerpt,place:'',url,company})
   seen.add(d.q)
  }
  for(const {d,firm,org} of firms){
   const founders=ids(firm,'P112'),headline=(founders.length>1?'Co-founder':'Founder')+' - '+org
   if(brief.roleOK&&!brief.roleOK(headline)||/co[- ]?founder|联合创始人|mitgründer/i.test(topic)&&founders.length<2)continue
   for(const q of founders){
    const person=people[q],name=label(person,d.lang)
    if(!name||!ScoutSocial.full(name)||!ids(person,'P31').includes('Q5')||ended(person,'P570')||seen.has(q))continue
    if(!names(person).some(n=>ScoutSocial.full(n)&&d.credit(n)))continue
    const residence=ctx.region&&ids(person,'P551').map(k=>places[k]).find(v=>names(v).some(n=>o.norm(n)===o.norm(ctx.region)&&brief.placeOK(n)))
    if(ctx.region&&!residence)continue
    const routes=channels(person,firm,org,o)
    const {xAccount,github,homepage,linkedin}=routes
    const records=[{url:wd(firm.id)+'#P112',title:org+' · Wikidata P112',excerpt:name+' · '+headline}]
    if(residence)records.push({url:wd(q)+'#P551',title:name+' · '+ctx.region})
    if(linkedin)records.push({url:wd(q)+'#P6634',title:name+' · LinkedIn'})
    for(const [key,route] of [['X',xAccount],['GitHub',github],['Website',homepage]])if(route)records.push({url:route.source,title:name+' · '+key})
    const proof={...d.article,excerpt:d.summary},text=headline+' · '+d.summary
    const url=linkedin||homepage?.url||github?.url||wd(q)
    const verified=!restricted&&(!ctx.requireX||!!xAccount)&&(!ctx.requireGitHub||!!github)
    const company={proof,records,product:d.summary,verified,shared:true}
    seen.add(q)
    rows.push({via:'company',personId:q,name,org,headline,occupation:headline,jobs:[headline],about:d.summary,text,place:residence?ctx.region:'',url,xAccount,github,homepage,company})
   }
  }
  if(!restricted&&!ctx.region&&!/co[- ]?founder|联合创始人|mitgründer/i.test(topic))for(const r of origins){
   const {d,firm:org,founder:name}=r
   const page=originalPages.find(p=>p.title===r.maker)
   const credit=firmCredit(page,r,o.norm)
   if(!credit||page.pageprops.wikibase_item===d.q)continue
   const firm=originalFirms[page.pageprops.wikibase_item]
   if(!firm||ended(firm,'P576')||ids(firm,'P31').includes('Q5'))continue
   const roster=ids(firm,'P112')
   const matched=roster.map(id=>people[id]).filter(p=>ids(p,'P31').includes('Q5')&&names(p).some(n=>o.norm(n)===o.norm(name)))
   if(roster.length&&matched.length!==1||ended(matched[0],'P570'))continue
   const person=matched[0],headline='Founder - '+org
   if(brief.roleOK&&!brief.roleOK(headline)||seen.has(d.q)||person&&seen.has(person.id))continue
   const {xAccount,github,homepage,linkedin}=person?channels(person,firm,org,o):{}
   if(ctx.requireX&&!xAccount||ctx.requireGitHub&&!github)continue
   const records=[credit,{title:r.title,url:r.url,excerpt:r.title}]
   const site=one(values(firm,'P856').map(s=>o.valid(s.replace(/^http:/,'https:'))).filter(Boolean))
   if(site){
    const official=pages.find(p=>o.valid(p.url)===site)
    const excerpt=official?.text?.split(/(?<=[.!?]) +|\n+/).find(s=>s.length<=320&&!deny.test(s)&&!transfer.test(s)&&
     (' '+o.norm(s)+' ').includes(' '+o.norm(d.org)+' ')&&/\b(?:created|developed|built|launched|released|introduced)\b/i.test(s)&&
     (starts(s,org,o.norm)||/^(?:We|Our team)\b/.test(s)))
    records.push({title:org+' · Website',url:site,...(excerpt?{excerpt}:{})})
   }
   if(person)records.push({title:org+' · Wikidata P112',url:wd(firm.id)+'#P112',excerpt:name+' · '+headline})
   const proof={...d.article,excerpt:d.summary+' '+r.sentence}
   const company={proof,records,product:d.summary,verified:true,shared:true,origin:true}
   const url=linkedin||homepage?.url||github?.url||(person?wd(person.id):credit.url)
   rows.push({via:'company',org,name,headline,jobs:[headline],occupation:headline,about:d.summary,text:headline+' · '+proof.excerpt,place:'',url,company,xAccount,github,homepage,personId:person?.id})
   seen.add(d.q)
   if(person)seen.add(person.id)
  }
  await contacts(o,ctx,rows,end)
  const rank=x=>8*Number(x.company.verified)+brief.features(x.about).length+Number(!!x.github)+Number(!!x.xAccount)+Number(!!x.homepage)+Number(x.url.includes('linkedin.com/'))
  return rows.sort((a,b)=>rank(b)-rank(a)).slice(0,14)
 }
 return {discover,channels,contacts}
})()
