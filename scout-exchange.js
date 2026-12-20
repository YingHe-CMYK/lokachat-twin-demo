// Search by the mechanics of the market. No person, institution or profile URL
// enters the discovery requests. A reference note can explain a live hit only.
const ScoutExchange=(()=>{
 const markets={
  cash:{
   label:['现金流交易所','Cash-flow marketplaces'],
   queries:['recurring revenue trading platform founder','acquisition marketplace startups','online business brokerage','selling royalties marketplace music CEO','marketplace acquiring online business buyers'],
   web:['recurring revenue marketplace institutional buyers bidding subscription cash flows founder interview','online business marketplace co-founder vetting earnings marketplace first buyers interview'],
   business:/recurring revenue|revenue streams?|royalt(?:y|ies)|business brokerage|business broker|buy(?:ing)? and sell(?:ing)? (?:online |digital |internet )?(?:business|compan|website)|(?:startups?|acquisition|online business|M&A) marketplace|marketplace (?:for|to) (?:digital businesses|buy(?:ing)? (?:and|&) sell(?:ing)? (?:online |digital )?businesses)|sell(?:ing)? (?:online |digital )?businesses|business acquisitions?|revenue[- ]based financing/i
  },
  stock:{
   label:['证券交易所','Stock exchanges'],
   queries:['exchange stock market speed bump','stock exchange founder'],
   web:['founder stock exchange first institutional buyers market share order flow interview'],
   business:/stock exchange|equities (?:exchange|market)|stock market|stock trading|order routing|investors exchange|equity market|iex exchange/i
  },
  crypto:{
   label:['加密交易所','Crypto exchanges'],
   queries:['decentralized exchange founder liquidity pools','crypto exchange founder'],
   web:['crypto exchange founder launch first liquidity providers first trades interview'],
   business:/\bDEX\b|decentralized exchange|(?:crypto(?:currency)?|bitcoin|digital asset) exchange|automated market maker/i
  }
 }
 const focus=[
  ['vet',/验真|核[查实验](?:资产|收入|流水|回款)|(?:资产|收入|流水|回款)(?:核验|验真|审核)|尽调|造假|筛项目|due diligence|vetting/i],
  ['auction',/拍卖|竞拍|版税|auction|royalt(y|ies)/i],
  ['buyers',/第一批买家|首批买方|找买家|买方冷启动|first buyers/i],
  ['launch',/冷启动|从零|零到一|第一批|0\s*(?:到|→|-)\s*1|cold start|bootstrap/i],
  ['bids',/出价|报价|竞价|bidding/i],
  ['liquidity',/流动性|做市|liquidity/i],
  ['risk',/风控|风险控制|underwriting/i]
 ]
 function plan(input){
  const q=input.trim()
  if(!/交易所|现金流交易平台|(?:cash[- ]flow|recurring revenue|crypto|stock|securities|digital asset|royalty) (?:exchange|marketplace)|(?:best|leading|top) exchange (?:builder|founder|operator)/i.test(q))return
  // Leave specific people, regions and other disciplines to the general planner.
  if(/论文|工程师|开发者|研究员|投资人|求职|程序员|技术架构|招聘|程序设计|期货|商品交易|外汇|碳交易|现任|邮箱|不要|排除|仅限|必须|最近|近[一二三\d]年|只找|中国|美国|英国|香港|新加坡|华人|境内|国内|海外|中心化交易所|币安|纳斯达克|纽交所|上交所|创办了哪|@|[a-z]+\.(?:com|io|org)|\b(?:developer|engineer|current|email|researcher|binance|coinbase|nasdaq|only|without|based in|who founded|NYSE|CEX)\b/i.test(q))return
  const market=/加密|数字货币|虚拟币|币圈|区块链|数字资产|crypto|digital asset|bitcoin/i.test(q)?'crypto':/股票|证券|股市|stock |securities/i.test(q)?'stock':'cash'
  const need=focus.find(([,re])=>re.test(q))?.[0]||''
  return {market,need,founder:/创始人|创办人|\bfounders?\b/i.test(q),requireX:/推特|\b(?:X|twitter)\b/i.test(q),requireLi:/领英|\blinkedin\b/i.test(q),requireContact:/联系方式|联系渠道|能联系到|contact (?:info|details)/i.test(q)}
 }
 const role=/\b(?:(?:co[- ]?)?founder|co[- ]?founded|ceo|president|chief executive|cfo|coo|managing director)\b/i
 const action=/\b(?:qualify buyers|buyer screening|matching technology|auction(?:s|ing)?|bidding|vetting|diligence|screening|verification|vet(?:s|ted)?|liquidity providers?|completed|clos(?:ed|ing) (?:\w+ ){0,3}deals?|sellers? and buyers?|buyers? and sellers?|institutional buyers?|traded|order flow|order routing|matching buyers|transactions? (?:worth|volume)|facilitat(?:ed|ing) [^.!?]{1,40}(?:transactions|acquisitions|sales))\b/i
 const key=s=>s.toLowerCase().replace(/\.com\b/g,'').replace(/[^\p{L}\p{N}]/gu,'')
 const phrase=s=>new RegExp('(?:^|[^a-z0-9])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z0-9])','i')
 const cite=(r,n)=>{
  const i=Math.max(0,r.intro.toLowerCase().indexOf(n.toLowerCase())-44)
  return {title:r.title.slice(0,112),url:r.url,excerpt:r.intro.slice(i,i+246)}
 }
 function discover(rows,p){
  const groups=new Map(),mentions=new Map()
  for(const r of rows){
   const body=r.title+' '+r.intro
   if(/originally (?:featured|aired|published)|rebroadcast|encore episode|previously aired/i.test(r.intro.slice(0,200))||!role.test(body)||!markets[p.market].business.test(body))continue
   for(const n of ScoutInterviews.names(r)){
    if(!mentions.has(key(n)))mentions.set(key(n),[])
    mentions.get(key(n)).push(r)
    const info=ScoutInterviews.identity(r,n)
    if(!info||!role.test(info.title)||/assistant|former client|for the|interview|host of|spoke|coach/i.test(info.title))continue
    const org=info.org.split(/\.\s/)[0]
    if(key(org).length<2)continue
    const id=key(n)+'/'+key(org)
    if(!groups.has(id))groups.set(id,{name:n,org,role:info.title,records:[]})
    groups.get(id).records.push(r)
   }
  }
  return {groups,mentions}
 }
 function ties(r,name,org){
  const hasName=phrase(name),hasOrg=phrase(org)
  const text=r.title+'. '+r.intro
  if(!hasName.test(text)||!hasOrg.test(text))return false
  // A host, sponsor or a second guest elsewhere on the page is not credit.
  const n=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),c=org.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const job=role.source
  const promotion=new RegExp('\\b'+n+'\\b[^.!?;|]{0,120}\\bbecoming (?:the )?'+job+'[^.!?;|]{0,52}\\b'+c+'\\b','i')
  return promotion.test(text)||new RegExp('(?:^|\\b)(?:'+n+"(?:,| is| was| as| the| who| has| became| serves|[ (:/–—-])[^.!?;|]{0,36}?"+job+'[^.!?;|]{0,52}?\\b'+c+'|'+c+"(?:’s|'s)?[ ,–—-]{1,4}"+job+'[^.!?;|]{0,22}?'+n+'|'+job+' (?:of |at )?(?:the )?'+c+'[ ,–—-]{1,6}'+n+')\\b','i').test(text)
 }
 function contacts(records,name,ref){
  const xs=new Map(),lis=new Set(),profiles=new Map()
  for(const r of records){
   if(!r.body)continue
   const found=ScoutInterviews.routes(r,name)
   for(const k of found.x)xs.set(k,r.url)
   for(const li of found.li)lis.add(li)
   // A bare URL is not attribution. Accept it only with a full-name slug
   // and the same actual link in two different, deduplicated guest credits.
   for(const m of r.body.matchAll(/https:\/\/(?:(?:[a-z]{2}|www)\.)?linkedin\.com\/in\/([\w-]+)\/?(?=[?#\s)<"']|$)/gi)){
    const url=PeopleScout.profileURL(m[0])
    if(!url||key(m[1])!==key(name))continue
    if(!profiles.has(url))profiles.set(url,new Set())
    profiles.get(url).add(r.url)
   }
  }
  for(const [url,records] of profiles)if(records.size>=2)lis.add(url)
  if(ref?.x)xs.set(ref.x,ref.refs[ref.contactRef||0][2])
  if(ref?.li)lis.add(ref.li)
  const handle=xs.size===1?[...xs.keys()][0]:''
  return {li:lis.size===1?[...lis][0]:'',accountConflict:xs.size>1,social:handle?{handle,url:'https://x.com/'+handle,source:xs.get(handle)}:null}
 }
 function rank(rows,notes,p,cn){
  const local=pair=>pair[cn?0:1],t=(a,b)=>cn?a:b
  const {groups,mentions}=discover(rows,p),matches=[],reviewed=new Set(),admitted=new Set()
  function admit(g,ref){
   const {name,org,records}=g
   const id=key(name)
   if(!records.length||admitted.has(id))return
   reviewed.add(id)
   if(p.founder&&!/founder/i.test(ref?.role[1]||g.role))return
   const evidence=[],seen=new Set(),shows=new Set(),texts=new Set()
   const distinct=[]
   for(const r of records){
    const signature=key(r.intro.slice(0,280))
    if(shows.has(r.guest)||seen.has(key(r.title))||texts.has(signature))continue
    shows.add(r.guest);seen.add(key(r.title));texts.add(signature)
    distinct.push(r);evidence.push(cite(r,name))
   }
   const active=distinct.find(r=>action.test(r.intro))
   const qualifies=active&&/qualify buyers|buyer screening/i.test(active.intro)
   if(!ref&&(!active||evidence.length<2))return
   if(!ref)evidence.sort((a,b)=>Number(b.url===active.url)-Number(a.url===active.url))
   const live=evidence.slice(0,2)
   const refs=(ref?.refs||[]).filter(pair=>!live.some(r=>r.url===pair[2])).map(pair=>({url:pair[2],title:local(pair)}))
   if(!refs.length&&live.length<2)return
   const reach=contacts(distinct.filter(r=>live.some(e=>e.url===r.url)),name,ref)
   if(p.requireX&&!reach.social||p.requireLi&&!reach.li||p.requireContact&&!reach.li&&!reach.social&&!ref?.team)return
   const topic=ref?local(ref.topic):qualifies?t('筛选买家意向','Qualifying buyers'):t('平台运营访谈','Marketplace operations')
   const why=ref?local(ref.why):qualifies?t('访谈中提到了筛选潜在买家的工具。可以向他了解，哪些买家信号真的能预测出价。','The interview discusses qualifying buyers. Ask which signals actually predict bids.'):t('两条公开记录都提到了这段任职经历。可以从访谈中提到的交易流程问起，个人负责的环节仍需确认。','Two public sources name the same operator and business. The exact personal remit is still unclear.')
   const ask=ref?local(ref.ask):qualifies?t('你们用什么信号区分随便看看的买家和准备出价的人？','How do you distinguish casual browsers from buyers ready to bid?'):t('能用一笔成交和一笔流失的交易，讲讲你当时亲自改变了哪一步吗？','Compare a completed deal with a lost one. What step did you personally change?')
   const scope=ref?local(ref.limit):t('两份记录只核对任职与话题，没有独立的个人成交记录。','Two records corroborate the role and topic, not individual deal volume.')
   const occupation=org+' · '+(ref?local(ref.role):g.role)
   const work=ref?.work||(qualifies?['buyers']:[])
   const discussion=distinct.map(r=>r.intro).join(' ')
   const model=ref?.model||(/(?:trade|trading|buy|sell|asset class).{0,52}(?:recurring revenue|receivables)|(?:recurring revenue|receivables).{0,52}(?:trading|asset class)/i.test(discussion)?'receivables':/royalt(?:ies|y) (?:rights|auction|marketplace)/i.test(discussion)?'rights':'business')
   const priority=p.need&&work.includes(p.need)?4:0
   const proximity=model==='receivables'?3:model==='rights'?2:1
   const buyer=ref?.buyer
   const counterparty=buyer?{...buyer,why:local(buyer.why),ask:local(buyer.ask)}:null
   admitted.add(id)
   matches.push({name,org,occupation,headline:occupation,kind:'operator',proof:live[0],url:live[0].url,evidence:[...live,...refs],text:why,...reach,
    operator:{topic,why,ask,scope,refs,live,team:ref?.team,counterparty,priority,proximity,work},
    missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true,roleOk:true,orgOk:true,regionOk:true,outcomeOk:true,productOk:true})
  }
  // Notes only attach to a freshly identified guest in a relevant record.
  const referenceByName=new Map(notes.filter(x=>x.market===p.market).map(x=>[key(x.name),x]))
  for(const [person,mentionsOfPerson] of mentions){
   const ref=referenceByName.get(person)
   if(!ref)continue
   const orgs=[ref.org,...(ref.aliases||[])]
   const records=mentionsOfPerson.filter(r=>orgs.some(org=>ties(r,ref.name,org)))
   admit({...ref,records},ref)
  }
  for(const g of groups.values())admit(g,null)
  // Relevance first. Direct documentary evidence breaks ties, then distinct
  // interviews. An unverified audience size or turnover never enters the sort.
  const sorted=matches.sort(({operator:a,name:an},{operator:b,name:bn})=>
   b.priority-a.priority||b.proximity-a.proximity||
   Number(!!b.refs.length)-Number(!!a.refs.length)||b.live.length-a.live.length||an.localeCompare(bn))
  const candidates=sorted.slice(0,6)
  const count=new Set([...Array.from(groups.values(),g=>key(g.name)),...reviewed]).size
  return {candidates,stats:{profiles:count,reviewed:reviewed.size,confirmed:candidates.length,baseline:[]}}
 }
 async function search(o,p,base){
  const market=markets[p.market]
  const cn=o.b.cn||(typeof localCN!=='undefined'&&localCN)
  const ctx={topic:o.b.topic,role:'operations',route:'exchange',dimensions:[market.label[cn?0:1]],preferences:[],dimensionKeys:[],excluded:[],requireX:p.requireX,exchange:p}
  o.progress(o.log,ctx)
  const episodes=term=>o.tool('work','Apple Podcasts · '+term,async()=>{
   const query=new URLSearchParams({term,entity:'podcastEpisode',country:'us',limit:60})
   const data=await (await o.get('https://itunes.apple.com/search?'+query,{},9000)).json()
   return data.results.map(ScoutInterviews.episode).filter(Boolean)
  },[])
  const articles=async term=>(await o.exa('work',term,'Find interviews naming the founder, their marketplace, and its actual trading mechanism.')).map(r=>({title:r.title,intro:r.text.slice(0,1600),url:r.url,guest:'web:'+o.root(r.url)}))
  const [feeds,web,notes]=await Promise.all([
   Promise.all(market.queries.map(episodes)),Promise.all(market.web.map(articles)),
   o.tool('identity','Published interviews · reference notes',async()=>(await o.get('./scout-exchange-sources.json?v=people19',{},3500)).json(),[])
  ])
  const rows=[...new Map([...feeds.flat(),...web.flat()].map(r=>[r.url,r])).values()]
  const result=rank(rows,notes,p,cn)
  ctx.exchange={...p,read:rows.length,web:web.flat().length,annotated:result.candidates.filter(r=>r.operator.refs.length).length}
  return base(result.candidates.length?'ok':rows.length?'mismatch':'offline',{ctx,...result})
 }
 return {plan,search,rank,markets}
})()
