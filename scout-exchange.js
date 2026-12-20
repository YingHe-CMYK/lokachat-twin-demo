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
  sellers:{label:['招募首批卖家','First marketplace sellers'],
   proof:/\b(?:recruited|signed up|onboarded|brought in|found|attracted|added|secured) (?:the |our |their )?(?:first |earliest |initial |early )(?:few |\d+ )?(?:business owners|sellers|listings|suppliers|vendors)\b/i,
   question:['最早哪批卖家愿意挂牌？你当时怎么说服他们的？','Which owners listed first, and what convinced them to trust a new marketplace?'],
   search:'business acquisition marketplace recruited the first sellers founders interview first listings'},
  buyers:{label:['第一批真实买家','First committed buyers'],signal:/(?:第一批|首批|最早|第一波|引入|怎么拉来|招到|哪里找|去哪找|找到|吸引).{0,8}(?:买方|买家|收购方|机构订单)|找买家|买方冷启动|没人买|没(?:有)?(?:真|实际|愿意掏钱的)?买家|买家从哪|没人(?:出价|接盘|询价)|first (?:buyers|acquirers|orders)|no (?:serious |real )?(?:acquirers|buyers|bids)/i,
   proof:/(?:found|signed up|brought in|recruited|onboarded|attracted|sourced|secured|landed|got) (?:(?:the|our|my|their) )?(?:first|initial|earliest|early) (?:(?:[0-9]+|paying|few|ten|committed) )?(?:buyers?|acquirers?|institutional clients?)\b|(?:first|initial|earliest) (?:[0-9]+ )?(?:buyers?|acquirers?|institutional clients?) (?:came from|were recruited|were sourced|were found)\b|(?:found|recruit(?:ed|ing)|attract(?:ed|ing)) [^.!?]{0,32}(?:buyers|acquirers) (?:before|first|early)/i,
   question:['第一批买家从哪来？你怎么判断他们真的愿意出价？','Where did the first buyers come from, and what showed they would bid?'],search:'first buyers before sellers how acquisition marketplace got started founder interview'},
  launch:{label:['启动交易市场','Launching a marketplace'],signal:/冷启动|从零|零到一|第一批|0\s*(?:到|→|-)\s*1|cold start|bootstrapping a marketplace/i,proof:/first (?:sellers|buyers|customers)|chicken.and.egg|cold.start problem|bootstrapping (?:the |a )?marketplace/i,question:['最初的交易从哪里来，哪一步最难？','What got the first deal done?'],search:'online acquisition marketplace cold start first buyers sellers chicken egg founder'},
  bids:{label:['获取机构报价','Getting institutional bids'],signal:/出价|报价|竞价|bidding|institutional bids/i,proof:/institutions?.{0,50}bid|institutional (?:buyers|bidders)|bid.{0,40}cash flows/i,question:['机构买家出价前，需要核对哪些资料？','Which records does an institution need before bidding?'],search:'marketplace institutional bids on cash flows buyer interview'},
  liquidity:{label:['初始流动性','Initial liquidity'],signal:/流动性|做市|liquidity/i,proof:/liquidity providers?|first liquidity|launch.{0,55}liquidity/i,question:['第一批流动性是怎么来的？','Where did the initial liquidity come from?'],search:'exchange early liquidity providers market maker founder launch'},
  risk:{label:['收入风险评估','Revenue underwriting'],signal:/风控|风险控制|underwriting/i,proof:/assess(?:es|ing)? (?:credit |repayment )?risk|underwrit(?:ing|e) (?:revenue|receivables|cash flows)/i,question:['什么情况会让你们调低可交易额度？','What would cause you to lower a trading limit?'],search:'trading receivables revenue marketplace underwriting founder interview'}
 }
 const xAccount=/(?:推特|\b(?:X|twitter)\b)/i,linkedin=/(?:领英|\blinkedin\b)/i
 const exchangeWord=/(?:订阅|经常性)(?:收入|营收|回款)(?:的)?(?:交易|买卖|转让)|trad(?:ing|e) (?:future |subscription |recurring )+(?:revenue|receivables)|交易所|(?:现金流|收益权|收入分成)交易平台|(?:cash[- ]flow|recurring revenue|crypto|stock|securities|digital asset|royalty) (?:exchange|marketplace)|(?:best|leading|top) exchange (?:builder|founder|operator)/i
 const businessSale=/(?:公司|生意|项目|店铺|网站|软件|SaaS).{0,5}(?:挂出|挂上|挂在|挂牌)|(?:挂出|挂牌).{0,8}(?:公司|生意|项目|店铺|网站|软件|SaaS)|卖公司|公司买卖|买卖公司|收购公司|(?:网站|应用|线上生意|网络生意|互联网生意|网店|企业|公司|项目|软件|现金流|SaaS|生意).{0,8}(?:买卖|撮合|挂牌|出售|上架|交易平台|收购)|(?:平台|挂牌|上架).{0,11}(?:公司|生意|资产|项目|卖家|收购方)|business listings|(?:selling|buying|sell|buy) (?:a |an |online )?(?:compan(?:ies|y)|business(?:es)?)|(?:acquisition|online business|startup|M&A) marketplace/i
 function plan(input,interpretation){
  const original=input.trim()
  const inferred=ScoutMarketGoal.read(ScoutIntent.requiredText(original))
  if(interpretation){
   if(inferred.type&&inferred.type!==interpretation.asset)return
   inferred.scope=true
   inferred.type=interpretation.asset
   inferred.action=interpretation.task
  }
  if(!exchangeWord.test(original)&&!businessSale.test(original)&&!inferred.scope)return
  const q=original.replace(/(?:排除|不要|不想找|不是|不考虑|别推荐|不看|不找|exclude |not |no )\s*(?:数字货币|加密(?:货币)?|证券|股票|数字资产|虚拟币|币圈|crypto|stock|securities)(?:交易所|方向|领域| exchange)?/gi,'').trim()
  const required=ScoutIntent.requiredText(q)
  // A request for a public post about this market needs an actual read-back.
  // Preserve the activity window from the request. Dated posts must also
  // support the task, not just mention the employer or the same industry.
  const since=typeof ScoutPosts!=='undefined'&&ScoutPosts.period(required)||''
  const posted=xAccount.test(required)&&/\b(?:posted|tweet(?:ed|ing|s)?|posting|published|shared|sharing)\b|發帖|发帖|发推|推文|原帖|发过|发布过/i.test(required)
  if(posted&&!since&&/\b(?:recent(?:ly)?|last|this (?:month|week|year)|past|since|before|after|20\d\d)\b|最近|近[一二三\d]|过去|去年|今年/i.test(required))return
  if(posted&&/(?:[一二三四五六七八九十\d]+[篇条]|\b(?:two|three|several|multiple|\d+) (?:original )?(?:posts?|tweets?)\b)/i.test(required))return
  const requirePost=!!since||posted||/(?:X|推特|Twitter)\s*(?:上|的|发的|上的|本人|本人发的|个人|的本人)*\s*(?:原帖|推文)|\b(?:original (?:tweet|post) on (?:X|Twitter)|X post)\b/i.test(required)&&!/(?:最近|过去|去年|今年|\d|篇|条|关于|提到|包含|不要|无需|不需要|不必|recent|about|since|before)/i.test(required)
  if(!requirePost&&/发过|原帖|发帖|推文|发布过|账号最近|帖子|original (?:post|tweet)|posted on|tweets? about/i.test(required))return
  const preferPost=/(?:原帖|推文|original (?:post|tweet)|tweets? about)/i.test(q)&&xAccount.test(q)&&!/(?:不用|不需要|无需|不要).{0,6}(?:原帖|推文)/.test(q)
  const exactName=required.match(/\b([A-Z][a-z]{2,22}(?: [A-Z][a-z'-]{2,22}){1,2})\b/)?.[1]
  const person=exactName&&!/^(?:[A-Z][a-z]+ )?(?:Stock|Cash|Crypto|Exchange|Flow|Digital|Marketplace|Who|First|Find|Buyers|Investor)\b/.test(exactName)?exactName:''
  const buyerSide=/(?:亲自|真的|实际|真正|曾经|直接)?.{0,2}(?:买过|买入过|收购过|投资过|投过|购入过|购买过|买下过).{0,12}(?:收入|软件|现金流|应收|订阅|SaaS)|(?:找|认识|请教|对接).{0,12}(?:真实买方|真实买家|资金方本人|实际买家|买入方|机构买家)(?!怎么|如何|从哪)|\b(?:bought|purchased) (?:subscription |saas )?(?:receivables|cash flows|recurring revenue)/i.test(required)
  // Unsupported fields keep the normal planner's stricter path.
  const restrictions=since?required.replace(/(?:过去|最近|近|这)\s*(?:半年|一年|一个月|三个月|六个月|\d{1,3}\s*(?:年|个?月|天))/,''):required
  if(/论文|工程师|开发者|研究员|投资人|求职|程序员|技术架构|招聘|程序设计|期货|商品交易|外汇|碳交易|现任|邮箱|最近|近[一二三\d]年|中国|美国|英国|香港|新加坡|华人|境内|国内|海外|币安|纳斯达克|纽交所|上交所|创办了哪|@|[a-z]+\.(?:com|io|org)|\b(?:developer|engineer|current|email|researcher|binance|coinbase|nasdaq|based in|who founded|NYSE)\b/i.test(restrictions))return
  // An explicit request for source records already excludes screenshot-only
  // reviews. Keep every other exclusion on the stricter general path.
  const exclusions=inferred.rawBilling?required.replace(/不要只(?:看|凭|用)(?:收入|支付|交易)?截图的?(?=[，。！？；,.;!?]|$)/g,''):required
  if(/(?:不要|排除|不想找|别推荐|不找)(?!看粉丝)|\b(?:exclude|excluding|except)\b/i.test(exclusions))return
  // The acquisition interview lane cannot establish a place of work. A
  // geographic constraint stays with the full planner rather than vanishing.
  if(!exchangeWord.test(q)&&inferred.scope&&typeof OpenScout!=='undefined'&&
   ScoutIntent.portrait(required,{},OpenScout.norm,OpenScout.terms).ctx.region)return
  if(inferred.action==='buyers'&&/\b(?:find|introduce|connect|meet|need)\s+(?:me |us |a |an |the |qualified |serious |ready |active |actual |interested )*(?:buyers?|acquirers?)\b/i.test(required))return
  const crypto=/加密|数字货币|虚拟币|币圈|区块链|数字资产|中心化交易所|crypto|digital asset|bitcoin|\b[cd]ex\b/i.test(q)
  const market=crypto?'crypto':/股票|证券|股市|stock |securities/i.test(q)?'stock':'cash'
  const venue=/去中心化交易所|\bDEX\b|decentrali[sz]ed exchange/i.test(q)?'dex':/中心化交易所|\bCEX\b|centrali[sz]ed exchange/i.test(q)?'cex':''
  const job=/财务负责人|首席财务官|财务总监|\bcfo\b/i.test(required)?'CFO':/首席执行官|执行总裁|\bceo\b/i.test(required)?'CEO':/首席运营官|\bcoo\b/i.test(required)?'COO':''
  const handsOn=/(?:亲自|本人直接|亲手|personally )/i.test(required)
  const capital=inferred.shortfall||/买不起|付不起|付得起|没钱|没预算|掏不出|拿不出|资金|购买力|支付能力|出得起|验资|钱不够|预算不够|核资|proof of funds|afford|verified funds|purchasing power/i.test(required)
  const software=/\bsaas\b|软件订阅|订阅软件/i.test(required)
  const earnings=inferred.ledgers||/(?:赚|挣)(?:了)?多少|收入|营收|流水|回款|financials|revenue|earnings/i.test(required)
  const {count,type,intermediary,tooSpecific,processor,rawBilling}=inferred
  const proof=ScoutMarketGoal.constraints(required)||inferred.proof||interpretation?.proof||''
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
  if(inferred.action==='sellers'&&/(?:both|同时|既|还要|又要)/i.test(required)&&/买[方家]|\bbuyers?\b/i.test(required)&&!found.includes('buyers'))found.push('buyers')
  const need=buyerSide||proof==='current'&&type==='receivables'?'buyer':found[0]||''
  // A founder's own billing cycle is context. Requesting someone who has
  // already funded that exact cycle requires it in the purchase evidence.
  const subscriptionBuyer=need==='buyer'&&/(?:订阅|会员年费|会员月费|\bsubscription\w*\b)/i.test(required)
  const annualFunding=subscriptionBuyer&&/年付|年费|按年|\b(?:annual(?:ly)?|yearly)\b/i.test(required)
  const requireAnnual=annualFunding&&/(?:买过|买入|出资过|购买过|投过|只找|必须|要有)[^，。！？,;]{0,14}(?:年付|年费|按年)|\b(?:purchased|bought|funded|must|only)\b[^.!?;]{0,32}\b(?:annual(?:ly)?|yearly)\b/i.test(required)
  const joint=found.length>1&&/(?:同时|两(?:个|项)条件|既.{0,25}又|并且|还要|又亲自|\bboth\b)/i.test(required)
  const needs=joint?found.filter(k=>!(k==='launch'&&found.some(v=>['buyers','sellers'].includes(v)))):need?[need]:[]
  const either=xAccount.test(required)&&linkedin.test(required)&&/(或|二选一|有一个|\bor\b)/i.test(required)
  const x=xAccount.test(required)&&!/(?:X|推特).{0,5}(?:不强求|非必需|可选|也行|也可以)/i.test(required)
  const li=linkedin.test(required)
  // A count of desired people is separate from the required number of deals.
  const quantity=(q.match(/([一二两三四五六七八九十]|\d{1,2})\s*(?:位|名|个(?=人选|人(?!工)|做|创始人|操盘手|交易所|不同|[^，。！？,!?]{0,25}(?:创始人|操盘手|负责人|运营者|经纪人)))/)?.[1]||
   q.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}|an?)\s+(?:(?:different|distinct|experienced|marketplace|trading|platform|exchange|crypto|stock|digital|asset|business|cash|flow|acquisition|online|software|SaaS|M&A)\s+){0,5}(?:people|person|founders?|operators?|executives?|experts?|brokers?|investors?|practitioners?|entrepreneurs?|CEOs?)\b/i)?.[1]||'').toLowerCase().replace('两','二')
  const minimum=!quantity?0:/^an?$/.test(quantity)?1:Number(quantity)||'一二三四五六七八九十'.indexOf(quantity)+1||'one two three four five six seven eight nine ten'.split(' ').indexOf(quantity)+1
  return {market,venue,person,job,count,proof,processor,rawBilling,subscriptionBuyer,annualFunding,requireAnnual,interpreted:interpretation?.quote,measure:inferred.measure,ceiling:inferred.ceiling,type:market==='cash'?type:'',intermediary,tooSpecific,handsOn,capital,earnings,software,need,needs,minimum,implicit:!exchangeWord.test(q),founder:/创始人|创办人|\bfounders?\b/i.test(required),
   preferPost:preferPost||requirePost,requirePost,since,requireX:requirePost||x&&!either,requireLi:li&&!either,either,preferX:!x&&xAccount.test(q),preferLi:!li&&linkedin.test(q),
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
  if(p.requirePost&&!x.operator.post||p.requireX&&!x.social||p.requireLi&&!x.li||p.either&&!x.social&&!x.li)return false
  return !p.requireContact||!!(x.li||x.social||x.operator.team||x.operator.email)
 }
 function order(a,b,p){
  // The existence of a local note is not a rank signal.
  const attribution=x=>x.operator.hit?.personal?3:x.operator.hit?.speaker||x.operator.hit?.author?2:x.operator.hit&&p.need?1:0
  const specificity=x=>!p.need&&x.operator.work.some(k=>tasks[k]?.question)&&!x.operator.work.every(k=>k==='funds'&&!x.operator.hit?.capital&&!directFunds(x.operator.hit))?1:0
  // Only the records used for admission count. Profile URLs, secondary
  // reading and redundant social attributions cannot lift a person's rank.
  const quality=x=>Math.min(2,new Set((x.operator.archived||x.operator.live).map(v=>new URL(v.url).hostname.replace(/^www\./,''))).size)
  const preferred=x=>Number(!!(x.social&&p.preferX))+Number(!!(x.li&&p.preferLi))
  return b.operator.priority-a.operator.priority||b.operator.proximity-a.operator.proximity||
   attribution(b)-attribution(a)||specificity(b)-specificity(a)||quality(b)-quality(a)||preferred(b)-preferred(a)||
   b.operator.live.length-a.operator.live.length||a.name.localeCompare(b.name)
 }
 function finish(result,p){
  const {stats}=result
  const eligible=result.candidates.filter(x=>accepts(x,p)).sort((a,b)=>order(a,b,p))
  const candidates=eligible.slice(0,p.minimum?Math.min(p.minimum,12):9)
  const missingRoutes=result.candidates.filter(x=>!accepts(x,p)).slice(0,3).map(x=>({
   name:x.name,url:x.proof.url,topic:x.operator.topic,missing:[p.requirePost&&!x.operator.post?'X post':'',p.requireX&&!x.social?'X':'',p.requireLi&&!x.li?'LinkedIn':'',p.either?'X / LinkedIn':''].filter(Boolean)
  }))
  return {candidates,missingRoutes,stats:{...stats,historical:candidates.filter(x=>x.operator.asOf).length,qualified:result.candidates.length,withRoute:eligible.filter(x=>x.social||x.li||x.operator.team).length,confirmed:candidates.length}}
 }
 function rank(rows,notes,p,cn,prepare=false,archive=null){
  const local=pair=>pair[cn?0:1],t=(a,b)=>cn?a:b
  const {groups,mentions}=discover(rows,p),matches=[],reviewed=new Set(),admitted=new Set()
  let corroborated=0
  function admit(g,ref){
   const {name,org,records}=g
   const id=key(name)
   if(!records.length||admitted.has(id)||p.proof==='current'||p.proof==='conversion'||p.proof==='duration')return
   const companies=[org,...(ref?.aliases||[])]
   const attached=new Map()
   // Join a speaker to a separately sourced job, never to a moderator's question.
   for(const r of g.asOf?[]:rows){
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
   const skills=distinct.flatMap(r=>r.indexed?(r.skill?[r.skill]:[]):r.page?attached.get(r)||[]:recordSkills(r,name))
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
   // Require the platform, level of detail and personal attribution in the
   // same passage. A personal ad check plus a team Stripe link is not enough.
   const billingMatch=k=>k.key==='vet'&&k.billing&&(!p.processor||k.processor===p.processor)&&
    (!p.rawBilling||k.rawBilling)&&(!p.handsOn||k.personal)
   if(p.proof==='billing'&&!skills.some(billingMatch))return
   if(p.proof==='ads'&&!skills.some(k=>k.key==='vet'&&k.ad))return
   const taskKey=p.need||(!ref&&skills[0]?.key)
   const record=cases[taskKey]
   const task=tasks[taskKey]
   const strongest=k=>Number(k.personal)*8+Number(!!(k.capital||k.ad||k.billing))*4+Number(!!(k.speaker||k.author))*2+Number(directFunds(k))
   const hit=skills.filter(k=>k.key===taskKey&&(!measured||k.data)&&(p.proof!=='billing'||billingMatch(k))&&(p.proof!=='ads'||k.ad)&&(!p.software||taskKey!=='vet'||k.software&&k.billing)).sort((a,b)=>strongest(b)-strongest(a))[0]
   if(p.capital&&p.needs.includes('funds')&&!cases.funds&&!skills.some(k=>k.key==='funds'&&(k.capital||/proof of funds|funds verification|verified funds|purchasing power/i.test(k.quote))))return
   if(p.earnings&&p.needs.includes('vet')&&!ref?.earningsCheck&&!skills.some(k=>k.key==='vet'&&(k.ad||k.billing||/(?:verif(?:y|ies|ied|ying)|check(?:s|ing)?) (?:the |their |seller )?(?:financials|earnings|profits|revenue)/i.test(k.quote))))return
   if(p.handsOn&&(!p.needs.length||!p.needs.every(k=>skills.some(s=>s.key===k&&s.personal))))return
   const focus=hit?.url||distinct.find(r=>action.test(r.intro))?.url
   distinct.sort((a,b)=>Number(b.url===focus)-Number(a.url===focus))
   const live=distinct.slice(0,2).map(r=>cite(r,name))
   const refs=[...(record?[record.source]:[]),...(ref?.refs||[])].filter(pair=>!live.some(r=>r.url===pair[2])).map(pair=>({url:pair[2],title:local(pair)}))
   if(!refs.length&&live.length<2)return
   // Name and affiliation are checked independently for archived work. New
   // contact credits are never admitted as work, title or performance evidence.
   const reach=contacts(g.contactCredits||distinct,name,ref||g.routeReference)
   if(g.account){
    if(reach.social&&reach.social.handle.toLowerCase()!==g.account.social.handle.toLowerCase())reach.accountConflict=true
    reach.social=reach.accountConflict?null:reach.social||g.account.social
   }
   const evidence=hit?.speaker||hit?.author
   const annotated=!!(ref&&(!p.need||ref.work.includes(p.need)))
   const topic=hit?.billing?t('核对支付系统的回款','Reconcile payments'):hit?.ad?t('核对卖家广告收入','Verify seller ad revenue'):record?local(record.topic):annotated?local(ref.topic):taskKey==='funds'&&!p.capital?t('筛选有意向的买家','Qualifying buyers'):task?local(task.label):t('平台运营访谈','Marketplace operations')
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
    hit?.rawBilling?t('受访者说明了如何核对 Stripe 的逐笔记录。可继续核实如何处理退款和异常入账。','The speaker described checking individual Stripe records. Ask how they handled refunds and irregular deposits.'):
    hit?.billing?t('他讲过如何让卖家接入支付系统，核对实际回款。如何剔除退款和一次性收入，还需向他确认。','He described connecting billing records to check payments. Ask how refunds and one-off revenue were separated.'):
    hit?.ad?t('受访者讲到接入广告账户核对经营数据，可以请教怎样分开标注平台核实的收入和卖家申报值。','This operator described connecting ad accounts to check reported income. Ask how verified and self-reported figures were distinguished.'):
    hit?.capital?t('受访者明确提到向买家核查资金。适合请教在买卖双方接触前，怎样确认对方有能力成交。','The operator described checking buyer funds. Ask what financial evidence was required before an introduction.'):''
   const why=firstHand|| (record?local(record.why):annotated?local(ref.why):examples[taskKey]||t('两条公开记录都提到了这段任职经历。可从有记录的交易流程问起，个人负责的环节仍需确认。','Two public sources name the same operator and business. The exact personal remit is still unclear.'))
   const ask=hit?.ad?t('卖家只给收入截图时，你们从广告账户里核对哪几项数据？哪些差异会让你拒绝挂牌？','When sellers supplied screenshots, which ad account records did you reconcile? What discrepancies ruled out a listing?'):hit?.data&&!hit.data.decision?t('能用同一批资产说明两期口径和你亲自改变了什么吗？','Could you compare the same assets over both periods and explain your contribution?'):hit?.billing?t('怎样从账单里扣掉退款和一次性订单，确认每个月能留下多少钱？','How do you reconcile refunds and one-off sales to see what the business keeps each month?'):taskKey==='funds'&&!p.capital&&!directFunds(hit)&&!record?t('你们如何区分随便看看的访客和真正准备出价的买家？','How do you distinguish a casual browser from someone ready to bid?'):annotated?local(ref.ask):task?.question?local(task.question):t('能用一笔成交和一笔流失的交易，讲讲你当时亲自改变了哪一步吗？','Compare a completed deal with a lost one. What step did you personally change?')
   const scope=g.asOf?t('历史访谈说明了团队当时的做法。第二个来源核对身份和机构，现职和联系方式仍待确认。','Historical interview and separate affiliation record. Current role and contact details need rechecking.'):evidence?t('本轮查到本人对流程的说明。访谈反映当时的职责，未核实当前任职或个人成交量。','The interview documents the process at the time. Current employment and personal deal volume remain unverified.'):record?local(record.limit):annotated?local(ref.limit):t('两份记录只核对任职与话题，没有独立的个人成交记录。','Two records corroborate the role and topic, not individual deal volume.')
   const occupation=g.asOf?org+' · '+(hit?.year?hit.year+' ':'')+t('受访人','Interviewee'):org+' · '+(ref?local(ref.role):g.role+(hit?.year?t('（'+hit.year+' 年受访时）',' (interviewed in '+hit.year+')'):t('（资料所载）',' (as reported)')))
   const model=ref?.model||(/(?:trade|trading|buy|sell|asset class).{0,60}(?:recurring revenue|receivables|revenue streams)|(?:recurring revenue|receivables).{0,52}(?:trading|asset class)/i.test(discussion)?'receivables':/royalt(?:ies|y) (?:rights|auction|marketplace)/i.test(discussion)?'rights':'business')
   if(p.type&&p.type!==model)return
   if(p.software&&['sellers','buyers','launch'].includes(p.need)&&!/\b(?:saas|subscription software)\b/i.test(discussion)&&!ref?.software)return
   const direct=p.need==='funds'&&directFunds(hit)
   const priority=p.need?(hit?.personal?5:firstHand?4:record?3:1+Number(!!direct||!!annotated||!!evidence)):0
   const proximity=p.need||p.market!=='cash'?1:model==='receivables'?3:model==='rights'?2:1
   const fit=p.market==='cash'&&!p.need&&!p.type?
    model==='receivables'?t('同类标的 · 未来回款','Same asset · receivables'):
    model==='rights'?t('相邻标的 · 收益权','Related asset · royalties'):t('可借鉴 · 企业买卖','Related process · company sales'):''
   const buyer=ref?.buyer
   const counterparty=buyer?{...buyer,why:local(buyer.why),ask:local(buyer.ask)}:null
   admitted.add(id)
   const x={name,org,occupation,headline:occupation,kind:'operator',proof:live[0],url:live[0].url,evidence:[...live,...refs],text:why,...reach,
    operator:{topic,why,ask,scope,refs,live,fit,aliases:ref?.aliases||[],team:ref?.team,counterparty,priority,proximity,work,hit,model},
    missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true,roleOk:true,orgOk:true,regionOk:true,outcomeOk:true,productOk:true}
   if(g.account&&reach.social)x.operator.socialProof=g.account.evidence
   if(g.contactCredits&&reach.social)x.operator.socialProof=[...(x.operator.socialProof||[]),cite(g.contactCredits[0],name)]
   matches.push(g.asOf?ScoutMarketIndex.mark(x,g.asOf):x)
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
  if(archive&&!matches.some(x=>accepts(x,{...p,requirePost:false}))){
   for(const g of ScoutMarketIndex.records(archive,p)){
    const ref=referenceByName.get(key(g.name))
    const companies=ref&&[ref.org,...(ref.aliases||[])]
    if(companies?.some(org=>key(org)===key(g.org))){
     const credits=(mentions.get(key(g.name))||[]).filter(r=>
      !g.records.some(v=>v.url===r.url)&&companies.some(org=>ties(r,g.name,org)))
     if(credits.length){
      g.contactCredits=credits
      g.routeReference=ref
     }
    }
    admit(g,null)
   }
  }
  const count=new Set([...Array.from(groups.values(),g=>key(g.name)),...reviewed]).size
  const result={candidates:matches.sort((a,b)=>order(a,b,p)),stats:{profiles:count,reviewed:reviewed.size,corroborated,baseline:[]}}
  return prepare?result:finish(result,p)
 }
 // A lead on the opposite side is checked separately. Never fill a
 // buyer request with a seller, exchange operator or invented direct address.
 async function checkBuyers(o,p,cn,rows,notes){
  const data={candidates:[],stats:{profiles:0,reviewed:0,corroborated:0,baseline:[]}}
  if(p.market!=='cash'||p.needs.length!==1||p.founder||p.job||p.handsOn||p.tooSpecific||p.count||p.proof||p.type&&p.type!=='receivables')return data
  const valid=o.valid||OpenScout.valid
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
  const root=url=>o.root(url).replace(/^www\./,'')
  const usable=page=>page&&valid(page.url)&&!ScoutSocial.mirror(page.url)&&
   !/^(?:x|twitter|linkedin|facebook|medium|reddit|wikipedia|zoominfo|crunchbase|rocketreach|pitchbook|theorg|youtube|blogspot|substack)\./i.test(root(page.url))
  const negative=/\b(?:not|no|never|without|denied|denies|neither|nor|if|could|would|might|may|will|should|intends?|plans?|proposed|potential|considering|committed to|expected|hopes?|aims?|seeks?|rumou?red|allegedly|hypothetical|sponsored|advertorial|on behalf of|for (?:its |our |their )?clients?)\b|n['’]t\b|\?/i
  const person=String.raw`\b([A-Z][a-zA-Z’'-]{1,25} [A-Z][a-zA-Z’'-]{1,25}(?: [A-Z][a-zA-Z’'-]{1,25})?)`
  const firm='([A-Z][A-Za-z0-9&-]{1,32}(?: [A-Z][A-Za-z0-9&-]{1,28}){0,3})'
  const job=/(?:[Mm]anaging [Dd]irector|[Mm]anaging [Pp]artner|[Pp]artner|[Pp]ortfolio [Mm]anager|[Dd]irector|[Pp]resident|[Cc]hief [Ii]nvestment [Oo]fficer|CIO|CEO|[Hh]ead of [Cc]redit|[Ii]nvestment [Mm]anager|[Ii]nvestor)/
  const identity=new RegExp(person+'(?:, (?:the |a )?'+job.source+'(?: and '+job.source+')?)? (?:of|at|with|from) '+firm+'\\b','g')
  // A completed purchase must be attributed to this buyer, in the same clause.
  // The object of the purchase is the receivable, not equity in the exchange.
  const completed=/^(?:(?:said|says|reported|confirmed|explained|told [A-Za-z ]{2,35})[,:]? (?:that )?["“]?(?:we|our (?:fund|firm|company)|(?:his|her|their|the) (?:fund|firm|company)) )?(?:(?:has|had|have) )?(?:already |directly )?(?:purchased|bought|acquired|invested in) (?:(?:a |the |its |their |our )?(?:portfolio|pool|bundle|batch) of )?(?:(?:over |about |nearly )?\$?[\d.,]+(?: (?:million|billion|thousand))?(?: worth)?(?: of| in)? )?(?:(?:short[- ]term|short[- ]duration|future|subscription|recurring|software|SaaS|revenue|trade|monthly|annual|accounts?) ){0,4}(?:receivables?|subscription (?:payments|revenue|cash flows)|recurring revenue streams)\b/i
  const claims=[]
  function scan(page,hint){
   if(!usable(page))return
   const text=clean(page.text).slice(0,18000)
   for(const m of text.matchAll(identity)){
    const name=m[1].replace(/^(?:According|Meet|Investor|CEO|By|Said|With|Interview) /,''),org=m[2]
    if(!ScoutSocial.full(name)||key(org).length<3||p.person&&key(p.person)!==key(name))continue
    if(hint&&(![hint.name,...(hint.aliases||[])].includes(name)||key(org)!==key(hint.org)))continue
    const before=text.slice(Math.max(0,m.index-250),m.index).split(/[.!?;]/).at(-1)
    const after=text.slice(m.index+m[0].length,m.index+m[0].length+355).split(/[.!;](?!\d)/)[0]
    const excerpt=(before+m[0]+after).trim()
    if(negative.test(before+' '+after)||/\b(?:founder|seller|originator|spokesperson for the exchange)\b/i.test(excerpt))continue
    const credited=new RegExp('^((?:said|reported|confirmed|explained) (?:that )?)'+org+'\\b','i')
    const action=after.replace(/^[,\s:]+/,'').replace(credited,'$1our firm')
    if(/\breceivables? (?:platform|exchange|business|startup|marketplace|software|company|servicer|provider|management)\b/i.test(action))continue
    // Explicit investor attribution is required when the report uses a gerund.
    const account=/^(?:a|an) [\w -]{1,50} investor, (?:spoke about|described|discussed) buying (?:subscription |short-term )?receivables\b/i.test(action)
    // An investor introduction may be followed by a quote. Accept only an
    // immediately adjacent first-person purchase credited to the same surname.
    const surname=name.split(' ').at(-1)
    const start=m.index+m[0].length+after.length
    const sentence=text.slice(start,start+390).match(/^\.\s*["“]([^.!?“”"]{15,285})[, ]*["”]\s*([A-Z][\w'-]+)\s+(?:said|added|explained)\b/)
    const quoted=!!(sentence&&sentence[2]===surname&&/^(?:a|an) [\w -]{1,50} investor,/i.test(action)&&
     !negative.test(sentence[1])&&/\breceivables\b/i.test(sentence[1])&&
     /\b(?:we (?:have )?(?:bought|purchased)|(?:enables?|allows?) us to continue buy(?:ing)?)\b/i.test(sentence[1]))
    if(!completed.test(action)&&!(hint&&account)&&!quoted)continue
    if(p.software&&!/\b(?:saas|software)\b/i.test(excerpt))continue
    const purchase=quoted?excerpt+sentence[0]:excerpt
    if(p.subscriptionBuyer&&!/\bsubscription(?:s|[- ](?:based|revenue|payments?|receivables?))?\b/i.test(purchase+' '+clean(page.title)))continue
    if(p.requireAnnual&&!/\b(?:annual(?:ly)?|yearly)\b/i.test(purchase))continue
    claims.push({name:hint?.name||name,org,first:{url:page.url,title:clean(page.title),excerpt:purchase}})
   }
  }
  function verify(b,pages){
   const {name,org,first}=b
   data.stats.reviewed++
   for(const page of pages){
    if(!usable(page)||root(first.url)===root(page.url))continue
    const domain=root(page.url),brand=key(org)
    if(key(domain.split('.')[0])!==brand&&key(domain)!==brand)continue
    const path=new URL(page.url).pathname
    if(path!=='/'&&!/\/(?:about(?:-us)?|people|team|our-team|leadership|professionals|staff|management|partners)(?:\/|$)/i.test(path))continue
    const text=clean(page.text),pos=text.search(phrase(name))
    if(pos<0||!phrase(org).test(text))continue
    const bio=text.slice(Math.max(0,pos-100),pos+155)
    if(/\b(?:former|left|departed|testimonial|guest|client|not affiliated|no longer|our customers|sponsored)\b/i.test(bio))continue
    if(!job.test(bio)&&!/\b(?:team|leadership|partners|people|management)\b/i.test(bio))continue
    if(data.candidates.some(x=>key(x.name)===key(name)))return
    const live=[first,{url:page.url,title:clean(page.title),excerpt:bio}]
    const occupation=org+' · '+(cn?'机构买方代表':'Institutional buyer representative')
    const topic=cn?'机构如何买入应收款':'How institutions purchase receivables'
    const scope=cn?'报道支持历史买入经历，机构官网核对身份。未核实个人决策权或当前采购意向。':'The report concerns a past purchase. The firm confirms the affiliation, not decision authority or current demand.'
    const why=cn?'报道把这笔应收款投资与 '+org+' 的 '+name+' 联系起来，适合从资金方了解买入条件。':'The report links '+name+' at '+org+' to a receivables investment. Ask about the buy side of the transaction.'
    const ask=cn?'当时哪些回款记录让你们决定买入？哪些条件会让你们放弃？':'Which payment records led to the purchase, and what would have ruled it out?'
    data.stats.corroborated++
    data.candidates.push({name,org,occupation,headline:occupation,kind:'operator',proof:first,url:first.url,evidence:[...live],text:why,
     operator:{topic,scope,why,ask,refs:[],live,team:page.url,priority:1,proximity:1,work:['buyer']},social:null,li:'',
     missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true})
    return
   }
  }
  for(const r of rows)if(r.page)scan(r.page)
  const people=[...new Map(claims.map(b=>[key(b.name)+'/'+key(b.org),b])).values()]
  data.stats.profiles=people.length
  // Two discovery searches precede this step. Bound identity checks to the remaining slots.
  await Promise.all(people.slice(0,2).map(async b=>{
   verify(b,await o.exa('identity','"'+b.name+'" "'+b.org+'" official team leadership',
    'Find the investment firm’s own team biography for this named representative. Return the exact name, role and firm.',undefined,7400))
  }))
  if(data.candidates.length||people.length>=2)return data
  // A note offers URLs only after this search has independently found the operator.
  const leads=rank(rows,notes,{...p,need:'',needs:[],person:'',handsOn:false,founder:false,job:''},cn,true)
  const hint=leads.candidates.map(x=>x.operator.counterparty).find(y=>y&&(!p.person||key(p.person)===key(y.name)))
  if(!hint)return data
  const pages=typeof ScoutMarketIndex!=='undefined'&&ScoutMarketIndex.limited(o)?[]:await o.exa('identity','',null,[hint.proof,hint.team])
  const page=url=>pages.find(r=>r.url.replace(/\/$/,'')===url.replace(/\/$/,''))
  const start=claims.length
  const primary=page(hint.proof),official=page(hint.team)
  const named=[hint.name,...(hint.aliases||[])]
  const relevant=text=>clean(text).split(/(?<=[.!?])\s+/).filter(s=>named.some(n=>phrase(n).test(s))||phrase(hint.org).test(s))
  const conflict=[...rows.map(r=>r.page),primary,official].filter(Boolean).some(r=>relevant(r.text)
   .some(s=>/\b(?:denied|never|false|misattributed|unrelated|not affiliated|retracted|no longer|departed|did not|didn't|not an investor)\b/i.test(s)))
  data.stats.buyerConflict=conflict
  if(conflict)return data
  // The response can contain just the publisher's title or a clipped lead.
  // An explicit, contrary statement above blocks the historical path too.
  data.stats.partialBuyer=!!(primary&&official&&usable(primary)&&usable(official)&&
   root(primary.url)!==root(official.url)&&phrase(hint.org).test(official.text)&&phrase(hint.name).test(official.text)&&
   /receivables|subscription revenue/i.test(primary.title+' '+primary.text))
  scan(primary,hint)
  if(claims.length>start){
   data.stats.profiles++
   verify(claims[start],[page(hint.team)])
  }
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
  if(p.proof==='duration')requested.push(cn?'交割用时变化':'Time to close')
  if(p.proof==='billing')requested.push(p.rawBilling?(cn?'Stripe 原始支付流水':'Raw Stripe transactions'):p.processor||(cn?'支付系统原始记录':'Original billing records'))
  if(p.proof==='current')requested.push(cn?'有效采购意向':'Active purchase mandate')
  if(p.proof==='conversion')requested.push(cn?'询盘到交割的转化率':'Inquiry-to-close conversion')
  if(p.requirePost)requested.push((cn?'本人 X 原帖':'Original X post')+(p.since?(cn?' · 起始日 ':' since ')+p.since:''))
  const ctx={topic:o.b.topic,name:p.person,minimum:p.minimum,role:p.need==='buyer'?'':p.founder?'founder':'operations',route:'exchange',dimensions:[market.label[cn?0:1],...requested,...(p.requireLi?['LinkedIn']:p.either?[cn?'X 或 LinkedIn':'X or LinkedIn']:[])],preferences:[p.preferX?'X':'',p.preferLi?'LinkedIn':''].filter(Boolean),dimensionKeys:[],excluded:[],requireX:p.requireX,since:p.since,exchange:p}
  phases.interpret=Math.round(last-(o.started||last))
  o.progress(o.log,ctx)
  if(p.proof==='current'||p.proof==='conversion'||p.proof==='duration'){
   // No live source currently provides binding mandates or attributed
   // inquiry cohorts. Do not represent that unsupported check as a search.
   mark('limits')
   ctx.exchange={...p,requested,read:0,web:0,annotated:0}
   return base('mismatch',{ctx,candidates:[],stats:{profiles:0,reviewed:0,corroborated:0,qualified:0,withRoute:0,confirmed:0,baseline:[],phases,unsupported:p.proof}})
  }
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
   const prompt=p.rawBilling?
    'Find signed interviews with marketplace operators. Quote the operator describing how they personally checked transaction-level Stripe records from a seller. Exclude dashboard images and integration announcements.':
    p.need==='buyer'?
    'Find reports of completed receivables purchases, quoting a named institutional buyer, firm and marketplace. Include the statements about what they bought, not a forecast or a platform sales pitch.':
    p.need==='vet'&&p.earnings&&p.software?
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
  if(p.need==='buyer')queries[0]='institutional investor bought recurring revenue receivables marketplace managing director firm interview buying revenue streams'
  if(p.subscriptionBuyer)queries[0]='investor purchased '+(p.annualFunding?'annual ':'')+'subscription receivables portfolio revenue streams payments buyer interview'
  if(p.proof==='price')queries[0]='royalty marketplace first auction who decided reserve price first sale interview firsthand setting the opening bid'
  if(p.proof==='metric')queries[0]=p.need==='risk'?'receivables exchange platform operator before and after default delinquency rate case study named lead':'marketplace operating results improvement before and after transaction volume conversion rate executive interview'
  if(p.proof==='billing')queries[0]='online acquisition marketplace verified Stripe billing subscription metrics seller financial data buyer interview founder'
  if(p.rawBilling){
   queries[0]='acquisition marketplace founder interview personally verified sellers raw Stripe transactions diligence'
   queries[1]='business marketplace revenue verification operator interview reviewed individual Stripe payments transaction records'
  }
  if(p.proof==='ads')queries[1]='website marketplace verified Google AdSense revenue new feature launch verified earnings blog sellers'
  if(p.need==='funds'&&p.capital)queries[0]='founder acquisition marketplace verified funds proof of financing before contacting buyers'
  const [feeds,web,notes]=await Promise.all([
   Promise.all(terms.map(episodes)),Promise.all(queries.map(articles)),
   o.tool('identity','Published interviews · reference notes',async()=>(await o.get('./scout-exchange-sources.json?v=people26',{},3500)).json(),[])
  ])
  const rows=[...new Map([...feeds.flat(),...web.flat()].map(r=>[r.url,r])).values()]
  mark('discover')
  const hop=typeof ScoutMarketEvidence==='undefined'?null:ScoutMarketEvidence.followup(rows,p)
  let extra=0,followed=false
  if(hop&&!(typeof ScoutMarketIndex!=='undefined'&&ScoutMarketIndex.limited(o))){
   followed=true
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
  const buyer=p.need==='buyer'&&!p.proof
  const initial=buyer?await checkBuyers(o,p,cn,rows,notes):rank(rows,notes,p,cn,true)
  const recover=typeof ScoutMarketIndex!=='undefined'&&p.market==='cash'&&
   (!p.need||p.preferPost||!initial.candidates.some(x=>accepts(x,p)))
  const archive=recover?await ScoutMarketIndex.load(o):null
  if(buyer&&!p.requireAnnual&&!initial.candidates.length&&!initial.stats.buyerConflict&&(archive||initial.stats.partialBuyer)){
   const leads=rank(rows,notes,{...p,need:'',needs:[]},cn,true)
   const eligible=p.subscriptionBuyer?leads.candidates.filter(x=>x.operator.counterparty?.subscription):leads.candidates
   const previous=ScoutMarketIndex.buyer(eligible,p,cn)
   if(previous){
    initial.candidates.push(previous)
    for(const field of ['profiles','reviewed','corroborated'])initial.stats[field]++
   }
  }else if(archive&&!buyer&&!initial.candidates.some(x=>accepts(x,p))){
   Object.assign(initial,rank(rows,notes,p,cn,true,archive))
  }
  if(buyer&&p.annualFunding&&!p.requireAnnual)for(const x of initial.candidates){
   x.operator.scope+=cn?' 年付合同是否符合条件还需确认。':' Eligibility of annually billed contracts still needs checking.'
   x.operator.ask=cn?'你们如何决定是否承接年付订阅的未来回款？需要哪些付款记录？':'Would you consider receivables from annual subscriptions, and which payment records would you need?'
  }
  if(typeof ScoutTrackRecord!=='undefined')await ScoutTrackRecord.operators(o,p,initial,tasks)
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
    }
   }
   const remaining=Math.max(0,2-Number(!!hop)-extra)
   const limited=typeof ScoutMarketIndex!=='undefined'&&ScoutMarketIndex.limited(o)
   const contacts=limited||!remaining?new Map():await ScoutOperatorSocial.enrich(o,ordered,{required:p.requireX,limit:remaining})
   for(const x of initial.candidates){
    const found=contacts.get(x.name)
    if(!found||x.accountConflict)continue
    x.social=found.social
    x.operator.socialProof=found.evidence
   }
   const hints=archive?.hints||((p.preferPost||!p.need)&&p.market==='cash'&&typeof ScoutMarketIndex!=='undefined'?
    await ScoutMarketIndex.postPointers(o):[])
   if(p.preferPost||!p.need&&hints.length){
    const posts=ordered.filter(x=>accepts(x,{...p,requirePost:false})&&x.social&&
     (p.preferPost||hints.some(h=>h.handle===x.social.handle))).slice(0,2)
    await Promise.all(posts.map(async x=>{
     const taskOK=text=>p.needs.every(k=>{
      const signal=tasks[k]?.proof
      return signal&&text.split(/(?<=[.!?;])\s+/).some(s=>signal.test(s)&&
       /\b(?:we|I|our|my)\b/i.test(s)&&!/\b(?:they|their|would|could|wish|might|should)\b|\?/i.test(s)&&!ScoutMarketEvidence.opposite(s,k))
     })
     const post=await ScoutDemoPost.marketPost(o,x,p.market,rows,{index:p.preferPost&&!limited&&remaining>0,hints,
      since:p.since,taskOK:p.since?taskOK:null,topic:p.since&&tasks[p.need]?.label[1]})
     if(post){x.demoPost=post;x.operator.post=post}
    }))
   }
  }
  mark('contact')
  const result=finish(initial,p)
  mark('rank')
  result.stats.phases=phases
  ctx.exchange={...p,requested,read:rows.length,web:rows.filter(r=>r.page).length,followup:followed?{org:hop.org,url:hop.source}:null,annotated:result.candidates.filter(r=>r.operator.refs.length).length}
  const incomplete=!result.candidates.length&&o.log.some(v=>['Exa · web','Exa · pages','X · public index'].includes(v.name)&&['limited','unavailable'].includes(v.status))
  return base(result.candidates.length?'ok':rows.length&&!incomplete?'mismatch':'offline',{ctx,...result})
 }
 return {plan,search,rank,markets,tasks}
})()
