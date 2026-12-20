// Find personally attributed sale counts. Never use a team total or a
// platform's gross volume to satisfy a requirement about an individual.
const ScoutBroker=(()=>{
 const normal=s=>s.toLowerCase().replace(/\.com\b/g,'').replace(/[^a-z0-9]/g,'')
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const person="[A-Z][a-z’'-]+(?: [A-Z][a-z’'-]+){1,2}"
 const company="[A-Z][a-zA-Z&'-]+(?: [A-Z][a-zA-Z&'-]+){0,3}"
 const anti=/\b(?:not|hasn['’]t|hadn['’]t|would|could|might|nearly|aims? to|plans? to|hopes? to|will|less than|expected|target|scheduled|pending|unconfirmed|forecast|listing[sd]?|offers? only|collectively|combined|retracted|rumou?red)\b/i
 const market=/\b(?:digital businesses|website (?:brokers?|brokerage|businesses)|online businesses|content sites|selling websites|software companies|e-?commerce (?:brands?|businesses)|selling online|digital M&A|online business (?:broker|sale))\b/i
 const track=/\b(closed|brokered|completed|facilitated|participated in|been (?:a )?part of|sold) (?:(?:more than|over|at least|a staggering|a total of|well over|personally) )?([1-9]\d{0,2}(?:,\d{3})+|[1-9]\d{0,5})(\+?) (?:completed |successful |closed )?(transactions?|deals?|businesses|websites?|acquisitions?|sales)\b(?!\s*(?:target|expected|planned|pending|by the team|as a team|collectively|this coming))/gi
 function claims(o,page){
  const row=ScoutMarketEvidence.article(o,page)
  if(!row||!market.test(row.intro)||!/broker|advisor|intermediary/i.test(row.title+' '+row.intro))return []
  const s=row.intro, out=[], bindings=[]
  function add(name,firm,idx,raw){
   name=name.replace(/^(?:Team|Meet|By|CEO|About|From|Broker|Today) /,'')
   if(!ScoutSocial.full(name)||/^(?:Meet|With|Today|About|Founder|From|Team|Broker|Website|The) /.test(name))return
   if(!firm||normal(firm).length<4||!Number.isInteger(idx))return
   const words=name.split(' ')
   if(words.length>2&&/^(?:Team|By|Author|Welcome|The|CEO)$/.test(words[0]))return
   if(!bindings.some(b=>b.name===name&&b.org===firm))bindings.push({name,org:firm,idx:idx+raw.indexOf(name)})
  }
  for(const m of s.matchAll(new RegExp('\\b('+person+') (?:runs|leads|operates|is (?:the |a )?(?:founder|CEO|broker|advisor) (?:of|at|with)|started (?:out )?on|is a senior M&A advisor with) (?:the )?('+company+')(?: at ('+company+'))?\\b','g'))){
   let firm=m[3]||m[2]
   if(/ started (out )?on /.test(m[0])){
    const named=s.slice(m.index,m.index+500).match(new RegExp('brokerage (?:company|business|firm)[,:] ('+company+')\\b'))
    if(!named)continue
    firm=named[1]
   }
   add(m[1],firm,m.index,m[0])
  }
  for(const m of s.matchAll(new RegExp('\\b('+person+'), (?:a |the )?(?:founder|CEO|senior (?:M&A )?advisor|broker|business broker) (?:of|at|with) ('+company+')\\b','g')))add(m[1],m[2],m.index,m[0])
  for(const match of s.matchAll(track)){
   const at=match.index,lead=s.slice(0,at).split(/[.!?]/).at(-1),sentence=lead+s.slice(at).split(/[.!?]/)[0]
   if(anti.test(sentence)||/\b(?:we|they|team|firm|company|agency|collectively|our|colleagues|together|clients?|partners?)\b/i.test(lead)||/\b(?:real estate|property|home sales)\b/i.test(sentence))continue
   const b=bindings.filter(v=>v.idx<=at).sort((a,b)=>b.idx-a.idx)[0]
   if(!b)continue
   const first=b.name.split(' ')[0]
   const ambiguous=new RegExp('\\b'+escape(first)+' (?!'+escape(b.name.slice(first.length+1))+'\\b)[A-Z][a-z]{2,}\\b').test(s)
   const named=new RegExp('(?:^|\\b)(?:'+escape(b.name)+(ambiguous?'':'|'+escape(first))+') (?:has |had )?(?:personally |directly )?$').test(lead)
   const near=s.slice(b.idx,at)
   // Only resolve a pronoun in the immediately following sentence of a
   // single-subject introduction. Never carry it past another person.
   const prior=near.slice(0,-lead.length).trim()
   const pronoun=near.length<260&&bindings.length===1&&
    prior.endsWith(b.org+'.')&&!/[.!?]/.test(prior.slice(0,-1))&&!/\b(?:she|he) (?:said|thinks|says)\b/i.test(lead)&&
    /^(?:He|She) (?:has |had )?(?:(?:[a-z\d-]+ ){0,10}(?:brokering|experience), and (?:has )?)?(?:personally |directly )?$/.test(lead.trimStart())&&
    !new RegExp('\\b(?!'+escape(b.name)+'\\b|'+escape(b.org)+'\\b)'+person+' (?:is|has|runs|joined|told|said|works)\\b').test(near)
   if(!named&&!pronoun)continue
   const count=Number(match[2].replaceAll(',','')),direct=!/part of|participated/i.test(match[1])
   const excerpt=(named?lead.slice(lead.search(new RegExp('\\b(?:'+escape(b.name)+'|'+escape(first)+') (?:has |had )?(?:personally |directly )?$'))):lead.trimStart())+match[0]
   const email=s.match(new RegExp('\\bContact '+escape(b.name)+'\\s*[:(]?\\s*([a-z\\d._+-]+@[a-z\\d.-]+\\.[a-z]{2,})\\b','i'))?.[1]
   out.push({...b,count,email,direct,plus:!!match[3]||/more than|over |at least/i.test(match[0]),year:row.published,url:row.url,title:row.title,excerpt,root:o.root(row.url)})
  }
  return out
 }
 function corroborate(o,b,page){
  const url=o.valid(page.url)
  if(!url||o.root(url)===b.root||normal(o.root(url).split('.')[0])!==normal(b.org))return
  const name=new RegExp('\\b'+escape(b.name)+'\\b','i')
  const text=String(page.text||'').replace(/\s+/g,' '),start=text.search(name)
  if(start<0)return
  const nearby=text.slice(Math.max(start-100,0),start+220)
  if(!/\b(?:advisor|broker|founder|brokerage|M&A)\b/i.test(nearby)||/former employee|no longer|departed|left the firm|my client\b|testimonial|case studies/i.test(nearby))return
  if(!name.test(page.title)&&!new RegExp('(?:my name is |(?:broker|advisor|founder) )'+escape(b.name)+'\\b|\\b'+escape(b.name)+' (?:is|[–-] |Founder|CEO|Broker)','i').test(nearby))return
  const personal=name.test(page.title)&&/\/(?:broker|advisor|people|staff|agent|team|about|profiles?)\//i.test(new URL(url).pathname)
  const contact=/\/(?:contact|contact-us)(?:\/|$)/i.test(new URL(url).pathname)&&/contact|reach us/i.test(page.title)
  if(!personal&&!contact&&!/\/(?:about|about-us|our-team|team)(?:\/|$)/i.test(new URL(url).pathname))return
  return {url,title:page.title.slice(0,142),excerpt:nearby,personal,contact}
 }
 async function search(o,p,cn){
  const t=(zh,en)=>cn?zh:en
  const initial=await Promise.all([
   o.exa('work','online business broker personally closed hundreds of transactions sites brokerage with "deals" interview reach founder','Find verified individual deal numbers for brokers of digital business sales, with employer and name. No venture capital or real estate.',undefined,9000),
   o.exa('work','online business broker sold over websites personally completed deals "transactions" founder "businesses" interview marketplace broker','Find individuals who personally sold websites or brokered deals. Include specific personal deal counts, firms, names, interview or verification by the platform.',undefined,9000)
  ])
  const pages=[...new Map(initial.flat().map(r=>[r.url,r])).values()]
  const people=new Map()
  const archive=typeof ScoutMarketIndex!=='undefined'&&await ScoutMarketIndex.load(o)
  const saved=archive?ScoutMarketIndex.brokerRows(archive,p):[]
  for(const b of [...pages.flatMap(page=>claims(o,page)),...saved]){
   if(b.count<p.count||p.handsOn&&!b.direct||p.person&&normal(p.person)!==normal(b.name))continue
   if(p.proof||p.needs.some(k=>k!=='deals')||p.tooSpecific||p.type==='receivables'||p.type==='rights')continue
   const key=normal(b.name)+'|'+normal(b.org)
   if(!people.has(key)||b.direct&&!people.get(key).direct)people.set(key,b)
  }
  let read=pages.length
  const list=Array.from(people.values()).sort((a,b)=>Number(b.direct)-Number(a.direct)||b.count-a.count).slice(0,2)
  const result=await Promise.all(list.map(async b=>{
   const sources=b.asOf?[]:await o.exa('identity','"'+b.name+'" "'+b.org+'" founder website broker contact LinkedIn about personal profile successful sales','Find the original company team biography and contact page confirming the operator name, firm, actual work and professional contact.',undefined,7400)
   read+=sources.length
   const checks=b.asOf?b.checks:sources.map(s=>corroborate(o,b,s)).filter(Boolean)
   const second=checks.find(r=>r.personal)||checks.find(r=>!r.contact)||checks[0]
   if(!second)return
   const intro=second.excerpt||"", named=escape(b.name)
   const role=title=>new RegExp('\\b'+named+'(?:,| is| –| -)? (?:a |the )?(?:co-?)?'+title+'\\b|\\b(?:co-?)?'+title+'[,:]? '+named+'\\b','i').test(intro)
   if(p.job&&!role(p.job)||p.founder&&!role('founder'))return
   if(p.software&&!/\b(?:SaaS|software)\b/i.test(b.excerpt))return
   const email=b.email&&b.email.split('@')[1].toLowerCase()===o.root(second.url)?b.email:''
   const channel=checks.find(r=>r.personal)||checks.find(r=>r.contact)
   const first={title:b.title,url:b.url,excerpt:b.excerpt}
   const topic=b.direct?t('谈判与成交','Negotiating and closing'):t('卖方撮合经验','Representing sellers')
   const count=b.count.toLocaleString('en-US')+(b.plus?'+':'')
   const why=b.direct?t('报道明确写到本人完成了 '+count+' 笔交易。可请教如何把报价推进到交割。','The profile credits the broker with '+count+' closed deals. Ask what got buyers from offer to closing.'):t('平台记录了本人参与的 '+count+' 笔交易。适合请教如何让买家相信卖家的经营数据。','The source reports participation in '+count+' deals. Ask how sellers established credibility.')
   const ask=b.direct?t('能对比两笔拿到报价的交易，解释一笔为什么成交、另一笔为什么中断吗？','Could you compare one offer that closed and another that fell through?'):t('买家最常质疑哪一项数据？哪份原始记录最能打消顾虑？','What do buyers challenge most, and what source record answers that concern?')
   const scope=(b.year?b.year+t(' 年资料。',' source. '):'')+t('第二处资料核对身份和机构。交易笔数为来源披露，未独立审计。','The second record corroborates identity and firm. Deal count is reported and unaudited.')
   const live=[first,second],occupation=b.org+' · '+t('线上企业交易经纪人','Online business broker')
   const record={count:b.count,plus:b.plus,year:b.year,direct:b.direct,source:b.url}
   const x={name:b.name,org:b.org,kind:'operator',occupation,headline:occupation,proof:first,url:b.url,evidence:live.slice(),text:why,
    operator:{topic,why,ask,scope,refs:[],live,email,team:channel?.url,personalPage:channel?.personal,record,priority:b.direct?5:3,proximity:3,model:'business',work:['deals']},
    missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true,roleOk:true,orgOk:true,regionOk:true,outcomeOk:true,productOk:true}
   if(b.asOf)return ScoutMarketIndex.mark(x,b.asOf)
   const cross=ScoutBylineSocial.resolve(o,x,[...pages,...sources],()=>{x.accountConflict=true})
   if(cross){x.social=cross.social;x.operator.socialProof=cross.evidence}
   return x
  }))
  const candidates=result.filter(Boolean)
  return {candidates,read,stats:{profiles:people.size,reviewed:list.length,corroborated:candidates.length,baseline:[]}}
 }
 return {claims,corroborate,search}
})()
