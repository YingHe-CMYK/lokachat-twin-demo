// Read signed material from this run, independently of the operator notes.
// A transcript can establish work even when its speaker's job title is elsewhere.
const ScoutMarketEvidence=(()=>{
 const tidy=s=>String(s||'').replace(/â€™/g,'’').replace(/â€œ|â€/g,'"').replace(/â€“/g,'–').replace(/Â·/g,'·').replace(/\s+/g,' ').trim()
 const literal=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')
 const person='[A-Z][a-zA-Z’\\x27-]{1,24} (?:[A-Z][a-zA-Z’\\x27-]{1,24} ){0,1}[A-Z][a-zA-Z’\\x27-]{1,24}'
 const job='(?:[Cc]o[- ]?[Ff]ounder|[Ff]ounder|CEO|CFO|COO|[Pp]resident|[Gg]eneral [Mm]anager|[Mm]anaging [Dd]irector)'
 const firm='[A-Z][a-zA-Z0-9&-]{1,28}(?: [A-Z][a-zA-Z0-9&-]{1,26}){0,2}(?:\\.(?:com|io|ai))?'
 const credit=new RegExp('\\b('+person+')(?:, | is | was | — | - )(?:(?:the|a|former) )?('+job+'(?: (?:and|&) '+job+')?) (?:of|at) ('+firm+')\\b','g')
 const speaker=/\b([A-Z][a-zA-Z’'-]{1,24}(?: [A-Z][a-zA-Z’'-]{1,24}){0,2})(?:\s*\[\d[\d:.]*\])?(?:\s*:\s+|\s+·\s+\d{1,2}:[\d:.]+[–-][\d:.]+\s+)/g
 const other=/^(?:Title|Author|Date|Highlights|URL|Chapter|Resources|Key Takeaways|Show Notes|Published|Source)$/
 const words=s=>s.toLowerCase().replace(/\.com\b/g,'').replace(/[^a-z0-9]/g,'')
 function article(o,page){
  const url=o.valid(page.url)
  if(!url||/^(?:linkedin|x|twitter|zoominfo|rocketreach|crunchbase)\./.test(o.root(url))||ScoutSocial.mirror(url))return
  const text=tidy(page.text).split(/\b(?:paid promotion|this episode is sponsored by|sponsor message)\b/i)[0].slice(0,18000)
  const intro=text.replace(/^Title:.{0,420}?\bHighlights:\s*/,'')
  let title=tidy(page.title)
  const extended=intro.slice(0,330).match(new RegExp('^.{3,220}? [–-] [Ww]ith [A-Z][a-zA-Z’\\x27-]+ [A-Z][a-zA-Z’\\x27-]+\\b'))
  if(extended&&extended[0].includes(title))title=extended[0]
  const published=text.match(/\bPublished: ((?:19|20)\d{2})-/)?.[1]||intro.slice(0,200).match(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, ((?:19|20)\d{2})\b/)?.[1]
  const credits=[]
  for(const m of (title+'. '+intro).matchAll(credit)){
   const name=m[1].replace(/^(?:With|Featuring|Meet|Today|Guest|CEO) /,'')
   const org=m[3].replace(/ (?:He|She|The|And|In|This|It)$/,'')
   if(words(name.split(' ')[0])===words(name.split(' ').at(-1))||!ScoutSocial.full(name)||/^(?:The |About |Read |Interview )/.test(name)||!words(org))continue
   if(!credits.some(c=>c.name===name&&c.org===org))credits.push({name,org,role:m[2]})
  }
  return {page:{url,title,text,author:tidy(page.author)},title,url,intro,published,guest:'web:'+o.root(url),credits}
 }
 function segments(row,name,orgs){
  if(!row.page)return []
  const full=new RegExp('\\b'+literal(name)+'\\b','i'),first=name.split(' ')[0]
  const {intro,title}=row
  if(!full.test(title+' '+intro))return []
  const site=new URL(row.url).hostname.split('.').slice(-2)[0]
  const exact=orgs.some(org=>{
   const brand=org.replace(/\.com$/i,'')
   return new RegExp('\\b'+literal(brand)+'\\b','i').test(title+' '+intro)||words(brand)===words(site)
  })
  if(!exact)return []
  const byline=row.page.author===name&&orgs.some(org=>words(org)===words(site))
  const paired=orgs.some(org=>new RegExp('\\b'+literal(name)+'\\s*\\('+literal(org.replace(/\.com$/i,''))+'(?:\\.com)?\\)','i').test(title))
  const credited=row.credits.some(v=>v.name===name&&orgs.some(org=>words(org)===words(v.org)))
  const introduced=full.test(title)&&!/\b(?:moderated by|hosted by|interviewer|host)\s*:?/i.test(title)
  // A full-name speaker who explicitly describes their own platform can
  // also be joined to a role independently established on another page.
  const ownPlatform=orgs.map(org=>new RegExp('\\b(?:at|on|with|here at) '+literal(org.replace(/\.com$/i,''))+'(?:\\.com)?[,]? (?:we|our|I)\\b','i'))
  const speakers=Array.from(intro.matchAll(speaker)).filter(m=>!other.test(m[1]))
  const ambiguous=new RegExp('\\b'+literal(first)+' (?!'+literal(name.slice(first.length+1))+'\\b)[A-Z][a-z]{2,}\\b').test(title+' '+intro)
  const passages=[]
  for(let i=0;i<speakers.length;i++){
   const m=speakers[i],who=m[1]
   if(who!==name&&!(who===first&&!ambiguous&&(introduced||credited)))continue
   const said=intro.slice(m.index+m[0].length,speakers[i+1]?.index).split(/\b(?:Host|Guest|Question|Moderator|Interviewer):|(?:^|\s)(?:Q|A):\s+|https?:/i)[0]
   if(!byline&&!credited&&!introduced&&!paired&&!(who===name&&ownPlatform.some(re=>re.test(said))))continue
   for(const part of said.split(/\s+\.{3,}\s+/)){
    if(part.length>16&&/\b(?:I|we|our|my)\b/i.test(part))passages.push({text:part,speaker:name})
   }
  }
  if(!speakers.length&&byline&&!/\b(?:interview|guest|transcript|Q&A|comments)\b/i.test(title+' '+intro.slice(0,260))){
   for(const part of intro.split(/\s+\.{3,}\s+/))if(/\b(?:I|we|our|my)\b/i.test(part))passages.push({text:part,author:name})
  }
  return passages
 }
 // A positive verb elsewhere in the same answer cannot reverse a
 // denial, nor can proof requested from sellers qualify a buyer check.
 function opposite(sentence,key){
  if(/\b(?:no|never|not|without|failed to|cannot|can['’]t|couldn['’]t|won['’]t|don['’]t|doesn['’]t|didn['’]t|unable to|haven['’]t|hasn['’]t|wasn['’]t|isn['’]t|wouldn['’]t|plan to|hoping to|hypothetical)\b/i.test(sentence))return true
  if(key==='funds'&&/\b(?:sellers?|vendors?|listing owners?)\b/i.test(sentence)&&!/\b(?:buyers?|buy side|acquirers?|bidders?)\b/i.test(sentence))return true
  if(key==='funds'&&/(?:from|for|of|by) (?:the |our |all )?(?:sellers?|vendors?)\b|\bsellers? (?:must |to |for |provide|show)/i.test(sentence))return true
  return key==='vet'&&/\b(?:buyers?|acquirers?)['’]?s? (?:income|earnings|financials|revenue)\b/i.test(sentence)
 }
 function work(row,name,orgs,tasks){
  const found=[]
  for(const {text,speaker,author} of segments(row,name,orgs)){
   // Checking individual payments is a stronger claim than connecting an
   // account. Bind the verb, named provider and original records to one
   // attributed sentence. Never compose these from two separate speakers.
   for(const sentence of text.split(/(?<=[.!?;])\s+/)){
    if(opposite(sentence,'vet')||/\?|\b(?:screenshot\w*|mock|demo|sample|would|could|may|might|wish|should|want to|recommend|trying to|planned to|intend to|if|said|says|claims?|suggest\w*|thought|imagine|hypothetical)\b/i.test(sentence))continue
    const checked=sentence.match(/\b(I|we) (?:personally |directly )?(?:checked|reviewed|reconciled|verified|audited|cross-checked|inspected) (?:the |our |each |every |a |an |seller['’]s |sellers['’] |actual ){0,3}((?:raw|individual|original|transaction[- ]level|underlying|line[- ]by[- ]line) (?:Stripe (?:payments?|transactions?|charges?|billing|ledger)(?: records?)?|(?:payments?|transactions?|charges?|billing|ledger)(?: records?)? (?:in|from|on) Stripe)|Stripe (?:payments?|transactions?|charges?) (?:one by one|individually|line by line))\b/i)
    if(!checked)continue
    found.push({key:'vet',url:row.url,quote:checked[0],personal:checked[1].toLowerCase()==='i',speaker,author,
     billing:true,processor:'Stripe',rawBilling:true,year:row.published,software:/\bsaas\b|subscription software/i.test(row.title+' '+sentence)})
   }
   for(const [key,task] of Object.entries(tasks)){
    if(!task.proof)continue
    const match=task.proof.exec(text)
    if(!match)continue
    const at=match.index,lead=text.slice(0,at).split(/[.!?]/).at(-1)
    const sentence=lead+text.slice(at).split(/[.!?]/)[0]
    if(opposite(sentence,key)||/\b(?:might|wish|should|recommend|they|their)\b/i.test(lead)||
       !/\b(?:we|I|our|my|us)\b/i.test(sentence)||text.slice(at).match(/^[^.!?]*\?/))continue
    const reaches=/\b(?:I|we)\s+(?:\w+ ){0,3}(?:check|verif|ask|integrat|request|screen|review|require|obtain|pull|use|connect|match|trade|compar|assess|recruit|sourc|launch|built|start)/i.test(sentence)
    const capital=/proof of funds|verified funds|funds verification|verify funds for buyers/i.test(match[0])
    if(capital&&!/\b(?:buyers?|buy side|purchasing power|acquirers?|bidders?)\b/i.test(sentence))continue
    const ad=/ad[ -]?sense/i.test(match[0])&&/\b(?:verif\w*|revenue|earnings)\b/i.test(sentence)
    const billing=/\b(?:stripe|profit ?well|quickbooks?)\b/i.test(match[0])&&/\b(?:metrics|revenue|earnings|MRR)\b/i.test(sentence)
    if((capital||ad||billing)&&!reaches)continue
    const personal=/\bI (?:personally |directly )?$/i.test(lead)&&/^(?:checked|verified|reviewed|recruited|found|launched|attracted|brought in|signed up|onboarded|sourced|secured|landed|got)\b/i.test(match[0])
    const start=Math.max(0,at-104),end=Math.min(text.length,at+match[0].length+90)
    const quote=(start?'…':'')+text.slice(start,end).trim()+(end<text.length?'…':'')
    found.push({key,url:row.url,quote,personal,speaker,author,capital,ad,billing,processor:billing&&/\bStripe\b/i.test(match[0])?'Stripe':'',year:row.published,software:/\bsaas\b|subscription software/i.test(row.title+' '+text)})
   }
  }
  return found
 }
 // A team procedure alone cannot establish an individual's quantitative
 // result. Match within a single attributed sentence, with date and bounds.
 function outcome(row,name,orgs,p){
  if(!['metric','price'].includes(p.proof))return []
  const found=[]
  for(const speaker of segments(row,name,orgs)){
   const {text}=speaker
   for(const s of text.split(/(?<=[!?.])\s+/)){
    if(opposite(s,p.need)||/\?|forecast|expected|hypothetical|wish|assume|imagine|in theory|may have|could have|hope to|would|estimated|claimed|example|if I|\b(?:target|projected)\b/i.test(s))continue
    const quote=s.slice(0,360)
    let data
    if(p.proof==='price'){
     if(!/\bI (?:personally )?(?:set|chose|approved|decided on) (?:the |our )?(?:first (?:auction.s )?)?(?:reserve price|opening bid)\b/i.test(quote)||!/\bfirst (?:auction|sale|listing)\b/i.test(quote)||!/\b(?:based on|because|using|by comparing)\b/i.test(quote))continue
     data={decision:true}
    }else{
     if(!p.measure||!Number.isFinite(p.ceiling)||p.need!=='risk')continue
     const m=quote.match(/\bI (?:personally )?(?:cut|lowered|reduced) (?:the |our )?(default|delinquency) rate from (\d+(?:\.\d+)?)% (?:in (20\d\d) )?to (\d+(?:\.\d+)?)% in (20\d\d)\b/i)
     if(!m||m[1].toLowerCase()!==p.measure||!m[3]||+m[3]>=+m[5]||+m[2]>100||+m[2]<=+m[4]||+m[4]>=p.ceiling)continue
     data={measure:p.measure,before:+m[2],after:+m[4],from:+m[3],to:+m[5]}
    }
    found.push({key:p.need,url:row.url,speaker:speaker.speaker,author:speaker.author,personal:true,quote,data,year:row.published})
   }
  }
  return found
 }
 // Choose the second search from a published feature on a discovered
 // platform's own site. Raw user text and preselected company names stay out.
 function followup(rows,p){
  if(p.need!=='vet'||!p.earnings||p.software||!(p.requireX||p.preferX||p.requireContact||p.proof==='ads'))return
  const relevant=rows.filter(r=>r.page)
  for(const r of relevant){
   if(!/\b(?:new feature|product update|launching|announcing)\b/i.test(r.title))continue
   const src=r.title.match(/\b(?:AdSense|Stripe|PayPal|Shopify)\b/i)?.[0]
   if(!src||!/verif/i.test(r.title)||!/(?:earnings|revenue|sales)/i.test(r.title))continue
   const brand=new URL(r.url).hostname.split('.').slice(-2)[0]
   if(!/^[a-z][a-z0-9-]{2,34}$/i.test(brand))continue
   const named=r.intro.match(new RegExp('\\b(?:By|at|on|About) ('+literal(brand)+')\\b','i'))?.[1]
   if(named)return {org:named,source:r.url,query:'"'+named+'" "'+src+'" "interview" CEO revenue traffic verified automated data sellers Twitter transcript'}
  }
  // Follow a named operator's interview back to the named service even if
  // the feature announcement is missing from this search index.
  if(p.proof==='ads')for(const r of relevant){
   if(!/\bAdSense\b/i.test(r.intro)||!/\b(?:revenue|earnings|verification|verified)\b/i.test(r.intro))continue
   const named=r.credits[0]?.org||r.intro.match(/\b(?:General Manager|CEO|[Ff]ounder) of ([A-Z][a-zA-Z0-9]{2,24})\b/)?.[1]
   if(named&&!/the |^Google$|^AdSense$/i.test(named))return {org:named,source:r.url,query:'"'+named+'" "AdSense" "interview" CEO revenue traffic verified automated data sellers Twitter transcript'}
  }
 }
 return {article,work,followup,opposite,outcome}
})()
