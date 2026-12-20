// A user can describe an outcome instead of picking an industry, company or site.
// Keep inferred intent reversible, and never use popularity as a proxy for relevance.
const ScoutIntent=(()=>{
 // A source of carbon matters. Capturing a smokestack's exhaust does
 // not demonstrate direct removal from ambient air.
 const airCapture=/直接空气(?:捕(?:集|获|捉|碳)|碳捕)|(?:空气|大气)(?:中|里)?[^，。,.]{0,12}(?:捕(?:集|获|捉)|提取|移除|抽取|吸收|分离|去除)[^，。,.]{0,9}(?:二氧化碳|CO[2₂]|碳)|(?:捕(?:集|获|捉)|移除|提取|去除)[^，。,.]{0,12}(?:空气|大气).{0,6}(?:二氧化碳|CO[2₂]|碳)|\bdirect[- ]air[- ](?:carbon[- ])?capture\b|\b(?:capture\w*|capturing|remov\w*|extract\w*|pull\w*|strip\w*|filter\w*)\b[^.!?;]{0,28}(?:co[2₂]|carbon(?: dioxide)?)[^.!?;]{0,24}\b(?:from|out of) (?:the |ambient |outside )?(?:air|atmosphere)\b|\batmospheric (?:carbon(?: dioxide)?|co[2₂]) (?:capture|removal)\b/i
 const preSeed=/种子前(?:轮|期)?|种子轮前|pre[- ]?seed\b/ig
 const seedOnly=s=>/种子(?:轮|期|投资|基金)|\bseed\b/i.test(s.replace(preSeed,' '))
 const roundStage=s=>seedOnly(s)?'seed':/种子前(?:轮|期)?|种子轮前|pre[- ]?seed\b/i.test(s)?'pre-seed':/\bseries[- ]?a\b|A\s*轮/i.test(s)?'Series A':/\bseries[- ]?b\b|B\s*轮/i.test(s)?'Series B':/早期(?:投资|基金|阶段)|\bearl(?:y|iest)[- ]stage\b/i.test(s)?'early stage':''
 function stageMatches(s,stage){
  if(stage==='seed')return seedOnly(s)
  if(stage==='pre-seed')return /种子前(?:轮|期)?|种子轮前|\bpre[- ]?seed\b/i.test(s)
  if(stage==='Series A')return /\bseries[- ]?a\b|A\s*轮/i.test(s)
  if(stage==='Series B')return /\bseries[- ]?b\b|B\s*轮/i.test(s)
  if(stage==='early stage')return !!roundStage(s)&&roundStage(s)!=='Series B'
  return true
 }
 const lexicon=[
  ['独立游戏','indie game',/独立游戏|\bindie[ -]?games?\b/i,/独立游戏|\b(?:indie[ -]?games?|independent game\w*|indiedev)\b/i],
  ['游戏美术','game artist',/游戏.{0,6}(?:美术|原画师)|\bgame (?:artists?|illustrators?)\b/i,/美术师|原画师|\b(?:artist|illustrator|game art)\b/i],
  ['像素画','pixel art',/像素画|像素美术|\bpixel[ -]?art\b/i],
  ['家具翻新','furniture restoration',/家具.{0,5}(?:修复|翻新)|(?:restor\w*|refinish\w*).{0,24}furniture|furniture restoration/i,/(?:家具.{0,5}(?:修复|翻新)|(?:restor\w*|refinish\w*).{0,36}(?:furniture|chairs?|tables?|cabinets?)|furniture restoration)/i],
  ['社区电台','community radio',/社区电台|社区广播|\bcommunity radio\b/i],
  ['烘焙门店','bakery',/面包店|烘焙店|面包门店|\bbaker(?:y|ies)\b/i,/\bbaker(?:y|ies)\b|面包店|烘焙店/i],
  ['线下快闪店','pop-up retail',/快闪店|快闪活动|pop[- ]?up (?:store|shop|retail)/i],
  ['独立品牌','independent brand',/独立品牌|independent brand|indie brand/i],
  ['无障碍设计','accessible design',/无障碍设计|accessible design|design accessibility|accessibility design|inclusive design/i],
  ['教程','tutorials',/设计教程|tutorials? on design/i,/\b(?:tutorials?|guides?|lessons?|workshops?|how to)\b|教程/i],
  ['色觉障碍','color blindness',/色盲|色觉障碍|colou?r[- ]?blind/i],
  ['数据可视化','data visualization',/数据图|数据可视化|data (?:visuali[sz]ation|charts?)/i],
  ['电池技术','battery',/电池|电芯|\bbatter(?:y|ies)\b/i],
  ['可持续包装','sustainable packaging',/可持续包装|环保包装|绿色包装|\b(?:sustainable|reusable|compostable|eco[- ]friendly|circular|biodegradable|recyclable|plastic[- ]free)\s+(?:food |product |consumer |shipping )?packaging\b/i],
  ['种子轮','seed',/种子轮|种子期|种子投资|早期投资|早期基金|pre[ -]?seed|\bseed\b|early[ -]?stage|earliest[ -]stage/i],
  ['企业软件','enterprise software',/企业软件|企业服务|企业团队|\bb2b\b|enterprise|vertical saas|business software/i],
  ['协作工具','collaboration',/协作|效率软件|collaborati(?:on|ng)|collaborative (?:design|tools|software|apps)|productivity|workflow automation|document workspace/i],
  ['AI 基础设施','AI infrastructure',/AI\s*(?:基础设施|基建)|AI and (?:technical |enterprise )?infrastructure|AI\/ML, data infrastructure|\b(?:ai|ml|llm|inference)[- ]?(?:infra|systems|platform)|infrastructure for (?:ai|ml)|model serving/i],
  ['模型网关','LLM gateway',/路由|(?:模型|接口|LLM|API|AI)\s*网关|(?:model|llm|ai|api|token|inference|multi-model)[ -]?(?:gateways?|rout(?:er|ing))|gateway for (?:ai|llm)|(?:route|routing).{0,20}(?:models|llms)/i],
  ['推理部署','model inference',/推理|部署.{0,8}模型|模型部署|inference|model serving|serv(?:e|ing) (?:open|llm)|deploy(?:ing)? (?:open|llm|model)/i],
  ['开放权重','open weights',/开放权重|开源模型(?!网关)|open[- ](?:weight|models?\b|source (?:ai|language|model|llm)(?!s? (?:router|gateway)))|\b(?:llama[0-9]?|qwen[0-9]?)\b/i],
  ['开源','open source',/开源|open[ -]source/i],
  ['大模型','LLM',/大模型|语言模型|llmgateway|\bllms?\b|large language models?|language model|\b(?:llama[0-9]?|qwen[0-9]?)\b|gen(?:erative)?[ -]?ai\b/i],
  ['播客','podcast',/播客|podcast/i],
  ['音频处理','audio processing',/音频|音量|人声剪辑|audio|podcast edit|speech editing|noise reduction|loudness|post[ -]production|sound editing/i],
  ['降噪','noise reduction',/降噪|noise (?:reduction|removal|suppression)|remov(?:es?|ing) (?:background )?noise|denois/i],
  ['响度处理','loudness',/响度|loudness|level(?:ing|ling) (?:audio|volume)|audio leveling/i],
  ['人声剪辑','speech editing',/人声剪辑|speech editing|edit(?:s|ing)? (?:your )?(?:voice|speech|audio|podcasts?)|(?:podcast|speech|voice|audio) edit(?:or|ing)|remove (?:filler|silence)|studio sound/i],
  ['自动后期','automatic post-production',/自动后期|自动剪辑|(?:automatic|automat(?:e|es|ed|ically|ion)|AI[- ](?:powered|assisted)?).{0,65}(?:podcast|post.production|audio|editing|speech)|(?:podcast|post.production|audio).{0,45}(?:automati|AI (?:edit|enhanc))/i],
  ['订阅产品','subscriptions',/订阅|subscription|recurring revenue|\bmrr\b/i],
  ['付费转化','paywall conversion',/试用.{0,18}付费|转付费|付费墙|付费转化|付费的人却很少|paywall|moneti[sz]ation|trial.to.paid|\btrials?\b.{0,38}\b(?:paid|paying|upgrades?|convert)\b|conversion rate/i],
  ['搜索引擎优化','SEO',/\bSEO\b|搜索引擎优化|自然搜索流量|organic search|search engine optimi[zs]ation/i],
  ['内容营销','content marketing',/内容(?:营销|增长|获客)|(?:靠|通过|做)内容.{0,8}(?:SEO|增长|获客)|content (?:marketing|growth|strategy|distribution)/i],
  ['用户留存','retention',/留存|续费|流失率|用户流失|客户流失|retention|churn|renewal/i],
  ['获客','user acquisition',/获客|投流|投放|user acquisition|paid acquisition|performance marketing/i],
  ['开发集成','SDK',/\bsdk[s]?\b|开发套件/i],
  ['代码补全','code completion',/代码补全|code[- ]completion|autocomplete/i],
  ['可信执行环境','trusted execution',/可信执行|\btees?\b|trusted execution|secure enclaves?/i],
  ['安全咨询','security consulting',/安全咨询|security consult|security audit|security (?:research|firm|company)|cybersecurity/i],
  ['生成式 AI','generative AI',/生成式\s*AI|generative AI/i],
  ['人工智能','AI',/人工智能|\bAI\b/i],
  ['自然语言处理','NLP',/自然语言处理|\bnlp\b|natural language processing/i],
  ['机器人','robotics',/机器人|\brobotics?\b/i],
  ['量子计算','quantum computing',/量子计算|quantum comput/i],
  ['农业科技','agriculture',/农业|农田|农场|种植基地|农业机械|农作物|agricultur|agtech|agritech|farmland|\bfarm(?:er|ing|s|ers)?\b|cropland|row crops?/i],
  ['自动除草','automated weeding',/自动除草|除草设备|除草机|除草机器人|(?:robot|laser|automat|autonomous|mechanical|computer vision).{0,80}weed(?:er|ing|s|\b)|weed(?:er|ing|s|\b).{0,80}(?:robot|laser|automat|autonomous|mechanical|machine)/i],
  ['仓储物流','warehousing',/仓储|仓库物流|物流仓|warehous|order fulfillment/i],
  ['医疗影像','medical imaging',/医疗影像|医学影像|放射影像|medical imaging|radiology|diagnostic imaging/i],
  ['光伏','solar energy',/光伏|太阳能|photovoltaic|solar (?:panels?|energy|power)/i],
  ['直接空气碳捕集','direct air capture',airCapture,airCapture],
  ['碳捕集','carbon capture',/碳捕(?:集|获|捉)|碳移除|捕(?:集|获|捉)(?:二氧化碳|CO[2₂])|(?:carbon(?: dioxide)?|co[2₂])[- ](?:capture|removal)|direct[- ]air[- ]capture/i],
  ['跨境支付','cross-border payments',/跨境支付|跨国支付|cross.border payments?|international payments/i],
  ['教育科技','edtech',/教育科技|在线教育|\bedtech\b|education technology/i],
  ['金融科技','fintech',/金融科技|fintech/i],
  ['开源出版','open source publishing',/开源出版|open source publishing|publishing platform|independent publishing/i],
  ['可观测性','observability',/可观测性|链路追踪|\b(?:observability|distributed tracing|application performance monitoring)\b/i],
  ['API 监控','API monitoring',/API\s*(?:监测|监控)|接口监控|\b(?:(?:REST |GraphQL )?API (?:monitoring|uptime|observability)|monitor(?:ing|s)? (?:REST |GraphQL )?APIs?)\b/i],
  ['开发者工具','developer tools',/开发者工具|developer tool|devtools/i]
 ]
 // Bilingual academic terms when the inference provider is unavailable.
 // Match against bibliographic text, never an investigator or institution.
 const research=[
  ['语音解码','speech decoding',/语音解码|speech decoding/i,/\b(?:speech|spoken language)\b.{0,32}\bdecod\w*|\bdecod\w*.{0,32}\b(?:speech|spoken language)\b/i],
  ['性别分类','gender classification',/性别分类|gender classification/i],
  ['人脸识别','face recognition',/人脸识别|面部识别|fac(?:e|ial) recognition/i],
  ['交叉性偏差','intersectional bias',/交叉性偏差|交叉偏见|交叉性偏见|intersectional (?:bias|disparit)/i,/\bintersectional\w*\b.{0,40}\b(?:bias\w*|disparit\w*|fairness|inequalit\w*)/i],
  ['视觉识别','visual recognition',/视觉识别|visual recognition/i],
  ['计算机视觉','computer vision',/计算机视觉|computer vision/i],
  ['图像重建','image reconstruction',/图像重建|image reconstruction/i],
  ['视网膜血管','retinal vasculature',/视网膜血管|retinal (?:vasculature|vessels?)/i,/\bretinal?\b.{0,60}\b(?:vascular|blood vessels?|vasculature)\b|\b(?:vascular|vasculature|blood vessels?)\b.{0,60}\bretinal?\b/i],
  ['视神经','optic nerve',/视神经|optic nerve/i],
  ['内皮干细胞','endothelial stem cells',/内皮干细胞|endothelial stem cells?/i],
  ['机器学习','machine learning',/机器学习|machine learning/i],
  ['人类反馈','human feedback',/人类反馈|人工反馈|human feedback/i],
  ['强化学习','reinforcement learning',/强化学习|reinforcement learning/i],
  ['语言模型','language models',/语言模型|language models?/i],
  ['意识模型','models of consciousness',/意识模型|models? of consciousness/i,/\b(?:models?|theor\w+)\b.{0,80}\bconsciousness\b|\bconsciousness\b.{0,80}\b(?:models?|theor\w+)\b/i]
 ]
 const jobs=[
  ['operations',/业务负责人|运营负责人|渠道负责人|(?:operations|distribution) lead|helped launch .{1,65}(?:local shops|agent network)/i,/founder|head of|manager|director|operations|commercial|sales|chief executive|\bCEO\b|业务负责人|运营负责人|创始人/i],
  ['CEO',/\bceo\b|首席执行官|chief executive/i,/\bceo\b|chief executive/i],
  ['CTO',/\bcto\b|首席技术官|chief techn(?:ical|ology)/i,/\bcto\b|chief techn(?:ical|ology)/i],
  ['COO',/\bcoo\b|首席运营官|chief operating/i,/\bcoo\b|chief operating/i],
  ['Chief of Staff',/chief of staff|幕僚长/i,/chief of staff/i],
  ['educator',/设计教程|教程作者|design tutorial/i,/designer|educator|author|instructor|teacher|设计师|讲师/i],
  ['founder',/品牌主理人|创始人|创业者|创办人|创立者|founded|founder/i,/founder|founded|brand owner|创始人|创办人|主理人/i],
  ['technical lead',/技术.{0,5}(?:负责|联合创始|合伙)|负责技术|technical (?:co-?founder|strategy|lead)|head of engineering/i,/\bcto\b|chief tech|technical|engineering|architect|技术/i],
  ['executive',/管理团队|高管|决策层|\bexecutives?\b/i,/\b(?:ceo|cto|cfo|coo|cpo|chief|president|vp|executive)\b/i],
  ['investor',/投资人|投资者|基金合伙人|风投|投资合伙人|谁(?:曾经)?投过|\bwho (?:has |personally )?(?:invested in|backed)\b|\binvestors?\b|\bvc\b|venture capitalists?|venture partners?/i,/\binvest(?:or|ing|ment|ments|s)?\b|partner|venture|capital|投资人/i],
  ['partner',/(?:基金|投资)合伙人|(?:general|venture|managing) partners?\b/i,/\bpartner\b|合伙人/i],
  ['researcher',/研究员|研究者|学者|教授|论文作者|通讯作者|通信作者|corresponding authors?|research (?:scientist|engineer)|researcher|professor/i,/research|scientist|professor|ph[. ]?d|研究|教授/i],
  ['growth',/增长负责人|增长专家|增长操盘手|增长的?操盘手|growth (?:lead|operators?|expert)|head of growth/i,/growth|marketing|monetization|retention|\bseo\b|customer success|growth product|增长/i],
  ['maintainer',/维护者|维护人|\bmaintainers?\b/i,/maintain(?:er|ing|s)|维护者/i],
  ['developer',/开发者(?!工具)|程序员|工程师|\b(?:developers?|engineers?)\b(?! tools)/i,/developer|engineer|programmer|maintainer|contributor|开发者|工程师/i],
  ['product',/head of product|产品负责人/i,/head of product|chief product|vp (?:of )?product|product lead|产品负责人/i]
 ]
 const places=[
  [/北美|north america/i,'North America'],[/芝加哥|\bChicago\b/i,'Chicago'],[/多伦多|\bToronto\b/i,'Toronto'],[/柏林|\bBerlin\b/i,'Berlin'],
  [/奥地利|austri(?:a|an)\b/i,'Austria'],[/美国|united states|\busa\b/i,'United States'],[/\bU\.?S\b\.?/,'United States'],[/英国|united kingdom|\buk\b/i,'United Kingdom'],
  [/湾区|bay area|san francisco/i,'San Francisco'],[/纽约|new york/i,'New York'],[/新加坡|singapore/i,'Singapore'],
  [/德国|germany|german\b/i,'Germany'],[/东京|\btokyo\b/i,'Tokyo'],[/伦敦|london/i,'London'],[/加拿大|canada/i,'Canada'],[/巴黎|paris\b/i,'Paris']
 ]
 // A person can live in one place and serve customers in another. Only
 // explicit customer/market wording belongs to the business evidence gate.
 const isPlace=value=>places.some(([cue])=>value.match(cue)?.[0]===value)
 const audience=/^\s*(?:[- ]based\s+)?(?:customers?|clients?|consumers?|businesses|companies|merchants?|retailers?|restaurants?|employers?|employees|sellers?|shoppers?|travelers?|banks?|card (?:issuers?|holders?)|credit cards?|tax(?:es|ation)?|payroll|residents?|market|patients?|clinics?|hospitals?|schools?|households?|suppliers?)\b|^\s*(?:的)?(?:市场|客户|用户|消费者|商户|商家|卖家|买家|零售商|居民|患者|医院|学校|诊所|餐厅|银行|信用卡|发卡行|税务|报税|工资单|雇主|家庭|供应商)/i
 const serves=/(?:\b(?:serves?|serving|targets?|targeting|supports?|available (?:to|in)|operates? in|sells? (?:to|in)|launched in|covers?|available across)(?: the)?|\b(?:customers?|clients?|businesses|merchants?|retailers?|residents?|users?|banks?|employers?|restaurants?|hospitals?|schools?) (?:based |located )?in(?: the)?|面向|服务于?|适用(?:于)?|覆盖|打入|进入|开拓|销往|支持)\s*$/i
 function areaScope(text){
  const markets=new Set(),locations=[]
  for(const [cue,area] of places)for(const m of text.matchAll(new RegExp(cue.source,cue.flags+'g'))){
   const left=text.slice(0,m.index),right=text.slice(m.index+m[0].length)
   const person=/^\s*(?:[- ]based\s+)?(?:technical |co[- ]?)?(?:founders?|engineers?|researchers?|developers?|investors?)\b|^\s*的?(?:创始人|工程师|研究员|投资人|人选)/i.test(right)
   const located=/(?:\b(?:based|located|living|lives?|resides?|working) in(?: the)?|常驻|本人在|人住在|居住在|人在|住在|坐标)\s*$/i.test(left)
   if(!person&&(audience.test(right)||serves.test(left)&&!located))markets.add(area)
   else locations.push({area,explicit:person||located||/^\s*[- ]based\b/i.test(right)})
  }
  return {markets:[...markets],location:(locations.find(r=>r.explicit)||locations[0])?.area}
 }
 function customerMarketsOK(ctx,text){
  const required=ctx?.customerMarkets
  if(!required?.length)return true
  const covered=new Set()
  for(const line of String(text||'').replace(/\bU\.S\./g,'US').split(/(?<=[.!?。！？;；])\s+|[。！？;；\n]| · /)){
   if(/\b(?:not|never|except|excluding|unavailable|unlike|plans? to|coming soon|hopes? to|will (?:soon )?(?:serve|support|launch|be available)|used to|doesn['’]t|don['’]t|won['’]t|no longer)\b|不(?:再)?(?:支持|服务|提供|覆盖|面向|适用)|尚未|没有|计划|将来|即将|除外|暂不/i.test(line))continue
   for(const area of areaScope(line).markets)covered.add(area)
  }
  return required.every(area=>covered.has(area))
 }
 const trim=v=>typeof v==='string'&&!/^(none|yes|no|n\/a|unknown|not specified|undefined|null|[{}])$/i.test(v)?v.replace(/[<>{}@]/g,' ').trim().slice(0,128):''
 const lead=v=>v.replace(/(?:想聊|讨论|想请教|想了解|方便交流|to discuss|to talk about|to learn about|to help me with).{1,120}$/i,'').trim()
 // Treat preferences as ranking hints, even if they contain a job or location.
 // A superlative about the person is part of the request, not a preference.
 function requiredText(input){
  // A clicked answer starts a new requirement, even after "preferably …".
  if(input.includes(' · '))return input.split(' · ').map(requiredText).join(' · ')
  const soft=/最好(?!的|人选|不过|谁|[？?。！!]|$)|优先(?:考虑)?|加分项?|如果还能|如果有|可选项?(?:为|是|[：:])|\b(?:optionally|preferably|(?:(?:i|we)(?:['’]d| would)? )?prefer|ideally|(?:a )?bonus if|nice to have|(?:it would be )?a plus if)\b/i
  const after=/(?:会更好|(?:就|则)?更佳|更好|可加分|加分项?|非必需|非必选|可选|\b(?:is|are|would be|would also be) (?:a (?:bonus|plus)|optional|nice to have|a nice[- ]to[- ]have))\s*$/i
  // End a preference at the next clause. In particular, a following English
  // sentence can specify further mandatory criteria or contact requirements.
  const parts=input.split(/(?=[，,;；。！？!?\n]|\.(?=\s|$)|\b(?:but )?(?:must|need(?:s)? to|required)\b|但?(?:必须|一定要|只要|需要|不要|排除))/i)
  const trailing=(part,i)=>i>0&&/^[.，,;；。！？!?]/.test(part)&&after.test(part)
  if(!soft.test(input)&&!parts.some(trailing))return input
  return parts.map((part,i)=>trailing(part,i)?part[0]:part.split(soft)[0]).join('').replace(/[，,;； ]+(?=[，,;；。！？!?]|$)/g,'').replace(/\.\s*\.(?=\s|$)/g,'.').replace(/。\s*。/g,'。').trim()
 }
 // A product's users and their group size do not constrain the shortlist.
 // Keep these words in the task description, masking them only for roles/counts.
 const audienceScope=s=>s
  .replace(/\b(?:where|in which|so that|lets?|allows?|enables?|designed for|made for) (?:our |the |up to )?(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}|several|multiple) )?(?:different |remote |software )?(?:developers?|engineers?|researchers?|investors?|founders?|entrepreneurs?|teams?|people)\b/gi,' ')
  .replace(/(?:允许|供|让|支持|面向)(?:最多|至少)?(?:[一二两三四五六七八九十几多]|\d{1,2})?(?:个|位|名)?(?:开发者|工程师|研究员|创始人|投资人|人)(?=一起|同时|可以|能够|协作|共同|在线|实时|使用)/g,' ')
 const releaseWorkflow=s=>/(?:不(?:用|必|想|需要)?|无需|免去|避免)(?:再|每次|重新|反复)?(?:发(?:布)?|提交|上线|打包|提审|上传|等待?|经过)(?:一个|应用|商店|App Store)?(?:新版本?|版本更新|新版应用|审核|发版)|\b(?:without|avoid(?:ing)?|no need (?:for|to)) (?:having to )?(?:(?:shipp?ing|ship|push(?:ing)?|releas(?:e|ing)|submit(?:ting)?|deploy(?:ing)?|wait(?:ing)? for) )?(?:another |an? |the )?(?:new )?(?:app |software |store |app store )?(?:version|release|update|review|approval|build)\b/i.test(s)
 const conversionGoal=/转付费|付费转化|试用.{0,18}付费|转化率|提升.{0,6}收入|增长|trial.to.paid|\btrials?\b.{0,38}\b(?:paid|paying|upgrades?|convert)\b|conversion rate|\b(?:increase|improve|boost|grow|raise)\b.{0,30}\b(?:conversions?|revenue|subscriptions?)\b/i
 // "Who built this?" describes a contribution. A job title is optional.
 // Require a concrete object before bypassing a broad-topic follow-up.
 function workRequest(s){
  if(!/做(?:出|成)?过|开发过|实现过|上线过|搭建过|落地过|做成过|做出来|谁(?:实现了|做到了|做成|做了|开发了?|设计了?|搭建了?|构建了?|写了|推出了?|上线了?)|最(?:擅长|会做|懂|拿手)|(?:高手|大牛|专家|最厉害|最合适|最优秀|最好).{0,15}(?:人|团队)|\b(?:built|developed|shipped|implemented|deployed|launched|practitioners?|hands[- ]on|building|(?:best|top) (?:people|person|experts?|engineers?|developers?))\b/i.test(s))return false
  if(lexicon.some(([,key,cue])=>!['AI','LLM','open source','seed','subscriptions','podcast','enterprise software'].includes(key)&&cue.test(s)))return true
  if(typeof ScoutMarket!=='undefined'&&ScoutMarket.identify(s).length)return true
  return /(?:开发过|搭建过|上线过|实现过|做(?:出|成)?过).{2,32}(?:产品|软件|应用|工具|系统)|\b(?:built|shipped|developed|implemented|deployed)\b.{1,55}\b(?:tool|software|system|service|app|product)s?\b/i.test(s)
 }
 // Personal collections can call for different trades. Ask about the
 // desired result first, and only ask for a city for an on-site service.
 function collectionService(s,cn){
  if(/@\w|https?:|开源|论文|创始人|开发者|工程师|软件|工具|应用|产品|设计师|摄影师|\b(?:software|apps?|tools?|open[- ]source|authors?|researchers?|engineers?|founders?|photographers?|designers?)\b/i.test(s))return
  const photos=/照片|相片|相册|底片|胶片|幻灯片|\b(?:photos?|photographs?|photo albums?|film negatives?|slides?)\b/i
  // Capturing a photo as evidence is different from caring for the photo.
  if(photos.test(s)&&/诊断|识别|辨认|鉴定|判断|检测|查出|查明|看(?:出|看)?(?:是|有|哪|什么)|\b(?:identif\w*|diagnos\w*|recogniz\w*|detect\w*|tell what|find out what|figure out what)\b/i.test(s)&&
   !/归档|整理|修复|保管|老照片|旧照片|家人|相册|\b(?:albums?|archives?|digitiz\w*|organi[sz]\w*|restor\w*|family photos?|old photos?)\b/i.test(s))return
  const papers=/老信件|旧信件|手稿|家书|家庭档案|剪报|日记本|\b(?:family (?:documents|letters|papers|archives)|old letters|diaries|scrapbooks|manuscripts)\b/i
  const material=photos.test(s)?['照片','photographs',photos]:papers.test(s)?['纸本资料','paper records',papers]:null
  const local=/上门|到店|本地|当地|线下|当面|附近|现场|\b(?:in[- ]person|on[- ]site|near me|local(?:ly)?|come to (?:my|our))\b/i.test(s)
  const repair=/修理|维修|修复|修补|修好|修缮|\b(?:repair\w*|restor\w*|mend\w*|fix(?:ing|ed)?)\b/i
  if(!material&&!(local&&repair.test(s)&&/家电|手表|钟表|相机|家具|自行车|缝纫机|\b(?:appliance|watch|clock|camera|furniture|bicycle|bike|sewing machine)s?\b/i.test(s)))return
  if(!/找|请人|谁能|谁会|帮|推荐|处理|怎么办|如何|我有|家里|\b(?:someone|somebody|anyone|who|help|looking for|i have|i inherited|need|recommend)\b/i.test(s))return
  const options=[
   ['扫描成电子版','Digitize the originals',/扫描|数字化|数码化|电子化|电子版|翻拍|\b(?:scan(?:ned|ning|s)?|digiti[sz]\w*|digital (?:files|copies))\b/i],
   ['分类整理归档','Organize the collection',/整理|分类|归档|编目|去重|按年代|\b(?:organi[sz]\w*|catalog\w*|sort(?:ing)? (?:my|the|our|by|them)|deduplicat\w*|indexing)\b/i],
   ['修复受损原件','Repair damaged originals',repair]
  ]
  const positive=s.replace(/(?:不需要|不用|不要|不想|无需)(?:扫描|归档|整理|修复|数字化)|\b(?:not|no|without) (?:scanning|digitizing|sorting|organizing|restoration|repair\w*)\b/gi,' ')
  const selected=s.includes(' · ')&&options.find(row=>row[cn?0:1]===s.split(' · ').at(-1).trim())
  const tasks=selected?[selected]:options.filter(row=>row[2].test(positive))
  if(!tasks.length&&!/处理|保管|保存|家里|家人|家中|老照片|旧照片|旧相册|一[箱盒堆批]|遗留|我有|\b(?:my|our|family|old|boxes?|inherited|deal with|sort out|preserve|collection|archives?)\b/i.test(s))return
  const vagueSorting=!selected&&tasks.length===1&&tasks[0]===options[1]&&/整理一下|收拾一下|\bsort out\b/i.test(positive)&&!/分类|归档|按年代|编目|去重|电子版|扫描|数字化|修复|相簿|\b(?:deduplicate|catalog|by date|digital)\b/i.test(positive)
  const ambiguous=material&&(vagueSorting||!tasks.length||tasks.length>1&&/还是|或者|不确定|\bor\b|not sure/i.test(positive))
  const city=local&&(places.find(([cue,label])=>cue.test(s)&&!['North America','United States','United Kingdom','Germany','Canada','Austria'].includes(label))?.[1]||
   s.match(/北京|上海|深圳|杭州|广州|成都|重庆|武汉|南京|苏州|台北|香港|东京/)?.[0]||
   s.match(/(?:^|住在|位于|在|到|[，,。 ])([\u3400-\u9fff]{2,5}(?:市|区|县))|\b(?:in|near|around|from) ([A-Z][a-z]{2,}(?: [A-Z][a-z]{2,})?)(?![a-z])/)?.slice(1).find(Boolean))
  if(ambiguous)return {prompt:cn?'你想把这些资料扫描成电子版、整理归档，还是修复受损的原件？':'Would you like to digitize the originals, organize the collection, or repair damaged originals?',choices:options.map(o=>o[cn?0:1])}
  if(local&&!city)return {prompt:cn?'你希望在哪座城市或哪个地区安排当面服务？':'In which city or area do you need in-person help?',choices:[]}
  return {facets:material?[material,...tasks]:[],city}
 }
 const loyalty=/会员(?:积分|复购|卡|体系|制|项目|计划|运营|权益|奖励|方案|忠诚)|积分(?:兑换|奖励|计划|体系|制度|项目|活动|卡)|集点卡|集章卡|顾客忠诚|客户忠诚|\b(?:(?:customer |retail )?(?:loyalty|rewards?|frequent[- ]buyer|membership|points?)[ -](?:programmes?|programs?|schemes?|cards?|clubs?|systems?)|customer loyalty|punch cards?|repeat purchases? (?:for|by|among) members|member repeat purchases?)\b/i
 const operating=/运营|操盘|跑过|跑了|经营过|管理过?|做过|负责过?|推行|落地|执行|上线过|搭建过|\b(?:ran|run|runs|running|manage[ds]?|managing|led|operat(?:e[ds]?|ing)|oversaw|oversee\w*|administer\w*|roll(?:ed|ing) out|implement(?:ed|ing)|launched|in charge of|responsible for)\b/i
 const advising=/咨询|顾问|建议|提供指导|辅导|\b(?:advis(?:e[ds]?|ing|[oe]rs?|ory)|consult(?:ed|ing|ants?)|advice|recommendations?)\b/i
 function loyaltyEvidence(text){
  return text.split(/[。！？;；，]|\.\s+|,\s+|\b(?:whereas|while|but)\b/i).some(part=>{
   if(!loyalty.test(part)||!operating.test(part)||advising.test(part))return false
   if(/没有|没做过|从没|从未|并未|不是|未曾|并非|计划要|打算|准备|拟启动|软件|卖给|供应商|\b(?:not|never|no|without|didn['’]t|hasn['’]t|plans? to|planning to|wants? to|will|software|vendor|(?:tool|app|platform) for)\b/i.test(part))return false
   const phrase=part.match(loyalty),at=phrase.index,verb=part.search(operating)
   return !(verb>=at&&verb<at+phrase[0].length)&&Math.abs(at-verb)<75&&!/\b(?:how|who|that|about|whose)\b|的团队|的公司|的门店/i.test(part.slice(Math.min(at,verb),Math.max(at,verb)))
  })
 }
 // A click supplies a concrete search criterion. Keep it with its labels
 // so generic wording in the opening request cannot crowd it out.
 const goals={
  project:[
   ['验证需求，找做过用户访谈的产品负责人','Validate demand with a product lead','customer discovery',/用户访谈|需求验证|验证需求|customer (?:discovery|interviews?)|user interviews?|market validation/i],
   ['做出原型，找开发者','Build a prototype with a developer','prototyping',/原型|样机|prototyp\w*/i],
   ['找到首批客户，找增长负责人','Find first customers with a growth lead','first customers',/首批客户|早期客户|(?:first|early|initial) (?:paying )?customers?/i]
  ],
  business:[
   ['验证市场需求','Test market demand','market validation',/验证市场|市场需求|市场验证|market (?:validation|demand|research)|validat\w* (?:market )?demand/i],
   ['测算启动成本','Estimate startup costs','startup costs',/启动成本|创业成本|开办费|(?:startup|start-up|launch|initial) (?:costs?|expenses?)/i],
   ['找到首批客户','Find my first customers','first customers',/首批客户|早期客户|(?:first|early|initial) (?:paying )?customers?/i]
  ],
  overseas:[
   ['开拓海外客户','Reach customers abroad','international customer acquisition',/海外获客|海外客户|(?:international|cross[- ]border|overseas|global) (?:customer acquisition|sales|growth|marketing|customers)|(?:customer acquisition|sales|marketing) (?:abroad|overseas|across markets)/i,'growth'],
   ['拓展当地渠道','Build local distribution partnerships','distribution partnerships',/渠道合作|当地渠道|经销商|(?:distribution|channel|retail|reseller) (?:network|partners?|partnerships?)|local distributors?/i,'operations'],
   ['产品本地化','Localize the product','product localization',/产品本地化|国际化适配|locali[sz](?:ation|e[ds]?|ing)|internationali[sz]ation|\bi18n\b/i,'product']
  ],
  food:[
   ['了解食品经营许可','Understand food business permits','food business licensing',/食品经营许可|餐饮许可|food (?:business |service |safety )?(?:permits?|licen[cs]\w*)/i],
   ['请教食品定价和成本核算','Set food prices and calculate costs','food costing and pricing',/食品定价|餐饮成本|菜品定价|food (?:cost\w*|pric\w*)|menu pricing/i],
   ['找到首批食品买家','Reach the first customers for my food business','food customer acquisition',/食品买家|餐饮获客|(?:food|restaurant|catering).{0,50}(?:customer acquisition|first customers|buyers)|(?:first customers|buyers|customer acquisition).{0,50}(?:food|restaurant|catering)/i]
  ],
  venue:[
   ['办活动，找活动策划人','Host events with an event organizer','event planning',/活动策划|策划活动|活动组织|event (?:plann\w*|organi[sz]\w*)|hosted events?/i],
   ['开快闪店，找零售运营负责人','Run a pop-up shop with a retail operations lead','pop-up retail',/快闪店|快闪活动|pop[- ]?up (?:store|shop|retail)/i],
   ['出租场地，找商业地产经纪人','Rent it out through a commercial property agent','commercial property leasing',/出租场地|场地租赁|商业地产|commercial (?:property|real estate|leasing)|venue rental/i]
  ]
 }
 // A source the asker received or read need not be something the requested
 // person built. Split only at an independent request with its own task.
 // Keep dependencies ("someone who can fix this"), restrictions and places.
 function focusRequest(input){
  const clauses=input.split(/(?<=[，,。;；！？!?\n])|(?<=\.)(?=\s|$)/)
  if(clauses.length<2)return input
  const ask=/^(?:(?:所以|现在|但|其实|接下来|然后)?(?:我们|我)?(?:现在|真正|只|更)?(?:想|要|希望|需要|打算)?(?:请|麻烦)?(?:帮我|帮我们)?(?:找|寻找|请教|认识|联系|聘请|招聘|推荐|约一|约个|咨询)|(?:please |can you |help me |now )?(?:find|recommend|introduce|connect|show|suggest|who (?:has|built|can)|(?:i|we)(?:['’]m|['’]re| am| are| would|['’]d)? (?:need|want|like|looking|seek|hope))\b)/i
  const start=clauses.findIndex(part=>ask.test(part.trim()))
  if(start<1)return input
  const task=clauses.slice(start).join('').trim()
  const taskHead=clauses[start].trim()
  if(/(?:这|那)(?:个|位|家|款|项|套|类|种|些|份|样|方面)|上述|前述|同样|当地|本地(?:的|人)|同城|刚才|(?:他|她|它)(?:们|的)|\b(?:this|that(?! (?:built|created|ran))|these|those|same|such|their(?! (?:X|Twitter|email|contact|profile|LinkedIn)\b)|it|them|above|local(?:ly)?|there)\b/i.test(taskHead))return input
  const concrete=/(?:做过|负责(?!人)|处理过|经手过?|运营过|搭建|开发(?!者)|设计过|研究(?!员|者)|主导|擅长|熟悉|实现|上线).{2,}|\b(?:built|build|managed|ran|handled|developed|designed|studied|led|implemented|speciali[sz](?:es?|ing) in|experienced in)\s+\S+/i.test(taskHead)
  // If the entire ask is just "someone suitable", let the normal one-step
  // clarification run instead of treating the received item as a product.
  const broad=/^(?:我|我们)?(?:想|希望|需要)?(?:请教|找|认识|联系)(?:一?[个位名])?(?:(?:靠谱|合适|懂行|厉害)的)?人(?:聊聊)?[。！？?! ]*$|^(?:please )?(?:find|recommend)(?: me)? someone(?: great| suitable)?[.?! ]*$/i.test(task)
  if(!concrete&&!broad)return input
  const reported=/(?:收到|拿到|看到|看过|读到|听到|得知|获悉|发来|发给|(?<!开|研|触)发了|寄来|转给|递给|给(?:我|我们)?的|提供的|手头只有|手上只有)|\b(?:received|sent|shared|forwarded|gave|showed|attached|i (?:saw|read|heard|only have|was given)|we (?:saw|read|heard|only have|were given))\b/i
  const constraint=/[@%％]|https?:|必须|需要|限定|要求|排除|除去|不(?:要|找|考虑|包括|能)|只能|只要|至少|最多|仅限|时间|地点|最好|优先|推特|领英|账号|联系方式|邮箱|过去.{0,4}年|20\d\d|\b(?:must|only(?! have)|exclud(?:e|ing)|except|without|no|not|require\w*|at least|within|ideally|prefer\w*|before|after|since|twitter|linkedin|X)\b/i
  const keep=clauses.slice(0,start).filter(part=>!reported.test(part)||constraint.test(part)||
   places.some(([cue])=>cue.test(part))||requiredText(part.trim())!==part.trim())
  return keep.length===start?input:(keep.join('')+(keep.length?' ':'')+task).trim()
 }
 // Preserve a concrete piece of past work even if its subject is outside
 // the product vocabulary. A generic profession picker adds no information.
 function experienceObject(s){
  const work=s.match(/(?:请教|找|认识|推荐|联系)(?:[一二两三几\d]?[个位名])?(?:亲自|真正|实际)?(?:做过|经手过|处理过|负责过|主导过|运营过)([\u3400-\u9fff]{4,22}?)(?=的(?:人|同行|专家|团队)|、)/)?.[1]
  return work&&!/^(?:不同|类似|相关|这个|这种|大型|很多|一些|多个|各种|各种各样|同样|这类|这些|那类|一样)+(?:的)?(?:项目|事情|工作|产品|业务|生意)$/.test(work)?work:''
 }
 // Clarify the decision that changes the search, never the site to use.
 // This runs before exchange discovery so an unspecified exchange doesn't
 // silently become an acquisition marketplace. A click is the final answer.
 function businessQuestion(input){
  if(!input||input.includes(' · '))return null
  const q=focusRequest(input).trim()
  const exchange=/交易所|\bexchanges?\b/i.test(q)
  const marketplace=/双边平台|交易平台|撮合平台|交易市场|\b(?:marketplaces?|two[- ]sided (?:platforms?|markets?))\b/i.test(q)
  const overseas=/出海|拓展海外|开拓海外|进军海外|海外扩张|国际扩张|\b(?:go(?:ing)? global|(?:expand\w*|launch\w*|grow\w*|scal\w*|sell\w*|tak\w*|bring\w*|enter\w*)\b.{0,40}\b(?:internationally|abroad|overseas|globally|foreign markets?|international markets?)|international expansion)\b/i.test(q)
  const growth=/增长|增加收入|扩大业务|做大|生意.{0,5}做起来|\b(?:growth|grow(?:ing)?|scal(?:e|ing) up)\b/i.test(q)
  if(!exchange&&!growth&&!overseas)return null
  // A self-introduction can contain a title. Only treat a title as the
  // requested person's job if it survives removing that introduction.
  const ask=q.replace(/^(?:我(?:们)?是|作为|i(?:['’]m| am)|as an?)\s*[^，,。;.!?]{0,35}(?:创始人|创业者|投资人|工程师|founder|investor|engineer|ceo)[，,。;.!?\s]+/i,'')
  if(typeof ScoutProblem!=='undefined'&&ScoutProblem.plan(q))return null
  if(/\b(?:at|of|from|called) (?:[A-Z]\w+ )?Growth [A-Z]\w+/.test(ask))return null
  if(jobs.some(j=>j[1].test(ask))||/@\w|https?:|现任|那位|见过|名字|姓氏|同名|找回|作者|研究|论文|招聘|公开发过|发帖|原帖|推文|个人主页|\b(?:who (?:founded|wrote|authored)|currently|spoke to|met|reconnect|last name|research|papers?|authors?|hire|hiring|tweets?|posted|at [A-Z][a-z]+ (?:inc|ltd))\b/i.test(ask))return null
  // Objective, mechanism or evidence already supplied. Let the corresponding
  // specialist planner handle these, including exclusions and numeric limits.
  const specific=[
   /获客|拉新|留存|转化|续费|付费|流失|订阅取消|活跃|买家|卖家|买方|卖方|供给|出价|成交|交易量|挂牌|入驻|流动性|做市|撮合引擎|风控|尽调|冷启动|竞拍|验证|核实|核验|投放|投流|广告|下载|注册|安装|咨询量|询盘|房东|司机|商户|营销|投融资|融资|募资|本地化|经销|代理商|销售|推广|分销|渠道|合规|牌照|报关|物流|翻译|签约|合同/,
   /客户|客群|客源|转介绍|产能|团队扩招|内容增长|用户增长|收入增长|营收增长|增长率|植物|生长|\d+\s*(?:倍|[%％])/,
   /\b(?:acquisition cost|acquiring users|user acquisition|retention|churn|conver(?:t\w*|sions?)|sign[- ]?ups?|renewals?|trials?|onboarding|active users|hosts?|drivers?|merchants?|customers?|buyers?|sellers?|suppliers?|vendors?|listings?|liquidity|market making|market makers?|order books?|diligence|underwriting|verification|verified|cold start|closed deals?|volume)\b/i,
   /\b(?:seo|ads?|advertis\w*|downloads?|installs?|marketing|sales|fundrais\w*|funding|locali[sz]\w*|distribution|partners?|distributors?|compliance|licen[cs]\w*|translation|logistics|partnerships?|growth[- ](?:rate|equity|capital|fund|stage|manager|marketing)|(?:revenue|user|organic|product[- ]led|population|economic|plant|cell|hair|tumor|muscle) growth|plants?|crops?|food)\b/i
  ]
  if(specific.some(test=>test.test(ask)))return null
  const best=/最牛|厉害|最好|顶尖|高手|大牛|最强|行家|最懂|最擅长|牛人|\b(?:best|top|leading|greatest|most (?:experienced|successful|qualified))\b/i.test(ask)
  if(exchange){
   if(/现金流|收益权|应收|加密|区块链|币圈|数字资产|虚拟币|数字货币|证券|股票|期货|外汇|碳交易|商品交易|币安|上交所|纳斯达克|\b(?:crypto\w*|bitcoin|decentrali[sz]ed|stock|securities|equities|forex|commodity|carbon|energy|currency|foreign|cash[- ]flow|recurring revenue|digital asset|binance|coinbase|nasdaq|nyse|dex|cex|student|language|data|knowledge|email|file)\b/i.test(q))return null
   if(best||growth||/(?:做|开|搭建|成立|运营|建)(?:一[家个])?交易所|\b(?:start|run|build|launch)(?:ing)? (?:an?|our|my) exchange\b/i.test(q))
    return {prompt:'Which market should they have experience in?',choices:['Cash-flow marketplaces','Crypto exchanges','Stock exchanges']}
   return null
  }
  if(overseas)return {prompt:'What do you need first in a new market?',choices:goals.overseas.map(row=>row[1])}
  if(marketplace)return {prompt:'Where is your marketplace getting stuck?',choices:['Help sellers list inventory','Reach more buyers','Improve marketplace matching']}
  if(/增长|增加收入|扩大业务|做大|生意.{0,5}做起来|\bgrowth\b|\b(?:business|startup|app|platform|company|product|audience|brand|venture|store|shop|saas|revenue|subscriptions?)\b/i.test(q))
   return {prompt:'Which part of growth matters most?',choices:['Reduce user acquisition cost','Improve trial-to-paid conversion','Raise the retention rate']}
  return null
 }
 function infer(input){
  input=focusRequest(input)
  const required=requiredText(input)
  // A rejected plan is context, not a request for an investor. Keep the
  // original requirements for exclusion checks, and scope negation to the
  // object of the verb so a subsequent, positive request still counts.
  const active=required
   .replace(/(?:不(?:是(?:在|为了|要)?|想|要|需要|打算|考虑|准备|用|再|会)?|没有(?:在|打算|计划)?|要不要|是否)(?:去|做|进行|找|寻找|接触|联系)?(?:融资|募资|筹资|筹款|投资人|投资者|融(?:一轮|种子轮?|天使轮?|[a-d]轮))/gi,' ')
   .replace(/\b(?:not|no(?: longer)?|don['’]t|do not|aren['’]t|isn['’]t|won['’]t|whether to) (?:(?:currently|planning on|planning to|looking to|looking for|seeking|want to|want|need to|need) )?(?:fundrais(?:e|ing)|rais(?:e|ing) (?:an? |our |my )?(?:(?:pre[- ]?)?seed(?: round)?|series [a-d]|money|capital|funds?|funding)|(?:an? )?(?:investors?|investment|funding))\b/gi,' ')
  const declinedFunding=active!==required
  const goal=active.replace(/不(?:打算|需要|准备|想|在)?招聘|\b(?:not|aren['’]t|isn['’]t) (?:currently )?(?:hiring|recruiting)\b/gi,' ')
  const cn=/[\u3400-\u9fff]/.test(input)
  const displayCN=typeof localCN==='undefined'?cn:localCN
  const t=(a,b)=>displayCN?a:b
  const service=collectionService(goal,displayCN)
  // Separate the asker's own business from the experience being requested.
  // Looking for advice from an operator does not make the operator a consultant.
  const program=loyalty.test(goal)
  const request=program?goal
   .replace(/^(?:(?:我|我们)(?:是|创办|开了?|经营|有|在)[^，。！？,;]{1,55}[，。！？,;]|(?:i|we) (?:run|own|founded|started|operate|am|are|have) [^,.;!?]{1,80}?(?:[,.;!?]|\s+and\s+(?=(?:want|need|would like|am looking|are looking))))\s*/i,
    prefix=>/找|请教|认识|联系|推荐|需要|\b(?:looking|seeking|find|want|need|meet|connect|talk)\b/i.test(prefix)?prefix:'')
   .replace(/(?:不找|不要|排除|不是|不需要|别(?:给我)?(?:推荐|找))(?:只做|只会|做)?(?:咨询|顾问|创始人|创业者)|\b(?:no|not|excluding|exclude) (?:an? )?(?:founders?|advis[oe]rs?|consultants?)\b/gi,' '):goal
  const target=request.split(/(?:帮我找|想找|找几位|希望认识|looking for|help me find|find me|connect me with)\s*/i).at(-1)
   .replace(/^(?:我是|作为|我是一名|i am |i['’]m |as a )[^\n，。,.]{0,40}(?:投资人|创业者|创始人|研究员|工程师|founder|investor|developer|researcher)\s*[，。,.]\s*/i,'')
  const consultancy=program&&/顾问|咨询师|只做咨询|\b(?:advis[oe]rs?|consultants?)\b/i.test(target)
  const direct=/亲自|本人|实际|自己|操盘|\b(?:personally|actually|themselves|who (?:has )?(?:ran|run|managed|operated))\b/i.test(target)
  const operated=program&&(!consultancy||direct)&&operating.test(target)&&!/没有(?:实际|亲自)?(?:做过|运营过|管理过)|未曾(?:做过|运营过)|\b(?:never|has not|hasn['’]t|did not|didn['’]t) (?:actually )?(?:run|ran|managed?|operated?)\b/i.test(target)
  const advisor=consultancy&&!operated
  const scopedTarget=audienceScope(target)
  const workIntent=!operated&&!advisor&&(workRequest(goal)||releaseWorkflow(required)&&!conversionGoal.test(required)||
   scopedTarget!==target&&/\b(?:built|developed|created|shipped|launched)\b|做过|开发过|谁做/.test(goal.toLowerCase()))
  const explicit=jobs.some(j=>j[1].test(scopedTarget))
  const dealRequest=/(?:投过|投资过|领投过|出资过)[^，。？！,;]{1,32}(?:的(?:人|有谁)|的是谁)|(?:谁|哪些人)(?:曾经)?(?:投资过|投过|领投过)|\bwho (?:has |personally )?(?:invested in|backed)\b/i.test(target)&&!/(?:没|未|没(?:有|怎么)|不曾)(?:投过|投资过)|投过(?:简历|稿|票|广告|放)/.test(target)
  const seekingLead=/(?:谁|找|寻求|需要).{0,15}(?:领投|跟投)|\b(?:who|investor|fund|someone|looking for|need|seeking)\b[^.!?]{0,46}\b(?:lead|anchor|join|back|participate in|co-lead) (?:a |an |our |my |this |the )?(?:next )?(?:seed|pre[- ]?seed|series [a-d]|funding )\b/i.test(goal)
  const fundraising=dealRequest||seekingLead||/融\s*(?:首轮|一笔|第[一二三]笔|\d[\d,.]*\s*(?:万|亿|[mMkK])?(?:美元|欧元|人民币|元)?)?.{0,7}(?:种子轮|pre[- ]?seed|[A-D]\s*轮)|融资|筹资|筹款|融(?:一轮|天使|种子|[ABC]轮|pre[- ]?seed)|募资|rais(?:e|ing) (?:a |our |my )?(?:pre.seed|seed|capital|funding|series)|fundrais/i.test(goal)
  const paying=/转付费|付费转化|试用.{0,18}付费|转化率|trial.to.paid|\btrials?\b.{0,38}\b(?:paid|paying|upgrades?|convert)\b|conversion rate/i.test(required)||
   /付费墙|paywall/i.test(required)&&(!releaseWorkflow(required)||conversionGoal.test(required))
  const sales=typeof ScoutPurpose!=='undefined'&&ScoutPurpose.sales(goal)
  const leads=/获客成本|投放成本|用户留存|用户流失|客户流失|内容营销|自然搜索流量|SEO.{0,10}增长|user acquisition|churn rate|retention rate|\bchurn\b|improv(?:e|ing) retention|\bSEO (?:growth|specialist|strategist)/i.test(required)
  const implementation=/接入|调试|排障|排查|超时|集成|对接|debug|integrat(?:ing|ion)|timeouts?/i.test(required)
  const engineering=/网关|路由|推理部署|开源|开发套件|API|\bSDK\b|open.source|inference|gateway/i.test(required)
  const partner=/技术合作|联合开发|technical partnership/i.test(required)
  const productRequest=workIntent||typeof ScoutMarket!=='undefined'&&(ScoutMarket.needs(goal)||/谁做过.{3,28}(?:产品|服务)|(?:有过|做过|上线过|发布过).{1,32}(?:产品|软件|应用).{0,8}(?:人|团队)|who (?:built|launched|shipped) (?:an? |the )?(?:product|service|software|app) (?:for|to)/i.test(goal))
  const overseasGoal=input.includes(' · ')&&goals.overseas.find(g=>g[1]===input.split(' · ').at(-1).trim())
  const inferRole=explicit?'':overseasGoal?overseasGoal[4]:operated?'operations':advisor?'advisor':fundraising?'investor':sales?'sales':paying||leads?'growth':partner&&engineering?'founder':implementation&&engineering?'developer':/论文作者|发表.{0,20}论文|wrote (?:the |a )?paper/i.test(required)?'researcher':productRequest?'founder':''
  const vague=goal.replace(/(?:[一二两三四五六七八九十几多\d]+\s*(?:个|名|位)|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b)\s*/gi,'').replace(/\s+/g,' ').trim()
  const question=(prompt,choices)=>({prompt,choices})
  const ask=(prompt,kind)=>question(prompt,goals[kind].map(([zh,en])=>t(zh,en)))
  const nextStep=()=>ask(t('你最希望对方帮你推进哪件事？','What would you like help with first?'),'project')
  let clarify=null
  if(!input.includes(' · ')&&!inferRole&&!explicit&&/^(?:(?:i|we) (?:need|want)|find|recommend|help me find|looking for) (?:me )?(?:(?:the|a) )?(?:(?:best|great|right|top|ideal) )?(?:someone|person|expert|people|specialist|advisor) (?:to help (?:me |us )?(?:with )?|for |with )?(?:our |my |a |the )?(?:product )?launch[?!. ]*$|^(?:我们|我)?(?:需要|想)?找(?:一位|个)?(?:最好的|厉害的|高手)?(?:人|专家|高手)帮(?:忙|我们|我)?(?:做|搞)?(?:产品)?(?:发布|上线)[。？ ]*$/i.test(goal.trim()))
   clarify=question(t('发布前最需要解决哪一件事？','What’s holding up your launch?'),[t('找到第一批用户，找增长负责人','Reach early customers with a growth lead'),t('解决产品开发问题，找开发者','Finish the product with a developer'),t('找有融资经验的投资人','Raise funding with an investor')])
  const collaboration=/合作伙伴|合作者|找人合作|\b(?:partners?|collaborators?|someone to collaborate with)\b/i.test(goal)
  const unsettled=/没(?:有)?(?:想好|想清楚|定好|确定|决定)|还没定|不确定|不知道|没方向|怎么分工|谁来做什么|\b(?:not (?:yet )?sure|unsure|undecided|no idea|haven['’]t (?:decided|figured out)|how to split (?:the )?work)\b/i.test(goal)
  // Unsure whom to ask is different from being unsure what they would do.
  const assigned=collaboration&&(/(?:负责|擅长|承接|承担|主导|协助|开发|搭建|设计|运营|帮忙|帮我们|帮我(?!们))(?!什么|哪|谁|分工|比较好|[做干]什么|找|联系|推荐|介绍|看看|想想)[\u3400-\u9fffA-Za-z]{2,}|销售|获客|选址|投放|联合开发|做推广/.test(goal)||
   /\b(?:sales|marketing|distribution|recruiting|design|engineering|fundraising|acquisition|retention|conversion|to (?:help (?:us |me )?)?(?:run|lead|build|design|develop|implement|market|sell|manage|organize|recruit|produce|expand|launch))\b/i.test(goal))
  const barePartner=/(?:^|[。！？.!?;；，,]\s*)(?:想找人合作|找人合作|(?:(?:i|we) (?:am |are )?|i['’]m |we['’]re )?(?:just )?(?:looking for|find|need) (?:an? )?(?:good |suitable |business )?(?:partner|someone to collaborate with))[。！？.?! ]*$/i.test(goal.trim())
  if(!input.includes(' · ')&&!explicit&&!inferRole&&!/[A-Za-z]+(?:\s+[A-Za-z]+)?\s*(?:公司|团队)|\b(?:at|of) [A-Z]\w+/.test(input)){
   if(!assigned&&(barePartner||collaboration&&unsettled||/^(?:想|打算|我想|我们想|请帮我|希望|找人|想找人|需要|要)?(?:找|认识|聊聊|请教|对接)?.{0,14}(?:合作者|合作伙伴|合适的人聊聊|有人脉的人|认识点人|找个方向|从哪入手)[？。！? ]*$/.test(goal.trim())))
    clarify=question(t('这次合作最需要对方带来什么？','What do you need from a partner?'),[t('一起开发产品，找技术合伙人','Build a product with a technical founder'),t('打开销售渠道，找增长负责人','Reach new customers with a growth lead'),t('为项目融资，找投资人','Raise capital from investors')])
   else if(/^(?:想|我|给|帮|请|能否|一下|认识|找到?|联系|推荐|需要|最|高手|大咖|不确定|没想好|不知道|应该|该|和|要|先|谁合适|合适|牛人|厉害|好|合适|的|人|专家|顶尖|优秀|选|谁|是|找出|大牛|位|合作|做|个|聊聊|很|靠谱|牛|AI|方向|懂|擅长|[？?。！,\s，])+$/i.test(vague)||
    /^(?:(?:who (?:is|are)|who['’]s|(?:help me |can you )?find(?: me)?|show me|recommend|suggest|i need) )?(?:the )?(?:very )?(?:best |top |most qualified |good |great |right |ideal )?(?:person|someone|people|experts?|practitioners?|candidates?|talent|contacts?)(?: (?:to (?:ask|contact|talk to|speak to)|(?:for|in|at) ai))?[.?! ]*$/i.test(vague))
    clarify=nextStep()
  }
  // For a broad venture request, choosing a specialist before knowing the
  // operation and the bottleneck can send the user to the wrong profession.
  if(!input.includes(' · ')&&!inferRole&&!explicit&&!clarify&&
    /(?:生意|创业|开店|business|startup|venture)/i.test(input)&&/(?:做起来|迈出第一步|起步|从哪开始|帮.{0,3}创业|off the ground|get started|where to start|starting (?:out|a business)|start my)/i.test(input)&&
    !/融资|投放|开第二|选址|找客户|许可|推广|fundraising|raising|permit|licen[cs]ing|marketing|location|finding customers/i.test(goal)){
   const food=/食品|餐饮|餐馆|食物|\b(?:food|restaurant|catering)\b/i.test(goal)
   clarify=food?ask(t('做餐饮或食品生意，你最需要先解决什么？','What do you need help with first for your food business?'),'food'):
    ask(t('生意起步时，你最想先解决什么？','What do you need help with first to start the business?'),'business')
  }
  if(!input.includes(' · ')&&!inferRole&&!explicit&&!clarify&&/播客|podcasts?/i.test(input)&&/想.*聊聊|找人聊|认识一些|find someone to talk to|talk to someone/i.test(input)&&!/(?:剪辑|音频|录制|降噪|嘉宾|主持人|营销|投放|增长|后期|audio|marketing|advertising|host|guest)/i.test(input))
   clarify=question(t('你希望通过播客达成什么？','What would you like a podcast to help with?'),[t('找合适的主持人谈合作','Partner with a host'),t('找懂这行的嘉宾','Interview an industry expert'),t('请教做过播客营销的增长负责人','Learn from a podcast marketer')])
  if(!input.includes(' · ')&&!inferRole&&!explicit&&!clarify&&!experienceObject(required)&&!/@|(?:作者|论文|现任|CEO|CTO|账号|创立|邮箱)|\b(?:authored|accounts?|authors?|paper|profile|created)\b/i.test(target)&&
   /^(?:想|帮我|我想|我需要|请|我)?(?:认识|请教|找|推荐|联系).{1,28}(?:领域|方向|相关|行业|这块|方面|的|做).{0,10}(?:人|专家|高手|大牛|朋友|同行|团队|牛人)[？。！? ]*$|^(?:i want to |help me )?(?:meet|find|talk to|connect with) (?:someone|people|an? expert) (?:in|working in|who knows|for) .{2,60}$/i.test(target))
   clarify=question(t('你最想和对方聊什么？','What would you like to discuss?'),[t('了解产品，找创始人','The product, with a founder'),t('请教技术实现，找开发者','Implementation, with a developer'),t('聊融资，找投资人','Funding, with an investor')])
  // Reconnecting with a specific person requires an identity clue, even
  // when their occupation and past work are enough for topic discovery.
  if(!/\s·\s+\S/.test(input)&&!/@\w|https?:/i.test(input)){
   const remembered=/见过|见过面|会上遇到|只记得|当时认识|(?:i|we) (?:met|spoke with|talked to)\b/i.test(input)
   const encounter=/见过|遇到|当时认识|聊过|交谈过|碰到过?|偶遇|认识的那|找回|见面的那|和我说过|跟我说过|\b(?:met|talked (?:to|with)|chatted (?:to|with)|spoke (?:to|with)|bumped into|ran into|reconnect with)\b/i.test(input)
   const missingName=/(?:忘了|忘记|记不清|不记得|没记住|没记下|不知道|没问|没留|没记|想不起).{0,12}(?:姓名|名字|叫什么|名片)|(?:姓名|名字|叫什么|名片).{0,12}(?:忘了|忘记|没记|没留|记不清|想不起|不记得|不知道|弄丢|丢了)|\b(?:forgot|forgotten|lost|never (?:got|caught|asked|learned)|(?:can['’]?t|cannot|don['’]?t|didn['’]?t|do not|did not) (?:remember|recall|get|catch|ask|know|write down|save|have))\b.{0,24}\b(?:name|business card|what .{2,6} (?:was|were) called)\b/i.test(input)
   const fragment=/(?:只|仅)(?:记得|知道|留下|写了|有)|线索只有|唯一.{0,6}线索|\b(?:all (?:i|we) (?:have|know|recall|remember)|only (?:clue|detail|thing|note|remember|recall))\b/i.test(input)
   const samePerson=/找回|那(?:个|位|人)|对方的(?:个人)?主页|重新联系|\b(?:reconnect|that (?:person|same)|find (?:her|him|them)|their (?:personal )?(?:profile|account))\b/i.test(input)
   const similar=/类似的|差不多的|像.{0,24}一样的|其他(?:的)?人|另找|\b(?:someone (?:else|like|similar)|another person|other people|similar (?:people|profiles|candidates))\b/i.test(input)
   const unknownEncounter=encounter&&!similar&&(missingName||fragment&&samePerson)
   const surname=/(?:姓(?:氏)?(?:是|为|叫|写的)?\s*[A-Z][a-z'-]+|只(?:写了|知道|记得|有|留下).{0,6}(?:姓氏|姓|名字首字母)|(?:only|just) (?:know|have|remember|got|wrote down) (?:a |the |their |his |her )?(?:family name|surname|last name))/i.test(input)
   const partial=surname||/(?:笔记|记录|只记得|只知道|全名|名字不全).{0,32}[“"「][A-Z][a-z-]+(?=[，、\s,」”"])|(?:only|just) (?:know|have|remember) (?:a |the |their |his |her )?first name/i.test(input)
   const vagueIdentity=/(?:只(?:写|记|留|知道|记得)了?|只有|仅有|就一个|only (?:have|wrote|know|remember|the name|says?)).{0,24}\b[A-Z][a-z'-]{1,30} [A-Z][a-z'-]{1,30}(?![a-z])/i.test(input)&&/(?:嘉宾|活动|名片|上次|会场|见面|同事|speaker|met |event|guest|panelist|conference)/i.test(input)
   const sameName=/(?:哪一?位|哪一个|同名|which one|which .{2,26} (?:is it|should i contact))/.test(input)&&/\b[A-Z][a-z-]{1,25} [A-Z][a-z-]{1,25}\b/.test(input)
   const sharedBackground=/co[- ]?founder|联合创始人/i.test(input)&&/my notes|which (?:person|one|founder)|who should|哪位|哪一个|只记得/i.test(input)&&/studied|school|graduated|学过|学的|专业|毕业/i.test(input)
   const unnamedEvent=/(?:that |the |yesterday.s |last (?:week|month|night).?s |recent )(?:product )?(?:launch|demo|meetup|event|talk|panel|conference)\b|(?:上次|上周|昨天|前天|那个|那次|那场).{0,8}(?:路演|发布会|见面会|演示|大会)/i.test(input)
   const singleName=/(?:[Ff]ind|[Ll]ocate|[Rr]each|[Cc]ontact|[Ii]ntroduce me to|[Ww]ho (?:is|was)|[Aa]sk|找|联系|认识)\s+([A-Z][a-z'-]{1,30})\s+(?:from|at|who|that|in|on|after)\b/.test(input)||/(?:找|联系|认识|叫|见过).{0,18}(?:那位|那个人|[A-Z][a-z'-]{1,30})(?! [A-Z])/.test(input)
   if(!similar&&unnamedEvent&&singleName&&!/[“"「《][^”"」》]{3,}|(?:demoed|demonstrated|presented|launched|展示了|发布了)\s*(?:an? |the )?[\p{L}\d]{4}/iu.test(input)){
    clarify=question(t('那次现场演示的产品叫什么？','What was the name of the product they demonstrated?'),[])
    clarify.identity=true
   }else if(unknownEncounter){
    clarify=question(t('你们当时见面的场地叫什么？','What was the name of the venue where you met?'),[])
    clarify.identity=true
   }else if(sharedBackground||(remembered&&/应该找谁|哪位|哪一个|who should|which founder|which person/i.test(input))||partial||sameName||vagueIdentity||/同名.{0,30}(?:不确定|分不清|无法确认|不知道|哪位|是谁)|不确定.{0,28}(?:哪一?位|同名)|(?:several|two|multiple) (?:people|profiles|users).{0,24}(?:same name|named|called)/i.test(input)){
    // Names and locations are facts the user must supply, never preset guesses.
    clarify=question(sharedBackground?t('这位联合创始人具体负责什么？','What did this cofounder work on?'):
     vagueIdentity?t('这位嘉宾参加的是哪场活动？','Which event did this guest attend?'):
     remembered?t('你们当时聊到的产品叫什么？','What was the name of the product you discussed?'):
     t('对方当时在哪个机构工作？','Which organization did this person work for?'),[])
    clarify.identity=true
   }
  }
  if(!input.includes(' · ')&&!clarify&&/场地|铺面|空地|\b(?:venue|empty space)\b/i.test(input)&&
   /做点事|靠谱的人|干点什么|一起做点|谁合适|找个人|someone to (?:partner|work) with|do something/i.test(input)&&
   !/运营|策划|主办|装修|租赁|快闪|策展|展览|工作坊|开店|市集|演出|餐厅|workshop|organizer|retail|restaurant|operator/i.test(input)){
   clarify=ask(t('你希望这处场地的主要用途是什么？','How would you like to use the space?'),'venue')
  }
  if(!clarify&&!explicit&&!inferRole&&!assigned&&!input.includes(' · ')&&!/@\w|https?:|\b(?:author|paper|creator|founder|engineer|hire|investor)\b|作者|论文|创始人|工程师|招聘|投资人/i.test(goal)){
   const uncertain=/不知道(?:该|要)?找谁|不确定.{0,6}(?:人选|应该找谁|谁合适)|还没想好|没有具体方向|不知道从哪|not sure (?:who|what)|no idea (?:who|where)|not yet sure|somebody good|someone great/i.test(goal)||declinedFunding&&(unsettled||/应该找谁|谁合适|谁能帮忙|找人聊聊|who should (?:we|i) (?:talk to|ask|contact)/i.test(goal))
   const unspecified=cn&&!explicit&&!inferRole&&!vague.replace(/(?:我们|我|最近|这阵子|在|想|在考虑|想要|打算|准备|试试|做|搞|干|试|开始|点|一些|个|什么|有点|新|东西|项目|事情|事|方向|想法|能|可以|否|不|请教|请|帮|找|寻找|介绍|认识|推荐|来|给|联系|几个|几位|聊聊|值得|一|聊|说说|交流|下|的|人选|人|谁|吗|呢|啊|有|都|[，。？！、,?!. ])/gu,'')||/^(?:i(?:'m| am)? |we(?:'re| are)? )?(?:want to |looking to |thinking (?:of|about) )?(?:start|try|do|build)(?:ing)? something (?:new|different)(?:[,.?! ]+(?:who|can you|anyone|someone|could you|find|suggest|help me).*)?$/i.test(vague)&&!/\b(?:in|about|with|for|expert|using|around)\b/i.test(vague)
   const generic=unspecified||typeof ScoutPurpose!=="undefined"&&ScoutPurpose.unspecified(input)||/^(?:这个|这类|该|那个)(?:方向|项目|领域|行业)|下一阶段.*(?:不知道|还没定)|\b(?:for the next phase|figuring out what kind of help|in this field|in this area)\b|拓展人脉|找点机会|找点事情|认识.{0,5}(?:厉害|有意思|靠谱|合适)的?人|找.{0,4}(?:厉害|靠谱|合适)的?人[，。？?! ]*$|扩大圈子|expand (?:my|our) network|connect (?:me )?with (?:great|interesting|the right) people|explore opportunities/i.test(input)
   if((uncertain||generic)&&input.length<(cn?64:145)&&!/(?:增长|获客|留存|转化|成本|融资|产品上线|技术|销售|付费|推出|合作伙伴|[0-9]+%|\b(?:sales|fundraising|raise|retention|churn|build|growth|launch|acquisition|revenue|conversion)\b)/i.test(goal))clarify=nextStep()
  }
  if(!clarify?.identity)clarify=businessQuestion(input)||clarify
  if(clarify&&declinedFunding)clarify.choices=clarify.choices.filter(s=>!/融资|投资人|\b(?:investors?|funding|capital)\b/i.test(s))
  if(service&&!explicit&&!clarify?.identity)clarify=service.prompt&&!input.includes(' · ')?{prompt:service.prompt,choices:service.choices}:null
  const leadRound=seekingLead&&/领投|\b(?:lead|co-lead|anchor)\b/i.test(goal)
  return {inferRole,clarify,target,cn,workIntent,required,operated,advisor,service,leadRound}
 }
 // For named works prefer explicit authorship and dates over topical similarity.
 function route(input){
  for(const agent of [typeof ScoutCli!=='undefined'&&ScoutCli,typeof ScoutDiscussions!=='undefined'&&ScoutDiscussions,typeof ScoutExperiments!=='undefined'&&ScoutExperiments]){
   const request=agent&&agent.intent(input)
   if(request)return request
  }
  const maintainer=typeof ScoutMaintainers!=='undefined'&&ScoutMaintainers.intent(input)
  if(maintainer)return maintainer
  const guide=typeof ScoutGuides!=='undefined'&&ScoutGuides.intent(input)
  if(guide)return guide
  const answer=typeof ScoutAnswers!=='undefined'&&ScoutAnswers.intent(input)
  if(answer)return answer
  const fix=typeof ScoutFixes!=='undefined'&&ScoutFixes.intent(input)
  if(fix)return fix
  const special=(typeof ScoutEngineering!=='undefined'&&ScoutEngineering.intent(input))||(typeof ScoutExamples!=='undefined'&&ScoutExamples.intent(input))
  if(special)return special
  const contribution=typeof ScoutMaintainer!=='undefined'&&ScoutMaintainer.intent(input)
  if(contribution)return contribution
  const invention=typeof ScoutOrigin!=='undefined'&&ScoutOrigin.intent(input)
  if(invention)return invention
  const book=typeof ScoutBook!=='undefined'&&ScoutBook.intent(input)
  if(book)return book
  const creator=typeof ScoutCreatorSearch!=='undefined'&&ScoutCreatorSearch.intent(input)
  if(creator)return creator
  const grouped=typeof ScoutCompanies!=='undefined'&&ScoutCompanies.intent(input)
  if(grouped&&!grouped.companies.some(name=>/^(?:(?:AI|API|LLM|ML|SaaS|IoT|B2B|B2C|SDK|RAG|NLP|VR|AR|XR)\s*){2,}$/i.test(name)))return {route:'company',role:'founder',dimensions:[],...grouped}
  const works=typeof ScoutBuilders!=='undefined'&&ScoutBuilders.intent(input)
  const office=typeof ScoutLeaders!=='undefined'&&ScoutLeaders.intent(input)
  const record=typeof ScoutAttribution!=='undefined'&&ScoutAttribution.intent(input)
  const cn=typeof localCN==='undefined'?/[\u3400-\u9fff]/.test(input):localCN
  if(works)return {route:'builder',role:'developer',...(/\bwho (?:originally )?set up /i.test(input)?{inferred:true,requirements:['Original creator']}:{}),name:works.name||'',dimensions:works.products,requireX:works.requireX,requireGitHub:!!works.requireGitHub}
  if(office)return {route:'leader',...office,dimensions:[]}
  if(record){
   const order=record.position===-1?(cn?'末位作者':'last author'):record.position?(cn?'第 '+record.position+' 作者':'author #'+record.position):''
   return {route:'attribution',role:'researcher',dimensions:[record.year,record.venue,...record.hints||[],record.phrase,order].filter(Boolean).map(String)}
  }
  return null
 }
 function portrait(input,p,norm,terms){
  input=focusRequest(input)
  const {inferRole,target,cn,workIntent,required,operated,advisor,service,leadRound}=infer(input)
  const displayCN=typeof localCN==='undefined'?cn:localCN
  const has=(str,k)=>!!k&&(' '+norm(str)+' ').includes(' '+norm(k)+' ')||!!k&&cn&&str.toLowerCase().includes(k.toLowerCase())
  const specific=route(input)
  if(specific){
   const ctx={topic:input,preferences:[],excluded:[],name:'',org:'',region:'',must:'',minimum:1,dimensionKeys:specific.dimensions,...specific}
   const query=[ctx.org,ctx.role,...ctx.dimensions].filter(Boolean).join(' ')
   ctx.query=query
   ctx.requireX=ctx.requireX||!!(typeof ScoutX!=='undefined'&&ScoutX.intent(required).requireX)||/必须.{0,8}(?:推特|X)|must have (?:an? )?(?:Twitter|X)\b/i.test(input)
   const features=s=>ctx.dimensions.filter(k=>has(s,k))
   const roleOK=s=>ctx.route==='maintenance'?/^Maintainer · /.test(s):ctx.route==='guides'?/ · DEV$/.test(s):ctx.route==='answers'?/Stack Overflow/.test(s):['engineering','maintainer','fixes','discussions','cli'].includes(ctx.route)?/^Developer\b/.test(s):ctx.route==='examples'?/author|creator/i.test(s):['company','book'].includes(ctx.route)?/founder/i.test(s):ctx.route==='leader'?ScoutLeaders.roleOK(s,ctx.role):['builder','creator','origin'].includes(ctx.route)?/developer|creator|inventor|original proposal/i.test(s):/research|author/i.test(s)
   return {ctx,features,roleOK,taskOK:s=>features(s).length===ctx.dimensions.length,preference:()=>[],placeOK:()=>true,has,query}
  }
  const literal=key=>has(required,trim(p[key]))?trim(p[key]):''
  const social=typeof ScoutX!=='undefined'?ScoutX.intent(required):{}
  const person=social.name||literal('name')||target.match(/(?:创始人|联系人|研究员|找|联络|CEO|CTO|investor|founder)\s*([A-Z][a-z]{1,22}(?: [A-Z][a-z'-]{1,22}){1,3})(?=\s*(?:[。?，,.！]|$))/)?.[1]||''
  const entity=target.match(/\b(?:founded|started|created|co[- ]?founded|founder of) (?:the )?(?:(?:venture|investment|private equity) (?:firm|fund) |company |startup )?([A-Z][a-zA-Z0-9-]+(?: [A-Z][\w-]+){0,4})(?:[?,.]|$)/)?.[1]
  const token=entity||target.match(/\b([A-Z][a-z]+ of [A-Z][a-zA-Z]+)(?:[?,.]|$)/)?.[1]||target.match(/(?:at|of|called|founded|for)\s+([A-Z][\w.-]*(?: (?:of )?[A-Z][\w.-]*){0,3})(?:[,?.]|$)/)?.[1]||
   target.match(/\b([A-Z][A-Za-z0-9.-]+(?: [A-Z][a-z]+)?)\s*(?:的|那位|现任|负责|兼任|\s+的)/)?.[1]||
   target.match(/(?:at|of) ([A-Z][\w-]+),/)?.[1]||''
  let org=literal('org')||token.replace(/\.$/,'')
  if(typeof ScoutCompanies!=='undefined'&&ScoutCompanies.descriptor?.(org,required))org=''
  if(/^(?:AI|(?:LLM |API |AI )?(?:Gateway|Router)|LLM|API|SDK|CTO|CEO|VC|X|SaaS|B2B|apps?|enterprise|linkedin|twitter|(?:the )?company|startup|team|fund|firm|none|unknown)$/i.test(org)||org===person||social.name&&!literal('org')&&person.includes(org))org=''
  const req=org?lead(target)||target:target
  const targetClause=req.match(/(?:[。，！？；,;]|^)\s*((?:我(?:们)?|希望|想|需要|请帮我|请){0,3}(?:找|认识|请教|联系|采访|推荐)[^。！？]*?(?:创始人|创业者|创办人|技术合伙人|投资人|工程师|开发者|负责人)[^。！？]*)/)
  // Do not intersect the requested job with the requester's job or a team
  // mentioned in the setup. Retain combined roles in the actual request.
  const asked=req.match(/(?:^|[.!?;，,。！？]\s*|\b(?:so|and|but|need to|want to|would like to) )((?:which|find|meet|recommend|introduce me to|connect me with|(?:i|we) (?:need|want)|looking for)\b[^.!?]{0,96}?\b(?:(?:co[- ]?)?founders?|engineers?|developers?|researchers?|investors?|partners?|ceo|cto)\b.*)$/i)?.[1]
  const jobScope=audienceScope(targetClause?.[1]||asked||req)
  const targetJob=jobScope.replace(/(?:\b(?:designed |made |software |tools? |products? |platforms? )for (?:our |the |other )?(?:engineers|developers|investors|researchers|founders)\b|(?:为|帮|面向|服务于)(?:工程师|开发者|投资人|研究员|创始人)(?=做|开发|打造|提供|使用))/gi,' ')
  let constraints=jobs.filter(j=>j[1].test(targetJob))
  if(social.handle&&/账号.{0,15}(?:姓名|是谁|叫什么)|公开使用的姓名|(?:name|who).{0,28}(?:handle|account)/i.test(input))constraints=[]
  if(entity&&/\bwho (?:started|created|founded)\b/i.test(input))constraints=jobs.filter(j=>j[0]==='founder')
  if(inferRole&&!entity)constraints=jobs.filter(j=>j[0]===inferRole)
  if(inferRole==='sales')constraints=[['sales',null,/\b(?:sales|account executive|business development|commercial|revenue|founder|ceo|go.to.market|GTM|partnerships)\b|销售|商务|创始人|首席执行官/i]]
  if(inferRole==='advisor')constraints=[['advisor',null,/顾问|咨询师|\b(?:advis[oe]r|consultant)\b/i]]
  if(operated&&constraints.some(v=>v[0]==='operations'))constraints=[['operations',null,/运营|负责人|经理|店长|总监|主理人|店主|\b(?:operator|operations|manager|director|head|lead|owner|coordinator|supervisor)\b/i]]
  if(!constraints.length&&!social.handle&&trim(p.role))constraints=jobs.filter(j=>j[1].test(p.role))
  let role=constraints.map(j=>j[0]).join(' + ')||trim(p.role)
  if(!constraints.length&&/^(?:expert|specialist|professional|someone|person|employee|entrepreneur|team|unknown)s?$/i.test(role))role=''
  const scoped=!org&&!person&&!service&&/^(?:founder|CEO|CTO|developer)$/.test(role)
  const localSetup=jobScope!==required&&required.includes(jobScope)&&/^(?:our (?:engineers|developers|team|company|founders)|we (?:have|are)|i (?:am|work))\b|^(?:我们|我司|我是)/i.test(required)
  const geography=scoped?areaScope(required):null
  const customerMarkets=geography?.markets||[]
  const location=localSetup&&scoped?areaScope(jobScope).location:geography?.location
  const suggested=trim(p.region)
  const marketHint=places.some(([r,area])=>(customerMarkets.includes(area)||localSetup&&r.test(required)&&!r.test(jobScope))&&(suggested===area||r.test(suggested)))
  const region=service?.city||(scoped?location:places.find(([r])=>r.test(/investor|partner/.test(role)?required:req))?.[1])||
   (!marketHint&&(required===input||has(required,suggested))?suggested:'')
  // A topic the user wants to discuss is not necessarily a qualification
  // when asking for the holder of a specific office or a named founder.
  const namedScope=org?req.split(/[。！？?]|\.\s+(?=(?:who|which|find|what)\b)/i).find(part=>has(part,org)&&jobs.some(j=>j[1].test(part))):''
  const core=namedScope||(org||operated||advisor?req:required)
  const negatives=[...input.matchAll(/(?:不(?:要|找|考虑|包括)|排除|除去|exclude |excluding |not |no )([^，。,.！;\n]{1,55})/ig)].map(m=>m[1])
  const applyProduct=typeof ScoutMarket!=='undefined'&&(ScoutMarket.relevantRole(role)||workIntent&&/^(?:developer|maintainer|product)$/.test(role))&&!org&&!person
  const investmentRole=/investor|partner/.test(role)
  const stage=investmentRole?(roundStage(core)||(/(?:投过|投资过|领投过|出资过)(?:了)?早期/.test(target)?'early stage':'')):''
  const market=(applyProduct||investmentRole||role==='sales')&&typeof ScoutMarket!=='undefined'?ScoutMarket.identify(input).map(([zh,en,cue,_,test])=>[zh,en,cue,test]):[]
  // Keep a place out of the product keyword checks when it has its own
  // explicit test (person location or supported market).
  const separateAreas=new Set(scoped?[region,geography.location,...customerMarkets].filter(Boolean):[])
  const allTopics=market.length?[...lexicon,...market.filter(v=>!separateAreas.has(v[1])&&!lexicon.some(j=>j[1]===v[1]))]:role==='researcher'&&cn?[...lexicon,...research]:lexicon
  const excluded=allTopics.filter(v=>negatives.some(n=>v[2].test(n)))
  const demand=allTopics.filter(v=>v[2].test(core)&&!excluded.includes(v)&&!(v[1]==='AI'&&/基础设施|生成式|gateway|AI infra|语言模型|大模型|open[- ]source|网关|code.completion/i.test(core)))
  if(releaseWorkflow(required)&&!conversionGoal.test(required)&&role!=='growth'){
   const at=demand.findIndex(v=>v[1]==='paywall conversion')
   if(at>=0)demand[at]=['付费墙','paywalls',/付费墙|\bpaywalls?\b/i]
   demand.push(['无需重新发版','updates without app releases',/无需发版|远程配置|热更新|remote config|over.the.air|without (?:an? )?(?:new )?(?:app )?(?:release|update|build)/i,{test:text=>releaseWorkflow(text)||/远程配置|热更新|remote config|over.the.air/i.test(text)}])
  }
  if(investmentRole&&demand.some(v=>v[1]==='API monitoring')){
   const parent=demand.findIndex(v=>v[1]==='observability')
   if(parent>=0)demand.splice(parent,1)
  }
  if(investmentRole&&/(?:投过|投资过|主导|专投|只找|只考虑|必须).{0,12}钠离子|(?:backed|invested in|led|only|must).{0,30}sodium[- ]ion/i.test(core))
   demand.push(['钠离子','sodium ion',/钠离子|\bsodium[- ]ion\b/i])
  if(required.includes(' · ')){
   const answer=required.split(' · ').at(-1).trim()
   const selected=Object.values(goals).flat().find(([zh,en])=>answer===zh||answer===en)
   if(selected&&!demand.some(row=>row[1]===selected[2]))demand.push([selected[0].split('，')[0],selected[2],selected[3]])
  }
  if(operated)demand.push(['亲自运营会员计划','managed a customer loyalty program',loyalty,{test:loyaltyEvidence}])
  else if(advisor)demand.push(['会员计划咨询','loyalty program consulting',loyalty,{test:s=>loyalty.test(s)&&advising.test(s)}])
  if(service?.facets)for(const row of service.facets)demand.push(row)
  if(demand.some(v=>v[1]==='direct air capture')){
   const broad=demand.findIndex(v=>v[1]==='carbon capture')
   if(broad>=0)demand.splice(broad,1)
  }
  if(stage){
   const old=demand.findIndex(v=>v[1]==='seed')
   if(old>=0)demand.splice(old,1)
   demand.unshift([({'seed':'种子轮','pre-seed':'种子前轮','Series A':'A 轮','Series B':'B 轮','early stage':'早期投资'})[stage],stage,{test:s=>stageMatches(s,stage)}])
  }
  if(demand.some(v=>v[1]==='AI image descriptions'||v[1]==='voice AI')){
   const broad=demand.findIndex(v=>v[1]==='AI')
   if(broad>=0)demand.splice(broad,1)
  }
  if(role==='researcher'&&demand.some(v=>v[1]==='gender classification')&&/商业性别分类系统|人脸性别分类/.test(core)){
   const broad=demand.findIndex(v=>v[1]==='face recognition')
   if(broad>=0)demand.splice(broad,1)
  }
  if(applyProduct&&demand.length>1&&/控制台|报错|录屏|console logs?|network requests?|bug report/i.test(input)){
   const actor=demand.findIndex(v=>v[1]==='customer support')
   if(actor>=0)demand.splice(actor,1)
  }
  // A specific specialty implies the broader clinical sector.
  if(applyProduct&&demand.some(v=>v[1]==='hospitals'||v[1]==='health systems'||v[1]==='dental'||v[0]==='牙科'||v[1]==='outpatient clinics')){
   const broad=demand.findIndex(v=>v[1]==='healthcare')
   if(broad>=0)demand.splice(broad,1)
  }
  if((applyProduct||investmentRole)&&demand.some(v=>v[1]==='dental care')){
   const redundant=demand.findIndex(v=>v[1]==='outpatient clinics')
   if(redundant>=0)demand.splice(redundant,1)
  }
  if(role==='growth'&&/\bSaaS\b/i.test(core))demand.push(['SaaS','SaaS',/\bSaaS\b/i])
  const optional=allTopics.filter(v=>v[2].test(input)&&!v[2].test(core)&&!demand.includes(v)&&!excluded.includes(v)&&v[1]!=='AI')
  if(required!==input){
   if(/\b(?:X|Twitter)\b|推特/i.test(input)&&!/\b(?:X|Twitter)\b|推特/i.test(required))optional.push(['个人 X 账号','Personal X',/https:\/\/(?:www\.)?(?:x|twitter)\.com\/[a-z0-9_]+/i])
   for(const [cue,label] of places)if(cue.test(input)&&!cue.test(required)&&!optional.some(v=>v[1]===label))optional.push([label,label,cue])
   const titles={founder:'创始人',developer:'开发者',maintainer:'维护者',researcher:'研究员',growth:'增长负责人',product:'产品负责人'}
   for(const [label,cue,test] of jobs)if(cue.test(input)&&!cue.test(required))optional.push([titles[label]||label,label,cue,test])
  }
  const must=required===input||has(required,trim(p.must))?trim(p.must):''
  const topic=trim(p.topic)||input
  const precisely=!!org&&!!role&&!(demand.length||/必须|亲自|做过|主导|responsible for|experience (?:in|with)/i.test(req))
  const stop=new Set(terms([role,org,region,person,'founders cofounder scientist research founder manager leads top best people three current please need who entrepreneur experienced companies startup company firm software building technology technology product country business product engineer professional work early world compare one great working help related highly global relevant across from technical founder expert find public expertise strong experience successful currently investment members executives based real world contact look identify direct directly active person engineer hands best building leadership senior leading named recommend team have could should would myself their someone also been seeking thing tell might talk interested like chat'].join(' ')))
  // A channel request is not a qualification (e.g. "retail founders,
  // include their LinkedIn" should not require work on LinkedIn itself).
  const linked=typeof PeopleScout!=='undefined'&&PeopleScout.linkedinRoutes(required).length
  const channelWords=new Set(linked?terms('LinkedIn provide give include show profile link URL contact details account handle personal public verified required Twitter email GitHub'):[])
  for(const word of channelWords)stop.add(word)
  // X authorship, post type and frequency have a separate original-post
  // check. Do not treat those instructions as the subject of the work.
  if(typeof ScoutDemoPost!=='undefined'&&ScoutDemoPost.required(required)){
   for(const k of terms('twitter tweet posted post posting original share sharing shared personally their they own built made demo demonstration show showed regularly creator author developer'))stop.add(k)
   if(/\b(?:first[- ]?hand|personal) (?:accounts?|experiences?)\b/i.test(required))for(const k of terms('first firsthand account experience'))stop.add(k)
  }
  // Date and publishing instructions are checked against the original
  // status. They do not describe the work to look for in a person's bio.
  const postTopic=typeof ScoutPosts!=='undefined'&&ScoutPosts.requested?.(required)?ScoutPosts.subject:s=>s
  const skills=terms(postTopic(must||(required===input?topic:required)).replace(/[^\x00-\x7f]/g,' ')).filter(w=>w.length>2&&!stop.has(w)&&!lexicon.some(v=>demand.includes(v)&&v[2].test(w))).slice(0,6)
  const wanted=precisely?[]:demand
  if(wanted.some(v=>v[1]==='open source')&&wanted.some(v=>['open source publishing','open weights'].includes(v[1])))wanted.splice(wanted.findIndex(v=>v[1]==='open source'),1)
  const alternatives=/或(?:者)?|\bor\b/i.test(core)?wanted.filter(v=>['noise reduction','loudness','speech editing'].includes(v[1])):[]
  const facets=wanted.filter(v=>alternatives.length<2||!alternatives.includes(v)).map(v=>({label:v[displayCN?0:1],en:v[1],test:s=>(v[3]||v[2]).test(s)}))
  if(alternatives.length>=2)facets.push({label:alternatives.map(v=>v[displayCN?0:1]).join(displayCN?' 或 ':' or '),en:'audio options',test:s=>alternatives.some(v=>v[2].test(s))})
  const explicitFacets=facets.length
  if(applyProduct&&!facets.length&&!social.handle){
   const geoWords=new Set([...separateAreas].flatMap(v=>terms(v)))
   const generic=ScoutMarket.genericTerms(postTopic(must||(localSetup?jobScope:core))).filter(w=>!geoWords.has(w)&&!channelWords.has(w.replace(/s$/,''))).slice(0,6)
   for(const term of generic){
    const key=term.replace(/s$/,'')
    facets.push({label:term,en:term,test:s=>terms(s).includes(key)})
   }
  }
  if(!facets.length&&!precisely&&!person&&!social.handle)for(const w of skills)facets.push({label:w,en:w,test:s=>terms(s).includes(w)})
  if(cn&&typeof ScoutDemoPost!=='undefined'&&ScoutDemoPost.required(required)&&!social.handle){
   for(const [en,label] of ScoutDemoPost.productTerms||[]){
    if(core.includes(label)&&!facets.some(f=>f.en===en))facets.push({label,en,test:s=>s.includes(label)||terms(s).includes(en)})
   }
  }
  if(!facets.length&&!org&&!person&&!social.handle&&cn){
   const object=experienceObject(required)
   const selected=object?target.slice(Math.max(0,target.lastIndexOf('请教',target.indexOf(object)))):target
   const experience=linked?selected.replace(/(?:附上?|请?提供|给出|要有|带上|给我|列出|必须有|需要)?(?:个人|本人|公开)?的?\s*(?:领英|\blinkedin\b)\s*(?:账号|账户|链接|网址|主页|资料|联系方式)?/gi,' '):selected
   const subject=postTopic(experience).replace(/(?:我们|我想|想跟|希望|需要|擅长|领域|帮忙|几位|请教|请|想|帮我|寻找|找|推荐|做过|从事|负责|做|认识|本人|合适|顶尖|优秀|最厉害|一位|一名|一个|几位|的|创始人|创业者|股东|投资人|投资者|基金合伙人|工程师|开发者|研究员|研究者|学者|专家|教授|作者|研究|联系|谁|一下|几名|人员|相关)/g,' ')
   if(object)facets.push({label:object,en:object,test:s=>s.includes(object)})
   for(const k of subject.match(/[\u4e00-\u9fff]{2,16}/g)?.slice(0,3)||[])if(!object||!object.includes(k))facets.push({label:k,en:k,test:s=>s.includes(k)})
  }
  const coreWords=wanted.map(x=>x[1])
  const hasTopic=v=>coreWords.includes(v)
  const expertise=hasTopic('LLM gateway')?'AI infrastructure startups building LLM API gateway software':
   hasTopic('podcast')&&hasTopic('audio processing')?'automated podcast audio post production loudness leveling noise reduction software':
   hasTopic('AI infrastructure')&&hasTopic('seed')?'investing in early stage and seed AI infrastructure startups':
   hasTopic('paywall conversion')?'mobile subscription app growth paywalls conversion experimentation':
   hasTopic('model inference')?'inference infrastructure for serving open weight language models':coreWords.join(' ')
  const focus=role==='investor'?'venture capital partner':role==='founder'&&expertise?'founders of':role.replaceAll(' + ',' ')
  const query=[person,org,focus,expertise,region,...(!expertise&&!org?[must||topic]:[])].filter(Boolean).join(' ').slice(0,175)
  const handle=social.handle||input.match(/(?:^|\s|[：，])@([a-z0-9_]{1,15})\b/i)?.[1]||''
  const requireX=!!social.requireX||!!handle||/(?:附上?|要有|给出|给我|提供|本人的?|个人的?|及其|和他的?|和她的?).{0,15}(?:推特|\bX\s*(?:账号|帐号|账户|主页|链接))|\b(?:include|with|and|their|personal) (?:their |a |personal )?(?:Twitter|X) (?:account|handle|profile)/i.test(required)||role==='growth'&&/(?:附上|要有|给出|以及|和|提供).{0,15}(?:推特|\bX\b)|\b(?:include|with|and|their|personal) (?:their |a |personal )?(?:Twitter|X)\b/i.test(input)||/(?:必须|需要|一定要|只要).{0,7}(?:推特|X\s*(?:账号|帐号))|must (?:have|be on) (?:an? )?(?:X\b|Twitter)/i.test(input)
  const technical=/技术合作|工程实现|technical partnership|engineering partner/i.test(required)
  // Household size and the size of an existing team are not shortlist limits.
  const countScope=audienceScope(required).replace(/(?<!找|约|推荐|认识|请教|联系|采访|需要|给我)(?:[一二两三四五六七八九十]|\d{1,2})个?人(?=在家|独居|居住|生活|住|上班|出差|带娃|出门|照顾|照料|值班|负责|维护|运营|处理|管理)|(?:我们|团队|公司|家里)(?:有|只有|共|一共)\s*(?:[一二两三四五六七八九十]|\d{1,2})(?:个|名|位)?(?:员工|工程师|同事|开发者|人)/g,' ')
   .replace(/\b(?:(?:we|i) (?:already )?have(?: a team of)?|our (?:team of|company (?:has|employs))) (?:one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}) (?:engineers|developers|researchers|founders|people|employees|colleagues)\b/gi,' ')
  const count=countScope.match(/(?:至少|找|列出|推荐|需要|给我)?\s*([一二两三四五六七八九十]|\d{1,2})\s*(?:位|名|个(?=不同|创始人|开发者|人选|团队|项目|人\b))|\b(?:at least |top |find (?:me )?|list |recommend (?:me )?|show (?:me )?|suggest |introduce me to |give me |meet |compare |identify |speak (?:to|with) |talk (?:to|with) )(one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\b/i)
  const quantity=(count?.[1]||count?.[2]||countScope.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\s+(?:different |distinct |qualified |technical )?(?:co-?)?(?:founders?|practitioners?|researchers?|people|experts?|developers?|engineers?|teams?|entrepreneurs?|investors?)\b/i)?.[1]||'').toLowerCase().replace('两','二')
  const oneIntro=/(?:找|约|推荐|认识|请教|联系|采访)(?:一|1)个[^，。！？,!?]{0,28}(?:工程师|创始人|研究员|作者|负责人|开发者|设计师|投资人|合伙人|专家)|(?:只(?:能|有|够|安排)?|仅(?:能|有)?|就)(?:约|见|安排|打|接|留出|接触|聊|做|开)?(?:一|1)(?:场|通|次)(?:简短的?|介绍|初次|线上|引荐|沟通|视频|电话|会面|会议|交流)|(?:一|1)个(?:具体的?|合适的?|最合适的?)?(?:人选|人(?!工|才|力)|投资人)|\b(?:only |just |for )?(?:one|1|a single) (?:intro(?:ductory)? |short |video |phone )?(?:call|meeting|introduction|intro|conversation|person)\b/i.test(countScope)
  const minimum=oneIntro&&!quantity?1:quantity?(Number(quantity)||'一二三四五六七八九十'.indexOf(quantity)+1||'one two three four five six seven eight nine ten'.split(' ').indexOf(quantity)+1):/\b(?:find|show me|recommend|suggest|identify) (?:me )?an? (?:[a-z-]+ ){0,2}(?:founder|co-founder|developer|engineer|investor)\b/i.test(input)?1:0
  const foundedYear=org&&constraints.some(j=>j[0]==='founder')?input.match(/((?:19|20)\d{2})\s*年.{0,7}(?:创办|创立|成立)|(?:found(?:ed|ing)|start(?:ed|ing)).{0,60}\bin ((?:19|20)\d{2})\b/i)?.slice(1).find(Boolean):''
  if(foundedYear)facets.push({label:foundedYear,en:'year',test:s=>s.includes(foundedYear)})
  const practitioner=inferRole==='founder'&&!org&&!person&&(workIntent||/做过.{0,14}(?:人|团队)|谁(?:做过|实现了|做到了)|who (?:has |have )?(?:built|shipped|created|developed)|someone who (?:has )?(?:built|shipped|developed)|实际做过|谁做成/i.test(required))
  // Never silently drop an unrecognised business and match on stage alone.
  const sectors=facets.map(f=>f.en).filter(k=>k!==stage)
  const scopedCompany=/(?:我们|我司|公司|团队|项目).{0,15}(?:在做|正在做|产品是|研发|研制|开发|专注|主营|做的是|做好了|做了|刚完成|样机|原型|推出|上线)|(?:专注|关注|专投|投过|投资过|投资方向|擅长投).{2,25}|(?:做|开发|面向|推出).{2,30}(?:产品|工具|设备|平台|软件|服务|项目)|\b(?:building|developing|built|prototype|launched|(?:startup|company|business|team) (?:sells|offers|develops|makes)|speciali[zs](?:e|es|ing) in|focused on|invest(?:s|ing|ed)? in|backed)\b|\b(?:investors?|capital|funding|raising|seed round) (?:in|for) (?:our |a |an )?[a-z]{3,}/i.test(core)
  const investment=investmentRole?{stage,sectors,unresolved:!!(stage&&!sectors.length&&scopedCompany)}:null
  const ctx={...(leadRound&&investment?{leadRound:true}:{}),fallbackTerms:!explicitFacets&&!!facets.length,practitioner,workIntent,core,...(investment?{investment}:{}),distinctTeams:/比较.{0,9}(?:各自|他们|不同|各家).{0,4}(?:产品|公司|服务)|compare (?:the |their )?(?:products|services|companies)|不同.{0,10}(?:公司|团队|产品|服务|机构)|different (?:teams|services|companies|startups|organizations)/i.test(input),genericProduct:applyProduct&&!wanted.length,business:applyProduct&&!!demand.some(v=>v[3]),dimensionKeys:facets.map(f=>f.en),foundedYear,minimum,technical,topic,role,org,name:person,region,must,requireX,handle,inferred:!!inferRole,dimensions:facets.map(f=>f.label),preferences:optional.map(v=>v[displayCN?0:1]),excluded:excluded.map(v=>v[displayCN?0:1]),query}
  if(customerMarkets.length)ctx.customerMarkets=customerMarkets
  const roleOK=s=>practitioner?/\b(?:founder|co[- ]?founder|cto|engineer|developer|github contributor|maintainer|creator|product lead|head of product|product manager)\b|创始人|工程师|开发者|产品负责人/i.test(s):constraints.length?constraints.every(v=>v[2].test(s)):!role||terms(role).some(w=>terms(s).includes(w))
  const placeOK=s=>!region||has(s,region)||(region==='North America'&&/\b(?:United States|USA|Canada|Mexico)\b/i.test(s))||(region==='United States'&&/\(US\)|\bUSA\b/.test(s))||(region==='United Kingdom'&&/\(GB\)|\bUK\b/.test(s))||(region==='San Francisco'&&/bay area/i.test(s))
  const features=s=>facets.filter(v=>v.test(s)).map(v=>v.label)
  const hard=facets.filter(f=>/hospitals|health systems|outpatient clinics|voice AI|voice calls|LLM gateway|trusted execution|paywall conversion|code completion|SDK|podcast|model inference|seed|user acquisition|retention/.test(f.en)||/必须|一定要|must (?:have|be)/i.test(core))
  const disclaimed=s=>/(?:\b(?:never|not|no longer|excluding|excludes?|does not|do not|don['’]t|avoid|except|unrelated|instead of|unlike|without)\b|不再|不投|不考虑|排除|并非|没有)/i.test(s)
  // Evaluate only the source text. A fund's mandate cannot fill in a missing deal stage.
  function sectorOK(s,coreOnly=false){
   const topics=facets.filter(f=>f.en!==stage&&(!coreOnly||!['open source','AI'].includes(f.en)))
   return !!s&&!!topics.length&&!investment.unresolved&&!disclaimed(s)&&!excluded.some(v=>(v[3]||v[2]).test(s))&&topics.every(f=>f.test(s))
  }
  function investmentOK(s){
   if(!investment)return true
   if(investment.unresolved||!stageMatches(s,stage))return false
   if(!stage||!sectors.length)return true
   // A seed investment and an unrelated later-stage deal in the right
   // sector are not equivalent to a seed investment in that sector.
   return s.split(/(?<=[.!?])\s+|[。！？;；]/).some(part=>
    stageMatches(part,stage)&&facets.every(f=>f.test(part))&&
    !disclaimed(part)&&
    !(stage==='seed'&&/\b(?:series [a-h]|growth[- ]stage)\b|[A-H]\s*轮/i.test(part)&&!/\bseed\s*(?:and|to|through|or|[-–&,])\s*(?:series [a-h]|growth[- ]stage)\b|种子轮(?:及|到|和|、)[A-H]\s*轮/i.test(part)))
  }
  const taskOK=s=>customerMarketsOK(ctx,s)&&investmentOK(s)&&!excluded.some(v=>(v[3]||v[2]).test(s))&&hard.every(v=>v.test(s))&&features(s).length>=(wanted.length?facets.length:Math.ceil(facets.length*.7))
  const preference=s=>optional.filter(v=>(v[3]||v[2]).test(s)).map(v=>v[displayCN?0:1])
  return {ctx,features,taskOK,roleOK,placeOK,preference,precisely,has,query,...(investment?{sectorOK,stageOK:s=>stageMatches(s,stage)}:{})}
 }
 return {infer,portrait,route,requiredText,focus:focusRequest,businessQuestion,customerMarketsOK,isPlace}
})()
