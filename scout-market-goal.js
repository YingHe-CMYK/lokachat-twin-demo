// Derive the asset, bottleneck and unit of evidence separately. The caller
// applies each explicit constraint before considering optional preferences.
const ScoutMarketGoal=(()=>{
 const sale=/卖(?:掉|出)?(?:我的|一家|我们的)?(?:公司|生意|网站|项目|软件)|(?:项目|公司|生意|网站|软件|店铺|企业|SaaS).{0,7}(?:上架|挂牌|转手|挂出|卖掉|出售|收购|转让|交易|买卖)|(?:挂上|挂牌|挂了|在卖|出售|收购|买卖|上架|撮合).{0,8}(?:公司|网站|生意|项目|软件|网店|SaaS)|(?:线上|网上|互联网|网络|数字)(?:的)?(?:资产|生意|业务|公司)|website (?:sale|seller|listing|broker)|business (?:broker|sale|acqui)|(?:buying|selling|acquiring|sell|buy|listed) (?:a |my |our |an )?(?:saas|website|startup|company|business)|(?:digital|online) businesses/i
 const both=/(?:买方|买家|收购方|接盘|出价|报价|询盘).{0,55}(?:卖方|卖家|挂单|挂牌|项目方|上架)|(?:挂单|挂牌|上架|卖方|卖家|项目方).{0,55}(?:买方|买家|收购方|接盘|出价|报价|询盘)/
 const payment=/(?:未来|每月|每个月|每年|订阅|经常性|软件|SaaS|按月)(?:的)?(?:收入|应收(?:款|账款)?|营收|回款|订阅费|订阅收入|现金流)|应收账款|(?:未来|未来的|订阅|按月).{0,6}(?:回款|订阅费)|\b(?:ARR|MRR|receivables?|recurring revenue|subscription (?:income|revenue|payments?))\b/i
 const monetise=/出价|报价|竞价|竞买|竞标|买下|买过|购入|买了|收购过|购买|投资过|交易|买卖|打包|提前拿|提前变现|换成现金|一次性拿|卖掉|卖给|卖出|转让|融资|买入|一次拿|垫付|预付|\b(?:trade|fund|trading|sell|finance|purchased?|bought|advance|bid|buy)\b/i
 const broker=/(?:收购|交易|买卖|并购|卖公司|生意|网站|撮合).{0,20}(?:经纪|中介|中间人|撮合人|操盘手)|(?:business|website|m&a|acquisition) (?:brokers?|intermediar(?:y|ies)|advisors?)/i
 function counted(s){
  // Ordinals describe a particular event, not a minimum track record.
  s=s.replace(/第\s*[零一二两三四五六七八九十百千万\d]+\s*(?:笔|宗|单|起)|\bfirst (?:deal|transaction|sale)\b/gi,' ')
  const m=s.match(/(超过|至少|不低于|多于|上|超)?\s*(\d[\d,]*[百千万]?|[零一二两三四五六七八九十百千万]+)\s*(多|余|\+)?\s*(?:笔|宗|单|起)(?!位|人)/)||
   s.match(/\b(over|at least|more than)?\s*(\d[\d,]*|hundreds?|thousands?)\s*(\+)?\s+(?:closed |completed )?(?:transactions|deals|acquisitions|sales)\b/i)
  if(!m)return 0
  let n=0,digit=0,group=0
  const t=m[2].replace(/,/g,'').replace('两','二')
  if(/^\d+$/.test(t))n=Number(t)
  else if(/^\d+[百千万]$/.test(t))n=Number(t.slice(0,-1))*({百:100,千:1000,万:10000})[t.at(-1)]
  else if(/hundred|thousand/i.test(t))n=/thousand/i.test(t)?1000:100
  else{
   for(const ch of t){
    const unit={十:10,百:100,千:1000,万:10000}[ch]
    if(unit===10000){group=(n+digit||1)*unit;n=0;digit=0}
    else if(unit){n+=(digit||1)*unit;digit=0}
    else digit='零一二三四五六七八九'.indexOf(ch)
   }
   n+=digit+group
  }
  return n+Number(/^(?:超过|多于|超|over|more than)$/i.test(m[1])||/[多余]/.test(m[3]))
 }
 // Only a small local classifier may interpret an unrecognised commercial
 // objective. It cannot nominate a person or weaken an explicit constraint.
 function eligible(s){
  return s.length>=8&&s.length<400&&
   /转[手让]|接[手盘]|收购|挂[牌单]|并购|买|卖|出[价售]|交[割易]|款项|回款|现金流|应收|变现|询[盘价]|撮合|过户|成交|入账|出售|bids?|purchas|[bs](?:ell|uy)|acquir|receivables|broker|take over|marketplace/i.test(s)&&
   !/投资人|投资机构|种子轮|募资|开发者|编程|工程师|研究员|学术|证券|币圈|虚拟币|股票|加密货币|招聘|求职|论文|域名|二手车|房产|楼盘|二手房|房贷|理财|crypto|investors?|stock market|software developer|engineer|real estate|https?:|@/i.test(s)
 }
 function constraints(s){
  const performance=/(?:询[价盘]|咨询|成交|意向|线索|问价|来问|看过|出价|报价|挂牌|接触|inquir|leads?|offers?|listings?)/i.test(s)&&
   /(?:交割|签约|成交|转化|卖掉|售出|做成|close[ds]?|conver[ts])/i.test(s)&&
   /[一二两三四五六七八九十\d]+成|分之|\d\s*[%％]|(?:询盘|咨询|成交|交割)(?:数量|数|量)|conversion rate|close rate/i.test(s)
  const mandate=/(?:仍在|还在|现[在有]|目前|当下|这周|本[周月]|近期|今天|马上|立刻|当场|主动|有效|剩余|可用|active|current|available|this week|right now).{0,24}(?:购买|采购|接单|接下|接手|投资意向|愿意买|收购|出价|能接|买入|在收|额度|预算|mandate|appetite|buying|acquir|capacity)|(?:找|希望|需要).{0,12}(?:有意向|愿意|能马上|正在).{0,7}(?:买|接|收购|出资)|(?:采购|收购|买入).{0,10}(?:意向|剩余额度|承诺函)/i.test(s)
  const duration=/(?:意向书|签约|成交|交割|收购|出售|谈判|签完|签署|deal|closing|LOI)/i.test(s)&&
   /耗时|用时|所需时间|天数|交易周期|成交周期|多久|days? to|time to/i.test(s)&&
   /缩短|压缩|减少|降低|前后|一半|天以内|天内|提速|加快|reduc|before|shorten|faster/i.test(s)
  return performance?'conversion':duration?'duration':mandate?'current':''
 }
 async function interpret(o,raw){
  if(typeof document==='undefined'||typeof location==='undefined'||location.hostname!=='127.0.0.1'||
   !document.querySelector('meta[name="scout-local-market"]')||!eligible(raw))return
  const v=await o.tool('plan','Local · market intent',async()=>{
   const response=await o.get('/api/scout/market',{method:'POST',headers:{'Content-Type':'application/json'},
    redirect:'error',body:JSON.stringify({input:raw})},10800)
   return response.json()
  },null)
  const allowed={business:['buyers','funds','vet','deals'],receivables:['buyer','tradable','bids','risk'],rights:['auction']}
  if(!v||typeof v.quote!=='string'||v.quote.length<2||!raw.includes(v.quote)||
   !Object.hasOwn(allowed,v.asset)||!['history','metric','current'].includes(v.proof))return
  const bound=constraints(ScoutIntent.requiredText(raw))
  // Enforce evidence thresholds in code. A model cannot infer live buying
  // intent from a request for advice about past decisions.
  if(bound==='current'&&/(?:回款|应收|账款|合同款|收入流|订阅费|分期款|receivables)/i.test(raw)&&
   /(?:转让|买入|购买|接手|接盘|采购|买[方家]|acquir|buy|purchas)/i.test(raw)){
   return {asset:'receivables',task:'buyer',proof:bound,quote:v.quote}
  }
  const task=bound==='conversion'&&v.asset==='business'?'buyers':v.task
  if(!allowed[v.asset].includes(task))return
  // A narrow input guard keeps subscriptions to a service, normal purchases
  // or requests to hire staff out of the market for trading businesses.
  if(v.asset==='business'&&!/公司|企业|生意|业务|网站|网店|店铺|项目|软件|[Ss]aa[Ss]|挂牌|买[家方]|卖[家方]|business|compan[yi]|website|startup|listing|buyer|seller/i.test(raw))return
  if(v.asset==='receivables'&&!/应收|回款|收[入款]|现金流|分期|年费|月费|订阅|合同款|租金|账款|revenue|cash flows?|receivable|subscription|invoice/i.test(raw))return
  return {asset:v.asset,task,proof:bound||(v.proof==='metric'&&/\d|一半|翻倍|增长率|效果对比|前后/.test(raw)?'metric':''),quote:v.quote}
 }
 // A marketplace with inventory and no bids needs demand generation. A
 // funded buyer, a buyer-screening operator and a seller are different jobs.
 function demand(s){
  const inventory=/\b(?:business(?:es)?|compan(?:ies|y)|startups?|websites?) (?:listed|for sale|on sale|up for sale)\b|\b(?:listed|listing|selling) (?:\d+ |many |several )?(?:saas |online )?(?:businesses|companies|startups|websites)\b/i.test(s)
  const market=/\bmarketplaces?\b|交易平台|撮合平台|双边平台|买卖平台/i.test(s)
  if(!market&&!inventory)return false
  // A generic experience request can draw on acquisition marketplaces.
  // Do not switch sectors or turn direct requests to buy into operator jobs.
  if(/证券|招聘|投资者|房产|二手车|加密|数字货币|艺术品|外卖|物流|电商|零售|\b(?:hiring|nfts?|art|token|crypto|bitcoin|rental|retail|e-?commerce|ebay|amazon|etsy|real estate|travel|freight|food|car|cars|jobs?|talent|fashion|labor|labour|investors?|fundraising|recruiters?|equity|securities|stock)\b/i.test(s))return false
  if(/(?:不找|不是|不要|不用|无需|不需要).{0,12}买[家方]|\b(?:not|except|exclude|avoid|without|never|didn['’]t)\b[^.?!]{0,45}\b(?:buyers?|acquirers?)\b/i.test(s))return false
  const operator=/创始人|操盘手|运营者|平台负责人|解决过|怎么拉来|怎么找|冷启动|\b(?:founders?|operators?|built|launched|marketplace builders?|solved|grew|bootstrapped)\b/i.test(s)
  const early=/(?:首批|第一批|第一波|最早|早期).{0,8}(?:买方|买家|收购方)|\b(?:first|earliest|initial|early) (?:(?:real|serious|committed|paying|few|ten|\d+) )?(?:buyers?|acquirers?)\b/i.test(s)
  const recruit=/(?:引入|吸引|拉来|找到|招到|带来|积累).{0,12}(?:买家|买方|收购方)|\b(?:attract(?:ed|ing)?|recruit(?:ed|ing)?|brought|bring(?:ing)?|found|onboard(?:ed|ing)?|got|signed up|sourc(?:ed|ing)|acquired|lured|landed|secured)\b[^.?!]{0,34}\b(?:buyers?|acquirers?)\b/i.test(s)
  const shortage=/没人.{0,6}(?:出价|报价|买|下单)|(?:缺|没有|招不到|没).{0,7}买[方家]|\b(?:no|zero|few|hardly any) (?:(?:serious|real|committed|paying) )?(?:offers?|bids?|buyers?|acquirers?)\b|\b(?:nobody|no one|none|nobody['’]s)\b[^.!?]{0,30}\b(?:bid(?:s|ding)?|offers?|buying|buy)\b/i.test(s)
  return operator&&(shortage||early&&recruit)||shortage&&(inventory||/卖[方家]|挂牌|\b(?:listings?|sellers?|inventory|supply)\b/i.test(s))
 }
 // Decide which side is missing before searching for an operator. A
 // waitlist of buyers is context, not a request for more buyer acquisition.
 function startup(s){
  if(!/交易所|交易平台|撮合平台|双边市场|买卖平台|挂牌平台|\b(?:marketplaces?|two.sided market)\b/i.test(s))return ''
  if(/房产|证券|加密|期货|币圈|股票|电商|二手车|招聘|零售|外卖|物流|房东|民宿|\b(?:crypto|equity trading|stock|commodities|rentals?|retail|real estate|vehicle|cars?|travel|e-?commerce|etsy|amazon|jobs?|hiring|talent|recruiters?|freight|food|hotels?|physical goods)\b/i.test(s))return ''
  const supply=/(?:没有?|找不到|缺少?|招不到|缺乏|未能吸引|等不到|拉不到|招募|引入|吸引|签下|拉来|带来|最早|首批|第一批|第一波|怎么找|怎么拉)(?:合适的|愿意挂牌的|到|任何|新的|真正的|足够的?)?(?:卖方|卖家|供给|项目方|供给方|挂牌项目|挂牌方)|(?:卖家|卖方|项目方|挂牌项目|供给)(?:还是|一直|根本|却|都)?(?:太少|找不到|招不到|不来|怎么来|哪里找|不愿意|不够|为零|没跟上)|(?:没人|没有人|没人愿意|没人肯|不愿意|没人想).{0,14}(?:挂牌|上架|挂上来|挂出来)|\b(?:no|few|zero|no new|can.t (?:get|find|attract|recruit)|recruit(?:ed|ing)?|bring in|sign(?:ing|ed)? up|first|earliest|initial|early|missing|lack of|onboard(?:ed|ing)?) (?:the |our |any |enough |business |few |\d+ |willing |new )*(?:sellers?|supply|vendors?|suppliers?|listings?)\b|\b(?:no one|nobody|owners? (?:won.t|will not|refuse to))\s+(?:(?:wants to|will|is willing to|is) )?(?:list|listing)\b|\b(?:supply.side|seller) (?:cold.start|acquisition|shortage|recruitment)\b/i.test(s)
  if(supply&&!/不(?:用|需|找|缺|愁|要).{0,6}(?:卖家|卖方|挂牌|供给)|\b(?:not|avoid|exclude|no need for) (?:the |more |new |any )?(?:first )?(?:sellers?|listings?|supply|vendors?)\b/i.test(s))return 'sellers'
  if(/\b(?:get|getting|got) (?:a |the |our |my )?(?:two.sided )?marketplace off the ground\b|\b(?:cold.start|chicken.and.egg|bootstrapp?ing)\b|冷启动|从零搭建|从零启动/i.test(s)&&
    !/买[家方]|出价|收购方|卖[家方]|审核|核实|验资|风控|\b(?:buyers?|sellers?|liquidity|diligence|verification|pricing|underwriting)\b/i.test(s))return 'launch'
  return ''
 }
 function read(s){
  const count=counted(s)
  // A founder retaining the business and selling future payments is not
  // seeking an M&A broker. Strip the negated sale only for asset detection.
  const asset=s.replace(/不(?:想|打算|会|准备|愿意|要)?(?:卖掉?|出售|转让)(?:我们?的|这家)?(?:公司|企业|网站|软件|生意)|\b(?:without |not (?:looking to )?|(?:don['’]t|do not) (?:want to )?)sell(?:ing)? (?:the |my |our )?(?:business|company|startup)\b/gi,' ')
  // Interpret the asset, what went wrong, and the level of proof separately.
  // A sentence may mention several parties or make the buyer implicit.
  const listing=/(?:上架|挂牌|挂出|挂上|出售|转让|买下|卖掉|收购|转手|在卖).{0,10}(?:网店|生意|公司|项目|网站|店铺|业务|企业)|(?:网店|生意|公司|项目|网站|店铺|业务|企业).{0,10}(?:挂出|挂牌|转手|在卖)/i.test(asset)
  const income=payment.test(s)||/订阅[费款]|会员(?:年费|月费)|分期款|合约回款|(?:将来|未来|每月|每年|明年|下季度|未到期).{0,10}(?:收款|应收|收的|回笼|收回)/.test(s)
  const shortfall=/(?:动用|可支配|调动|调得动|能拿出|付得了|出得起|花得起|调集|可用).{0,6}(?:资金|多少(?:钱)?|预算|现金|款项)|没(?:有)?(?:那么|这么|太|那样|足够|那么一大笔|这么一大笔)?(?:多|大笔)?钱|差钱|付不(?:出|起|了)|凑不齐|付得起|出不起|拿不出|资金(?:不够|不足|缺口)|钱(?:凑不齐|不够|不多|不够用)|无法付款|验资|资金证明|proof of funds|(?:can.t|cannot) afford/i.test(s)
  const ledgers=/账单|进账|流水|入账|广告(?:费|收入|收益|账户|分成)|营收|收款|实收|财务|销售额|利润|收支|收入|[Aa]d[Ss]ense|Stripe|MRR|revenue|earnings/i.test(s)
  const originals=ledgers&&/截图|凭证|原始|后台|真伪|原件|接入|真假|怎么看出|对[上账]|验证|查[账证]|核[对实验查]|造假|虚报|掺水|作假|有水分|对得上|对不上|证明|审计|(?:screenshot|source record|verif\w*|checked|reviewed|reconcil\w*|proof of (?:recurring |subscription )?(?:revenue|earnings|income|sales|MRR))/i.test(s)
  const ads=originals&&/广告|[Aa]d[Ss]ense|ad revenue/i.test(s)
  const rights=/版税|版权|著作权|片酬|收益权|royalt(?:ies|y)/i.test(s)
  const trading=monetise.test(asset)||/\b(?:up ?front|cash now|financ(?:ed|ing)|funded)\b/i.test(asset)||/卖|售出|转给|换钱|变成现金|折现|出让|贴现|变现|交易市场|换成|盘活|打折|提前.{0,4}(?:拿|收|取)|转售|marketplace/i.test(asset)
  const receivables=income&&trading&&!originals&&!rights&&!/(?:卖|收购|转让|买)(?:掉)?(?:一家|我的|这家)?(?:公司|网站|SaaS|软件|企业)|(?:核实|核对|夸大|虚报|造假|真假|审核|核验|验证|查账|有水分|尽调|实际赚)/i.test(asset)
  const buyer=receivables&&/(?:掏钱|出钱|付款|出资)(?:的|方)(?:那边|一方|角度|那方).{0,26}(?:当初|最初|当时|以前|之前)|(?:谁|哪[些家位个]|找|有没[有人]|资金方).{0,18}(?:出过钱|出过资|出资过|垫过款|垫付过|付过款|买下过|买过)|(?:出过钱|出过资|出资过|垫过款|垫付过|付过款)的(?:人|资金方|机构|买方)|\b(?:who|(?:what|which) (?:firms?|buyers?|funds?)|(?:firms?|buyers?|funds?) (?:that|who)) (?:has |have )?(?:actually |already |directly )?(?:bought|purchased|acquired|funded|paid for|advanced)\b/i.test(s)&&!/(?:没|未|不曾).{0,4}(?:出过钱|出过资|出资过|买过)|(?:怎么|如何|怎样|招募|招到|引入|找来|带来).{0,12}(?:出过钱|出过资|出资过|买过)/.test(s)
  const starting=startup(s),demandGap=demand(s)
  const platformCheck=originals&&/交易平台|撮合平台|买卖平台|交易市场|\b(?:acquisition |startup |business )?marketplace (?:founders?|operators?|executives?)\b/i.test(s)&&/原始|流水|账单|核对|查账|核验|验证|验证过|\b(?:raw|original|verif\w*|reconcile\w*|checked)\b/i.test(s)&&!/证券|股票|加密|数字货币|房产|二手车|电商|crypto|real estate|stock exchange/i.test(s)
  // Qualification of a marketplace buyer differs from finding a buyer,
  // fundraising, or a seller providing income records.
  const fundsCheck=shortfall&&/\bmarketplace\b|交易平台|撮合平台/i.test(s)&&/\b(?:acquirers?|buyers?)\b|买家|买方|收购方/i.test(s)&&
   /\b(?:show|ask\w*|check\w*|qualif\w*|verif\w*|screen\w*|request\w*)\b|核实|核对|查验|验资|验证|筛选/i.test(s)&&
   !/房产|二手车|电商|证券|加密|租房|招聘|\b(?:real estate|housing|rental|retail|vehicles?|cars?|e-?commerce|crypto|jobs?|hiring|bank loans?)\b/i.test(s)
  const business=sale.test(asset)||both.test(s)||listing||!!starting||demandGap||platformCheck||fundsCheck
  const intermediary=broker.test(s)||/经纪人|中介|中间人|撮合人/.test(s)&&business
  const scope=business||intermediary||receivables||(rights&&trading)||(rights&&/竞拍|拍卖/.test(s))
  const risk=/风控|逾期|欠款|回款率|违约|坏账|不良率|呆账|坏帐|underwrit|delinquen|default rate/i.test(s)
  const percentage=/(?:\d+(?:\.\d+)?\s*(?:%|％|percent)|百分之[零一二两三四五六七八九十百点\d.]+|基点|个百分点|千分之)/i.test(s)
  const comparison=/(?:降|压|降低|压低|提高|提升|增长|减少|下降|翻倍|缩短|拉升|前后|从.{0,10}到|低于|高于|控制在|以内|以下|以上|before and after|reduc|increas|improv|below|under )/i.test(s)
  const pricing=/底价|起拍价|保留价|定价权|reserve price|opening bid/i.test(s)
  const metric=(percentage||comparison)&&/成交率|转化率|坏账率|逾期率|违约率|回款率|平均耗时|成交周期|获客成本|成交额|成交量|交易额|增长率|获客费用|GMV|conversion rate/i.test(s)
  const constraint=s.match(/百分之([零一二两三四五六七八九十])(?=[以，。、\s]|$)|(\d+(?:\.\d+)?)\s*(?:%|％|percent)/i)
  const ceiling=constraint&&/低于|不到|以下|below|less than/i.test(s)?Number(constraint[2]??'零一二三四五六七八九十'.indexOf(constraint[1].replace('两','二'))):null
  const measure=/逾期率|delinquency rate/i.test(s)?'delinquency':/违约率|default rate/i.test(s)?'default':''
  const processor=originals&&/\bstripe\b/i.test(s)?'Stripe':''
  const rawBilling=!!processor&&/原始(?:支付|交易|收入|收款)?(?:记录|数据|流水)|(?:支付|交易|收款)流水|\b(?:raw|individual|original|underlying|transaction[- ]level)\b.{0,30}\b(?:payments?|transactions?|records?|charges?|ledger)\b/i.test(s)
  const billing=!!processor||/(?:账单|收款记录|支付记录|支付后台|订阅收入|月订阅|扣款记录|支付流水|billing records?|payment records?|recurring payments?)/i.test(s)&&
   /一[次笔]性|核[实查对验]|对[不上账一]|分开|重复|退[款订]|排除|虚报|混入|混在|查验|核算|verify|one.off|reconcile|separate|refund/i.test(s)
  const proof=metric?'metric':pricing&&/拍板|决定|敲定|亲自|负责定|定的|第一|本人|personally|first auction/i.test(s)?'price':ads?'ads':billing?'billing':''
  const dealFocus=intermediary||/(?:个人|本人|亲自)(?:的)?(?:完成|成交|经手|谈成|撮合|做成|主导)(?:过|了|的)?(?:买卖|交易|案例|记录|笔数|多少笔|过单)|(?:成交|撮合)(?:记录|笔数).{0,8}个人/.test(s)||count>0&&/(?:交易|撮合|并购|买卖|经手|成交|谈成|卖出|做过|broker|deals?|sales|transactions)/i.test(s)
  const tooSpecific=!!(dealFocus&&/(?:成交额|总金额|金额至少|交易额|美金|美元|人民币|[￥$]|[0-9一二两三四五六七八九十]+年内|每年|去年|今年|最近|不超过|少于|以内|以上且|过去|年均|年成交|审批|核验|审查|调查|核实|%|\b(?:annual|per year|last year|within|less than)\b)/i.test(s))
  let action=''
  if(risk&&metric)action='risk'
  else if(pricing&&rights)action='auction'
  else if(dealFocus||constraints(s)==='duration')action='deals'
  else if(billing)action='vet'
  else if(originals)action='vet'
  else if(shortfall)action='funds'
  else if(starting)action=starting
  else if(/(?:卖方|卖家|收入|营收|回款|流水|财报|财务|赚|账单|账本|数据|数字|利润|业绩|MRR).{0,14}(?:虚报|造假|瞎报|注水|美化|夸大|掺水|作假|真不真|水分|真假|靠谱吗|怎么查|不可信|查证|准不准|吹牛|真的假的|不对|对不上)|(?:辨别|分辨|查证|怀疑|不相信|核对|核实|查清|识别|查验|审核|验证|核验|分清|怎么查|判断).{0,12}(?:利润|营收|销售额|真实收入|账目|流水|卖方|卖家|回款|账本|账单|MRR)|财务尽调|虚报.{0,8}(?:收入|数据|利润|流水)|假(?:账|数据)|收入.{0,8}(?:真实吗|可信吗|靠不靠谱)|利润.{0,8}(?:虚高|真实性)|数字造假|(?:fake|inflated|verify|check|overstat\w*) (?:the |seller.s )?(?:numbers|mrr|revenue|profits)/i.test(s))action='vet'
  else if(/(?:买家|买方|对方|收购方|看的人|询价|问价|来问|出价|咨询).{0,30}(?:付不出|付不了|付得起|实力|出不起|资金|掏钱|没钱|真有钱|预算|买得起|没能力|买不起|没实力|支付能力|没能力|钱不够|拿不出|没那么多|白嫖|凑不齐|只是看看|光问|问问而已)|(?:验资|出资能力|资金实力|看热闹|无效询盘|资金到位|证明资金|支付能力|没钱的|没预算的|有钱的|真假买家|假买家|不靠谱的买家|购买力|proof of funds)|(?:筛|过滤|甄别|排除).{0,10}(?:买家|买方|询盘)|(?:buyers?|bidders?).{0,25}(?:can.t pay|can.t afford|waste time|wasting time|no money)/i.test(s))action='funds'
  else if(/(?:版税|版权|音乐|收益权).{0,20}(?:拍卖|竞拍|竞价)|(?:竞拍|拍卖).{0,10}(?:版税|版权)/.test(s))action='auction'
  else if(/(?:没|缺|不见|没有|找不到|等不到|很少|根本没|却没|不来).{0,9}(?:买家|接盘|买方|下单|人买|询价|收购方|肯买|人.{0,4}出价|人报价|人问|人接|人要)|(?:没人|没人愿意|没有人|没几个人|没有一个人|没人肯).{0,5}(?:接|买|要|下单|询价|问津|出价|报价)|(?:买家|收购方|买方).{0,9}(?:从哪|怎么来|招不到|怎么找|太少|没有|不来|去哪|哪里来|首批)|(?:从哪|哪儿找|去哪|第一批|首批|拉来|怎么拉|找来|最开始|第一个|第一波|吸引|冷启动).{0,15}(?:愿意买|买家|买方|收购方|出价的人|接盘)|(?:no|zero) (?:real |serious )?(?:buyers|bids|offers)/i.test(s))action='buyers'
  else if(buyer)action='buyer'
  else if(demandGap)action='buyers'
  else if(receivables&&/出价|报价|竞标|竞价|bids?|bidding/i.test(s))action='bids'
  else if(risk)action='risk'
  else if(receivables&&!/风险|拍卖|竞拍/i.test(s))action='tradable'
  const type=receivables?'receivables':rights?'rights':business&&!/证券|股票|加密|数字货币|crypto|stock exchange/i.test(s)?'business':''
  return {scope,count,action,type,tooSpecific,intermediary,proof,shortfall,ledgers,measure,ceiling,processor,rawBilling}
 }
 return {read,interpret,constraints}
})()
