// The planner suggests queries only. All names, roles, sites and excerpts in
// cards are read from public records. No request is sent to a suggested site.
const ScoutOpenProducts=(()=>{
 const id=s=>/^Q[1-9]\d*$/.test(s)
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const base=t=>clean(t).replace(/ \((?:company|business|website|app|software|service|platform|application|organization|software company)\)$/i,'')
 const key=s=>base(s).toLowerCase().replace(/,? (?:inc|ltd|corp)\.?$/,'').replace(/[^a-z0-9]/g,'')
 const article=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const wd=q=>'https://www.wikidata.org/wiki/'+q
 const junk=new Set('with from your have need this that about their into mine want helps using include does products product app person service company founder found looking find automate want help work tool software system automatically using solution designed based across platform business people built using both also without through after what them like takes gives platform multiple'.split(' '))
 const stem=w=>w.replace(/ies$/,'y').replace(/([a-z]{3,})s$/,'$1').replace(/([a-z]{4,})ing$/,'$1')
 const terms=s=>[...new Set((String(s||'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!junk.has(w)).map(stem))]
 // Task discovery accepts a short, separate keyword phrase only. Avoid
 // sending the user's full request, URLs or search operators to Wikimedia.
 const keywords=s=>typeof s==='string'&&s.length<=80&&/^[a-z0-9][a-z0-9-]{0,24}(?: [a-z0-9][a-z0-9-]{0,24}){1,6}$/i.test(s)&&
  /[a-z]/i.test(s)&&s.replace(/\D/g,'').length<7&&!/\d{5}|\b(?:or|and|not)\b/i.test(s)&&terms(s).length?s:''
 function details(raw,plan){
  if(!plan||typeof plan.task!=='string'||!Array.isArray(plan.checks)||!Array.isArray(plan.products))return
  const labels=plan.checks.filter(s=>typeof s==='string'&&s.length<=65).slice(0,4)
  const brands=plan.products.filter(s=>typeof s==='string'&&/^[a-z0-9][a-z0-9 '&+-]{1,43}$/i.test(s)).slice(0,5)
  if(!labels.length||plan.task.length>185)return
  const goal=clean(plan.task+' '+labels.join(' ')).slice(0,310)
  const primary=terms(raw),set=new Set(terms(goal))
  // Ignore an unrelated English reformulation. A translated plan supplements
  // the vector of the original brief, never replaces that vector.
  if(!/[\u3400-\u9fff]/.test(raw)&&primary.length>=3&&!primary.some(w=>set.has(w)))return
  const groups=labels.map(terms).filter(g=>g.length)
  return {goal,labels,brands,groups,words:[...new Set([...primary,...set])],search:keywords(plan.search)}
 }
 function hints(plan){
  return plan.words.map(label=>({label,words:[label,label+'s',label+'ing',label.replace(/y$/,'ies')]}))
 }
 function coverage(text,plan){
  if(!plan)return 0
  const set=new Set(terms(text)),hits=group=>group.filter(w=>set.has(w)).length/Math.max(1,group.length)
  return .5*hits(plan.words)+.5*plan.groups.reduce((s,g)=>s+hits(g),0)/Math.max(1,plan.groups.length)
 }
 function lookupNames(brands){
  const names=brands.flatMap(x=>[x,x.replace(/([a-z])([A-Z])/g,'$1 $2'),x[0].toUpperCase()+x.slice(1).toLowerCase(),
   ...['company','software','website','app','service','software company'].map(s=>x+' ('+s+')')])
  return [...new Set(names)].slice(0,48)
 }
 const strip=s=>clean(String(s||'').replace(/<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi,' ')
  .replace(/\[\[([^\[\]]+)\]\]/g,(_,s)=>s.split('|').pop()).replace(/\{\{[^{}]*}}/g,' ')
  .replace(/'{2,}|<[^>]+>/g,'').replace(/\s+([,.;])/g,'$1'))
 const field=(s,label)=>s.match(new RegExp('^\\s*\\|\\s*(?:'+label+')\\s*=\\s*([\\s\\S]{1,450}?)(?=\\n[ \\t]*(?:\\|[ \\t]*[\\w -]+\\s*=|}}))','im'))?.[1]||''
 const external=(o,url)=>{
  const value=o.valid(url||'')
  return value&&!/(?:^|\.)(?:linkedin\.com|x\.com|twitter\.com|t\.co|facebook\.com)$/i.test(new URL(value).hostname)?value:''
 }
 const refURL=s=>s.match(/<ref\b[^>]*>[^<]{0,600}?\|\s*url\s*=\s*(https:\/\/[^\s|{}<>\]]+)/i)?.[1]
 function sourcePage(page,plan,o,discovery=''){
  const q=page?.pageprops?.wikibase_item,title=page?.title
  if(!id(q)||typeof title!=='string'||!key(title)||page.ns!==0||page.pageprops.disambiguation!=null||
   (!discovery&&!plan.brands.some(b=>key(b)===key(title))))return
  if(discovery&&(title.length>90||/[<>{}\[\]@]|^(?:list of |history of )/i.test(title)))return
  const raw=String(page.revisions?.[0]?.slots?.main?.content||'').slice(0,65000).replace(/<!--[\s\S]*?-->/g,'')
  const intro=raw.split(/^==/m)[0],org=base(title)
  if(!/\{\{\s*infobox[ _]+(?:company|software|business|organi[zs]ation|website|nonprofit|mobile app)\b/i.test(intro)||
    /(?:^\s*\|\s*(?:defunct|dissolved)\s*=\s*\S|\b(?:ceased operations|shut down in|was discontinued|no longer available)\b)/im.test(intro))return
  const lines=raw.split(/^==+\s*(?:References|External links|See also|Notes|Criticism|Controversies|Bibliography)\b/im)[0].split('\n')
  const body=lines.filter(l=>/^(?:'{3}|[A-Z0-9])/.test(l)&&l.length>=25)
  const paragraphs=body.map(strip)
  const names=new Map()
  const add=(raw,url,method)=>{
   const name=clean(raw).replace(/\s+\([^()]*\)$/,'')
   if(!name||name.length>62||!ScoutSocial.full(name)||key(name)===key(org)||
    !/^\p{Lu}.*\s\p{Lu}/u.test(name)||/\b(?:corp|later|acquired|sold|joined|previously|limited|subsequently|holding|holdings|technologies|software|agency|association|PLC|LLP)\b/i.test(name)||
    /\b(?:company|ltd|group|corporation|studio|university|team|labs|inc|foundation|founder|partners|capital|ventures|CEO|LLC|former)\b/i.test(name))return
   const evidence=external(o,url)
   if(method==='cited founding record'&&!evidence)return
   names.set(name,{name,reference:evidence,method})
  }
  const founders=field(intro,'founders?').replace(/<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi,'').replace(/\{\{(?:ubl|unbulleted list|plainlist|flatlist|hlist|nowrap)\s*\|/gi,'').replace(/}}/g,'')
   .replace(/\[\[([^|\]]+)\|([^\]]+)]]/g,'$2').replace(/<br\s*\/?>|\n\*|\|/gi,', ')
  for(const n of strip(founders).split(/\s*,\s*| and /)){
   if(!n)continue
   // An infobox is not sufficient without a matching person ID or a second,
   // explicit attribution in prose. Mere mentions and partner work do not count.
   const credited=paragraphs.some(p=>{
    const by=p.match(/^(.{2,62}?) was (?:originally )?(?:developed|created|designed|built)(?: and marketed)? by ([^.!?]+)[.!?]/i)
    return by&&(key(by[1])===key(org)||/^the (?:app|product|software|platform|site|website)$/i.test(by[1]))&&o.norm(by[2])===o.norm(n)
   })
   add(n,'',credited?'founder and developer':'company record')
  }
  // Require an attached source and the company as the grammatical subject.
  // Select only the explicitly named founders, not other people on the page.
  for(const line of body){
   const inline=line.match(/^(.{1,380}?[.!?])\s*(<ref\b[^>]*>[^<]{1,2000}<\/ref>)/i)
   if(!inline)continue
   const m=strip(inline[1]).match(/^(.{2,65}?) was (?:co-)?founded(?: in [^.!?]{1,70}?)? by (.{3,180}?)(?: in \d{4})?[.!?]$/i)
   if(!m||key(m[1])!==key(org)||/\b(?:later|subsequently|acquired|purchased|joined|sold|before|after|then|merged)\b/i.test(m[2]))continue
   const people=m[2].replace(/^.*?\b(?:students|graduates|engineers|entrepreneurs|colleagues|brothers|developers|researchers) /i,'')
   for(const n of people.split(/\s*,\s*(?:and )?|\s+and\s+/))add(n,refURL(inline[2]),'cited founding record')
  }
  if(!names.size)return
  const site=field(intro,'website|homepage|url').match(/(?:\{\{\s*url\s*\|\s*(?:1\s*=\s*)?|\[|^)\s*((?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,24}(?:\/[^\s|<>{}\]]*)?)/i)?.[1]||''
  const web=site&&external(o,site.match(/^https?:/i)?site.replace(/^http:/i,'https:'):'https://'+site)
  const subject=s=>o.norm(s).startsWith(o.norm(org)+' ')||/^The (?:app|company|software|site|website|product|tool|service|platform|application)\b/i.test(s)
  const sentences=paragraphs.flatMap(p=>{
   const parts=p.split(/(?<=[.?!])\s+(?=[A-Z0-9])/)
   return parts.filter((s,i)=>subject(s)||(i&&subject(parts[0])&&/^(?:It|Its|Users?|Customers?|The user|The organizer|The service|Participants?)\b/.test(s)))
  }).filter(s=>s.length>=32&&s.length<=510&&!/\{\{|\}\}|https?:|@|<|>|(?:\b(?:competitors?|third.party|other providers|unlike|acquired|filed for|plans to|no longer|does not|used to|was sold|not available|shut down|discontinued|raised \$|previously known)\b)/i.test(s))
  const sorted=sentences.map((s,i)=>({s,i,match:coverage(s,plan)})).filter(v=>v.match>0).sort((a,b)=>b.match-a.match||a.i-b.i)
  if(!sorted.length)return
  let passage=''
  for(const v of sorted.slice(0,4)){
   if(passage.length+v.s.length>570)continue
   passage+=(passage?' … ':'')+v.s
  }
  if(coverage(passage,plan)<.075)return
  if(discovery){
   // Search hits are candidates only. Require task terms in the actual
   // company-attributed sentences, never in the search snippet or metadata.
   const wanted=terms(discovery),found=terms(passage)
   const hits=wanted.filter(w=>found.some(v=>v===w||w.length>=5&&v.startsWith(w)&&/^(?:l?er|or|ed|e)$/.test(v.slice(w.length))))
   if(!wanted.length||hits.length<Math.min(2,wanted.length))return
  }
  return {q,org,passage,web,article:article(title),names:[...names.values()]}
 }
 const values=(row,k)=>[...new Set((row?.claims?.[k]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
  .map(c=>c.mainsnak?.datavalue?.value).map(v=>v?.id||v?.time||v).filter(v=>typeof v==='string'))]
 function tie(p,org,people,o,c,orgs={}){
  const owners=new Set([org,...Object.values(orgs),...Object.values(people)])
  const unique=(human,k,value)=>!Array.from(owners).some(row=>row&&row.id!==human.id&&values(row,k).some(v=>v.toLowerCase()===value.toLowerCase()))

  if(org&&org.id!==p.q||values(org,'P576').length||values(org,'P31').includes('Q5'))return
  const founders=values(org,'P112').filter(id)
  const home=values(org,'P856').map(s=>external(o,s)).find(Boolean)||p.web
  const records=p.names.flatMap(candidate=>{
   const humans=founders.map(k=>people[k]?.id===k?people[k]:null).filter(row=>row&&[row.labels?.en,...row.aliases?.en||[]].some(label=>label?.value&&o.norm(label.value)===o.norm(candidate.name)))
   if(humans.length>1)return []
   const human=humans[0]
   if(human&&(!values(human,'P31').includes('Q5')||values(human,'P570').length))return []
   if(!human&&(founders.length||!candidate.reference&&candidate.method!=='founder and developer'))return []
   const handles=values(human,'P2002'),profiles=values(human,'P6634')
   const handle=handles.length===1&&ScoutSocial.xAccount('https://x.com/'+handles[0])
   const social=handle&&home&&unique(human,'P2002',handle)&&
    !ScoutCatalog.brandAccount?.(handle,p.org,home,p.article,o.norm,candidate.name)?
    {url:'https://x.com/'+handle,source:wd(human.id)+'#P2002',handle,method:'wikidata'}:null
   const li=profiles.length===1&&/^[a-z0-9-]+$/i.test(profiles[0])&&unique(human,'P6634',profiles[0])&&PeopleScout.profileURL('https://www.linkedin.com/in/'+profiles[0])||''
   if(c.requireX&&!social||c.contactNeed==='linkedin'&&!li&&!(social&&c.linkedinRoutes?.includes('X'))||c.contactNeed==='route'&&!li&&!social)return []
   return [{...candidate,li,social,identity:human&&wd(org.id)+'#P112',human:human?.id}]
  })
  const first=records.sort((a,b)=>Number(!!b.identity)-Number(!!a.identity)||Number(!!b.reference)-Number(!!a.reference))[0]
  if(first)return {...p,person:first,site:home}
 }
 async function search(o,plan,c){
  const phrase=keywords(plan?.search),brands=plan?.brands||[]
  if(!brands.length&&!phrase)return []
  const query=async(host,opts)=>{
   const url='https://'+host+'/w/api.php?'+new URLSearchParams({...opts,format:'json',formatversion:2,origin:'*'})
   const response=await o.get(url,{},4200)
   const data=await response.json()
   if(data.error)throw Error('source unavailable')
   return data
  }
  const collect=async(options,discovery='')=>{
   const raw=await query('en.wikipedia.org',{action:'query',...options,prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})
   const rows=(raw.query?.pages||[]).slice(0,discovery?6:48).sort((a,b)=>(a.index||0)-(b.index||0))
   return rows.map(p=>sourcePage(p,plan,o,discovery)).filter(Boolean)
  }
  const [named,discovered]=await Promise.all([
   brands.length?collect({titles:lookupNames(brands).join('|'),redirects:1}).catch(()=>[]):[],
   phrase?collect({generator:'search',gsrsearch:phrase,gsrlimit:6,gsrnamespace:0},phrase).catch(()=>[]):[]
  ])
  const pages=[...named,...discovered].filter((p,i,arr)=>i===arr.findIndex(other=>other.q===p.q))
  const targets=pages.filter(p=>!pages.some(q=>p.q!==q.q&&key(p.org)===key(q.org)))
  if(!targets.length)return []
  const entities=async ids=>ids.length?(await query('www.wikidata.org',{action:'wbgetentities',ids:ids.slice(0,35).join('|'),props:'claims|labels|aliases',languages:'en'})).entities||{}:{}
  const orgs=await entities(targets.map(p=>p.q)).catch(()=>({}))
  const humans=await entities([...new Set(Object.values(orgs).flatMap(org=>values(org,'P112').filter(id)))]).catch(()=>({}))
  return targets.map(p=>tie(p,orgs[p.q],humans,o,c,orgs)).filter(row=>row&&
   (named.some(p=>p.q===row.q)||row.person.identity||row.person.reference))
 }
 function adapt(row){
  const {person,article,site,org,passage,fit,relevance}=row,{name,li,social,identity,reference}=person
  const occupation='Founder - '+org
  const proof={url:article,title:org+' · Wikipedia',excerpt:passage}
  const records=[proof]
  if(identity)records.push({url:identity,title:'Founding record'})
  if(site)records.push({url:site,title:'Product'})
  return {name,org,occupation:'Founder - '+org,headline:occupation,jobs:[occupation],kind:'company',li,social,via:'company',
   url:article,proof,catalog:{source:article,site},encyclopedia:{identity,reference},profileOnly:true,confirmed:false,supported:false,
   missing:[],evidence:records,relevant:[],pref:[],similar:{fit,relevance}}
 }
 return {details,hints,coverage,lookupNames,sourcePage,tie,search,adapt}
})()
