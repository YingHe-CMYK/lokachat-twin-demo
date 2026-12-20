// Offline vocabulary for matching a business problem to a product capability.
// Each requirement needs a positive public description. The product text alone
// never establishes a particular person's responsibility or measured results.
const ScoutProblem=(()=>{
 const clean=s=>String(s||'').normalize('NFKC').replace(/[‐‑‒–—−]/g,'-').replace(/[’‘]/g,"'").replace(/[ \t]+/g,' ').trim()
 const negative=/\b(?:not|never|doesn't|don't|won't|cannot|can't|no longer|no need (?:to|for)|eliminat\w* the need for|unrelated to|unlike|except|excluding|without (?:any |a )?(?:tools?|support|features?) for)\b|不(?:提供|支持|再|含|包括|做|涉及|适用)|并非|未(?:实现|支持|提供)|尚无/i
 const aspirational=/\b(?:wish list|planning to|plans? to|looking for|coming soon|roadmap|would like to|we need|are you looking|seek(?:ing)? a|job opening|competitors? include|we used to|previously worked)\b|即将|计划(?:中|推出)|招聘/i
 const all=(...tests)=>text=>tests.every(re=>re instanceof RegExp?re.test(text):re(text))
 const either=(...tests)=>text=>tests.some(test=>test instanceof RegExp?test.test(text):test(text))
 const positive=(input,check)=>{
  const text=clean(input)
  // Keep a denial scoped to its clause. Adjacent sentences may concern
  // different products, so never join a symptom and an unrelated action.
  for(const clause of text.split(/(?:[\n。！？；;!?]|[.]\s+|\s+(?:but|whereas|rather than)\s+|但是|而是)/i)){
   const part=clause.trim()
   if(part&&!negative.test(part)&&!aspirational.test(part)&&check(part))return part
  }
  return ''
 }
 const maintenance=/\b(?:automati(?:on|c)|automat\w*|classif\w*|triag\w*|resolv\w*|deflect\w*|respond\w*|answers?|handl\w*|autopilot|chatbots?|virtual agents?|ai (?:agents?|assistants?)|copilots?|self[- ]service|\w+ service agents?)\b|自动|分流|处理|回复/i
 const subscriptions=/\b(?:subscriptions?|subscription[- ]based|recurring (?:billing|payments?|revenue)|subscribers?|renewals?|saas|involuntary churn|dunning)\b|订阅|会员续费|续费/i
 const failed=/\b(?:failed|declined|missed|rejected|unsuccessful) (?:recurring |subscription |card |credit card )?(?:payments?|charges?|renewals?|transactions?)\b|\b(?:payments?|charges?|cards?|renewals?) (?:(?:are |get |keep |keeps |got |were |is |was |being )+)?(?:fail\w*|declin\w*)\b|扣款失败|支付失败|扣费失败|续费失败|(?:没|不)(?:能|再|了)?扣到款|自动续费.{0,5}(?:失败|扣不成)/i
 const restaurant=/\b(?:restaurants?|diners?|hospitality|dining|takeout|takeaway|food delivery|catering|pizzerias?)\b|饭店|餐厅|餐馆|餐饮|外卖|订座/i
 const hospital=/\b(?:hospitals?|health systems?|emergency departments?|emergency rooms?)\b|医院|急诊/i
 const clinic=/\b(?:medical practices?|clinics?|outpatient|physicians?' offices?)\b|诊所|门诊/i
 const health=/\b(?:patients?|medical|healthcare|clinics?|hospitals?|health systems?|doctors?|physicians?|outpatient)\b|病人|医疗|医院|诊所|患者/i
 const shop=/\b(?:retail\w*|e-?commerce|shopify|online (?:stores?|shops?)|merchants?|consumer brands?|direct.to.consumer|d2c)\b|网店|网购|电商|零售|独立站/i
 const support=/\b(?:customer (?:support|service|care|inquiries|queries|requests)|support (?:requests|tickets?|team|agents?|backlog|inbox|queue|questions?)|help ?desk|service desk|tickets? (?:backlog|queue)|shopify tickets?)\b|客服|工单|客户咨询|客户服务/i
 const invoicing=/\b(?:invoices?|accounts payable|bills?|supplier invoices?)\b|发票|应付账款|供应商账单|进项票/i
 const wait=/\b(?:wait(?:ing)? (?:times?|lines?|lists?|rooms?)|long waits?|waitlists?|queu\w+|wait(?:ing)? (?:too long|hours|for hours|forever|a long time)|time to (?:care|treatment|appointment))\b|排队|等候|候诊|等太久|等很久/i
 const noShow=/\b(?:no[- ]?shows?|missed (?:appointments?|bookings?|reservations?)|last.minute cancellations?|(?:do not|don't|never|didn't|did not|aren't) (?:turn|show|showing) up|empty (?:tables?|slots?|seats?)|unfilled slots?|no one shows up)\b|爽约|放鸽子|空桌|空台|预约.{0,6}没来|约了.{0,5}不来/i
 const cart=/\b(?:abandon\w*.{0,16}(?:checkouts?|carts?|baskets?)|(?:carts?|baskets?|checkouts?).{0,26}(?:abandon\w*|drop[ -]?off|left behind|without paying)|(?:add\w*|put).{0,22}(?:basket|cart).{0,36}(?:never|don't|without|leave|no one|few))\b|弃购|弃单|(?:加购|购物车).{0,10}(?:没|不|很少|没人|未).{0,4}(?:结账|结算|付款|买|下单)|结账流失/i
 const cancellation=/\b(?:voluntary churn|subscription cancellations?|cancellation (?:flows?|surveys?|retention|prevention)|cancel (?:my|their|the) subscriptions?|cancel flows?|save offers?)\b|主动退订|主动取消订阅|退订挽留|取消订阅/i
 const supplier=/\b(?:sellers?|suppliers?|service providers?|vendors?|hosts?|listings?|supply[- ]side)\b|卖家|卖方|供应商|供给端|商户|房东|挂牌/i
 const marketplace=/\b(?:marketplaces?|two[- ]sided (?:platforms?|markets?))\b|交易平台|双边平台|撮合平台|交易市场/i
 const dispatch=/\b(?:takeout|takeaway|delivery orders?|food delivery|online ordering|online orders?|third.party orders?|delivery platforms?)\b|外卖|配送订单/i
 const onboarding=/\b(?:customer onboarding|user onboarding|client onboarding|product onboarding|activation flows?|product tours?|in.app guidance|guided onboarding|user activation|onboarding.{0,38}(?:users?|customers?|clients?|products?)|(?:users?|customers?|clients?|products?).{0,38}onboard\w*)\b|客户入驻|新用户引导|用户激活|客户入门/i
 const entry=/\b(?:data entry|keying|manually|manual|typing|copying|retype|retyping|key in|enter\w*|extract\w*|captur\w*|digitiz\w*|scann?\w*|ocr|pars(?:e|ing)|processing|read\w*|importing)\b|录入|手填|手输|填写|手工|人工|抄写|抄到|扫描|识别|提取|输入/i
 const inventory=/\b(?:stockouts?|stock[- ]outs?|overstock\w*|out of stock|excess stock|unsold stock|dead stock|run(?:ning)? out of stock|inventory (?:shortages?|forecasting|planning|optimization)|demand forecast\w*|inventory replenishment)\b|缺货|断货|库存积压|补货|库存预测|销量预测|滞销库存/i
 const receivables=/\b(?:late payments?|unpaid invoices?|overdue (?:invoices?|bills?|payments?)|past[- ]due (?:invoices?|accounts?)|chasing (?:invoices?|payments?)|collections? (?:on|for) invoices?|invoice collection|accounts receivable)\b|应收账款|逾期账款|催收货款|客户拖欠|发票催款|催回款|追讨货款/i
 const supportPain=/\b(?:repetitive|repeated|overwhelmed|swamped|drowning|flood\w*|volume|pressure|queue|deflect\w*|backlog|overload\w*|slow|long|response times?|same questions?|too (?:many|slow)|taking (?:too )?long|can't keep up|cut|reduce|fewer|faster|scale|24\/7|24 hours?)\b|重复|压力|忙不过来|太慢|来不及|太多|减轻|降低|人手不足|爆了|积压|回复不完/i
 const tasks=[]
 const add=(label,terms,ask,request,proof,domain='')=>tasks.push({label,terms:terms.split(' '),ask,request,proof,domain})
 add('Failed payment recovery','failed payments recovery retries dunning','How did you recover failed charges without repeatedly billing the same customer?',
  either(/\binvoluntary churn\b|\bdunning\b|被动流失|非自愿流失|扣款重试/i,failed),
  either(/\bdunning\b|(?:recover\w*|reduc\w*|prevent\w*|avoid\w*|stop\w*) .{0,24}involuntary churn|\bfailed (?:subscription )?payment recovery\b|自动催缴|失败扣款重试/i,all(failed,/\b(?:retr(?:y|ies|ying)|recover\w*|rescue\w*|recharg\w*|reprocess\w*|fix\w*)\b|重试|挽回|追回/i)))
 add('Subscription refunds','subscription refunds billing automation','How do you handle refund requests without accidentally renewing a cancelled subscription?',
  all(subscriptions,/\brefund\w*\b|退款/i),all(/\brefund\w*\b|退款/i,/\b(?:manag\w*|automat\w*|process\w*|issue\w*|handl\w*|reduc\w*|resolv\w*|refund automation|refund management)\b|管理|处理|自动/i),'subscriptions')
 add('Subscription cancellation prevention','subscription retention cancellation flows','What did you change when subscribers tried to cancel, and how did you check whether it helped?',
  text=>cancellation.test(text)&&!/refund|退款/i.test(text),either(/\b(?:cancel(?:lation)? (?:flows?|surveys?|prevention)|save offers?)\b/i,all(cancellation,/\b(?:retention|retain\w*|reduc\w*|prevent\w*|save|stop\w*|avoid\w*)\b|挽留|挽回/i)),'subscriptions')
 add('Marketplace supplier acquisition','marketplace recruiting first suppliers sellers','How did you get the first providers to join before they could count on steady demand?',
  all(either(marketplace,/供给端|\bsupply[- ]side\b/i),supplier,/\b(?:recruit\w*|attract\w*|sign up|onboard\w*|first|need more|too few|no one|lack|shortage)\b|招不|招募|第一批|供给端?不足|缺少供给端|供给不足|没人|找不到|缺卖家/i),
  /\b(?:recruit\w*|attract\w*|onboard\w*|brought in|signed up|convinced|acqui(?:re|red)) (?:the |our |their |first |initial |new |[\d,]+ ){0,5}(?:sellers?|suppliers?|service providers?|vendors?|hosts?)\b|\b(?:seller|supplier|vendor) (?:onboarding|acquisition|recruitment)\b|(?:引入|招募|说服).{0,8}(?:卖家|供应商|商户)/i,'marketplace')
 add('Marketplace buyer acquisition','marketplace reaching buyers demand','How did you reach buyers who were ready to place an order?',
  all(marketplace,/\b(?:first|early|initial|too few|attract\w*|bring in|no|more|lack of) (?:paying |committed |serious |new )?(?:buyers?|acquirers?)\b|(?:第一批|首批|招募|引入|没有|缺少|找不到|缺)(?:真实)?买(?:家|方)|买家太少/i),
  /\b(?:reach(?:es|ed|ing)?|attract\w*|recruit\w*|onboard\w*|found|landed|acquir\w*|brought in|signed up|secured) (?:the |our |their )?(?:first |early |new |initial |paying |qualified |more |[\d,]+ |[a-z]+est |and ){0,5}(?:buyers?|acquirers?)(?! personas?)\b|\bconnect\w* (?:providers|merchants|suppliers|sellers) (?:to|with) new customers\b|(?:吸引|招募|引入|找到|带来)(?:了)?(?:第一批|首批|新)?买(?:家|方)/i,'marketplace')
 add('Marketplace seller listings','marketplace listing inventory sellers','What made it easier for a new seller to publish their first listing?',
  all(marketplace,/\b(?:sellers? list|list(?:ing)? (?:their |my |our )?(?:inventory|items|products|goods))\b|卖家.{0,6}上架/i),
  /\b(?:list(?:ing)? (?:their |your |the )?(?:inventory|products?|goods|items?)|(?:formatt?ing|creat\w*|publish\w*|automat\w*) .{0,28}\blistings?|listings? formatted)\b|发布商品|上架商品/i,'marketplace')
 add('Marketplace matching','marketplace matching buyers sellers','How did you decide which participants to match?',
  all(marketplace,/\bmarketplace matching\b|\bmatch(?:ing)? (?:buyers? (?:and|with|to) sellers?|sellers? (?:with|and|to) buyers?)\b|(?:匹配|撮合)买卖双方/i),
  /\bmatch(?:ing|es)? (?:buyers?|customers?|consumers?|them|(?:local )?retailers?) (?:to|with) .{0,35}\b(?:sellers?|providers?|brands?|suppliers?|products?|advisors?)\b|\b(?:marketplace|platform) (?:to )?match(?:ing|es)? [a-z]+ (?:with|and) [a-z]+\b|(?:撮合|匹配)买卖双方/i,'marketplace')
 add('Marketplace inquiry conversion','marketplace inquiries offers closed deals transactions','What helped turn more inquiries into completed transactions?',
  all(marketplace,/\b(?:inquir(?:y|ies)|offers?|leads?)\b.{0,50}\b(?:deals?|sales|transactions?|clos\w*|convert\w*)\b|(?:咨询|询盘|出价).{0,15}(?:成交|转化|下单)/i),
  /\b(?:turn\w*|convert\w*|mov\w*)\b.{0,24}\b(?:inquir(?:y|ies)|offers?|leads?)\b.{0,24}\b(?:into|to) (?:closed |completed |paying )?(?:deals?|sales|transactions?|orders?)\b|(?:询盘|咨询|意向).{0,10}(?:转成|转化为|转为).{0,6}(?:订单|成交)/i,'marketplace')
 add('Restaurant reservations','restaurant table reservations booking waitlist','How did you fill empty tables while keeping wait times predictable for walk-ins?',
  all(restaurant,either(noShow,wait,/\b(?:table (?:bookings?|turnover)|reservations?|underbooked)\b|订座|预订餐位|翻台/i)),
  either(/\b(?:table management|restaurant reservations?|table booking|table turnover|book tables?|seating management|waitlists?|restaurant bookings?)\b|订座|餐位管理/i,all(/\breservations?\b/i,/\b(?:handle\w*|take\w*|manage\w*|accept\w*|book\w*|cancel\w*|reservations? platform)\b/i)),'restaurants')
 add('Patient wait times','patient queues waiting times scheduling','Where did patients wait longest, and what change shortened the wait?',
  all(health,wait),either(/\b(?:patient (?:flow|queues?|throughput)|virtual (?:queuing|queues?)|queue management|waitlist management)\b|分诊排队|候诊管理/i,all(wait,/\b(?:manage\w*|reduc\w*|cut|shorten\w*|triage|eliminat\w*|track\w*|faster)\b|管理|缩短|减少/i)),'healthcare')
 add('Missed appointments','patient appointment reminders no-shows','Which reminder or rescheduling flow helped patients keep their appointments?',
  all(health,noShow),either(/\b(?:appointment reminders?|patient reminders?|appointment confirmation|no.show prevention)\b|预约提醒/i,all(noShow,/\b(?:prevent\w*|avoid\w*|reduc\w*|cut|eliminat\w*|predict\w*)\b|减少|防止/i)),'healthcare')
 add('Delivery order accuracy','restaurant delivery order errors POS integration','How do you catch missing items and changes before an order leaves the kitchen?',
  all(dispatch,/\b(?:wrong|miss\w*|error\w*|mistakes?|accuracy|incorrect|lost|inaccurate|mix.ups?|incomplete|dropped|forget\w*)\b|出错|错漏|漏单|错单|少送|漏掉|送错|漏菜|漏餐/i),
  all(/\b(?:orders?|items?)\b|订单/i,/\b(?:errors?|accuracy|mistakes?|incorrect|missing|lost|verification|verify|quality control|check\w*|double.entry)\b|差错|核对|错误/i),'food delivery')
 add('Customer onboarding','customer onboarding activation product adoption','Where did new customers get stuck, and what got them to their first successful use?',
  either(onboarding,all(/\b(?:onboarding|signup|sign.up|registration|activation|first use|signing up|getting started)\b|入驻|注册|首次使用|激活/i,/\b(?:drop\w*|abandon\w*|user\w*|customer\w*|slow|friction|stuck|leav\w*|quit|never|convert\w*|confus\w*|churn|lose|losing)\b|卡住|流失|掉单|放弃|不再|转化|用户/i)),
  onboarding)
 add('Invoice data capture','invoice processing data extraction accounts payable','How do you catch incorrect amounts and duplicate invoices before posting them?',
  text=>invoicing.test(text)&&entry.test(receivables.test(text)?text.replace(/\bmanual(?:ly)?\b|人工|手工/gi,' '):text),either(/\b(?:invoice (?:processing|capture|ocr|recognition|extraction|parsing|automation)|(?:extract|capture|parse|read|scan)\w*.{0,45}invoices?|accounts payable automation)\b|发票识别|提取发票|发票录入/i,all(invoicing,/\b(?:data extraction|data capture|automated data entry|ocr)\b/i)))
 add('Receipt data capture','receipt scanning expense extraction OCR','What happens when a receipt is hard to read or includes multiple tax rates?',
  all(/\breceipts?\b|收据|小票|票据/i,entry),all(/\breceipts?\b|收据|小票|票据/i,/\b(?:ocr|recognition|scan\w*|extract\w*|pars\w*|captur\w*|digitiz\w*|automatic expense entry)\b|提取|扫描|识别/i))
 add('Customer support automation','customer support automation ticket resolution','Which requests did you automate first, and how did you decide when to involve a person?',
  all(support,either(maintenance,supportPain)),all(support,maintenance))
 add('Product returns','ecommerce returns management exchanges reverse logistics','How do you decide whether to offer an exchange, a refund or a return?',
  either(/\b(?:reverse logistics|return labels?|return requests?|product returns?|returns? management|returns? portal|return authorizations?|return rates?)\b|退货|退换货|退换商品|售后退换/i,all(shop,/\breturns\b/i)),
  /\b(?:reverse logistics|returns? (?:management|portal|labels?|processing|automation|requests?|authorization|and exchanges?|& exchanges?)|(?:manage|process|automate|handle|streamline|simplify|reduce)\w* (?:product |customer |e-?commerce |online |merchandise )?returns|product returns?)\b|退货管理|退换货/i)
 add('Abandoned cart recovery','abandoned cart recovery checkout conversion','How did you recover abandoned carts without discounting every order?',
  text=>cart.test(text),either(/\b(?:cart recovery|recover\w* abandoned (?:checkouts?|carts?|baskets?)|abandoned cart (?:recovery|reminders?))\b/i,all(cart,/\b(?:recover\w*|conver\w*|win.back|remind\w*|retarget\w*|reduc\w*|automat\w*)\b/i)))
 add('Inventory planning','inventory demand forecasting replenishment stockouts','How did you balance the cost of excess inventory against running out of stock?',
  text=>inventory.test(text),either(/\b(?:inventory (?:planning|optimization|forecast\w*|replenishment)|demand (?:planning|forecast\w*)|replenishment planning)\b|补货计划|库存优化/i,all(inventory,/\b(?:predict\w*|prevent\w*|eliminat\w*|reduc\w*|avoid\w*)\b/i)))
 add('Invoice collections','accounts receivable automation overdue invoice collection','What did you change to get overdue invoices paid sooner?',
  text=>receivables.test(text),either(/\b(?:invoice collections?|invoice (?:reminders?|follow.ups?)|accounts receivable automation)\b/i,all(receivables,/\b(?:automat\w*|collect\w*|recover\w*|chase|chasing|remind\w*|follow.up)\b/i)))
 // Build a search from the requested operation and independently testable
 // qualifications. A tool name or an industry never establishes the action.
 const operations=[],requirements=[]
 const operation=(label,words,ask,request,proof)=>operations.push({label,terms:words.split(' '),ask,request,proof})
 const requireIf=(label,words,request,proof=request)=>requirements.push({label,terms:words.split(' '),request,proof})
 const automation=/\b(?:automate\w*|automati\w*|autonomous\w*|powered by ai|ai[- ]powered)\b|自动|智能化/i
 const soc=/\bSOC[- ]?(?:2|II)\b|服务组织控制二型/i
 const audit=/\b(?:audit\w*|compliance|iso[- ]?27001)\b|审计|合规/i
 const collecting=/\b(?:evidence (?:collection|gathering|retrieval)|(?:collect|gather|pull|capture|retrieve|fetch|source|sync)\w* (?:[\w-]+ ){0,5}evidence)\b|(?:收集|采集|获取|归集).{0,8}(?:证据|凭证|审计材料)|证据收集/i
 operation('Audit evidence collection','audit compliance evidence collection','How do you collect evidence that an auditor can trace back to the original source?',
  all(either(audit,soc),collecting),collecting)
 requireIf('SOC 2','SOC 2 compliance',soc)
 requireIf('ISO 27001','ISO 27001 compliance',/\bISO[- ]?27001\b/i)
 requireIf('Automated evidence collection','automated evidence collection',all(collecting,automation),all(collecting,automation,s=>!/\bmanual(?:ly)? (?:collect\w*|evidence)|\bevidence (?:is |must be )?(?:collected )?manually|手工收集|人工采集/i.test(s)))
 const sellerOfRecord=/\b(?:merchant|seller) of record\b|\bMoR\b|名义商户|记录商户|法定销售商|登记商家/i
 const digitalGoods=/\b(?:software|SaaS|digital (?:products?|goods?)|apps?)\b|软件|数字产品|应用程序/i
 const taxes=/\b(?:VAT|sales tax(?:es)?|indirect tax(?:es)?|GST)\b|增值税|销售税|消费税/i
 operation('Merchant of record','merchant of record payments','Which seller obligations do you take on in each country?',s=>sellerOfRecord.test(s),
  all(sellerOfRecord,/\b(?:act\w* as|serv\w* as|is|are|become|our|your|global|full[- ]service|platform|solution|provider|service|we|payments?)\b|担任|作为|提供|负责/i,s=>!/\b(?:how to|comparison|compare|consultancy|consulting|alternatives? to|instead of|choosing)\b/i.test(s)))
 requireIf('Software sales','software digital products',all(sellerOfRecord,digitalGoods),digitalGoods)
 requireIf('Sales tax handling','tax VAT remittance',taxes,
  all(taxes,/\b(?:handl\w*|manag\w*|remit\w*|collect\w*|fil(?:e|es|ing)|pay(?:s|ing)?|calculat\w*|compliance|automati\w*|take care of|responsib\w*)\b|代缴|代收|承担|处理|负责|申报|缴纳/i))
 const plans=/\b(?:blueprints?|floor ?plans?|drawings?|architectural plans?|building plans?|construction plans?|plans? (?:files?|sets?)|(?:from|on|analyzes?|reads?|upload) (?:your |the )?(?:PDF )?plans?)\b|施工图|建筑图|图纸|平面图/i
 const takeoff=/\b(?:(?:quantity|construction|material|digital|automated|ai) take[- ]?offs?|quantity surveying|quantity extraction)\b|工程量提取|算量|工程量统计|工程量计算/i
 const counts=/\b(?:count(?:s|ed|ing)? (?:the |all |of |[\w-]+ ){0,4}(?:doors?|windows?|openings?|fixtures?|symbols?|objects?|items?|components?|elements?|devices?)|(?:object|symbol|item|door|window|fixture|opening) count\w*|auto[- ]?count\w*)\b|(?:清点|计数|数清|统计|数出).{0,8}(?:门|窗|构件|符号|图元)|(?:门窗|构件|符号|图元).{0,4}(?:计数|统计|数量)/i
 operation('Construction takeoffs','construction plans quantity takeoff','Which quantities can you extract from a drawing, and what still needs review?',
  either(takeoff,all(plans,counts)),either(takeoff,all(plans,counts),/\btake[- ]?offs? (?:software|solutions?|platform|tools?|from plans)\b/i))
 requireIf('Construction drawings','blueprints construction drawings',plans,plans)
 requireIf('Plan symbol counts','symbol counts openings',all(plans,counts),counts)
 requireIf('Automated takeoffs','automated AI takeoff',all(automation,either(takeoff,all(plans,counts))),all(either(automation,/\bAI\b/),either(takeoff,counts,/\btake[- ]?offs?\b/i)))
 const exchanges=/\b(?:exchanges?|exchanging|swap\w*)\b|换货|换尺码|换个尺码/i
 const size=/\b(?:sizes?|colou?rs?|variants?|different fit)\b|尺码|尺寸|颜色|款式/i
 const self=/\b(?:self[- ]serv\w*|customer[- ]initiated|(?:shoppers?|customers?) (?:can |to )?(?:start|initiate|request|exchange|swap)|on their own|without (?:contacting |asking )?(?:customer )?support)\b|自助|自行|自己换/i
 operation('Merchandise exchanges','product exchanges returns','How can a customer exchange an item without going through support?',
  all(exchanges,either(shop,size,self)),all(exchanges,either(size,self,/\b(?:returns?|shoppers?|merchandise|items?|exchange portal)\b|退换货|商品/i)))
 requireIf('Variant exchanges','exchange sizes variants',all(exchanges,size),all(exchanges,size))
 requireIf('Customer self-service','self service portal',all(exchanges,self),all(exchanges,self))
 const questionnaire=/\b(?:security|vendor|risk|compliance|infosec|information security|due diligence) (?:review |assessment )?questionnaires?\b|安全问卷|安全调查表|供应商问卷|合规问卷/i
 const response=/\b(?:answer\w*|responses?|fill\w*|complet\w*|draft\w*|auto[- ]?fill\w*|respond\w*)\b|填写|作答|答复|回答|生成答案|回复/i
 const prior=/\b(?:previous(?:ly)?|existing|past|prior|historical|already|knowledge base|knowledge library|internal (?:docs?|documents?|policies)|answer library|saved answers?|pre[- ]approved)\b|现有|已有|过去|历史|之前|知识库|已写|原有/i
 operation('Questionnaire responses','security questionnaires automated answers','How do you check that a proposed answer still matches the current policy?',
  all(questionnaire,response),all(questionnaire,response))
 requireIf('Responses from prior materials','previous answers documentation',all(questionnaire,prior),
  all(prior,/\b(?:us(?:e|es|ing)|draw\w*|learn\w*|train\w*|referenc\w*|based on|from|reus\w*|ground\w*|leverag\w*|search\w*|sourc\w*|pull\w*|import\w*|generat\w*)\b|复用|引用|参考|根据|基于|导入|读取/i,/\b(?:answers?|responses?|policies|questionnaires?|docs?|documents?|documentation|knowledge base|materials?)\b|知识库|文档|答案|回答|问卷/i))
 const veterinary=/\b(?:veterinar\w*|vet clinics?|animal hospitals?|vets?)\b|兽医|宠物医院|动物医院/i
 const notes=/\b(?:clinical (?:notes?|records?|documentation)|medical (?:notes?|records?)|visit notes?|SOAP(?: notes?)?|(?:AI |medical |veterinary )scribes?|patient charts?|charting)\b|病历|诊疗记录|就诊记录|医疗记录/i
 const speech=/\b(?:record\w* (?:the |veterinary |clinical |patient |vet ){0,3}(?:visits?|consultations?|conversations?|appointments?)|consultation recordings?|recordings?|dictat\w*|transcrib\w*|spoken|listens? to|audio|voice|conversations?|ambient)\b|录音|对话|口述|语音|问诊音频/i
 operation('Clinical note generation','clinical notes medical documentation scribe','What does the clinician review before saving the generated note?',
  all(notes,either(veterinary,speech)),either(/\b(?:medical|AI|veterinary|ambient) scribes?\b/i,all(notes,/\b(?:generat\w*|creat\w*|writ\w*|draft\w*|produc\w*|automat\w*|turn\w*|convert\w*|transcrib\w*)\b|自动|生成|转成|整理|写成/i)))
 requireIf('Veterinary care','veterinary animal health',veterinary)
 requireIf('Consultation audio input','recorded consultations dictation audio',all(notes,speech),all(speech,either(notes,/\b(?:visits?|consultations?|patients?|dictation|appointments?|examinations?)\b|问诊|看诊|诊疗/i)))
 const postgres=/\bpostgres(?:ql)?\b|\bpg\b/i
 const branching=/\b(?:branch(?:es|ing)?|isolated (?:databases?|environments?)|separate databases?|database (?:clones?|copies))\b|数据库分支|独立数据库|单独分支|分支库/i
 const preview=/\b(?:preview (?:deployments?|apps?|branches?|databases?|urls?|environments?)|(?:each|every|per|for) previews?|pull requests?|PRs|review apps?)\b|预览环境|预览部署|拉取请求|合并请求/i
 operation('Database branching','database branching isolated databases','How does each branch stay isolated from production?',
  all(branching,either(postgres,/数据库|\bdatabases?\b/i)),all(branching,either(postgres,/数据库|\bdatabases?\b/i)))
 requireIf('PostgreSQL','PostgreSQL Postgres',postgres)
 requireIf('Preview environments','preview deployments pull requests',all(branching,preview),all(preview,either(branching,/数据库|\bdatabases?\b/i)))
 const tickets=/\b(?:support tickets?|tickets?|trackable issues?|support requests?)\b|工单|可追踪问题/i
 const ticketOutput=all(tickets,s=>!/\b(?:existing tickets?|ticket notifications?|ticket alerts?|ticket status (?:updates?|changes?))\b|已有工单|工单通知/i.test(s))
 const createTickets=/\b(?:create\w*|creat(?:ing|ion)|convert\w*|turn\w*|open\w*|log\w*|captur\w*|generat\w*|rais\w*|file\w*|mak(?:e|ing))\b|创建|生成|转工单|变成|转成|建单|新建/i
 const conversations=/\b(?:threads?|chats?|conversations?|messages?|DMs?|channels?)\b|频道|会话|聊天|消息|对话/i
 operation('Conversation to ticket','conversation messages create support tickets','Which replies stay part of a single support ticket?',
  all(tickets,createTickets,either(conversations,/\b(?:Slack|Teams|WhatsApp)\b/i)),
  all(ticketOutput,createTickets,either(conversations,/\b(?:Slack|Teams|WhatsApp)\b/i),s=>!/\b(?:notify|notifications?|send\w*|alert\w*)\b.{0,35}\b(?:when|once|about|for)\b.{0,35}\btickets?\b|\btickets? (?:are |is )?created\b.{0,18}\b(?:send|notify)|新建工单后|工单通知/i.test(s)))
 for(const app of ['Slack','WhatsApp','Microsoft Teams']){
  const platform=new RegExp('\\b'+app+'\\b','i')
  requireIf(app+' ticket intake',app+' ticket creation',all(tickets,createTickets,platform),all(platform,ticketOutput,createTickets))
 }
 const flags=/\b(?:feature (?:flags?|flagg?ing|toggles?|gating)|release toggles?)\b|功能开关|特性开关|功能标记/i
 const tests=/\b(?:a\s*[/.-]\s*b (?:tests?|testing|experiments?)|split[- ]test\w*|online controlled experiments?)\b|分流实验|AB测试|A\/B\s*测试|对照实验/i
 const open=/\b(?:open[- ]source|(?:Apache|MIT|BSD) licen[cs]e)\b|开源/i
 const selfHosted=/\b(?:self[- ]host\w*|on[- ]prem(?:ises?|ise)?|(?:own|your|private|local) (?:servers?|infrastructure|cloud|deployment)|host (?:it |the platform )?yourself|deploy locally)\b|私有部署|自行部署|自托管|本地部署|自己的服务器/i
 operation('Feature flags','feature flags toggles','How can a team roll back a feature without another release?',s=>flags.test(s),flags)
 operation('A/B testing','A B testing experimentation','How do you keep experiment groups separate?',s=>tests.test(s),tests)
 requireIf('Open source','open source',open,all(open,s=>!/\bopen[- ]source (?:sdk|client|plugin|extension|integration)\b/i.test(s)))
 requireIf('Self-hosting','self hosted on premises',selfHosted,all(selfHosted,s=>!/\b(?:cloud[- ]only|self[- ]host\w* (?:unavailable|unsupported))\b/i.test(s)))
 operation('Electronic signatures','electronic signatures eSignature documents','What evidence does each signer receive after signing?',
  s=>/\b(?:e[- ]?sign\w*|electronic signatures?|sign\w* (?:contracts?|documents?) (?:online|electronically))\b|电子签名|电子签约|在线签署/i.test(s),
  /\b(?:e[- ]?sign\w*|electronic signatures?|sign\w* (?:contracts?|documents?) (?:online|electronically))\b|电子签名|电子签约|在线签署/i)
 operation('Payslip generation','payroll payslips pay stubs','How are corrected pay statements distributed?',
  s=>/\b(?:pay ?slips?|pay ?stubs?)\b|工资单|工资条/i.test(s),all(/\b(?:pay ?slips?|pay ?stubs?)\b|工资单|工资条/i,/\b(?:creat\w*|generat\w*|issu\w*|send\w*|distribut\w*|deliver\w*)\b|发放|自动|生成/i))
 operation('Shift scheduling','employee shift scheduling workforce','How do managers handle a last-minute shift change?',
  s=>/\b(?:(?:shift|staff|workforce|employee) schedul\w*|schedul\w* shifts?|shift planning)\b|排班|轮班管理/i.test(s),
  /\b(?:(?:shift|staff|workforce|employee) schedul\w*|schedul\w* shifts?|shift planning)\b|排班|轮班管理/i)
 operation('Meeting summaries','meeting summaries notes action items','How can participants verify the summary against the original conversation?',
  s=>/\b(?:meeting (?:summar\w*|minutes|recaps?)|summari[sz]\w* (?:[\w-]+ ){0,3}meetings?)\b|会议纪要|会议总结|会议摘要/i.test(s),
  /\b(?:meeting (?:summar\w*|minutes|recaps?)|summari[sz]\w* (?:[\w-]+ ){0,3}meetings?)\b|会议纪要|会议总结|会议摘要/i)
 // The input, transformation and destination often distinguish otherwise
 // similar tools (e.g. archiving pictures vs. posting an expense).
 const food=/\b(?:food|groceries|meals?|bread|baked goods|baker(?:y|ies)|supermarkets?|restaurants?|cafes?)\b|面包|食品|食物|餐食|糕点|生鲜|熟食|餐厅/i
 const surplus=/\b(?:surplus|unsold|leftover|excess|end[- ]of[- ]day|near[- ]expiry|spare)\b|余货|剩余|剩下|临期|卖不完|卖不掉|多余/i
 const discount=/\b(?:discount\w*|reduced prices?|lower prices?|half price|fraction of (?:the |its )?(?:retail |original |regular )?price|markdowns?|\d+\s*% off)\b|打折|折扣|低价|降价|优惠价/i
 const nearby=/\b(?:nearby|local|neighbou?rhood|in (?:the|your|their) area|near (?:you|them)|around (?:you|them))\b|周边|附近|本地|同城/i
 operation('Surplus food sales','sell surplus unsold food','How do stores sell unsold food before closing?',
  all(food,surplus,either(discount,/卖|出售|\b(?:sell\w*|sale|buy\w*|purchase\w*|resale)\b/i)),
  all(food,surplus,/卖|出售|售卖|购买|\b(?:sell\w*|sold|sale|buy\w*|purchas\w*|resale|marketplace|order\w*|reserv\w*)\b/i))
 requireIf('Reduced prices','discount reduced prices',all(food,surplus,discount),discount)
 requireIf('Local customers','nearby local consumers',all(food,surplus,nearby),all(nearby,either(food,/\b(?:customers?|consumers?|shops?|stores?|businesses?|people|shoppers?|users?)\b|顾客|商家|门店|消费者/i)))
 const audioRecording=/\b(?:records?|recordings?|recorded|recorders?|captures? (?:remote |the )?audio)\b|录制|录音|录播/i
 const recording=either(audioRecording,/\bpodcast\w*\b|播客/i)
 const remote=/\b(?:remotely|remote|online|from anywhere|different locations?|over the internet|browser[- ]based)\b|远程|线上|在线|异地/i
 const tracks=/\b(?:separate|distinct|dedicated|isolated|individual|independent|own|discrete|per[- ](?:speaker|person|participant|guest)) (?:[\w-]+ ){0,5}(?:tracks?|files?|channels?)\b|\b(?:track|file) (?:for|per) (?:each |every )?(?:person|speaker|participant|guest|host)\b|单独.{0,5}(?:轨|文件)|独立.{0,5}(?:轨|文件)|分轨|一人一轨/i
 const participants=/\b(?:speakers?|guests?|participants?|presenters?|hosts?|each person|every person|per person|co[- ]?hosts?)\b|每人|每位|嘉宾|参与者|每个说话人|一人一轨/i
 operation('Multitrack recording','multitrack recording audio participants','Can the host export each participant’s original audio separately?',
  all(recording,either(tracks,/\bmulti[- ]track\b/i)),
  all(either(tracks,/\bmulti[- ]track\b/i),either(recording,/\baudio\b|音频/i),s=>!/\b(?:labels?|transcripts?) only\b|仅标记/i.test(s)))
 requireIf('Remote recording','remote recording interviews',all(recording,remote,tracks),all(audioRecording,remote))
 requireIf('Separate speaker tracks','individual audio tracks per participant',all(tracks,participants),
  all(tracks,participants,s=>!/\b(?:separate|independent|individual) (?:transcript|caption|subtitle|text) files?\b|分开字幕/i.test(s)))
 const receipt=/\breceipts?\b|收据|小票/i
 const photo=/\b(?:photos?|photograph\w*|images?|pictures?|snap\w*|camera)\b|拍照|拍个?照|拍摄|照片|图片|拍下/i
 const amount=/\b(?:amounts?|total(?:s| cost)?|price paid|amount paid|sum paid)\b|金额|总价|价款|消费额|合计/i
 const expenses=/\b(?:expenses?|expense reports?|expense entries|reimbursements?|spending records?)\b|报销|费用|记账|记帐|开销/i
 const readData=/\b(?:reads?|reading|ocr|extract\w*|identif\w*|recogni[zs]\w*|scans?|scanning|capture\w*|pull\w*|detect\w*|parses?|parsing|auto[- ]?fill\w*)\b|识别|提取|读出|读取|扫描|录入/i
 operation('Receipt photo capture','receipt photo camera scan','What happens when the total on a receipt photo is unclear?',
  all(receipt,photo,either(amount,expenses,readData)),all(receipt,photo))
 requireIf('Receipt amount extraction','read extract receipt total amount',all(receipt,amount),all(amount,readData,s=>!/\b(?:manual(?:ly)?|by hand|type in|key in)\b|手动|手工|手填/i.test(s)))
 requireIf('Expense entry creation','create expense records reports',all(receipt,expenses),
  all(expenses,/\b(?:creat\w*|generat\w*|convert\w*|turn\w*|enter\w*|add\w*|categor[yi][sz]\w*|log\w*|post\w*|record\w*|file\w*|auto[- ]?fill\w*|populat\w*)\b|记成|记录|生成|填入|归类|自动报销|记账/i))
 const video=/\b(?:videos?|clips?|films?|footage)\b|视频|短片|影片/i
 const dubbing=/\b(?:dubs?|dubbed|dubbing|voice[- ]?overs?|voice translation|audio translation)\b|配音|译制|语音翻译/i
 const translate=/\b(?:translat\w*|multilingual|languages?|locali[sz]\w*)\b|多语言|多语种|翻译|其他语言|外语/i
 const lipSync=/\b(?:lip[- ]?sync\w*|(?:match\w*|sync\w*|align\w*|adjust\w*|adapt\w*) .{0,32}(?:mouth|lip) movements?|(?:lip|mouth) movements?.{0,30}(?:match\w*|sync\w*|align\w*))\b|对口型|口型同步|唇形同步|唇音同步|口型匹配/i
 operation('Video dubbing','video dubbing translated voice','How do you preserve the timing of the original performance?',all(video,dubbing),all(video,dubbing))
 requireIf('Translated speech','multilingual dubbing speech translation',all(dubbing,translate),all(dubbing,translate))
 requireIf('Lip synchronization','lip sync mouth movements',lipSync,lipSync)
 const onDemand=/\b(?:print[- ]on[- ]demand|printed (?:to order|on demand|as ordered)|(?:only )?(?:printed|print\w*) (?:each |per |after |when |once |upon ).{0,35}order\w*)\b|按需印|按订单印|按单印|下单.{0,8}印|接单.{0,6}印/i
 const garments=/\b(?:t[- ]?shirts?|shirts?|clothing|garments?|apparel|hoodies?|clothes)\b|衣服|服装|卫衣|T\s*恤|衣物/i
 const directShip=/\b(?:(?:ship\w*|deliver\w*|send\w*|mail\w*) .{0,35}(?:to |directly )(?:your |the |our |end |their )*(?:customers?|buyers?|consumers?|recipients?)|drop[- ]?ship\w*)\b|直寄|一件代发|直接.{0,6}(?:寄|发货|配送)|寄给买家/i
 operation('Print on demand','print on demand order fulfillment','When is an item printed after the buyer places an order?',s=>onDemand.test(s),onDemand)
 requireIf('Printed apparel','printed clothing t shirts',all(onDemand,garments),garments)
 requireIf('Direct customer delivery','ship directly customers',all(onDemand,directShip),directShip)
 const booth=/\b(?:booths?|phone pods?|office pods?|privacy pods?|acoustic pods?)\b|电话亭|电话舱|隔音舱|静音舱/i
 const acoustic=/\b(?:sound[- ]?(?:proof\w*|isolat\w*|insulat\w*|reduc\w*)|acoustic\w*|noise[- ]?(?:isolat\w*|reduc\w*|block\w*))\b|隔音|声学|降噪|静音/i
 const office=/\b(?:offices?|workspaces?|workplaces?|coworking)\b|办公室|办公区|办公空间|写字楼/i
 const manufacture=/\b(?:mak(?:e|es|ing|ers?)|made|build\w*|built|manufactur\w*|produc(?:e|es|ing)|designs? and builds?)\b|生产|制造|研发|研制|打造/i
 operation('Acoustic booths','soundproof phone booth acoustic office pod','How do you measure speech privacy once the booth is installed?',all(booth,acoustic),all(booth,acoustic))
 requireIf('Office use','office workspace',all(booth,office),office)
 requireIf('Booth manufacturing','manufacture build booth',all(booth,manufacture),all(booth,manufacture,s=>!/\b(?:resellers?|resell\w*|retailers?|distributors?|third[- ]party|other manufacturers?)\b|代理销售|经销商/i.test(s)))
 // Extra verticals and named integrations are requirements too. Do not
 // infer the ability to handle insurance claims from generic support tools.
 const specialties={
  dentistry:/\b(?:dentists?|dental|orthodontists?)\b|牙科|口腔/i,
  banking:/\b(?:banks?|banking)\b|银行/i,
  insurance:/\b(?:insurers?|insurance)\b|保险/i,
  airlines:/\b(?:airlines?|aviation|flights?)\b|航空公司|航班/i,
  grocery:/\b(?:grocer(?:y|ies|s)?|supermarkets?)\b|商超|超市|生鲜/i,
  hotels:/\b(?:hotels?|lodging)\b|酒店/i,
  construction:/\b(?:construction|contractors?)\b|建筑业|建筑施工|建筑图纸|施工图/i,
  manufacturing:/\b(?:manufacturers?|manufacturing|factories|factory)\b|制造业|工厂/i,
  SaaS:/\bSaaS\b|软件即服务/i,
  Stripe:/\bStripe\b/i,Shopify:/\bShopify\b/i,Zendesk:/\bZendesk\b/i,
  WhatsApp:/\bWhatsApp\b/i,PayPal:/\bPayPal\b/i,Slack:/\bSlack\b/i,'Microsoft Teams':/\bMicrosoft Teams\b/i,Zoom:/\bZoom\b/i
 }
 const domains={...specialties,subscriptions,restaurants:restaurant,hospitals:hospital,clinics:clinic,healthcare:health,marketplace,'food delivery':dispatch,'e-commerce':shop}
 const strict=/https?:\/\/|@\w|\b(?:investors?|fundrais\w*|funding|invested|rounds?|seed|angels?|vc|publications?|papers?|researchers?|professors?|published|authors?|first author|linkedin|twitter|tweets?|x|bluesky|github|profiles?|email|phone number|since|currently|last (?:week|month|year)|yesterday|[12]\d{3}|hiring|hire|jobs?|ctos?|developers?|engineers?|lead sales|sales (?:lead|director)|sold (?:into|to)|personally|whose|head of|vp of|based in|located in|must|only|excluding|exclude)\b|投资|融资|论文|科研|研究员|教授|作者|领英|推特|原帖|邮箱|个人主页|最近|目前|现任|过去\d|今年|去年|亲自|招聘|工程师|技术负责人|卖给|签下|必须|只要|限定|仅限|不要|排除|中国|美国|欧洲|东南亚|英国|加拿大|日本|德国|新加坡|旧金山|上海|北京|深圳|杭州/i
 const location=/\b(?:USA?|UK|UAE|EU|US-based|European|Canadian|American|Indian|German|French|British|Chinese|Australian)\b|\b(?:in|near|across|within|around|outside|from) (?:the )?[A-Z][a-z]{2,}\b/
 const goal=(label,terms,check)=>({label,terms,test:text=>!!positive(text,check),evidence:text=>positive(text,check)})
 const taskGoal=t=>goal(t.label,t.terms,t.proof instanceof RegExp?text=>t.proof.test(text):t.proof)
 const domainGoal=label=>goal(label,[label],text=>domains[label].test(text))
 function indexGoals(){
  return [...tasks.map(taskGoal),...operations.map(taskGoal),...requirements.map(taskGoal),...Object.keys(domains).map(domainGoal)].map(({label,test})=>({label,test}))
 }
 // Channels constrain the final person, not the product description. Only
 // strip explicit profile requests here. The caller retains the original text.
 function productScope(input){
  const s=input.replace(/(?:请|需要|必须|还要|要有|带上|附上|提供|给我|寻找|查看)*\s*(?:他|她|他们|其)?(?:的)?(?:本人|个人)?(?:的)?\s*(?:推特|领英|X|Twitter|LinkedIn)\s*(?:账号|账户|主页|链接|个人资料)/gi,' ')
   .replace(/\b(?:please |and )?(?:include|give me|with|provide|show me|also (?:include|show))\s+(?:(?:me |their |his |her |a |an |personal |own |public )+)?(?:X|Twitter|LinkedIn)\b(?: (?:profiles?|accounts?|handles?|links?|URLs?))?/gi,' ')
  // Keep requests for engineers intact. Only remove a title used as the
  // subject of a reported problem, never one following "find" or "hire".
  return s.replace(/\b(?:our|my|the) (?:sales |software |support |team of )?(?:engineers?|developers?) (?=are|is|have|has|keep|spend|share|need|waste|use|work|answer)/gi,' ')
   .replace(/(?:我们的?|团队的?)?(?:销售|软件|技术|客服)?工程师(?=总|老|常|经常|反复|需要|都在|每天|还要|忙着)/g,' ')
   .replace(/(?:电子|在线)签约/g,'电子签名')
 }
 function plan(q){
  const s=clean(q).replace(/,?\s*\bnot (?:an? )?investors?\b|(?:不要|不找)投资人/ig,' ')
  // A store selling its stock via a product is not a request for the
  // salesperson who signed the store. Preserve personal sales constraints.
  const scopeText=productScope(s).replace(/(?:折扣|打折|低价|降价|优惠价)卖给/g,' ')
  const geographic=scopeText.replace(/\b(?:Slack|Shopify|Postgres(?:QL)?|Teams|Zoom|GitHub|Stripe|WhatsApp|Zendesk)\b/gi,' ')
  if(!s||s.length>600||strict.test(scopeText)||location.test(geographic)||/\b(?:not|except|without|unlike|instead of|rather than|london|san francisco|berlin|paris|new york|tokyo|sydney|singapore|canada|australia|germany|india|france)\b|不是|而非|不需要|不想找|[\d.]+\s*(?:%|倍|万|年|天|days?|months?|years?)/i.test(scopeText)||
   /\b(?:[Ff]ounder of|[Ww]ho founded|[Ww]hose company|[Ww]ho runs)\s+[A-Z]/.test(scopeText))return null
  if(/\b(?:sold|selling|pitched|presented|negotiated|closed a deal|signed a contract)\b|销售给|拿下.{0,8}客户|成交金额|卖进|签约|要求提供|至少|合作过|原始流水/i.test(scopeText))return null
  const actions=operations.filter(t=>t.request(s))
  if(actions.length){
   // Keep independent tasks expressed together. Do not infer a general
   // returns or support requirement from a more specific action on its own.
   for(const t of tasks){
    if(!t.request(s))continue
    if(t.label==='Receipt data capture'&&photo.test(s))continue
    if(t.label==='Product returns'&&exchanges.test(s)||t.label==='Customer support automation'&&tickets.test(s))continue
    actions.push(t)
   }
   const required=requirements.filter(t=>t.request instanceof RegExp?t.request.test(s):t.request(s))
   const scope=new Set(Object.keys(specialties).filter(label=>specialties[label].test(s)))
   if(subscriptions.test(s))scope.add('subscriptions')
   if(restaurant.test(s))scope.add('restaurants')
   if(!veterinary.test(s)){
    if(hospital.test(s))scope.add('hospitals')
    if(clinic.test(s))scope.add('clinics')
   }
   const goals=[...actions.map(taskGoal),...required.map(taskGoal),...Array.from(scope,domainGoal)]
   return {goals,domain:[...scope].join(' · '),query:[...new Set(goals.flatMap(g=>g.terms))].join(' '),ask:actions[0].ask,obligations:true}
  }
  const selected=tasks.filter(t=>t.request(s))
  if(!selected.length||selected.length>3)return null
  const scope=new Set(selected.map(t=>t.domain).filter(Boolean))
  if(scope.has('healthcare')&&(hospital.test(s)||clinic.test(s)))scope.delete('healthcare')
  if(hospital.test(s))scope.add('hospitals')
  if(clinic.test(s))scope.add('clinics')
  if(restaurant.test(s)&&!scope.has('food delivery'))scope.add('restaurants')
  if(shop.test(s))scope.add('e-commerce')
  for(const [label,re] of Object.entries(specialties))if(re.test(s))scope.add(label)
  if(subscriptions.test(s))scope.add('subscriptions')
  const goals=[...selected.map(taskGoal),...Array.from(scope,domainGoal)]
  return {goals,domain:[...scope].join(' · '),query:[...new Set(goals.flatMap(g=>g.terms))].join(' '),ask:selected[0].ask}
 }
 return {plan,indexGoals}
})()
