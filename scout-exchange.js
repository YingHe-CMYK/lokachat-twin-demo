// Search by the mechanics of the market. No person, institution or profile URL
// enters the discovery requests. A reference note can explain a live hit only.
const ScoutExchange=(()=>{
 const markets={
  cash:{
   label:['现金流交易所','Cash-flow marketplaces'],
   queries:['recurring revenue trading platform founder','acquisition marketplace startups','online business brokerage','selling royalties marketplace music CEO','marketplace acquiring online business buyers'],
   web:['recurring revenue marketplace institutional buyers bidding subscription cash flows founder interview','online business marketplace co-founder vetting earnings marketplace first buyers interview'],
   business:/recurring revenue|revenue streams?|royalt(?:y|ies)|business brokerage|business broker|buy(?:ing)? and sell(?:ing)? (?:online |digital |internet )?(?:business|compan|website)|(?:startups?|acquisition|online business|M&A) marketplace|website marketplace|buying (?:and|&) selling websites|marketplace (?:for|to) (?:digital businesses|buyers and sellers of (?:operating |online )*businesses|buy(?:ing)? (?:and|&) sell(?:ing)? (?:(?:online |digital )?businesses|websites))|sell(?:ing)? (?:online |digital )?businesses|business acquisitions?|revenue[- ]based financing/i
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
 // Treat the user's problem as the search target. Having many unfunded
 // inquiries and having no prospective acquirers call for different people.
 const tasks={
  deals:{label:['个人成交经验','Personal deal record']},
  tradable:{signal:/(?:订阅|经常性)(?:收入|营收|回款)(?:的)?(?:交易|买卖|转让)|trad(?:ing|e) (?:future |subscription |recurring )+(?:revenue|receivables)/i,label:['把未来收入做成可交易的资产','Trading recurring revenue'],proof:/trading (?:their |the )?(?:recurring )?revenue streams|trading platform [^.!?]{0,60}recurring revenue|trad(?:es?|ing) [^.!?]{0,45}receivables/i,
   question:['你们如何判断哪一笔回款适合拿出来交易？','How did you decide which cash flows could be traded?']},
  buyer:{label:['真实出资的买方','Actual buyers'],search:'institutional buyer purchased subscription revenue receivables marketplace investor interview'},
  funds:{label:['核实买家购买力','Buyer qualification'],signal:/对方.{0,9}(?:买不起|没钱|钱不够|资金不足|付不起)|买(?:家|方).{0,18}(?:买不起|付不起|掏不出|拿不出|没钱|没预算|钱不够|资金不足|预算不够|实力|资质|真有钱|出得起|付得起|支付能力|核资|才知道没|证明资金)|(?:筛|过滤|验证|核实|核对|甄别|鉴别).{0,12}(?:买家|买方)|验资|资金证明|无效询盘|proof of funds|verified funds|(?:buyers?|acquirers?).{0,30}(?:can't afford|can’t afford|cannot afford|without funds|no money|no budget|lack funds|not qualified)|(?:verify|screen|qualify|vet|unqualified) (?:potential |prospective )?(?:buyers?|acquirers?)/i,
   proof:/verify funds for buyers|(?:verified |reviewed |checked )?(?:proof of funds|funds verification)|verified funds|(?:verif(?:y|ies|ied|ying)|qualif(?:y|ies|ied|ying)|screen(?:s|ing)?|vet(?:s|ting)?) (?:every |the |potential |prospective |all )?(?:buyers?|acquirers?)\b|buyer (?:verification|qualification|screening|purchasing power)/i,
   question:['买家接触卖家之前，你们先看什么证据，确认他付得起？','Before introducing a buyer, what evidence shows they can afford the deal?'],
   search:'online business marketplace buyer verification proof of funds screening buyers interview'},
  vet:{label:['核实卖家和项目','Seller and listing checks'],signal:/(?:核实|判断|核查|验证|证实|审核).{0,20}(?:挣|赚)(?:了)?多少|验真|核[查实验对](?:卖方|卖家|项目|资产|收入|流水|回款)|(?:项目|卖家|卖方|资产|收入|流水|回款).{0,6}(?:核验|验真|审核|真实性|不可信|不真实|有水分|真假|虚高|作假|虚报)|(?:骗子|虚假|不靠谱的?)卖家|尽调|造假|筛项目|due diligence|vetting|fake sellers|seller fraud|verif(?:y|ied|ying) (?:seller|earnings|revenue)/i,
   proof:/connect(?:ed|ing)? (?:through )?(?:your |their |our )?(?:real )?(?:financial metrics through (?:Stripe|Profit ?well)|(?:Stripe|QuickBooks?) (?:metrics|revenue|MRR))|integrated (?:strongly |directly |tightly )?with (?:Google )?AdSense[^.!?]{0,110}(?:verify|verified)|ad[ -]?sense data.{0,25}verif\w+|vet(?:s|ting)? (?:every |the |prospective |all )?(?:online |digital )?(?:sellers?|listings?|businesses)|screens? (?:each |every )?listings?|seller (?:screening|verification)|(?:verif(?:y|ies|ied|ying)|check(?:s|ing)?) (?:the |their |seller )?(?:financials|earnings|traffic|profits|revenue)|listing (?:standards|criteria)/i,
   question:['你们怎么发现卖家虚报收入？能举一个被拒绝挂牌的例子吗？','What exposed overstated earnings in a listing you rejected?'],
   search:'online business marketplace operator interview screening listings verifying earnings vetting sellers'},
  auction:{label:['收益权拍卖','Income rights auctions'],signal:/拍卖|竞拍|版税|auction|royalt(y|ies)/i,proof:/royalt(?:y|ies).{0,50}auction|auction.{0,50}royalt(?:y|ies)/i,
   question:['没有同类成交记录时，你们如何设定第一次竞拍的底价？','How did you set a reserve without comparable sales?'],search:'marketplace auction income rights music royalties operators first bidders'},
  buyers:{label:['第一批真实买家','First committed buyers'],signal:/(?:第一批|首批|最早|第一波|引入|怎么拉来|招到|哪里找|去哪找|找到|吸引).{0,8}(?:买方|买家|收购方|机构订单)|找买家|买方冷启动|没人买|没(?:有)?(?:真|实际|愿意掏钱的)?买家|买家从哪|没人(?:出价|接盘|询价)|first (?:buyers|acquirers|orders)|no (?:serious |real )?(?:acquirers|buyers|bids)/i,
   proof:/(?:first|initial|earliest|recruited|group of serious) (?:[0-9]+ )?(?:buyers?|acquirers?|institutional clients?)|(?:found|recruit(?:ed|ing)|attract(?:ed|ing)) .{0,32}(?:buyers|acquirers) (?:before|first|early)/i,
   question:['第一批买家从哪来？你怎么判断他们真的愿意出价？','Where did the first buyers come from, and what showed they would bid?'],search:'first buyers before sellers how acquisition marketplace got started founder interview'},
  launch:{label:['启动交易市场','Launching a marketplace'],signal:/冷启动|从零|零到一|第一批|0\s*(?:到|→|-)\s*1|cold start|bootstrapping a marketplace/i,proof:/first (?:sellers|buyers|customers)|chicken.and.egg|cold.start problem|bootstrapping (?:the |a )?marketplace/i,question:['最初的交易从哪里来，哪一步最难？','What got the first deal done?'],search:'online acquisition marketplace cold start first buyers sellers chicken egg founder'},
  bids:{label:['获取机构报价','Getting institutional bids'],signal:/出价|报价|竞价|bidding|institutional bids/i,proof:/institutions?.{0,50}bid|institutional (?:buyers|bidders)|bid.{0,40}cash flows/i,question:['机构买家出价前，需要核对哪些资料？','Which records does an institution need before bidding?'],search:'marketplace institutional bids on cash flows buyer interview'},
  liquidity:{label:['初始流动性','Initial liquidity'],signal:/流动性|做市|liquidity/i,proof:/liquidity providers?|first liquidity|launch.{0,55}liquidity/i,question:['第一批流动性是怎么来的？','Where did the initial liquidity come from?'],search:'exchange early liquidity providers market maker founder launch'},
  risk:{label:['收入风险评估','Revenue underwriting'],signal:/风控|风险控制|underwriting/i,proof:/assess(?:es|ing)? (?:credit |repayment )?risk|underwrit(?:ing|e) (?:revenue|receivables|cash flows)/i,question:['什么情况会让你们调低可交易额度？','What would cause you to lower a trading limit?'],search:'trading receivables revenue marketplace underwriting founder interview'}
 }
 const xAccount=/(?:推特|\b(?:X|twitter)\b)/i,linkedin=/(?:领英|\blinkedin\b)/i
 const exchangeWord=/(?:订阅|经常性)(?:收入|营收|回款)(?:的)?(?:交易|买卖|转让)|trad(?:ing|e) (?:future |subscription |recurring )+(?:revenue|receivables)|交易所|(?:现金流|收益权|收入分成)交易平台|(?:cash[- ]flow|recurring revenue|crypto|stock|securities|digital asset|royalty) (?:exchange|marketplace)|(?:best|leading|top) exchange (?:builder|founder|operator)/i
 const businessSale=/(?:公司|生意|项目|店铺|网站|软件|SaaS).{0,5}(?:挂出|挂上|挂在|挂牌)|(?:挂出|挂牌).{0,8}(?:公司|生意|项目|店铺|网站|软件|SaaS)|卖公司|公司买卖|买卖公司|收购公司|(?:网站|应用|线上生意|网络生意|互联网生意|网店|企业|公司|项目|软件|现金流|SaaS|生意).{0,8}(?:买卖|撮合|挂牌|出售|上架|交易平台|收购)|(?:平台|挂牌|上架).{0,11}(?:公司|生意|资产|项目|卖家|收购方)|business listings|(?:selling|buying|sell|buy) (?:a |an |online )?(?:compan(?:ies|y)|business(?:es)?)|(?:acquisition|online business|startup|M&A) marketplace/i
 function plan(input){
  const original=input.trim()
  const inferred=ScoutMarketGoal.read(ScoutIntent.requiredText(original))
  if(!exchangeWord.test(original)&&!businessSale.test(original)&&!inferred.scope)return
  const q=original.replace(/(?:排除|不要|不想找|不是|不考虑|别推荐|不看|不找|exclude |not |no )\s*(?:数字货币|加密(?:货币)?|证券|股票|数字资产|虚拟币|币圈|crypto|stock|securities)(?:交易所|方向|领域| exchange)?/gi,'').trim()
  const required=ScoutIntent.requiredText(q)
  if(/发过|原帖|发帖|推文|发布过|账号最近|帖子|original (?:post|tweet)|posted on|tweets? about/i.test(required))return
  const preferPost=/(?:原帖|推文|original (?:post|tweet)|tweets? about)/i.test(q)&&xAccount.test(q)&&!/(?:不用|不需要|无需|不要).{0,6}(?:原帖|推文)/.test(q)
  const exactName=required.match(/\b([A-Z][a-z]{2,22}(?: [A-Z][a-z'-]{2,22}){1,2})\b/)?.[1]
  const person=exactName&&!/^(?:[A-Z][a-z]+ )?(?:Stock|Cash|Crypto|Exchange|Flow|Digital|Marketplace|Who|First|Find|Buyers|Investor)\b/.test(exactName)?exactName:''
  const buyerSide=/(?:亲自|真的|实际|真正|曾经|直接)?.{0,2}(?:买过|买入过|收购过|投资过|投过).{0,12}(?:收入|软件|现金流|应收|订阅|SaaS)|(?:找|认识|请教|对接).{0,12}(?:真实买方|真实买家|资金方本人|实际买家|买入方|机构买家)(?!怎么|如何|从哪)|\b(?:bought|purchased) (?:subscription |saas )?(?:receivables|cash flows|recurring revenue)/i.test(required)
  // Unsupported fields keep the normal planner's stricter path.
  if(/论文|工程师|开发者|研究员|投资人|求职|程序员|技术架构|招聘|程序设计|期货|商品交易|外汇|碳交易|现任|邮箱|最近|近[一二三\d]年|中国|美国|英国|香港|新加坡|华人|境内|国内|海外|币安|纳斯达克|纽交所|上交所|创办了哪|@|[a-z]+\.(?:com|io|org)|\b(?:developer|engineer|current|email|researcher|binance|coinbase|nasdaq|based in|who founded|NYSE)\b/i.test(required))return
  if(/(?:不要|排除|不想找|别推荐|不找)(?!看粉丝)|\b(?:exclude|excluding|except)\b/i.test(required))return
  const crypto=/加密|数字货币|虚拟币|币圈|区块链|数字资产|中心化交易所|crypto|digital asset|bitcoin|\b[cd]ex\b/i.test(q)
  const market=crypto?'crypto':/股票|证券|股市|stock |securities/i.test(q)?'stock':'cash'
  const venue=/去中心化交易所|\bDEX\b|decentrali[sz]ed exchange/i.test(q)?'dex':/中心化交易所|\bCEX\b|centrali[sz]ed exchange/i.test(q)?'cex':''
  const job=/财务负责人|首席财务官|财务总监|\bcfo\b/i.test(required)?'CFO':/首席执行官|执行总裁|\bceo\b/i.test(required)?'CEO':/首席运营官|\bcoo\b/i.test(required)?'COO':''
  const handsOn=/(?:亲自|本人直接|亲手|personally )/i.test(required)
  const capital=inferred.shortfall||/买不起|付不起|付得起|没钱|没预算|掏不出|拿不出|资金|购买力|支付能力|出得起|验资|钱不够|预算不够|核资|proof of funds|afford|verified funds|purchasing power/i.test(required)
  const software=/\bsaas\b|软件订阅|订阅软件/i.test(required)
  const earnings=inferred.ledgers||/(?:赚|挣)(?:了)?多少|收入|营收|流水|回款|financials|revenue|earnings/i.test(required)
  const {count,type,intermediary,tooSpecific,proof}=inferred
  if(market!=='cash'&&inferred.action==='deals')return
  const found=Object.keys(tasks).filter(k=>tasks[k].signal?.test(required))
  if(market==='cash'&&inferred.action&&(!found.includes('auction')||inferred.action==='deals')){
   // The traded asset is context. For a question about bids, it should
   // narrow the market rather than displace the actual operating problem.
   if(inferred.action!=='tradable'||!found.some(v=>v!=='tradable')){
    const at=found.indexOf(inferred.action)
    if(at<0)found.unshift(inferred.action)
    else if(found[0]==='tradable'){found.splice(at,1);found.unshift(inferred.action)}
   }
  }
  if(!exchangeWord.test(q)&&((!found.length&&!buyerSide)||!businessSale.test(q)&&!inferred.scope))return
  const need=buyerSide?'buyer':found[0]||''
  const joint=found.length>1&&/(?:同时|两(?:个|项)条件|既.{0,25}又|并且|还要|又亲自|\bboth\b)/i.test(required)
  const needs=joint?found.filter(k=>!(k==='launch'&&found.includes('buyers'))):need?[need]:[]
  const either=xAccount.test(required)&&linkedin.test(required)&&/(或|二选一|有一个|\bor\b)/i.test(required)
  const x=xAccount.test(required)&&!/(?:X|推特).{0,5}(?:不强求|非必需|可选|也行|也可以)/i.test(required)
  const li=linkedin.test(required)
  const quantity=q.match(/([一二两三四五六七八九十]|\d{1,2})\s*(?:位|名)(?:人|有|做|来|合适|创始人|专家|操盘手|$|[，。])/i)?.[1]
  const minimum=quantity?(Number(quantity)||'一二三四五六七八九十'.indexOf(quantity.replace('两','二'))+1):0
  return {market,venue,person,job,count,proof,measure:inferred.measure,ceiling:inferred.ceiling,type:market==='cash'?type:'',intermediary,tooSpecific,handsOn,capital,earnings,software,need,needs,minimum,implicit:!exchangeWord.test(q),founder:/创始人|创办人|\bfounders?\b/i.test(required),
   preferPost,requireX:x&&!either,requireLi:li&&!either,either,preferX:!x&&xAccount.test(q),preferLi:!li&&linkedin.test(q),
   requireContact:/联系方式|联系渠道|能联系到|contact (?:info|details)/i.test(required)}
 }
 const role=/\b(?:(?:co[- ]?)?founder|co[- ]?founded|ceo|president|chief executive|cfo|coo|managing director)\b/i
 const action=/\b(?:qualify buyers|buyer screening|matching technology|auction(?:s|ing)?|bidding|vetting|diligence|buyer verification|vet(?:s|ted)? listings|liquidity providers?|completed (?:deals|sales|transactions)|clos(?:ed|ing) (?:\w+ ){0,3}deals?|sellers? and buyers?|buyers? and sellers?|institutional buyers?|traded (?:assets|receivables)|order flow|order routing|matching buyers|transactions? (?:worth|volume)|facilitat(?:ed|ing) [^.!?]{1,40}(?:transactions|acquisitions|sales))\b/i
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
   if(r.page){
    for(const credit of r.credits){
     const {name,role,org}=credit
     if(!markets[p.market].business.test(body))continue
     const id=key(name)+'/'+key(org)
     if(!groups.has(id))groups.set(id,{name,role,org,records:[]})
     groups.get(id).records.push(r)
     if(!mentions.has(key(name)))mentions.set(key(name),[])
     mentions.get(key(name)).push(r)
    }
    continue
   }
   if(/originally (?:featured|aired|published)|rebroadcast|encore episode|previously aired/i.test(r.intro.slice(0,200))||!role.test(body)||!markets[p.market].business.test(body))continue
   for(const n of ScoutInterviews.names(r)){
    if(!mentions.has(key(n)))mentions.set(key(n),[])
    mentions.get(key(n)).push(r)
    const info=ScoutInterviews.identity(r,n)
    if(!info||!role.test(info.title)||/assistant|former client|for the|interview|host of|spoke|coach/i.test(info.title))continue
    const org=info.org.split(/\.\s/)[0].replace(/\.$/,'')
    if(key(org).length<2)continue
    const id=key(n)+'/'+key(org)
    if(!groups.has(id))groups.set(id,{name:n,org,role:info.title,records:[]})
    groups.get(id).records.push(r)
   }
  }
  // A second source may credit the guest in a headline instead of prose.
  // Only join records on an already extracted name AND exact organisation/role.
  for(const g of groups.values()){
   for(const r of mentions.get(key(g.name))||[]){
    if(!g.records.includes(r)&&ties(r,g.name,g.org))g.records.push(r)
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
 // The passage must discuss the named guest's work, not incidental words in
 // an advertisement, another interview or an episode's external links.
 function recordSkills(r,name){
  const from=r.intro.toLowerCase().indexOf(name.toLowerCase())
  if(from<0)return []
  const paragraph=r.intro.slice(from,from+1200).split(/(?:\bsponsor(?:ed)?\b|https?:|also in this episode|\bnext guest\b)/i)[0]
  const text=(phrase(name).test(r.title)?r.title+' · ':'')+paragraph
  const skills=[]
  for(const [k,task] of Object.entries(tasks)){
   const m=task.proof?.exec(text)
   if(!m)continue
   const sentence=text.slice(0,m.index).split(/[.!?]/).at(-1)+text.slice(m.index).split(/[.!?]/)[0]
   if(typeof ScoutMarketEvidence!=='undefined'&&ScoutMarketEvidence.opposite(sentence,k))continue
   if(/(?:not|never|without|failed to|doesn.t|didn.t)\s+(?:actually |manage to )?$/i.test(text.slice(0,m.index)))continue
   const start=Math.max(0,m.index-92)
   const quote=(start?'…':'')+text.slice(start,m.index+m[0].length+98).trim()+(m.index+m[0].length+98<text.length?'…':'')
   // Team attribution is deliberately weaker than explicit individual credit.
   const lead=text.slice(0,m.index)
   const person=name.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')
   const personal=new RegExp('\\b'+person+' (?:personally |directly )$','i').test(lead)
   skills.push({key:k,quote,url:r.url,personal})
  }
  return skills
 }
 const directFunds=hit=>/verif(?:y|ies|ied|ying) (?:every |the )?buyer|proof of funds|verified funds|funds verification/i.test(hit?.quote||'')
 function accepts(x,p){
  if(p.requireX&&!x.social||p.requireLi&&!x.li||p.either&&!x.social&&!x.li)return false
  return !p.requireContact||!!(x.li||x.social||x.operator.team||x.operator.email)
 }
 function order(a,b,p){
  // The existence of a local note is not a rank signal.
  const attribution=x=>x.operator.hit?.personal?3:x.operator.hit?.speaker||x.operator.hit?.author?2:x.operator.hit&&p.need?1:0
  const quality=x=>Math.min(3,new Set(x.evidence.map(v=>new URL(v.url).hostname.replace(/^www\./,''))).size)
  const preferred=x=>Number(!!(x.social&&p.preferX))+Number(!!(x.li&&p.preferLi))
  return b.operator.priority-a.operator.priority||b.operator.proximity-a.operator.proximity||
   attribution(b)-attribution(a)||quality(b)-quality(a)||preferred(b)-preferred(a)||
   b.operator.live.length-a.operator.live.length||a.name.localeCompare(b.name)
 }
 function finish(result,p){
  const {stats}=result
  const eligible=result.candidates.filter(x=>accepts(x,p)).sort((a,b)=>order(a,b,p))
  const candidates=eligible.slice(0,p.minimum?Math.min(p.minimum,12):6)
  const missingRoutes=result.candidates.filter(x=>!accepts(x,p)).slice(0,3).map(x=>({
   name:x.name,url:x.proof.url,topic:x.operator.topic,missing:[p.requireX&&!x.social?'X':'',p.requireLi&&!x.li?'LinkedIn':'',p.either?'X / LinkedIn':''].filter(Boolean)
  }))
  return {candidates,missingRoutes,stats:{...stats,qualified:result.candidates.length,withRoute:eligible.filter(x=>x.social||x.li||x.operator.team).length,confirmed:candidates.length}}
 }
 function rank(rows,notes,p,cn,prepare=false){
  const local=pair=>pair[cn?0:1],t=(a,b)=>cn?a:b
  const {groups,mentions}=discover(rows,p),matches=[],reviewed=new Set(),admitted=new Set()
  let corroborated=0
  function admit(g,ref){
   const {name,org,records}=g
   const id=key(name)
   if(!records.length||admitted.has(id))return
   const companies=[org,...(ref?.aliases||[])]
   const attached=new Map()
   // Join a speaker to a separately sourced job, never to a moderator's question.
   for(const r of rows){
    if(!r.page)continue
    const skills=ScoutMarketEvidence.work(r,name,companies,tasks)
    if(p.proof==='price'||p.proof==='metric')skills.push(...ScoutMarketEvidence.outcome(r,name,companies,p))
    if(skills.length||companies.some(c=>ties(r,name,c)))attached.set(r,skills)
   }
   reviewed.add(id)
   if(p.person&&key(p.person)!==id)return
   const title=ref?.role[1]||g.role
   if(p.founder&&!/founder/i.test(title))return
   if(p.job&&!new RegExp('\\b'+p.job+'\\b','i').test(title))return
   const seen=new Set(),shows=new Set(),texts=new Set(),urls=new Set(),distinct=[]
   for(const r of new Set([...records,...attached.keys()])){
    const signature=key(r.intro.slice(0,280))
    if(shows.has(r.guest)||seen.has(key(r.title))||texts.has(signature)||urls.has(r.url))continue
    shows.add(r.guest);seen.add(key(r.title));texts.add(signature);urls.add(r.url)
    distinct.push(r)
   }
   if(!distinct.length||!ref&&distinct.length<2)return
   const discussion=distinct.map(r=>r.title+' '+r.intro).join(' ')
   if(p.venue==='dex'&&!/\bDEX\b|decentrali[sz]ed exchange|automated market maker/i.test(discussion))return
   if(p.venue==='cex'&&(!/\bCEX\b|\bcentrali[sz]ed (?:crypto )?exchange/i.test(discussion)||/\bDEX\b|decentrali[sz]ed exchange/i.test(discussion)))return
   if(p.software&&p.need==='vet'&&!/\bsaas\b|subscription software/i.test(discussion))return
   const skills=distinct.flatMap(r=>r.page?attached.get(r)||[]:recordSkills(r,name))
   if(p.software&&p.need==='vet'&&!skills.some(k=>k.key==='vet'&&k.software&&k.billing))return
   // An operator's own published instructions can support a procedure.
   // A product feature or an employer's screening policy cannot prove personal execution.
   const cases=ref?.cases||{}
   const work=[...new Set([...(ref?.work||[]),...Object.keys(cases),...skills.map(k=>k.key)])]
   if(!ref&&!skills.length&&!distinct.some(r=>!r.page&&action.test(r.intro)))return
   corroborated++
   // Never substitute a different job because a higher-profile operator has X.
   if(!p.needs.every(k=>work.includes(k)))return
   const measured=p.proof==='price'||p.proof==='metric'
   if(measured&&!skills.some(k=>k.data&&k.key===p.need))return
   if(p.proof==='ads'&&!skills.some(k=>k.key==='vet'&&k.ad))return
   const taskKey=p.need||(!ref&&skills[0]?.key)
   const record=cases[taskKey]
   const task=tasks[taskKey]
   const strongest=k=>Number(k.personal)*8+Number(!!(k.capital||k.ad||k.billing))*4+Number(!!(k.speaker||k.author))*2+Number(directFunds(k))
   const hit=skills.filter(k=>k.key===taskKey&&(!measured||k.data)&&(p.proof!=='ads'||k.ad)&&(!p.software||taskKey!=='vet'||k.software&&k.billing)).sort((a,b)=>strongest(b)-strongest(a))[0]
   if(p.capital&&p.needs.includes('funds')&&!cases.funds&&!skills.some(k=>k.key==='funds'&&(k.capital||/proof of funds|funds verification|verified funds|purchasing power/i.test(k.quote))))return
   if(p.earnings&&p.needs.includes('vet')&&!ref?.earningsCheck&&!skills.some(k=>k.key==='vet'&&(k.ad||k.billing||/(?:verif(?:y|ies|ied|ying)|check(?:s|ing)?) (?:the |their |seller )?(?:financials|earnings|profits|revenue)/i.test(k.quote))))return
   if(p.handsOn&&(!p.needs.length||!p.needs.every(k=>skills.some(s=>s.key===k&&s.personal))))return
   const focus=hit?.url||distinct.find(r=>action.test(r.intro))?.url
   distinct.sort((a,b)=>Number(b.url===focus)-Number(a.url===focus))
   const live=distinct.slice(0,2).map(r=>cite(r,name))
   const refs=[...(record?[record.source]:[]),...(ref?.refs||[])].filter(pair=>!live.some(r=>r.url===pair[2])).map(pair=>({url:pair[2],title:local(pair)}))
   if(!refs.length&&live.length<2)return
   const reach=contacts(distinct,name,ref)
   const evidence=hit?.speaker||hit?.author
   const annotated=!!(ref&&(!p.need||ref.work.includes(p.need)))
   const topic=hit?.billing?t('核对 SaaS 真实回款','Verify SaaS payments'):hit?.ad?t('核对卖家广告收入','Verify seller ad revenue'):record?local(record.topic):annotated?local(ref.topic):taskKey==='funds'&&!p.capital?t('筛选有意向的买家','Qualifying buyers'):task?local(task.label):t('平台运营访谈','Marketplace operations')
   const examples={
    tradable:t('受访者参与创办的交易平台把未来的经常性收入变成可交易资产。适合问回款审查和买方出价机制。','The interview documents the trading of recurring revenue. Ask which cash flows qualified and how buyers placed bids.'),
    funds:directFunds(hit)?
     t('他在访谈里讲过平台怎样验证买家。可以请他拆解，如何在双方见面前核对购买力。','The interview covers verifying buyers before an introduction. Ask how the platform checks purchasing power.'):
     t('访谈提到了筛选潜在买家的工具。适合了解如何识别出价意愿，具体资金核验流程还要确认。','This interview covers qualifying buyers. Financial screening still needs to be confirmed.'),
    vet:t('访谈介绍了团队如何筛选挂牌项目。可以让对方用一次拒绝挂牌的案例解释标准。','The interview covers screening listings. Ask for an example of a listing they turned away.'),
    buyers:t('访谈提到平台早期如何吸引买家。可以问哪些渠道带来了真正的报价。','The interview covers first buyers. Ask which channels produced real bids.')
   }
   const firstHand=hit?.data?.decision?t('本人在访谈中说明了第一次拍卖如何设定底价。','The speaker describes setting the first auction reserve.'):
    hit?.data?t('本人自述，'+(hit.data.measure==='default'?'违约率':'逾期率')+'从 '+hit.data.from+' 年的 '+hit.data.before+'% 降至 '+hit.data.to+' 年的 '+hit.data.after+'%。数据口径与归因仍需独立核实。','Self-reported '+hit.data.measure+' rate fell from '+hit.data.before+'% in '+hit.data.from+' to '+hit.data.after+'% in '+hit.data.to+'. Not independently audited.'):
    hit?.billing?t('他讲过如何让卖家接入支付系统，核对 SaaS 的实际回款。计算净利润还要核对成本、退款和一次性收入。','He described connecting billing records to check payments. Net profit also requires costs, refunds and one-off revenue.'):
    hit?.ad?t('受访者讲到接入广告账户核对经营数据，可以请教怎样分开标注平台核实的收入和卖家申报值。','This operator described connecting ad accounts to check reported income. Ask how verified and self-reported figures were distinguished.'):
    hit?.capital?t('受访者明确提到向买家核查资金。适合请教在买卖双方接触前，怎样确认对方有能力成交。','The operator described checking buyer funds. Ask what financial evidence was required before an introduction.'):''
   const why=firstHand|| (record?local(record.why):annotated?local(ref.why):examples[taskKey]||t('两条公开记录都提到了这段任职经历。可从有记录的交易流程问起，个人负责的环节仍需确认。','Two public sources name the same operator and business. The exact personal remit is still unclear.'))
   const ask=hit?.data&&!hit.data.decision?t('能用同一批资产说明两期口径和你亲自改变了什么吗？','Could you compare the same assets over both periods and explain your contribution?'):hit?.billing?t('怎样从账单里扣掉退款和一次性订单，确认每个月能留下多少钱？','How do you reconcile refunds and one-off sales to see what the business keeps each month?'):taskKey==='funds'&&!p.capital&&!directFunds(hit)&&!record?t('你们如何区分随便看看的访客和真正准备出价的买家？','How do you distinguish a casual browser from someone ready to bid?'):annotated?local(ref.ask):task?.question?local(task.question):t('能用一笔成交和一笔流失的交易，讲讲你当时亲自改变了哪一步吗？','Compare a completed deal with a lost one. What step did you personally change?')
   const scope=evidence?t('本轮查到本人对流程的说明。访谈反映当时的职责，未核实当前任职或个人成交量。','The interview documents the process at the time. Current employment and personal deal volume remain unverified.'):record?local(record.limit):annotated?local(ref.limit):t('两份记录只核对任职与话题，没有独立的个人成交记录。','Two records corroborate the role and topic, not individual deal volume.')
   const occupation=org+' · '+(ref?local(ref.role):g.role+(hit?.year?t('（'+hit.year+' 年受访时）',' (interviewed in '+hit.year+')'):t('（资料所载）',' (as reported)')))
   const model=ref?.model||(/(?:trade|trading|buy|sell|asset class).{0,60}(?:recurring revenue|receivables|revenue streams)|(?:recurring revenue|receivables).{0,52}(?:trading|asset class)/i.test(discussion)?'receivables':/royalt(?:ies|y) (?:rights|auction|marketplace)/i.test(discussion)?'rights':'business')
   if(p.type&&p.type!==model)return
   const direct=p.need==='funds'&&directFunds(hit)
   const priority=p.need?(hit?.personal?5:firstHand?4:record?3:1+Number(!!direct||!!annotated||!!evidence)):0
   const proximity=p.need||p.market!=='cash'?1:model==='receivables'?3:model==='rights'?2:1
   const fit=p.market==='cash'&&!p.need&&!p.type?
    model==='receivables'?t('同类标的 · 未来回款','Same asset · receivables'):
    model==='rights'?t('相邻标的 · 收益权','Related asset · royalties'):t('可借鉴 · 企业买卖','Related process · company sales'):''
   const buyer=ref?.buyer
   const counterparty=buyer?{...buyer,why:local(buyer.why),ask:local(buyer.ask)}:null
   admitted.add(id)
   matches.push({name,org,occupation,headline:occupation,kind:'operator',proof:live[0],url:live[0].url,evidence:[...live,...refs],text:why,...reach,
    operator:{topic,why,ask,scope,refs,live,fit,aliases:ref?.aliases||[],team:ref?.team,counterparty,priority,proximity,work,hit,model},
    missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true,roleOk:true,orgOk:true,regionOk:true,outcomeOk:true,productOk:true})
  }
  const referenceByName=new Map(notes.filter(x=>x.market===p.market).map(x=>[key(x.name),x]))
  for(const [person,mentionsOfPerson] of mentions){
   const ref=referenceByName.get(person)
   if(!ref)continue
   const orgs=[ref.org,...(ref.aliases||[])]
   const records=mentionsOfPerson.filter(r=>orgs.some(org=>ties(r,ref.name,org)))
   admit({...ref,records},ref)
  }
  for(const g of groups.values())admit(g,null)
  const count=new Set([...Array.from(groups.values(),g=>key(g.name)),...reviewed]).size
  const result={candidates:matches.sort((a,b)=>order(a,b,p)),stats:{profiles:count,reviewed:reviewed.size,corroborated,baseline:[]}}
  return prepare?result:finish(result,p)
 }
 // A lead on the opposite side is checked separately. Never fill a
 // buyer request with a seller, exchange operator or invented direct address.
 async function checkBuyers(o,p,cn,rows,notes){
  const leads=rank(rows,notes,{...p,need:'',needs:[],person:'',handsOn:false,founder:false,job:''},cn,true)
  const buyers=leads.candidates.map(x=>x.operator.counterparty).filter(y=>y&&(!p.person||key(p.person)===key(y.name)))
  const data={candidates:[],stats:{profiles:buyers.length,reviewed:0,corroborated:0,baseline:[]}}
  if(!buyers.length||p.needs.length!==1||p.founder||p.job||p.handsOn)return data
  const candidate=buyers[0]
  const {proof,team,name,org,why,ask}=candidate
  const pages=await o.exa('identity','',null,[proof,team])
  const page=url=>pages.find(r=>r.url.replace(/\/$/,'')===url.replace(/\/$/,''))
  data.stats.reviewed=1
  const first=page(proof),second=page(team)
  if(!first||!second)return data
  const aliases=[name,...(candidate.aliases||[])]
  const anchor=aliases.map(n=>first.text.search(phrase(n))).find(i=>i>=0)
  if(anchor==null||!phrase(name).test(second.text)||!phrase(org).test(second.text))return data
  const excerpt=first.text.slice(anchor,anchor+900)
  if(!phrase(org).test(excerpt)||!/Pipe investor/i.test(excerpt)||!/receivables/i.test(excerpt)||!/buying|easily invest/i.test(excerpt))return data
  const occupation=org+' · '+(cn?'机构买方代表':'Institutional buyer representative')
  const live=[{title:first.title,excerpt:excerpt.slice(0,370),url:proof},{title:second.title,url:team}]
  const topic=cn?'机构如何买入应收款':'How institutions purchase receivables'
  const scope=cn?'报道确认机构的投资行为和本人受访身份。不能据此认定他现在有采购意向。':'This establishes historical involvement as a representative, not current demand.'
  data.stats.corroborated=1
  data.candidates.push({name,org,occupation,headline:occupation,kind:'operator',proof:live[0],url:proof,evidence:[...live],text:why,
   operator:{topic,scope,why,ask,refs:[],live,team,priority:1,proximity:1,work:['buyer']},social:null,li:'',
   missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true})
  return data
 }
 async function search(o,p,base){
  const market=markets[p.market]
  const cn=o.b.cn||(typeof localCN!=='undefined'&&localCN)
  const phases={}
  let last=performance.now()
  const mark=k=>{const now=performance.now();phases[k]=Math.round(now-last);last=now}
  const requested=[p.job,...p.needs.map(k=>tasks[k].label[cn?0:1])].filter(Boolean)
  if(p.need==='deals'&&p.count)requested.push((cn?'至少 ':'At least ')+p.count+(cn?' 笔':' deals'))
  const ctx={topic:o.b.topic,name:p.person,minimum:p.minimum,role:p.need==='buyer'?'':p.founder?'founder':'operations',route:'exchange',dimensions:[market.label[cn?0:1],...requested,...(p.requireLi?['LinkedIn']:p.either?[cn?'X 或 LinkedIn':'X or LinkedIn']:[])],preferences:[p.preferX?'X':'',p.preferLi?'LinkedIn':''].filter(Boolean),dimensionKeys:[],excluded:[],requireX:p.requireX,exchange:p}
  phases.interpret=Math.round(last-(o.started||last))
  o.progress(o.log,ctx)
  if(p.need==='deals'){
   const found=await ScoutBroker.search(o,p,cn)
   mark('discoverAndVerify')
   const result=finish(found,p)
   result.stats.phases=phases
   ctx.exchange={...p,requested,read:found.read,web:found.read,annotated:0}
   const limited=o.log.some(v=>['unavailable','limited'].includes(v.status))
   return base(result.candidates.length?'ok':limited?'offline':'mismatch',{ctx,...result})
  }
  const episodes=term=>o.tool('work','Apple Podcasts · '+term,async()=>{
   const query=new URLSearchParams({term,entity:'podcastEpisode',country:'us',limit:60})
   const data=await (await o.get('https://itunes.apple.com/search?'+query,{},9000)).json()
   return data.results.map(ScoutInterviews.episode).filter(Boolean)
  },[])
  const articles=async (term,i)=>{
   const prompt=p.need==='vet'&&p.earnings&&p.software?
    i===0?'Find firsthand interviews discussing how software companies connect billing data when listed for sale, with exact statements on verifying revenue.':
    'Find a transcript of an acquisition marketplace operator explaining actual seller and buyer verification and Stripe financial metrics.':
    p.need==='vet'&&p.earnings?
    i===0?'Find long interviews where a marketplace executive explains verifying revenue using original sources. Include speaker, business, identity, evidence and any Twitter contact.':
    i===1?'Find firsthand transcripts about checking how much money a website really earns. Show who says this and any direct quotes.':
    'Find long-form written interviews with a CEO explaining verified traffic and AdSense data, including speaker names and how to reach them on Twitter.':
    'Find interviews naming the founder, their marketplace, and its actual trading mechanism.'
   return (await o.exa('work',term,prompt,undefined,i===2?7000:9500)).map(r=>ScoutMarketEvidence.article(o,r)).filter(Boolean)
  }
  const cue=tasks[p.need]
  const terms=market.queries.slice()
  if(p.market==='cash'&&['funds','vet'].includes(p.need)){
   terms.splice(3,1,'online marketplace vetting online businesses sellers due diligence')
   terms[0]='online business marketplace proof of funds buyers'
  }
  const queries=market.web.slice()
  if(cue?.search&&p.market==='cash')queries[1]=cue.search
  if(p.need==='vet'&&p.earnings){
   queries[0]=p.software?'SaaS acquisition marketplace founder CEO sellers verify stripe MRR profitwell connected financial metrics interview':'website marketplace CEO interview "AdSense" verify seller earnings "Google Analytics" transcript fraud'
   queries[1]=p.software?'interview selling startups SaaS sellers "connect" "Stripe" verify metrics listing platform':'online business marketplace CEO interview "verify the earnings" sellers revenue vetting listings real bank deposits'
  }
  if(p.proof==='price')queries[0]='royalty marketplace first auction who decided reserve price first sale interview firsthand setting the opening bid'
  if(p.proof==='metric')queries[0]=p.need==='risk'?'receivables exchange platform operator before and after default delinquency rate case study named lead':'marketplace operating results improvement before and after transaction volume conversion rate executive interview'
  if(p.proof==='ads')queries[1]='website marketplace verified Google AdSense revenue new feature launch verified earnings blog sellers'
  if(p.need==='funds'&&p.capital)queries[0]='founder acquisition marketplace verified funds proof of financing before contacting buyers'
  const [feeds,web,notes]=await Promise.all([
   Promise.all(terms.map(episodes)),Promise.all(queries.map(articles)),
   o.tool('identity','Published interviews · reference notes',async()=>(await o.get('./scout-exchange-sources.json?v=people22',{},3500)).json(),[])
  ])
  const rows=[...new Map([...feeds.flat(),...web.flat()].map(r=>[r.url,r])).values()]
  mark('discover')
  const hop=typeof ScoutMarketEvidence==='undefined'?null:ScoutMarketEvidence.followup(rows,p)
  let extra=0
  if(hop){
   const more=await articles(hop.query,2)
   const known=new Set(rows.map(r=>r.url))
   for(const r of more)if(!known.has(r.url)){known.add(r.url);rows.push(r)}
   const subject=more.flatMap(r=>r.credits.filter(c=>key(c.org)===key(hop.org)&&
    ScoutMarketEvidence.work(r,c.name,[c.org],tasks).some(s=>s.key===p.need&&s.ad)))[0]
   if(subject){
    const pages=await ScoutOperatorSocial.lookup(o,subject)
    extra=1
    for(const page of pages){
     const r=ScoutMarketEvidence.article(o,page)
     if(r&&!known.has(r.url)){known.add(r.url);rows.push(r)}
    }
   }
   mark('followup')
  }
  const initial=p.need==='buyer'&&!p.proof?await checkBuyers(o,p,cn,rows,notes):rank(rows,notes,p,cn,true)
  mark('verify')
  if(typeof ScoutOperatorSocial!=='undefined'&&initial.candidates.length){
   const ordered=initial.candidates
   const articles=rows.filter(r=>r.page).map(r=>r.page)
   for(const x of ordered){
    const cross=typeof ScoutBylineSocial!=='undefined'&&ScoutBylineSocial.resolve(o,x,articles,()=>{
     x.accountConflict=true
     x.social=null
    })
    if(cross&&!x.social&&!x.accountConflict){
     x.social=cross.social
     x.operator.socialProof=cross.evidence
     x.evidence.push(...cross.evidence.filter(e=>!x.evidence.some(v=>v.url===e.url)))
    }
   }
   const remaining=2-Number(!!hop)-extra
   const posts=p.preferPost?ordered.filter(x=>accepts(x,p)&&x.social).slice(0,remaining):[]
   const [contacts]=await Promise.all([
    ScoutOperatorSocial.enrich(o,ordered,{required:p.requireX,limit:remaining-posts.length}),
    ...posts.map(async x=>{
     const post=await ScoutDemoPost.marketPost(o,x,p.market)
     if(post){x.demoPost=post;x.operator.post=post}
    })
   ])
   for(const x of initial.candidates){
    const found=contacts.get(x.name)
    if(!found)continue
    x.social=found.social
    x.operator.socialProof=found.evidence
    x.evidence.push(...found.evidence)
   }
  }
  mark('contact')
  const result=finish(initial,p)
  mark('rank')
  result.stats.phases=phases
  ctx.exchange={...p,requested,read:rows.length,web:rows.filter(r=>r.page).length,followup:hop?{org:hop.org,url:hop.source}:null,annotated:result.candidates.filter(r=>r.operator.refs.length).length}
  const incomplete=!result.candidates.length&&o.log.some(v=>['Exa · web','X · public index'].includes(v.name)&&['limited','unavailable'].includes(v.status))
  return base(result.candidates.length?'ok':rows.length&&!incomplete?'mismatch':'offline',{ctx,...result})
 }
 return {plan,search,rank,markets}
})()
