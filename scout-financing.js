// Discover investments from funding reports. The publisher list is fixed;
// employers, recipients, people and profile URLs all come from the records.
const ScoutFinancing=(()=>{
 const sources=['techcrunch.com','betakit.com','www.startupdaily.net']
 const plain=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp|quot|rsquo|lsquo|ndash|mdash|#\d+|#x[\da-f]+);/gi,v=>{
  const n=v[1]==='#'?Number('0'+v.slice(2,-1)):0
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):({'&amp;':'&','&quot;':'"','&rsquo;':'’','&lsquo;':'‘','&ndash;':'–','&mdash;':'—'})[v]||' '
 }).replace(/\s+/g,' ').replace(/ ([,.;:’])/g,'$1').trim()
 function article(row,host){
  let url
  try{url=new URL(row.link)}catch{return}
  if(url.origin!=='https://'+host||url.username||url.password||!sources.includes(host))return
  const raw=String(row.content?.rendered||'').slice(0,150000).replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
  const paragraphs=Array.from(raw.matchAll(/<(?:p|h[2-6])\b[^>]*>([\s\S]*?)<\/(?:p|h[2-6])>/gi),m=>({html:m[1],text:plain(m[1])})).filter(p=>p.text.length>10&&p.text.length<1200)
  const date=String(row.date||'').slice(0,10)
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!paragraphs.length)return
  return {title:plain(row.title?.rendered).slice(0,180),url:url.href,host,date,paragraphs}
 }
 async function news(o,host,search,person=false){
  return o.tool(person?'contact':'work',host+(person?' · interview':' · financing'),async()=>{
   const params=new URLSearchParams({search,per_page:person?'12':'24',...(!person?{orderby:'relevance'}:{}),_fields:'id,link,title,content,date'})
   const res=await o.get('https://'+host+'/wp-json/wp/v2/posts?'+params,{redirect:'error'},11500)
   return (await res.json()).slice(0,24).map(row=>article(row,host)).filter(Boolean)
  },[])
 }
 const deny=/\b(?:never|declined(?! to disclose)|could|might|did not|not yet|not led|not raised|not involved|doesn’t|doesn't|in talks|will raise|plans to|hopes to|reportedly|rumou?red|seeking|aims to|looking to|expected to|failed to)\b/i
 const round=/\b((?:pre[- ]?)?seed|series [AB])(?:[- ](?:funding|financing|round|investment|capital|extension))\b/i
 const party=/\b(?:co-)?led by (?:(?:the )?(?:[A-Z][\w-]+, )?[A-Z][\w-]+-based (?:venture capital firm|fund|VC|firm) )?([A-Z][\w&.’-]+(?: (?:[A-Z][\w&.’-]+|of|the)){0,4})(?=[,.;]|\s+(?:with|and|alongside|which|who|in|last|joined|with)|$)/
 const title=/\b(?:(?:general|managing|venture) )?partner\b/i
 const personal=/^(?:,? (?:and )?(?:its |where |whose )?(?:(?:general|managing|venture) )?partner )([A-Z][\p{L}'’-]+(?: [A-Z][\p{L}'’-]+){1,2}),? (?:who )?(?:spearheaded|led|co-led|headed) (?:the |this )?(?:deal|investment|round|financing)\b/u
 const shortName=/^([A-Z][\w.-]+(?: [A-Z][\w.-]+){0,3}) (?:has |just |recently |today |is |was |raised |closed |announced |secured |landed |bagged |attracted |emerged |banked |[’']s )/
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const prefunding=/before (?:they|it) had (?:any |significant )?revenue|pre[- ]revenue|未有收入|尚无营收|还没收入/i
 function deals(doc,brief){
  const {stage}=brief.ctx.investment
  if(/newsletter|roundup|this week|weekly|mobility:|cheque[ -]in|digest|briefing|deals of/i.test(doc.title))return []
  const out=[],paras=doc.paragraphs.map(p=>p.text)
  for(const [i,p] of paras.entries()){
   const at=p.match(round)
   if(!at||!brief.stageOK(at[0])||deny.test(p)||!/\b(?:raised|secured|closed|landed|announced|emerging with|banked|bagged|funded|received|attracted|has raised|raises|was led by|led by)\b/i.test(p))continue
   if((p.match(new RegExp(round,'gi'))||[]).length>1||stage==='seed'&&/\b(?:pre[- ]?seed|series [A-H])\b/i.test(p))continue
   const next=paras[i+1]||'',cont=/^The (?:funding |financing )?round was (?:co-)?led by /.test(next)&&!deny.test(next)&&!round.test(next)
   const excerpt=cont?p+' '+next:p
   const lead=excerpt.slice(at.index).match(party)
   if(!lead||lead.index>105||/[.?!] (?!The (?:funding |financing )?round was )/.test(lead.input.slice(0,lead.index)))continue
   const org=lead[1].replace(/\.$/,'')
   if(!/^[A-Z]/.test(org)||/^(?:Series|Seed|The|Founder|CEO|Partner)$/.test(org))continue
   const m=lead.input.slice(lead.index+lead[0].length).match(personal)
   const company=p.match(shortName)?.[1]||p.match(/^([A-Z][\w.-]+)[’']s (?:pre[- ]?)?seed\b/i)?.[1]||''
   // Never borrow the subject of another company from the article title.
   const product=company&&paras.find(s=>s.startsWith(company)&&new RegExp('^'+escape(company)+'(?:[’\\x27]s | (?:builds|makes|creates|offers|produces|develops|provides|is a |has built|is building)|, (?:a|an) )').test(s)&&
    brief.sectorOK(s.split(/(?:[.!?] | rather than | unlike | compared to | competitor |other companies)/i)[0])&&!deny.test(s))
   if(!product&&!(brief.sectorOK(doc.title)&&paras.slice(0,5).some(s=>brief.sectorOK(s))))continue
   const name=company&&product&&m?m[1]:''
   const missingRevenue=prefunding.test(brief.ctx.core)&&!(name&&/\bpre[- ]revenue\b/i.test(p)&&p.includes(name)&&p.includes(company))
   out.push({url:doc.url,title:doc.title,date:doc.date,host:doc.host,org,company,name,phase:at[1],excerpt:excerpt.slice(0,430),product:product?.slice(0,220),missingRevenue})
  }
  return out
 }
 // A distinctly dated interview with the same partner must link their exact
 // name to a personal profile. Never synthesize a profile from name or firm.
 function identity(d,docs,profileURL){
  const out=[]
  for(const doc of docs){
   if(doc.url===d.url||doc.date===d.date)continue
   for(const {html,text} of doc.paragraphs){
    if(!/\b(?:interview(?:ed)?|spoke with|conversation with|talked to|sat down with)\b/i.test(text)||!title.test(text)||deny.test(text))continue
    const tied=new RegExp('\\b'+escape(d.name)+',? (?:a |the )?(?:(?:managing|general|venture) )?partner (?:at|with|of) '+escape(d.org)+'(?: (?:Capital|Ventures))?(?=[,.:; ]|$)','i')
    if(!tied.test(text))continue
    for(const a of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
     const li=profileURL(a[1])
     if(li&&plain(a[2])===d.name)out.push({li,record:{url:doc.url,title:doc.title,excerpt:text.slice(0,300)},host:doc.host})
    }
   }
  }
  if(new Set(out.map(x=>x.li)).size!==1)return
  return out.find(x=>x.host!==d.host)||out[0]
 }
 async function search(o,brief,profileURL){
  const c=brief.ctx,inv=c.investment
  if(!inv?.sectors.length||inv.unresolved||c.route||c.staff||c.org||c.region||c.name||c.handle||c.foundedYear||c.fallbackTerms||c.excluded?.length||!brief.sectorOK||!brief.stageOK||!o.get||!o.tool)return []
  const sector=inv.sectors.join(' ')
  if(!/^[a-zA-Z0-9 -]{2,65}$/.test(sector))return []
  const stage=inv.stage==='early stage'?'seed':inv.stage
  const query=[sector,stage||(prefunding.test(c.core)?'seed':'funding'),stage||!prefunding.test(c.core)?'partner':''].filter(Boolean).join(' ')
  const docs=(await Promise.all(sources.map(host=>news(o,host,query)))).flat()
  const all=docs.flatMap(doc=>deals(doc,brief))
  const leads=[...new Map(all.map(d=>[d.url,d])).values()].sort((a,b)=>Number(!!b.name)-Number(!!a.name)||b.date.localeCompare(a.date))
  c.financingScan={articles:docs.length,records:leads.length,named:leads.filter(d=>d.name).length}
  const results=[]
  const personalFunds=/本人出资|个人出资|自有资金|个人资金|天使投资人|angel investor|own money|personal funds|personally invested/i.test(c.core)
  for(const d of leads.filter(d=>d.name&&!d.missingRevenue&&!personalFunds).slice(0,2)){
   const more=await news(o,d.host,d.name,true)
   const id=identity(d,[...docs,...more],profileURL)
   if(!id)continue
   const headline='Partner · '+d.org
   const proof={title:d.title,url:d.url,excerpt:d.excerpt}
   results.push({via:'financing',name:d.name,url:id.li,org:d.org,jobs:[headline],headline,place:'',about:d.product,text:[d.excerpt,d.product,id.record.excerpt].join(' '),
    financing:{verified:true,company:d.company,phase:d.phase,date:d.date,host:d.host,samePublisher:id.host===d.host,product:d.product,proof,records:[id.record]}})
  }
  c.dealLeads=leads.filter(d=>!results.some(x=>x.financing.proof.url===d.url)).slice(0,3)
  return results
 }
 return {search,article,deals,identity}
})()
