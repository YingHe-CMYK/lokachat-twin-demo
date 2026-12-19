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
  const searches=[['en',(groups.length>1?short.join(' '):focus||chips.join(' '))+' hastemplate:"Infobox company"']]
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
 const offering=/\b(?:app|software|platform|provides?|offers?|develops?|developed|sells?|service|products?|designed|helps?|supports?|enables?|allows?|developing|automates?|produces?|makes?|manufactures?|launched|manufacturing|specializes?|tool|builds?|built|hersteller|anbiet\w*|bietet|entwickel\w*|produzier\w*|spezialisiert|ermöglicht|plattform|anwendung|dienst|produkt\w*|stellt)\b/i
 const actor=/^(?:It|Its|The (?:company|firm|business|startup|platform|app|product|service)|Das Unternehmen|Die (?:Firma|Plattform)|Es|Sie)\b/i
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
  const usage=raw.split(/^==+\s*(?:Features|Usage|Use|Functionality|How it works|Function|Operations|Funktion(?:sweise)?|Anwendung|Konzept|Geschäftsmodell|Prinzip|System)\s*==+\s*$/im).slice(1).map(s=>s.split(/^==[^=]/m)[0]).join('\n')
  const usageText=plain(usage)
  const articles=raw.replace(/\{\{[^{}]*}}/g,' ').replace(/\{\{[^{}]*}}/g,' ')
   .split(/\n+/).filter(s=>/^[\p{Lu}\['’"„\d]/u.test(s.trim())).map(plain)
   .filter(s=>s.length>=24&&!/[|{}<>]|https?:\/\//i.test(s))
  const contains=(s,t)=>(' '+norm(s)+' ').includes(' '+norm(t)+' ')
  const orgIn=s=>contains(s,org)
  const product=[]
  const founding=[]
  for(const [index,paragraph] of articles.entries()){
   const lines=paragraph.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ\d])/).filter(s=>s.length>10&&s.length<660)
   for(const [i,s] of lines.entries()){
    const feature=usageText.includes(s)
    const anchor=orgIn(s.slice(0,100))||actor.test(s)&&(index<3||orgIn(paragraph))||feature
    if(!anchor)continue
    if(/\b(?:co[- ]?)?founded by|\bfounded .{0,70}\bby\b|\bgründete[n]?\b|\bgegründet\b|\bgründer(?:in)?\b/i.test(s))founding.push(s)
    if(deny.test(s)||/\b(?:acquisition of|acquired|invested in|rival|took over|übernahm|konkurrent)\b/i.test(s))continue
    const second=lines[i+1]
    const span=second&&(actor.test(second)||feature)&&!deny.test(second)?[s,s+' '+second]:[s]
    if(feature&&lines[i+2]&&span.length===2&&!deny.test(lines[i+2]))span.push(span[1]+' '+lines[i+2])
    for(const excerpt of span){
     if(excerpt.length>540||!offering.test(excerpt)&&!(feature&&/\b(?:starts|connects?|assigned|users?|customers?|can|enables|können|kann|zurückgegeben|Nutzer)\b/i.test(excerpt))||!brief.taskOK(excerpt)||!brief.features(excerpt).length)continue
     // Keep an actual supplied product distinct from a customer's use of
     // another firm's equipment, and a shipment from a pilot announcement.
     if(/\b(?:customer of|purchased|uses? (?:an?|another)|partnered with|trial of|to acquire|plans? to|pilot study)\b/i.test(excerpt))continue
     if(brief.ctx.dimensionKeys?.includes('field deployment')&&!/\b(?:deployed|delivered|deliveries|serves|operates|used by|in operation|ausgeliefert|eingesetzt)\b/i.test(excerpt))continue
     product.push(excerpt)
    }
   }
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
  return {q,lang,org,summary,credit,built,article:{url:'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_')),title:p.title+' · Wikipedia'}}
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
  const people=await batch(firms.flatMap(({firm})=>ids(firm,'P112').slice(0,5)),'founding team')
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
  const rank=x=>8*Number(x.company.verified)+brief.features(x.about).length+Number(!!x.github)+Number(!!x.xAccount)+Number(!!x.homepage)+Number(x.url.includes('linkedin.com/'))
  return rows.sort((a,b)=>rank(b)-rank(a)).slice(0,14)
 }
 return {discover}
})()
