// Product discovery by user problem, independent of category labels. Search postings
// identify projects to CHECK, never a person to recommend. Re-read the live public
// record for every shortlisted project, and reapply the complete brief to its text.
const ScoutMarket=(()=>{
 // Match the intended audience without counting blind tests or vehicle blind spots.
 const lowVision=/视障|盲人|低视力|视力障碍|视觉障碍|失明人士|\b(?:low[-‐‑ ]vision|sight loss|vision loss|visually[- ]impaired|vis(?:ual|ion) impairments?|blindness|blind (?:or|and|people|users?|individuals?|customers?|persons?|community|adults?|children|students?)|(?:the|are|is|who (?:are|is)) blind(?![- ](?:spot|test|trial|study|review|date)\b))\b/i
 const imageDescription=/(?:\bAI\b|人工智能|artificial intelligence|AI(?=[\u3400-\u9fff]))[^.。!?！？]{0,55}(?:(?:image|photo|picture|scene)s?[- ](?:descriptions?|describers?|caption(?:ing|s)?)|describ(?:e[sd]?|ing) (?:[\w-]+ ){0,4}(?:images?|photos?|pictures?|scenes?)|(?:图片|照片|图像|画面|场景)(?:内容)?(?:描述|解说)|描述(?:图片|照片|图像|画面|场景))|(?:(?:image|photo) (?:descriptions?|describers?)|image captioning|图片描述|照片描述).{0,28}(?:\bAI\b|人工智能)/i
 const volunteer=/志愿者|义工|志工|\bvolunteers?\b/i
 const volunteersPresent={test:s=>volunteer.test(s)&&!/\b(?:without|no|no need for|instead of|replaces?|eliminates? the need for) (?:any |human |sighted )*volunteers?\b|(?:没有|无需|不再需要|不支持|替代|取代)(?:真人)?(?:志愿者|义工|志工)/i.test(s)}
 const describesImages={test:s=>imageDescription.test(s)&&!/(?:\b(?:no|without|not yet|does not offer|doesn['’]t support)\b|没有|不支持|无法|暂不).{0,16}(?:\bAI\b|人工智能|image descriptions?|图片描述)|(?:AI|人工智能).{0,12}(?:不能|不会|无法|cannot|can['’]t)\s*(?:描述|describe)/i.test(s)}
 const concepts=[
  ['网站流量统计','web analytics',/统计.{0,6}(?:网页|网站|官网)流量|网站统计|网站分析|(?:web(?:site)?|site|visitor) analytics/i,'web website analytics visitors traffic',/\b(?:website|web|traffic|visitor|site) (?:traffic |visitor )?(?:analytics|analysis|statistics)|(?:measur|analy[sz]|track)\w*.{0,35}(?:website traffic|site visitors)/i],
  ['不使用追踪 Cookie','cookieless',/不(?:想|需要)?(?:用|靠|依赖|使用).{0,10}cookies?|无\s*cookie|cookie[- ]?(?:less|free)|without (?:tracking )?cookies?/i,'cookieless cookies tracking privacy',/\bcookie[- ]?(?:less|free)\b|\b(?:no|without|doesn.t (?:set|use|need)|does not (?:set|use|need)|don.t (?:set|use)) (?:any |tracking |third.party )?cookies?\b/i],
  ['访客来源','referral sources',/访客.{0,10}哪里来|访客来源|流量来源|traffic sources|referrer tracking|referral sources/i,'referrals referrers sources traffic visitors',/referrers?|referrals?|traffic sources?|where (?:your |the )?(?:users|visitors|traffic) (?:are |is )?com(?:e|ing) from/i],
  ['电子签署','electronic signatures',/电子签(?:名|署|章)|电子合同签|(?:文档|文件|合同|PDF).{0,8}(?:在线签|签署|签名)|\b(?:electronic|digital)[- ]signatures?\b|e[- ]?sign(?:ing|atures?)\b|(?:pdf|documents?).{0,36}(?:signing|signatures?)|signing (?:link|software)/i,'signature signing signatures documents esign',/电子签(?:名|署|章)|(?:在线)?签署(?:文档|文件|合同|PDF)|\b(?:electronic|digital|document|pdf)[- ]signatures?|\be[- ]?sign(?:ing|atures?)\b|\bsign(?:ing)? .{0,19}(?:documents?|PDFs?)\b/i],
  ['可自托管','self hosted',/自托管|本地部署|自行部署|私有部署|自己的服务器|self[- ]?host|(?:our|your) own server/i,'hosted self hosting server docker',/自托管|本地部署|自行部署|私有部署|self[- ]?host|(?:your|our) own (?:server|infrastructure)|host (?:it )?yourself|on[- ]premise/i],
  ['签署链接','signing link',/签(?:署|字|名)链接|signing link|link to sign/i,'link signing share signer',/签(?:署|字|名)链接|sign(?:ing|ature) links?|links? to sign|(?:share|send).{0,55}link.{0,45}sign/i],
  ['当日剩余食品','surplus food',/没卖完.{0,10}(?:食品|食物|面包)|卖不完.{0,10}(?:食品|面包)|临期食品|剩食|(?:surplus|unsold|leftover) (?:meals?|food)|food waste/i,'surplus food waste unsold restaurants',/(?:surplus|leftover|unsold|excess|wasted) (?:meals?|food|groceries|bakery|bread)|(?:food|meals?).{0,70}(?:would otherwise|go to waste|not sold|thrown away)|food waste/i],
  ['折价购买','discount purchases',/打折买|打折卖|折价购买|打折.{0,12}(?:食品|食物)|(?:discount|reduced price).{0,28}(?:food|meals?)/i,'price discounted discount purchase',/discount(?:s|ed)?|cut[- ]price|reduced (?:prices?|rates?)|fraction of .{0,15}(?:cost|price)|(?:half|third) (?:the )?price|% off/i],
  ['到店自取','in-store pickup',/(?:店里|到店|来店|门店|到商店).{0,5}(?:自|领|提)?取|到店自提|in.store pick.?up|collect in (?:the )?store/i,'pickup collect collection store',/\bpick(?:s|ing)?[- ]?up|\bcollect(?:ion|ing|ed)?\b.{0,50}\b(?:store|shop|order|bag|food|meal|restaurant|time|bakery)/i],
  ['电子刊','newsletter',/电子刊|电子报|邮件通讯|邮件订阅刊物|\bnewsletters?\b/i,'newsletter publishing subscribers',/\bnewsletters?\b|电子刊|电子报/i],
  ['同时发布到网页和邮箱','web and email publishing',/(?:同时|一起|一次).{0,16}(?:网站|网页|站点).{0,18}(?:邮箱|邮件)|(?:publish|send).{0,22}(?:web|site|online).{0,25}(?:email|inbox)/i,'publish email website newsletters',/\b(?:publish|send)\w*.{0,40}\b(?:web(?:site)?|online|site)\b.{0,35}\b(?:emails?|inbox(?:es)?|newsletter)\b/i],
  ['付费正文预览','paid preview',/(?:读开头|看开头|公开开头|试看|试读|预览|前半篇).{0,28}(?:付费|订阅)|付费.{0,12}(?:后半篇|后半段|剩余正文)|(?:paywall|paid|public) preview|preview.{0,30}paying subscribers/i,'paywall preview paid content members',/\b(?:public preview|paywall break|free preview|paywall divider)\b.{0,150}(?:paid|paying|premium|members)|(?:paid|paying|premium|members).{0,150}\b(?:public preview|paywall break|free preview|paywall divider)\b/i],
  ['自助预约链接','booking link',/预约链接|链接.{0,30}(?:预约|时间|时段|自己选|安排)|(?:booking|scheduling|calendar|appointment|meeting) (?:page|link)|(?:share|send).{0,23}link.{0,42}(?:schedule|meeting|book)/i,'meeting meetings scheduling link links booking calendar',/(?:shar\w*|sen[dt]\w*|personal\w*|creat\w*|users?|book\w*|scheduling|calendar|meeting).{0,58}\b(?:links?|booking pages?|scheduling pages?)\b|\b(?:links?|booking pages?)\b.{0,60}\b(?:schedule|book|choose|select|pick|planning)\w*/i],
  ['日历可用时段','calendar availability',/日历.{0,12}(?:空档|空闲|可用|有空|空当|时段)|(?:根据|查看|选择|自己选).{0,6}(?:空闲时间|有空的时间|空档)|calendar availability|(?:free|available|open) (?:time )?slots|(?:check|show|see|sync).{0,20}availability/i,'calendar calendars availability times slots available meeting',/\b(?:calendars?|schedul\w*|meetings?|appointments?)\b.{0,128}\b(?:availability|openings?|available (?:time|appointments?|dates?|slots?|hours?|to (?:meet|book))|open (?:time )?slots?|free (?:time|slots?)|time slots?)\b|\b(?:availability|available (?:time|appointments?|dates?|slots?|hours?)|(?:open|free) (?:time|slots?)|time slots?)\b.{0,128}\b(?:meetings?|calendars?|schedul\w*|book\w*)\b/i],
  ['听音识曲','music recognition',/识曲|识别(?:音乐|歌曲|歌名)|听歌识别|歌名.{0,30}(?:听|知道|识别)|歌曲识别|识别.{0,10}(?:哪一?首|什么歌)|(?:identif\w*|recogni[sz]\w*).{0,30}(?:song|music)|(?:song|music) (?:identification|recognition)/i,'music audio songs recognition identify listening fingerprinting',/\b(?:identif\w*|recogn[izs]\w*|detect\w*)\b.{0,64}\b(?:songs?|music(?:al)?|tracks?|recorded audio)\b|\b(?:music|song|audio) (?:discovery and )?(?:identif\w*|recogni[sz]\w*|fingerprint\w*)/i],
  ['移动应用','mobile app',/手机.{0,40}(?:听|录音|拍摄|识别|软件|应用程序)|(?:移动|手机)应用|(?:mobile|smartphone|iphone|android) app\b/i,'phone mobile smartphone android ios mobile app',/\b(?:smartphones?|mobile|android|ios|iphone|cellphones?|phone (?:app|users?|microphone))\b/i],
  ['航班延误','flight delay',/航班.{0,10}(?:延误|晚点|取消)|误机|(?:airline|flights?|plane).{0,25}(?:delay|cancell)|(?:delay|cancell)\w*.{0,20}(?:flights?|plane)/i,'flight flights airline airlines delays delayed passengers',/\b(?:flights?|airlines?|air passengers?|air travel|airplanes?)\b.{0,75}\b(?:delays?|delayed|cancell?ations?|cancell?ed|disruptions?)\b|\b(?:delays?|delayed|cancell?ed|cancell?ations?|disrupted|late)\b.{0,45}\b(?:flights?|airline|air travel|air passengers?)\b/i],
  ['协助索赔','compensation claims',/代.{0,5}索赔|赔偿申请|协助理赔|索赔|申请赔偿|claim.{0,20}compensation|(?:compensation|reimbursement).{0,50}claims?|compensat\w*.{0,60}(?:flight|airline)/i,'compensation claim claims recover reimburse refunds',/\b(?:helps?|assists?|claims?|obtains?|recovers?|secur\w*|collect\w*|pursu\w*|enforc\w*|get|demand|receive|win|fight\w*|process\w*|handl\w*)\b.{0,105}\b(?:compensation|reimbursement|refunds?)\b|\b(?:compensation|reimbursement)\b.{0,40}\b(?:claim\w*|recovery|service|on behalf)\b/i],
  ['自动审查','automated review',/自动.{0,5}(?:审核|审查|审阅)(?:合同|协议)|automat\w*.{0,14}contract review/i,'automate automated automation ai reviewer review',/\b(?:automati(?:c|on)|automat(?:e[sd]?|ing)|ai[- ](?:powered |based |assisted )?).{0,55}(?:review|redlin|analy[sz])|(?:review\w*|redlin\w*).{0,44}(?:with ai|automatically|ai[- ]powered)/i],
  ['操作截图','screenshots',/截[图屏]|screenshots?|screen grabs?/i,'screenshots screenshot screen captures',/\bscreen[ -]?(?:shots?|grabs?|captures?)\b/i],
  ['分步指南','step-by-step guides',/分步(?:操作|指南|文档)|操作手册|操作步骤|写步骤|step.by.step (?:guides?|tutorials?|instructions?)|how.to guides?/i,'guides tutorials documentation walkthrough instructions',/step.by.step (?:guides?|tutorials?|instructions?|documentation)|(?:how.to|process|user|visual) (?:guides?|documentation)|walkthroughs?|document(?:s|ing)? (?:a |the )?(?:workflow|process)/i],
  ['自动记录操作','workflow capture',/边操作|记录.{0,9}(?:点击|操作步骤|网页操作)|自动生成.{0,12}(?:指南|步骤|教程)|(?:record|capture|track).{0,50}(?:clicks|actions|workflows?)|automatic.{0,30}(?:guides|documentation)/i,'capture workflow record actions clicks automatically',/(?:automat\w*|captur\w*|record\w*|track\w*).{0,64}(?:steps?|clicks?|actions?|workflows?|screenshots?|process(?:es)?|guides?)|(?:clicks|actions|workflows?).{0,48}(?:automat\w*|captur\w*|record\w*)/i],
  ['按需印刷','print on demand',/按需印[刷制]|按单印|印制.{0,15}(?:服装|衣服)|print.on.demand|(?:print|printing).{0,90}(?:after|when|on demand|per order).{0,22}(?:order|purchase)|custom.{0,30}shirt.{0,100}print/i,'print printing printed demand merchandise',/print(?:ing)?.on.demand|\bPOD (?:company|service|platform)\b|(?:print|printing|printed).{0,70}(?:made.to.order|as (?:they are|it is) ordered|when .{0,10}order|as needed|per order)/i],
  ['定制服装','custom apparel',/定制.{0,9}(?:衣服|服装|T恤|T恤衫)|custom.{0,30}(?:apparel|cloth(?:es|ing)|t[- ]?shirts?|shirts?)/i,'shirts apparel clothing garments',/\b(?:t[ -]?)?shirts?\b|clothing|apparel|garments?/i],
  ['单件履约','single-item fulfillment',/(?:一件|单件).{0,8}(?:代发|发货|起印)|single (?:t[ -]?)?(?:shirt|item|order|piece)|no minimum (?:order|quantit)/i,'single minimum quantity orders',/no (?:order )?minimum|no.{0,15}minimum (?:order|quantit)|as (?:few|little) as one|(?:single|one)(?:[ -]off| (?:t[ -]?)?(?:items?|shirts?|pieces?|copies|garments?))|one at a time/i],
  ['代发货','order fulfillment',/一件代发|代发货|履约服务|(?:print|manufacture|pack).{0,12}ship|order fulfil[l]?ment|drop[ -]?ship/i,'shipping fulfilment fulfillment dropshipping',/fulfill?ment|drop[ -]?ship|ships? (?:directly |orders |products )?to|shipping|print.{0,20}\bship/i],
  ['无需囤货','no inventory',/不囤货|无需库存|零库存|(?:no|without|avoid).{0,25}(?:stock|inventory)/i,'inventory stock warehousing',/(?:without|no|do not|don.t|instead of|eliminat\w*).{0,48}(?:stock|inventory|warehous)|inventory.free|print(?:ing)?.on.demand/i],
  ['拍照识别','camera scanning',/拍题|拍照.{0,9}(?:解题|算式|识别|转文字|扫描)|拍完.{0,8}算式|(?:snap|take) (?:a )?(?:picture|photo) of|(?:scan|camera).{0,36}(?:equation|math|problem)/i,'camera scan photo recognition',/camera|(?:scans?|photograph\w*|capture|optical character recognition|pictures? of|photos? of).{0,42}(?:math|equation|expression|problem|formula|handwrit)/i],
  ['数学解题','math problems',/拍题|数学辅导|算式|解方程|数学题|math(?:ematics)? (?:tutor|homework|problem|equation)|solve.{0,10}equation/i,'math mathematics equations algebra',/math(?:s|ematics|ematical)?\b|equations?|algebra|calculus/i],
  ['分步解答','step-by-step solutions',/一步步.{0,10}(?:计算|怎么算|解答)|解题步骤|分步解[答析]|step.by.step (?:explanation|solution)|show (?:each|every|the) step/i,'steps solutions explanation',/step.by.step|individual steps|(?:explains?|shows?|provides?).{0,24}(?:each|intermediate|solving|solution) steps?/i],
  ['视障用户','visual impairment',lowVision,'blind visual impairment sighted visually low vision',lowVision],
  ['志愿者协助','volunteers',volunteer,'volunteer volunteers sighted',volunteersPresent],
  ['实时视频','live video',/实时视频|视频通话|实时连线|视频连线|视像通话|\blive (?:help|video)|video[- ](?:calls?|chats?|links?)\b/i,'video call live calls',/实时视频|视频通话|视频连线|视像通话|video[- ](?:call|chat|feed|connection|stream|link)|live (?:video|stream.{0,70}(?:camera|view|video))|camera.{0,45}(?:volunteer|live)/i],
  ['AI 图片描述','AI image descriptions',imageDescription,'image descriptions captioning pictures photos',describesImages],
  ['循环容器','reusable packaging',/退杯|归还.{0,8}(?:杯|餐盒)|循环杯|可重复使用.{0,6}杯|押金.{0,7}(?:杯|餐盒)|reusable (?:coffee |takeaway )?(?:cups?|packaging|containers?)/i,'cups reuse reusable returnable container packaging',/\b(?:reusable|returnable|deposit).{0,50}\b(?:cups?|packaging|containers?)\b|\bcups?\b.{0,40}(?:return|deposit|reus)|Mehrweg(?:becher|system|geschirr)/i],
  ['押金返还','deposit returns',/押金|return.{0,35}deposit|deposit (?:return|scheme)/i,'deposit deposits refundable refund',/\bdeposits?\b|Pfand/i],
  ['跨店归还','cross-store returns',/跨店|另一家.{0,12}(?:退杯|归还|退还)|return.{0,35}(?:different|any|another) (?:store|shop|outlet|partner|location)/i,'return returns locations partner participating stores outlets',/(?:return|drop.{0,5}off).{0,80}(?:any (?:of |other )?|another |different |all |participating ).{0,30}(?:locations?|stores?|shops?|partners?|cafés?|outlets?)|(?:allen|jedem|anderen|sämtlichen).{0,52}(?:partner|stelle|betrieb).{0,60}(?:zurück|abgeben)/i],
  ['明细行','line items',/发票明细|逐行提取|明细行|每一行|line[- ]items?|each (?:individual )?row/i,'line items lines rows itemized',/line[- ]items?|itemi[sz]ed|individual (?:line|row)s|row.by.row/i],
  ['提取数据','data extraction',/提取(?:数据|表格|信息|明细)|识别票据|解析文档|extract(?:s|ing|ion)? .{0,32}(?:pdf|invoices?|line items?|data)|(?:pdf|invoices?).{0,100}(?:pulls? out|extract|pars(?:e|ing))/i,'extraction extract ocr parser capture',/\bextract(?:ing|s|ion|ed)?\b|\bparse(?:s|d|r)?\b|parsing|data capture|\bOCR\b|digitiz(?:ing|e[sd]?) (?:[a-z-]+ ){0,3}(?:invoices|receipts|documents)|convert.{0,45}structured data/i],
  ['PDF 文档','PDF files',/\bPDFs?\b/i,'pdf pdfs documents',/\bPDFs?\b/i],
  ['网页报错','bug reporting',/网页出错|报错工具|复现.{0,7}(?:故障|错误|bug)|bug report|report(?:ing)? (?:a )?bugs?/i,'bugs reporting debug debugging',/\bbugs?\b|debug(?:ging)?|errors?|issue report/i],
  ['控制台记录','console logs',/控制台报|控制台日志|console (?:log|error)/i,'console logs',/console (?:logs?|messages?|errors?)|browser logs?/i],
  ['网络请求','network requests',/网络请求|network (?:requests?|logs?)/i,'network requests logs',/network (?:requests?|traffic|activity|logs?)|\bHAR files?\b/i],
  ['录屏','screen recording',/录屏|屏幕录像|屏幕录制|screen record/i,'screen recording replay capture video',/screen(?: |-)record|record(?:s|ing)? (?:your |the )?screen|session replay|capture (?:a )?video|video recordings?/i],
  ['跨语言配音','video dubbing',/配音|译制视频|外语翻配|跨语种配音|\bdubbing\b|dub (?:a |my )?videos?|video translation/i,'dubbing dub translation translate video videos languages localization',/\bdubb?(?:ing|ed|s)?\b|(?:translat\w*|localiz\w*).{0,40}(?:audio|video|speech)|(?:audio|video|speech).{0,36}(?:translation|localization)/i],
  ['保留原声','voice preservation',/原声|原来的.{0,10}(?:说话|声音)|保留.{0,18}(?:音色|声音|语气)|原(?:来|本|始).{0,16}(?:音色|声音|语气)|(?:语气|声音|音色).{0,6}保留|clon(?:e|ing) (?:the )?voice|voice cloning|original voice/i,'voice voices clone cloning tone emotion speaker original',/(?:original|same|clone[ds]?|preserv\w*|retain\w*|replicat\w*).{0,60}(?:voice|tone|speaker|emotion)|voice.{0,16}clon\w*/i],
  ['跨国雇用','global employment',/跨(?:国|境)(?:招|用|雇)|全球(?:人才|雇用|招聘|雇佣|用工)|海外(?:用工|雇佣|招聘)|国际雇佣|(?:international|global|cross.border) (?:payroll|employment|hiring|workforce|teams?)|employer of record|hir(?:e|ing).*?(?:globally|worldwide|internationally)/i,'employment global international remote worldwide countries hire hiring employees EOR',/employer of record|\bEOR\b|(?:global|international|worldwide|across borders|countries).{0,105}(?:emplo[yw]|hir(?:e|ing)|workforce|onboard|HR platform|contractors?|global team)|(?:employ\w*|hir(?:e|ing)|workforce|onboard\w*|HR platform|contractors?|manage (?:their |your )?teams?).{0,100}(?:globally|worldwide|international|global|countries|across borders|anywhere in the world)/i],
  ['薪资管理','payroll',/发薪|薪酬|薪资|工资发放|代发工资|payroll|pay (?:our |their |your )?(?:workforce|employees|staff)/i,'salaries compensation payroll wages pay salary payments',/\bpayrolls?\b|(?:pay|compensate|paying) (?:their |your |the )?(?:team|employees|workers|staff|talent|contractors)|(?:manage|process|send) (?:monthly )?(?:wages|salaries)/i],
  ['邻里分享','neighbour sharing',/邻里(?:分享|互助|共享)|邻居.{0,16}(?:分享|送给|赠送)|neighbou?rs?.{0,80}(?:share|give|exchange|donat)|(?:shar(?:e|ing)|giving|donat\w*).{0,60}neighbou?rs?\b/i,'neighbors neighbours communities community local sharing give exchange nearby',/\bneighbou?rs?\b|people (?:living )?nearby|local (?:residents|people|community)|(?:peer.to.peer|person.to.person|community.based) (?:sharing|exchange|food)/i],
  ['余粮互赠','food sharing',/剩余食物|多余食物|余粮|食物分享|(?:spare|unwanted|surplus|leftover|excess) food|food sharing/i,'surplus food waste share sharing spare leftovers',/(?:shar\w*|give|giving|offer\w*|exchang\w*|donat\w*).{0,64}(?:food|leftovers)|(?:food|leftovers).{0,74}(?:shar\w*|give away|donat\w*|given away|exchanged)/i],
  ['商品摄影','product imagery',/商品(?:照|图|拍摄)|产品(?:拍摄|图像|图片|摄影)|product photos?|product images?|commerce photography/i,'photo photography product products images commerce',/(?:commerce|product|merchandise|catalog|e-?commerce) (?:photos?|shots?|pictures?|imagery|images?|photography)|(?:photos?|images?|photography).{0,50}(?:online sellers|online stores|resellers|merchants|marketplaces)/i],
  ['去除背景','background removal',/去背|抠图|去除背景|背景消除|remov(?:ing|e) (?:the )?background|background[- ]removal/i,'background backgrounds remove removing removal',/remov\w*.{0,28}background|background[- ]remov|cut out (?:the )?(?:background|object)/i],
  ['智能购物车','smart carts',/购物车上|智能购物车|smart (?:shopping )?carts?|smart trolleys?/i,'shopping cart carts cashierless checkout grocery groceries',/smart (?:shopping |grocery |retail )?(?:carts?|trolleys?)|(?:AI|camera)[- ](?:powered |enabled )?(?:shopping )?carts?/i],
  ['商品识别','item recognition',/识别.{0,12}商品|识别购物|商品识别|recogniz\w* (?:items|products)|product recognition/i,'identify recognition sensor vision detect camera cameras',/(?:image|object|visual|item|product) recognition|computer vision|(?:recogniz|identif|detect)\w*.{0,40}(?:product|item|grocer)|cameras? .{0,25}(?:see|detect|recogniz|track)/i],
  ['快速结账','faster checkout',/结账|无人收银|self[- ]?checkout|cashierless|checkout lines/i,'checkout cashier cashiers cashierless queues line',/check[- ]?out|cashierless|skip (?:the )?line/i],
  ['商户线上收款','online merchant payments',/线上收款|网站.{0,20}收款|商户收款|(?:accept|collect|take|process).{0,35}payments.{0,58}(?:online|website|apps?)|merchant payments/i,'merchants websites website apps online accept collect businesses',/(?:accept|collect|take|process|receive)\w*.{0,60}payments?.{0,145}(?:online|websites?|mobile apps?)|(?:online|website|mobile app).{0,55}(?:merchant|accept|collect|receive).{0,30}payments?/i],
  ['医疗物资','medical supplies',/医疗物资|药品配送|血液运输|medical (?:supplies|delivery|deliveries|goods|products)|vaccine delivery|blood delivery/i,'blood medicine medicines medical vaccines supplies medication',/blood|vaccines?|medicines?|medication|medical (?:goods|supplies|products)|pharmaceuticals?/i],
  ['实际落地','field deployment',/实际落地|落地的依据|已部署|已交付|真正带到|实际交付|actually deployed|in production|field[- ]tested|has delivered/i,'installed delivered deployed deliveries rolled launched operating stores locations retailers',/(?:operating|available|live|in use|used|introduced|rolling out|rolled out|launched|deployed|installed|in operation) (?:at|in|to|by|across)|\bdeliver(?:ed|ies|ing)\b.{0,55}(?:blood|vaccines?|doses?|medicine|medical|health)|\b(?:customers? (?:use|include)|working on farms|in production|operational|in the field|have (?:sold|served|shipped)|acres)|\b\d+[,.\d]*\+? (?:stores?|locations?|retailers?|deliveries)|(?:retailers?|stores?|supermarkets?) (?:using|use|are using)/i],
  ['临床文书','clinical documentation',/病历|临床(?:文书|笔记|记录)|(?:clinical|medical|patient|chart|doctor|physician|visit) (?:notes?|documentation|scribes?|charting)|ambient scrib/i,'clinical patients clinicians scribe charting physician documentation',/clinical (?:notes?|documentation|scribe)|(?:clinician|physician|patient|doctor|medical|hospital|clinic|healthcare).{0,140}(?:notes?|charting|scrib(?:e|ing)|documentation)|(?:notes?|charting|scrib(?:e|ing)|documentation).{0,140}(?:clinician|physician|patient|doctor|medical|clinic|healthcare)/i],
  ['语音记录','spoken conversations',/医患对话|诊间对话|诊疗对话|医患沟通|ambient (?:medical |clinical )?scrib|patient conversations?|doctor.patient (?:dialogue|interaction)/i,'audio conversation listening ambient speech transcribe dictation',/ambient|conversations?|dictat(?:ion|e)|dialogue|listens? (?:in |to )|record(?:s|ing|ed)? (?:patient|visits|encounters|the visit|the conversation)|transcrib|speech.to.text|voice (?:note|to|recording)/i],
  ['会议记录','meeting notes',/会议记录|记录会议|开会.{0,7}(?:做笔记|记笔记)|会议笔记|\b(?:meetings? (?:notes?|note[- ]?tak(?:er|ing)|record(?:er|ing)s?)|record(?:s|ing)? (?:the |sales |my |our )?meetings?)\b/i,'meeting meetings notetaker notes transcript record calls recordings',/会议记录|记录会议|会议笔记|\b(?:meetings? (?:notes?|note[- ]?tak(?:ers?|ing)|minutes|transcri(?:pts?|ption)|record(?:ers?|ings?))|(?:record|transcrib|captur)(?:e|es|s|ing)? (?:all |every |my |the |your |our |sales |video |zoom ){0,3}(?:meetings?|calls?)|(?:notes?|transcripts?) (?:from|for|of) (?:your |sales |my )?meetings?)\b/i],
  ['可重复灌装包装','refillable packaging',/可重复灌装|循环灌装|refillable (?:packaging|containers?|bottles?)/i,'refillable refill packaging reuse bottles containers',/\brefill(?:able|s|ing)?\b.{0,55}\b(?:packaging|containers?|bottles?|pouches?)\b|\b(?:packaging|containers?|bottles?|pouches?)\b.{0,55}\brefill(?:able|s|ing|ed)?\b/i],
  ['会议','meetings',/会议|开会|例会|\bmeetings?\b|video conferencing/i,'meetings meeting conferencing zoom',/\bmeetings?\b|video calls?|video conferencing|zoom calls?|conference calls?/i],
  ['转写','transcription',/转写|转录|语音转文|录音转文|逐字稿|transcri(?:pt|be|bi)|speech.to.text/i,'transcript transcripts transcription transcribe transcribes',/transcri(?:pt|be|bi)|speech.to.text/i],
  ['摘要','summaries',/摘要|会议纪要|自动总结|summar(?:y|ies|iz|is)|recaps?\b/i,'summary summaries summarize summarizes recap',/summar(?:y|ies|iz|is)|recaps?\b|key takeaways|meeting minutes/i],
  ['内容检索','searchable records',/可搜|可检索|搜索录音|检索会议|searchable|search (?:across|through|past|recordings|transcripts)/i,'search searchable retrieve ask',/search(?:able|ing)?|retriev(?:e|al)|ask questions (?:of|about|across)/i],
  ['客户支持','customer support',/(?<!语音|电话)客服|客户支持|customer (?:support|service)|support tickets?|help ?desk/i,'support service tickets helpdesk',/customer (?:support|service)|support (?:operations|teams?|tickets?|agents?|reps?)|help ?desk|contact cent(?:er|re)|customer (?:questions|queries|requests)/i],
  ['语音技术','voice AI',/语音\s*(?:AI|人工智能)|\bvoice[- ]AI\b/i,'speech voice ai phone receptionist transcription',/\b(?:voice[- ](?:ai|agent|bot|assistant|model|interface|recognition|technolog)|speech[- ](?:recognition|to.text|models?)|ai (?:scripter|scribe|voice|phone|receptionist|call)|conversational (?:speech|voice)|ambient (?:clinical |medical )?(?:scrib|documentation)|audio transcription|spoken (?:clinical |medical )?(?:conversation|encounter)|(?:handle|answer|take|make)s? (?:\w+ ){0,3}(?:calls|phones))|语音/i],
  ['电话语音','voice calls',/医院前台|\bhospital reception(?:ists?)?\b|接电话|智能外呼|漏接.{0,5}电话|语音接待|电话预约|电话.{0,5}接不过来|接听电话|电话接听|电话客服|电话接待|语音助手|语音代理|语音客服|语音机器人|来电|miss(?:ed|ing) (?:customer )?(?:phone )?calls|voice (?:agents?|assistant|bots?)|phone calls?|answer(?:ing)? (?:the )?(?:phones?|calls)/i,'voice calls phone receptionist telephone',/接听(?:来电|电话)|电话(?:接听|客服|接待)|语音(?:助手|代理|客服|机器人)|\bvoice[- ](?:based |enabled |powered )?(?:ai|agent|assistant|bot|interface)|\b(?:ai|automated|intelligent) (?:phone|call|receptionist|voice)|(?:answer|handle|take|pick up|make|automate|place)(?:s|ing|d)? .{0,32}(?:phones?|calls?)|phone (?:agent|automation|assistant)|conversational (?:phone|speech)/i],
  ['接听来电','inbound calls',/漏接.{0,5}电话|接(?:听)?(?:来电|电话)|电话接听|电话接待|接线员|来电接待|接打电话|\b(?:answer(?:s|ing)?|pick(?:s|ing)? up|miss(?:ed|ing)?) (?:the |our |customer |inbound )?(?:phone )?(?:calls?|phones?)\b|\binbound (?:phone )?calls?\b/i,'inbound answer answering receptionist answering calls reception front desk',/接听(?:来电|电话)|电话(?:接听|接待)|来电接待|\b(?:answer(?:s|ing|ed)?|pick(?:s|ing)? up|respond(?:s|ing)? to|handl(?:es?|ing)) (?:[\w'-]+ ){0,4}(?:phones?|calls?|inbound inquiries)\b|\binbound (?:phone )?(?:agents?|calls?|reception)|\b(?:virtual|automated|ai|voice) (?:medical |dental |phone )?receptionists?\b|\b(?:never miss|missed) (?:another |a |customer |patient |phone ){0,3}calls?\b|\bcall answering\b/i],
  ['预约排期','appointment scheduling',/预约|排班|排期|appointments?|booking|scheduling/i,'appointment appointments scheduling schedule booking',/\b(?:appointments?|booking|scheduling|bookings|rescheduling)\b|schedule (?:calls?|visits?|meetings?)/i],
  ['招聘','recruiting',/招聘|招人|筛简历|人才筛选|recruit(?:ers?|ing|ment)|candidate screening/i,'hire hiring recruiting talent recruiter',/hir(?:ing|e) (?:talent|teams?|engineer|candidates?|staff)|recruit(?:er|ing|ment)|candidate (?:sourcing|screening)|talent acquisition/i],
  ['简历筛选','resume screening',/筛选?简历|简历筛选|resume (?:screening|review)|screen(?:ing)? (?:resumes|candidates)/i,'resumes resume screening candidates',/resume.{0,70}(?:screen|review|rank)|(?:screen|review|rank).{0,70}(?:resumes?|candidates?)|candidate screening/i],
  ['面试','interviews',/面试|(?:job|candidate|recruitment|hiring|mock|technical) interviews?|interview (?:automation|software|tool|prep|platform)/i,'interviews interviewing interview',/\binterview(?:s|ing|er|ers)?\b/i],
  ['餐饮','restaurants',/餐饮|餐馆|餐厅|饭店|restaurants?|foodservice/i,'restaurants restaurant foodservice',/餐饮|餐馆|餐厅|饭店|restaurants?|food ?service|hospitality (?:businesses|operators)/i],
  ['牙科','dental care',/牙科|牙医|口腔诊所|dentists?|dental/i,'dental dentist dentists',/dentists?|dental/i],
  ['门诊诊所','outpatient clinics',/门诊|诊所|医务室|\b(?:clinics?|medical practices?|doctor['’]?s? offices?)\b/i,'clinic clinics practices physicians medical doctors outpatient dental',/\b(?:clinics?|(?:medical|healthcare|dental|outpatient|physician|independent health|private|therapy|optometry|primary care|specialty) practices?|(?:doctor|dentist|physician)['’]?s? offices?|outpatient (?:care|providers?|facilities))\b/i],
  ['医院','hospitals',/医院|\bhospitals?\b/i,'hospital hospitals inpatient',/\bhospitals?\b|医院/i],
  ['医疗系统','health systems',/医疗集团|\bhealth systems?\b/i,'hospital hospitals healthcare system systems',/\b(?:health|hospital) systems?\b|医疗集团/i],
  ['医护服务','healthcare',/医疗机构|临床医生|\bhealthcare(?: providers?)?|physicians?/i,'hospital hospitals clinical healthcare clinics patient',/hospital[s]?\b|medical (?:providers?|practices?)|clinics?|healthcare|patients?|physicians?/i],
  ['药物研发','drug discovery',/药物研发|新药发现|药物发现|drug (?:discovery|design|development)/i,'drug discovery drugs therapeutics',/drug (?:discovery|design|development)|discover(?:ing)? (?:new )?(?:drugs|therapeutics)|design(?:ing)? (?:new )?(?:medicines|drugs)/i],
  ['临床试验','clinical trials',/临床试验|临床试验招募|clinical trials?/i,'clinical trials trial',/clinical (?:trials?|studies|research)|trial (?:sites|enrollment)/i],
  ['法律服务','legal work',/律师|律所|法律服务|法律工作|law firms?|legal (?:work|services?|tech|teams?)|lawyers?/i,'lawyers legal law attorney',/law firms?|lawyers?|attorneys?|\blegal\b|paralegals?/i],
  ['合同审查','contract review',/审(?:查|核|阅)合同|合同(?:审查|审核|审阅|风险)|(?:review|analy[sz]|audit|check).{0,24}contracts?|contract (?:review|analysis|redlin)/i,'review contracts contract redlining clauses',/(?:\bcontracts?|agreements?|clauses?) (?:review|analys|analyz|redlin|risk|negotiat|auditing)|(?:redlin\w*|review\w*|analys\w*|analyz\w*|negotiat\w*|vetting|audit\w*)\s+(?:\w+[ -]){0,5}(?:contracts?|agreements?|clauses?)\b/i],
  ['保险理赔','insurance claims',/理赔|insurance claims?|claims processing/i,'insurance claims adjusters',/\bclaims?\b.{0,70}(?:insurance|processing|denial|adjusters?|settlement)|(?:insurance|processing|adjusters?|denied).{0,90}\bclaims?\b/i],
  ['发票','invoicing',/发票|开票|invoic(?:es?|ing)/i,'invoice invoices invoicing',/\binvoic(?:es?|ing)\b/i],
  ['会计记账','accounting',/记账|会计|账务|bookkeeping|accounting/i,'accounting accountants bookkeeping',/bookkeeping|accountants?|accounting|general ledger/i],
  ['对账','reconciliation',/对账|reconcil(?:ing|e|iation)/i,'reconciliation reconcile matching',/reconcil(?:ing|e|iation)|transaction matching/i],
  ['防欺诈','fraud detection',/反欺诈|欺诈检测|防欺诈|风控反诈|fraud (?:detection|prevention)|detect fraud/i,'fraud fraudulent',/fraud (?:detection|prevention|protection|monitoring)|(?:fight|stop|prevent|detect|reduce|combat)\w*.{0,50}fraud|fraudulent (?:transactions?|activity)/i],
  ['支付','payments',/支付系统|在线支付|支付工具|支付业务|支付基础设施|payment (?:processing|platform|infrastructure|gateway)|online payments/i,'payments payment transaction merchants',/payments?|merchant acquiring|checkout/i],
  ['电商','e-commerce',/电商|网店|在线零售|e-?commerce|online (?:retailers?|merchants?|stores?)|shopify (?:stores?|merchants?)/i,'ecommerce commerce shopify merchants stores',/e-?commerce|online (?:merchants?|retail|stores?|brands?)|shopify|online sellers|direct.to.consumer/i],
  ['退换货','returns management',/退换货|退货|退单|return(?:s)? management|product returns/i,'returns refunds exchanges',/\breturns?\b.{0,65}(?:management|exchanges?|refunds?|process|shipping|logistics)|(?:product|customer|online|commerce) returns|reverse logistics/i],
  ['供应链','supply chain',/供应链|supply chain/i,'supply chain logistics sourcing',/supply chain|supplier management|procurement/i],
  ['库存','inventory',/库存|补货|inventory|stockouts?/i,'inventory stockouts replenishment',/inventory|stock ?outs?|replenishment/i],
  ['物流货运','freight',/货运|货代|卡车运输|freight|trucking/i,'freight trucking truck logistics',/freight|trucking|truck drivers?|truckloads?/i],
  ['自动驾驶','autonomous driving',/自动驾驶|无人驾驶|self.driving|autonomous (?:vehicles?|cars?|trucks?|driving)/i,'autonomous driving vehicles driverless',/self.driving|autonomous (?:vehicles?|cars?|trucking|trucks?|driving|fleets?)|driverless/i],
  ['无人机','drones',/无人机|\bdrones?\b|\buav\b/i,'drone drones aerial uav',/\bdrones?\b|unmanned aerial|\buavs?\b/i],
  ['工业制造','manufacturing',/制造业|工厂|生产线|factory|factories|manufacturing/i,'manufacturing factories factory production',/manufactur|factories|factory|production lines?/i],
  ['质量检测','quality inspection',/缺陷检测|质检|瑕疵|外观检测|质量检测|defect detection|quality inspection/i,'inspection quality defects detection',/defects?|quality (?:inspection|control|assurance)|visual inspection/i],
  ['计算机视觉','computer vision',/计算机视觉|机器视觉|computer vision|machine vision/i,'computer vision visual imaging',/(?:computer|machine) vision|vision models?/i],
  ['建筑施工','construction',/建筑工地|施工|建筑业|construction/i,'construction contractors building',/\bconstruction\b|general contractors?|building sites?/i],
  ['房地产','real estate',/房地产|房产|地产经纪|real estate|property management/i,'property real estate housing properties',/real estate|property management|residential properties|homebuyers?/i],
  ['能源存储','energy storage',/储能|电池存储|battery storage|energy storage/i,'battery batteries energy storage',/energy storage|(?:battery|batteries).{0,55}storage|storage.{0,55}batter(?:y|ies)/i],
  ['气候','climate',/气候科技|气候变化|climate (?:tech|change)/i,'climate emissions decarbonization',/climate|decarboni[sz]|carbon (?:removal|capture|emissions)/i],
  ['营销内容','marketing content',/营销内容|广告素材|营销素材|营销视频|marketing (?:content|creative|videos?)|ad creative/i,'marketing advertising ads creative campaigns',/marketing|advertis|\bads\b|campaigns?/i],
  ['视频生成','video generation',/视频生成|生成视频|文生视频|视频制作|video (?:generation|creation)|generat(?:e|es|ing) (?:ai )?videos?|text.to.video/i,'video videos generation generate',/(?:creat|generat|produc|personaliz).{0,65}videos?|videos?.{0,65}(?:creat|generat|produc|personaliz)|text.to.video/i],
  ['视频剪辑','video editing',/视频剪辑|剪视频|video editing|edit(?:ing)? videos?/i,'video edit editing clips',/video (?:edit|clipp)|(?:edit|cut|clip).{0,45}videos?/i],
  ['语言学习','language learning',/语言学习|学外语|学英语|口语练习|language learning|learn (?:a |new )?languages?/i,'language languages learning english',/(?:learn|practice|speak|teach).{0,60}(?:languages?|english|spanish)|(?:english|language).{0,40}(?:learning|tutor|classes?|lessons?|practice)/i],
  ['辅导教学','tutoring',/个性化教学|辅导学生|家教|智能辅导|tutoring|ai tutors?/i,'learning tutors tutor tutoring students',/\btutor(?:ing|s)?\b|personalized learning/i],
  ['代码审查','code review',/代码审查|代码评审|审代码|code reviews?|review(?:ing)? (?:pull requests|code)/i,'review code reviews pull requests',/code reviews?|review(?:ing|s)? (?:pull requests|code)|reviews? (?:your )?code/i],
  ['自动测试','test automation',/自动化测试|自动测试|test automation|automated testing/i,'tests testing automated automation',/automated testing|test automation|(?:generate|write|create|automate).{0,40}tests?/i],
  ['数据库','databases',/数据库|databases?\b/i,'database databases db sql',/\bdatabases?\b|(?:postgres|sql|nosql)\b/i],
  ['向量检索','vector search',/向量(?:数据库|检索|搜索)|vector (?:databases?|search|stores?)/i,'vector vectors embeddings',/\bvector(?:s)?\b|embedding(?:s)? (?:search|store|database)/i],
  ['企业知识','company knowledge',/企业知识|企业内部搜索|企业搜索|内部文档|enterprise search|internal (?:knowledge|documents)/i,'knowledge enterprise search documents internal',/enterprise search|company knowledge|internal (?:knowledge|documents?|data|search)|knowledge base/i],
  ['无代码','no-code',/无代码|零代码|no[ -]?code/i,'code nocode',/no[ -]?code|without (?:any |writing )?code/i],
  ['网络安全','cybersecurity',/网络安全|信息安全|cybersecurity|cyber security/i,'cybersecurity security',/cyber ?security|security (?:teams?|operations|platform|risks?)/i],
  ['身份验证','identity verification',/身份验证|身份认证|identity verification|authentication/i,'verification identity authentication',/identity (?:verification|management)|authentication|verify (?:the )?identity/i],
  ['邮件','email',/电子邮件|邮件自动化|邮件营销|邮箱管理|email marketing|email automation|email clients?/i,'email inbox emails',/\be-?mails?\b|\binbox\b/i],
  ['销售线索','sales prospecting',/销售线索|获客线索|销售拓客|销售开发|lead generation|sales prospecting|sales development/i,'leads prospecting outreach sales',/lead generation|sales (?:prospecting|development|outreach|leads)|prospecting|outbound sales/i],
  ['订阅计费','subscription billing',/订阅计费|订阅管理|订阅收费|subscription (?:management|billing)|recurring billing/i,'billing recurring subscriptions subscription',/subscription(?:s| billing| management)|recurring billing/i]
 ]
 const relevantRole=role=>/founder|technical lead|executive|ceo|cto/i.test(role)
 function needs(input){
  // Recognize symptoms in ordinary speech without requiring “find a founder”.
  // Require both a known capability and a concrete signal of a problem.
  const symptom=/漏接|接不过来|排队太久|总是?出错|费时|耗时|太慢|没法|很难|太麻烦|重复录入|keep missing|takes too long|too slow|struggle (?:with|to)|manually re-?enter/i.test(input)
  if(symptom&&concepts.some(([, ,cue])=>cue.test(input)))return true
  return concepts.some(([, ,cue])=>cue.test(input))&&/怎么做|如何(?:实现|落地)|已有产品|解决方案|类似产品|同行|想请教|谁做过|想借鉴|谁能帮|找人|谁能做|谁可以|who (?:has |can |built)|how (?:can|do)|learn from|similar products?|product team/i.test(input)
 }
 // Match the product's market from evidence, independently of office or founder location.
 const african='DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW'.split(' ')
 const countries=[...new Set([...african,...'AR AT AU BD BE BO BR CA CH CL CN CO CR CU CZ DE DK DO EC ES FI FR GB GR HK ID IE IL IN IT JP KH KR LK MM MX MY NL NO NP NZ PE PH PK PL PT RO SA SE SG TH TW UA US UY VE VN AE'.split(' ')])]
 const en=new Intl.DisplayNames(['en'],{type:'region'}),zh=new Intl.DisplayNames(['zh'],{type:'region'})
 const label=code=>code==='002'?'Africa':en.of(code)
 const matchRegion=code=>code==='002'?/\bAfrica\b|非洲/i:new RegExp('\\b'+label(code)+'\\b|'+zh.of(code),'i')
 function markets(input,product=false){
  if(!product&&!/市场|门店|开店|退杯|归还|跨店|网点|落地|交付|部署|服务|客户|当地|配送|支付|收款|商户|产品|market|deliver|payment|launch|deployed|businesses|customers|serving/i.test(input))return []
  const codes=countries.filter(code=>matchRegion(code).test(input))
  const group=!codes.length&&/\bAfrica\b|非洲/i.test(input)
  return (group?['002']:codes).map(code=>{
   const names=code==='002'?['Africa',...african.map(label)]:code==='DE'?['Germany','Deutschland','deutschlandweit']:[label(code)]
   const geo=new RegExp('\\b(?:'+names.join('|')+')(?:n|an|ian|ns|ans)?\\b','i')
   return [code==='002'?'非洲':zh.of(code),label(code),matchRegion(code),names.join(' '),text=>geo.test(text)&&!/(?:based|headquartered|offices?) in .{0,10}$/i.test(text.slice(0,text.search(geo)))]
  })
 }
 function identify(input){
  return [...concepts.filter(([,key,cue])=>cue.test(input)&&!(key==='food sharing'&&/打折|折价|discount|reduced price/i.test(input))),...markets(input).map(row=>[...row.slice(0,4),{test:row[4]}])]
 }
 const words=v=>String(v||'').toLowerCase().match(/[a-z][a-z0-9]{1,26}/g)||[]
 const extra=/^(?:want|help|which|need|looking|building|build|built|work|working|works|person|someone|their|company|companies|startup|product|products|one|two|three|find|with|for|and|the|are|from|can|who|have|has|that|someone|using|some|does|solution|would|could|like|discuss|business|founders?|founding|startups?|meet|software|partners?|team|users?|problem|tools?|technology|machine|early|stage|based|really|top|good|best|please|make|show|know|proven|experience|shipped|take|into|doing|past|reach|contact|real|provide|tell|companies|send|example|examples|recommend|successful|personally|must|identify|your|our|possible|made|ask|people|share|talk|similar|first|worked|use|useful|actual|already|more|able|instead|prefer|interested|around|found|give|currently|many|source|list|provide|public|social|each|linkedin|twitter|profile|evidence|compare|preferably|least|industry|market|year|years|businesses|look|would|want|please|what|also|customer|needs|including|time|best|best|open|english|available|role|helping|across|world|about|creating|developed|platforms?|service|services)$/
 const genericTerms=v=>[...new Set(words(v).filter(w=>w.length>2&&!extra.test(w)))]
 const aliases={'model inference':'inference deployment models serving llama deploy','LLM gateway':'llm llms gateway routing router','open weights':'open models llama','AI infrastructure':'infrastructure model inference','robotics':'robots robotic robotics robot','clinical documentation':'notes healthcare scribing records','warehousing':'fulfillment warehouse warehouses','agriculture':'farmers farms agricultural farm crops','trusted execution':'enclaves trusted','AI':'ai artificial intelligence','developer tools':'developers developer','seed':'seed','open source':'open source','automated weeding':'weed weeds weeding','podcast':'podcasting podcasts podcast','technical lead':'engineering','audio processing':'audio editing noise speech'}
 function shortlist(data,ctx,postings){
  const {items,terms}=data
  const groups=new Map()
  const add=(name,hints)=>groups.set(name,new Set(hints.filter(w=>Object.hasOwn(terms,w))))
  for(const label of ctx.dimensionKeys||[]){
   const concept=concepts.find(v=>v[1]===label)
   add(label,words([label,concept?.[3],aliases[label],label==='Africa'?african.map(code=>en.of(code)).join(' '):''].join(' ')))
  }
  for(const hint of ctx.searchHints||[]){
   const key=ctx.derived&&ctx.dimensions.includes(hint.label)?ctx.dimensionKeys[ctx.dimensions.indexOf(hint.label)]:'extra-'+hint.label
   add(key,[...(groups.get(key)||[]),...hint.words])
  }
  const prompt=genericTerms([ctx.must,ctx.topic].join(' ')).filter(w=>Object.hasOwn(terms,w))
  for(const word of prompt)if(![...groups.values()].some(v=>v.has(word)))add(word,[word])
  const scores=new Map()
  for(const [label,words] of groups){
   const best=new Map()
   for(const w of words){
    const list=terms[w].split('.')
    const weight=Math.log(1+items.length/list.length)
    let i=0
    for(const delta of list){
     i+=parseInt(delta,36)
     if(items[i])best.set(i,Math.max(weight,best.get(i)||0))
    }
   }
   for(const [i,w] of best){
    const value=scores.get(i)||{i,matched:0,score:0}
    const focus=ctx.dimensionKeys?.includes(label)
    value.matched+=Number(!!focus)
    value.score+=w*(focus?1:.45)
    scores.set(i,value)
   }
  }
  const ranked=[...scores.values()].sort((a,b)=>b.matched-a.matched||b.score-a.score||a.i-b.i).map(v=>items[v.i])
  if(!postings)return ranked.slice(0,9)
  const present=new Set(ranked)
  return ScoutProductFit.order(ranked.concat(items.filter(row=>!present.has(row))),ctx,postings).slice(0,12)
 }
 let index
 async function search(o,brief,match){
  const {ctx}=brief
  if(!relevantRole(ctx.role)||ctx.org||ctx.name||!ctx.dimensions?.length)return []
  const load=async()=>{
   if(!index)index=typeof ScoutDiscovery!=='undefined'?await ScoutDiscovery.corpus(o):await (await o.get('scout-projects.json?v=projects2',{},13500)).json()
   if(!Array.isArray(index?.items)||!index?.terms)throw Error('invalid postings')
   const postings=ctx.productNeed?await o.tool('plan','Product capabilities',async()=>(await o.get('scout-capabilities.json?v=28',{},4000)).json(),null):null
   return shortlist(index,ctx,postings)
  }
  const postsTask=typeof ScoutLaunches==='undefined'?Promise.resolve([]):ScoutLaunches.search(o,brief)
  const ranked=await o.tool('work','YC-OSS · product index',load,[])
  if(!index){await postsTask;return []}
  ctx.indexSize=index.items.length
  ctx.asOf=index.asOf
  ctx.rechecked=0
  const start=Date.now(),people=[],distinct=new Set(),leads=[]
  const read=([id,batch,slug,host],position)=>o.tool('work','YC · '+slug,async()=>{
   if(!/^[a-z]+-\d{4}$/.test(batch)||!/^[a-z0-9-]{1,149}$/.test(slug))throw Error('invalid key')
   const url='https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json'
   const project=await (await o.get(url,{},Math.min(6500,Math.max(800,13500-(Date.now()-start))))).json()
   if(project.id!==id||project.slug!==slug||new URL(project.website).hostname.toLowerCase().replace(/^www\./,'')!==host)return null
   ctx.rechecked++
   const accepted=match(project,brief,o)
   const facts=[project.one_liner,project.long_description].filter(Boolean).join(' · ')
   const matched=brief.features(facts)
   return {position,project,host,matched,accepted,facts}
  },null)
  // Fetch first records while the launch search is still running. Choose which
  // domains to investigate by actual coverage, never by network response order.
  const [posts,first]=await Promise.all([postsTask,Promise.all(ranked.slice(0,3).map(read))])
  const extra=posts.length?ScoutLaunches.merge(index,ranked.slice(3),posts):ranked.slice(3)
  const pending=extra.filter(row=>!ranked.slice(0,3).some(v=>v[0]===row[0]))
  ctx.postsRead=posts.length
  ctx.shortlistSize=Math.min(3,ranked.length)+pending.length
  const remember=row=>{
   if(!row)return
   for(const x of row.accepted){
    x.catalog.indexMatch=true
    x.catalog.corroboration=posts.find(p=>p.host===row.host)
    people.push(x);distinct.add(x.org)
   }
   if(!row.accepted.length&&ctx.business&&row.matched.length>=Math.max(1,Math.ceil(ctx.dimensions.length/2)))leads.push(row)
  }
  first.forEach(remember)
  const wanted=Math.max(ctx.minimum||0,3)
  for(let i=0;i<pending.length&&distinct.size<wanted;i+=3){
   if(o.signal?.aborted||Date.now()-start>=10500)break
   const batch=await Promise.all(pending.slice(i,i+3).map((r,j)=>read(r,3+i+j)))
   batch.forEach(remember)
  }
  if(distinct.size>=wanted||!leads.length||o.signal?.aborted)return people
  leads.sort((a,b)=>b.matched.length-a.matched.length||a.position-b.position)
  const investigate=async row=>{
   if(!o.api)return
   const {host,project,matched}=row
   const id=project.id
   const labels=ctx.dimensionKeys.map((k,i)=>({k,known:matched.includes(ctx.dimensions[i])}))
    .sort((a,b)=>Number(a.known)-Number(b.known))
   const focus=labels.flatMap(({k})=>words([k,concepts.find(v=>v[1]===k)?.[3]].join(' ')))
   const hints=[...new Set([...focus,...(ctx.searchHints||[]).flatMap(h=>h.words)])].filter(w=>/^[a-z]{3,25}$/.test(w)).slice(0,30)
   if(!hints.length)return
   const official=await o.tool('identity',host,async()=>{
    const res=await o.get(o.api+'/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,hints})},8900)
    if(!res.ok)return null
    const data=await res.json()
    if(data.id!==id||!['https://'+host+'/','https://www.'+host+'/'].includes(data.url)||!Array.isArray(data.excerpts)||!data.excerpts.every(t=>typeof t==='string'&&t.length<350))return null
    return data
   },null)
   if(official)row.accepted=match({...project,official},brief,o)
  }
  const top=leads.slice(0,3)
  await Promise.all(top.map(investigate))
  for(const row of top)if(row.accepted.length)remember(row)
  // Useful product records are not people. Keep gaps explicit and never add a
  // contact button or a name when the full set of constraints isn't met.
  ctx.projectLeads=leads.flatMap(({project,facts,accepted})=>{
   if(accepted.length||!project.name||/inactive|closed/i.test(project.status||''))return []
   const lines=facts.split(/(?<=[.!?])\s+| · /).filter(t=>t.length>10&&t.length<380&&!/\b(?:not|no longer|planning|aim to|previously|competitors?|plans? to|we hope)\b|https?:|@/i.test(t))
   const best=lines.sort((a,b)=>brief.features(b).length-brief.features(a).length)[0]
   if(!best)return []
   const covered=brief.features(best),missing=ctx.dimensions.filter(k=>!covered.includes(k))
   if(covered.length<Math.max(2,Math.ceil(ctx.dimensions.length/2))||!missing.length)return []
   return [{name:project.name.slice(0,90),url:'https://www.ycombinator.com/companies/'+project.slug,excerpt:best,covered,missing}]
  }).slice(0,2)
  return people
 }
 // Surface the actual passage. Isolated mentions in a founder bio or a distant
 // section of a launch cannot establish what the current product does.
 function passage(brief,text){
  const {ctx,taskOK}=brief
  if(!ctx.business)return
  // Split out industry comparisons before making sliding windows. Otherwise
  // a title can borrow an audience or a feature from an unrelated product.
  const other=/\b(?:most|other|typical|traditional|existing|competing|many|some) (?:[\w-]+ ){0,5}(?:tools|services|apps|platforms|companies|vendors|products|providers|solutions|assistants|systems)\b|\b(?:competitors?|rivals?) (?:can|already|offer|support|use|provide)\b/i
  const bio=/\b(?:grew up|as a child|during (?:my|his|her) childhood|before (?:we|they|he|she) (?:started|founded)|used to work|in (?:my|our|their|his|her) previous (?:job|role)|previously worked)\b/i
  const sentences=text.split(/(?<=[.?!])\s+| · /)
  if(sentences.some(v=>bio.test(v))){
   // Remove the whole sentence before making overlapping windows. Background
   // experience does not establish a product feature in another sentence.
   const sections=text.split(/(?<=[.?!])\s+| · /).reduce((runs,v)=>{
    if(bio.test(v))runs.push([])
    else runs.at(-1).push(v)
    return runs
   },[[]])
   return sections.flatMap(run=>run.length?[passage(brief,run.join(' '))]:[]).filter(Boolean).sort((a,b)=>b.points-a.points)[0]||null
  }
  if(sentences.some(line=>other.test(line))){
   const matches=sentences.flatMap(line=>other.test(line)?[]:[passage(brief,line)]).filter(Boolean)
   return matches.sort((a,b)=>b.points-a.points)[0]||null
  }
  const clean=text.replace(/[\\<>*_]/g,' ').replace(/\s+/g,' ').trim()
  if(!taskOK(clean))return null
  const candidates=clean.split(/(?<=[.?!])\s+| · /).filter(s=>s.length>10)
  const windows=[]
  for(let i=0;i<candidates.length;i++){
   const segment=candidates.slice(i,i+3).join(' ')
   const phrase=candidates[i]
   if(phrase.length<=330&&taskOK(phrase))windows.push(phrase)
   if(segment.length<=330&&taskOK(segment))windows.push(segment)
  }
  if(!windows.length){
   for(let i=0;i<clean.length;i+=110){
    const segment=clean.slice(i,i+328).replace(i?/^\S*\s/:/^ +/,'').replace(i+328<clean.length?/\s\S*$/:/ +$/,'')
    if(taskOK(segment))windows.push((i?'…':'')+segment+(i+328<clean.length?'…':''))
   }
  }
  const negative=/\b(?:we (?:do not|don't|never|no longer)|instead of|not (?:yet )?able to|doesn['’]t|not supported|unlike other|discontinued|looking for (?:a |an )?(?:partner|solution))\b/i
  const ranked=windows.filter(v=>!negative.test(v)&&!/(?:\b(?:the team|meet our team|founder bio)\b.{0,135}(?:grew up|previously worked|joined|graduated)|\b(?:in the past|before we began|previously worked|our competitors|are on your own|we plan to)\b)/i.test(v)).map(v=>{
   const points=Number(/(?:our |we |automate|capture|analyse|analyze|built|we're|helps?|makes?|designed|instantly|allows?|platform|tool|software|users?|customers?|businesses|product|service|agents? )/i.test(v))*2+
    Number(brief.features(v).length>=2)*2+Number(clean.startsWith(v))*2-Number(/(?:challenge|struggle|slow|problem|in the past|manually|historically|competitors?)/i.test(v))*2
   const substance=Number(v.length>=72&&v.length<=285)+Number(/\d|teams? (?:can|use)|customers? (?:use|include)|helps? .{3,60} (?:to |with )/.test(v))
   return {v,points:points+substance}
  }).sort((a,b)=>b.points-a.points||Math.abs(a.v.length-155)-Math.abs(b.v.length-155))
  return ranked[0]||null
 }
 return {identify,needs,search,shortlist,relevantRole,genericTerms,passage,markets}
})()
