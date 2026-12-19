// A user can describe an outcome instead of picking an industry, company or site.
// Keep inferred intent reversible, and never use popularity as a proxy for relevance.
const ScoutIntent=(()=>{
 const lexicon=[
  ['种子轮','seed',/种子轮|种子期|种子投资|早期投资|早期基金|pre[ -]?seed|\bseed\b|early[ -]?stage|earliest[ -]stage/i],
  ['企业软件','enterprise software',/企业软件|企业服务|企业团队|\bb2b\b|enterprise|vertical saas|business software/i],
  ['协作工具','collaboration',/协作|效率软件|collaborati(?:on|ng)|collaborative (?:design|tools|software|apps)|productivity|workflow automation|document workspace/i],
  ['AI 基础设施','AI infrastructure',/AI\s*(?:基础设施|基建)|AI and (?:technical |enterprise )?infrastructure|AI\/ML, data infrastructure|\b(?:ai|ml|llm|inference)[- ]?(?:infra|systems|platform)|infrastructure for (?:ai|ml)|model serving/i],
  ['模型网关','LLM gateway',/路由|模型网关|接口网关|(?:model|llm|ai|api|token|inference|multi-model)[ -]?(?:gateways?|rout(?:er|ing))|gateway for (?:ai|llm)|(?:route|routing).{0,20}(?:models|llms)/i],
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
  ['付费转化','paywall conversion',/试用.{0,18}付费|转付费|付费墙|付费转化|付费的人却很少|paywall|moneti[sz]ation|trial.to.paid|conversion rate/i],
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
  ['碳捕集','carbon capture',/碳捕(?:集|获|捉)|直接空气捕碳|carbon (?:capture|removal)|direct air capture/i],
  ['跨境支付','cross-border payments',/跨境支付|跨国支付|cross.border payments?|international payments/i],
  ['教育科技','edtech',/教育科技|在线教育|\bedtech\b|education technology/i],
  ['金融科技','fintech',/金融科技|fintech/i],
  ['开源出版','open source publishing',/开源出版|open source publishing|publishing platform|independent publishing/i],
  ['开发者工具','developer tools',/开发者工具|developer tool|devtools/i]
 ]
 // Bilingual academic terms when the inference provider is unavailable.
 // Match against bibliographic text, never an investigator or institution.
 const research=[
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
  ['CEO',/\bceo\b|首席执行官|chief executive/i,/\bceo\b|chief executive/i],
  ['CTO',/\bcto\b|首席技术官|chief techn(?:ical|ology)/i,/\bcto\b|chief techn(?:ical|ology)/i],
  ['COO',/\bcoo\b|首席运营官|chief operating/i,/\bcoo\b|chief operating/i],
  ['Chief of Staff',/chief of staff|幕僚长/i,/chief of staff/i],
  ['founder',/创始人|创业者|创办人|创立者|founded|founder/i,/founder|founded|创始人|创办人/i],
  ['technical lead',/技术.{0,5}(?:负责|联合创始|合伙)|负责技术|technical (?:co-?founder|strategy|lead)|head of engineering/i,/\bcto\b|chief tech|technical|engineering|architect|技术/i],
  ['executive',/管理团队|高管|决策层|\bexecutives?\b/i,/\b(?:ceo|cto|cfo|coo|cpo|chief|president|vp|executive)\b/i],
  ['investor',/投资人|投资者|基金合伙人|风投|投资合伙人|\binvestors?\b|\bvc\b|venture capitalists?|venture partners?/i,/\binvest(?:or|ing|ment|ments|s)?\b|partner|venture|capital|投资人/i],
  ['partner',/(?:基金|投资)合伙人|(?:general|venture|managing) partners?\b/i,/\bpartner\b|合伙人/i],
  ['researcher',/研究员|研究者|学者|教授|论文作者|通讯作者|通信作者|corresponding authors?|research (?:scientist|engineer)|researcher|professor/i,/research|scientist|professor|ph[. ]?d|研究|教授/i],
  ['growth',/增长负责人|增长专家|增长操盘手|增长的?操盘手|growth (?:lead|operators?|expert)|head of growth/i,/growth|marketing|monetization|retention|\bseo\b|customer success|growth product|增长/i],
  ['maintainer',/维护者|维护人|\bmaintainers?\b/i,/maintain(?:er|ing|s)|维护者/i],
  ['developer',/开发者(?!工具)|程序员|工程师|\b(?:developers?|engineers?)\b(?! tools)/i,/developer|engineer|programmer|maintainer|contributor|开发者|工程师/i],
  ['product',/head of product|产品负责人/i,/head of product|chief product|vp (?:of )?product|product lead|产品负责人/i]
 ]
 const places=[
  [/芝加哥|\bChicago\b/i,'Chicago'],[/多伦多|\bToronto\b/i,'Toronto'],[/柏林|\bBerlin\b/i,'Berlin'],
  [/奥地利|austri(?:a|an)\b/i,'Austria'],[/美国|united states|\busa\b/i,'United States'],[/\bU\.?S\b\.?/,'United States'],[/英国|united kingdom|\buk\b/i,'United Kingdom'],
  [/湾区|bay area|san francisco/i,'San Francisco'],[/纽约|new york/i,'New York'],[/新加坡|singapore/i,'Singapore'],
  [/德国|germany|german\b/i,'Germany'],[/伦敦|london/i,'London'],[/加拿大|canada/i,'Canada'],[/巴黎|paris\b/i,'Paris']
 ]
 const trim=v=>typeof v==='string'&&!/^(none|yes|no|n\/a|unknown|not specified|undefined|null|[{}])$/i.test(v)?v.replace(/[<>{}@]/g,' ').trim().slice(0,128):''
 const lead=v=>v.replace(/(?:想聊|讨论|想请教|想了解|方便交流|to discuss|to talk about|to learn about|to help me with).{1,120}$/i,'').trim()
 function infer(input){
  const cn=/[\u3400-\u9fff]/.test(input)
  const t=(a,b)=>cn?a:b
  const target=input.split(/(?:帮我找|想找|找几位|希望认识|looking for|help me find|find me|connect me with)\s*/i).at(-1)
   .replace(/^(?:我是|作为|我是一名|i am |i['’]m |as a )[^\n，。,.]{0,40}(?:投资人|创业者|创始人|研究员|工程师|founder|investor|developer|researcher)\s*[，。,.]\s*/i,'')
  const explicit=jobs.some(j=>j[1].test(target))
  const fundraising=/融资|筹资|筹款|融(?:一轮|天使|种子|[ABC]轮)|募资|rais(?:e|ing) (?:a |our |my )?(?:pre.seed|seed|capital|funding|series)|fundrais/i.test(input)
  const paying=/付费墙|转付费|付费转化|试用.{0,18}付费|转化率|paywall|trial.to.paid|conversion rate/i.test(input)
  const leads=/获客成本|投放成本|用户留存|用户流失|客户流失|内容营销|自然搜索流量|SEO.{0,10}增长|user acquisition|churn rate|retention rate|\bchurn\b|improv(?:e|ing) retention|\bSEO (?:growth|specialist|strategist)/i.test(input)
  const implementation=/接入|调试|排障|排查|超时|集成|对接|debug|integrat(?:ing|ion)|timeouts?/i.test(input)
  const engineering=/网关|路由|推理部署|开源|开发套件|API|\bSDK\b|open.source|inference|gateway/i.test(input)
  const partner=/技术合作|联合开发|technical partnership/i.test(input)
  const inferRole=explicit?'':fundraising?'investor':paying||leads?'growth':partner&&engineering?'founder':implementation&&engineering?'developer':/论文作者|发表.{0,20}论文|wrote (?:the |a )?paper/i.test(input)?'researcher':typeof ScoutMarket!=='undefined'&&(ScoutMarket.needs(input)||/谁做过.{3,28}(?:产品|服务)|(?:有过|做过|上线过|发布过).{1,32}(?:产品|软件|应用).{0,8}(?:人|团队)|who (?:built|launched|shipped) (?:an? |the )?(?:product|service|software|app) (?:for|to)/i.test(input))?'founder':''
  const question=(prompt,choices)=>({prompt,choices})
  let clarify=null
  if(!explicit&&!inferRole&&!/[A-Za-z]+(?:\s+[A-Za-z]+)?\s*(?:公司|团队)|\b(?:at|of) [A-Z]\w+/.test(input)){
   if(/增长|growth|增加收入/.test(input)&&!paying&&!leads)
    clarify=question(t('你最想先改善哪一步？','Which part of growth matters most?'),[t('降低获客成本','Reduce user acquisition cost'),t('提升试用转付费','Improve trial-to-paid conversion'),t('提高用户留存','Raise the retention rate')])
   else if(/^(?:想|打算|我想|我们想|请帮我|希望|找人|想找人|需要|要)?(?:找|认识|聊聊|请教|对接)?.{0,14}(?:合作者|合作伙伴|合适的人聊聊|有人脉的人|认识点人|找个方向|从哪入手)[？。！? ]*$|^(?:i'm |i am )?(?:looking for|find|i need) (?:a |an )?(?:good |suitable )?(?:partner|someone to collaborate with)[.? ]*$/i.test(input))
    clarify=question(t('这次合作最需要对方带来什么？','What do you need from a partner?'),[t('一起开发产品，找技术合伙人','Build a product with a technical founder'),t('打开销售渠道，找增长负责人','Reach new customers with a growth lead'),t('为项目融资，找投资人','Raise capital from investors')])
   else if(/^(?:想|我|给|帮|请|帮我|能否|一下|认识|找|联系|推荐|需要|最|高手|牛人|厉害|好|几个|合适|的|人|专家|大牛|位|合作|做|个|谁|聊聊|很|靠谱|牛|AI|方向|[？?。！,\s，])+$/i.test(input)||/^(?:find |help me find |i need )?(?:the )?(?:best |top |great |good )?(?:person|someone|people|experts?|contacts?|talent)[.?! ]*$/i.test(input))
    clarify=question(t('你希望这个人帮你解决什么问题？','What would you like this person to help with?'),[t('为 AI 产品找种子轮投资人','Find seed investors for AI products'),t('找做过大模型网关的创始人','Find founders building LLM gateways'),t('请教订阅产品的付费转化','Improve subscription paywall conversion')])
  }
  if(!input.includes(' · ')&&!inferRole&&!explicit&&!clarify&&/播客|podcasts?/i.test(input)&&/想.*聊聊|找人聊|认识一些|find someone to talk to|talk to someone/i.test(input)&&!/(?:剪辑|音频|录制|降噪|嘉宾|主持人|营销|投放|增长|后期|audio|marketing|advertising|host|guest)/i.test(input))
   clarify=question(t('你希望通过播客达成什么？','What would you like a podcast to help with?'),[t('找合适的主持人谈合作','Partner with a host'),t('找懂这行的嘉宾','Interview an industry expert'),t('请教做过播客营销的增长负责人','Learn from a podcast marketer')])
  if(!inferRole&&!explicit&&!clarify&&!/@|(?:作者|论文|现任|CEO|CTO|账号|创立|邮箱)|\b(?:authored|accounts?|authors?|paper|profile|created)\b/i.test(target)&&
   /^(?:想|帮我|我想|我需要|请|我)?(?:认识|请教|找|推荐|联系).{1,28}(?:领域|方向|相关|行业|这块|方面|的|做).{0,10}(?:人|专家|高手|大牛|朋友|同行|团队|牛人)[？。！? ]*$|^(?:i want to |help me )?(?:meet|find|talk to|connect with) (?:someone|people|an? expert) (?:in|working in|who knows|for) .{2,60}$/i.test(target))
   clarify=question(t('你最想和对方聊什么？','What would you like to discuss?'),[t('了解产品，找创始人','The product, with a founder'),t('请教技术实现，找开发者','Implementation, with a developer'),t('聊融资，找投资人','Funding, with an investor')])
  // A prior meeting and a partial name describe an identity lookup. A
  // perfectly plausible founder is not enough to identify the intended one.
  if(!/\s·\s+\S/.test(input)&&!/@\w|https?:/i.test(input)){
   const remembered=/见过|见过面|会上遇到|只记得|当时认识|(?:i|we) (?:met|spoke with|talked to)\b/i.test(input)
   const surname=/(?:姓(?:氏)?(?:是|为|叫|写的)?\s*[A-Z][a-z'-]+|只(?:写了|知道|记得|有|留下).{0,6}(?:姓氏|姓|名字首字母)|(?:only|just) (?:know|have|remember|got|wrote down) (?:a |the |their |his |her )?(?:family name|surname|last name))/i.test(input)
   const partial=surname||/(?:笔记|记录|只记得|只知道|全名|名字不全).{0,32}[“"「][A-Z][a-z-]+(?=[，、\s,」”"])|(?:only|just) (?:know|have|remember) (?:a |the |their |his |her )?first name/i.test(input)
   const vagueIdentity=/(?:只(?:写|记|留|知道|记得)了?|只有|仅有|就一个|only (?:have|wrote|know|remember|the name|says?)).{0,24}\b[A-Z][a-z'-]{1,30} [A-Z][a-z'-]{1,30}(?![a-z])/i.test(input)&&/(?:嘉宾|活动|名片|上次|会场|见面|同事|speaker|met |event|guest|panelist|conference)/i.test(input)
   const sameName=/(?:哪一?位|哪一个|同名|which one|which .{2,26} (?:is it|should i contact))/.test(input)&&/\b[A-Z][a-z-]{1,25} [A-Z][a-z-]{1,25}\b/.test(input)
   const sharedBackground=/co[- ]?founder|联合创始人/i.test(input)&&/my notes|which (?:person|one|founder)|who should|哪位|哪一个|只记得/i.test(input)&&/studied|school|graduated|学过|学的|专业|毕业/i.test(input)
   if(sharedBackground||(remembered&&/应该找谁|哪位|哪一个|who should|which founder|which person/i.test(input))||partial||sameName||vagueIdentity||/同名.{0,30}(?:不确定|分不清|无法确认|不知道|哪位|是谁)|不确定.{0,28}(?:哪一?位|同名)|(?:several|two|multiple) (?:people|profiles|users).{0,24}(?:same name|named|called)/i.test(input)){
    clarify=question(sharedBackground?t('多位联合创始人可能有相同的学习经历。还记得名字、具体职责或参与的项目吗？','More than one cofounder may share that background. Do you recall a first name, responsibility or specific project?'):surname?t('仅凭姓氏还不能确定是哪一位。还记得对方的名字、具体职责，或介绍人提过的一件事吗？','A surname alone may refer to more than one person. Do you remember a first name, responsibility, or specific contribution?'):vagueIdentity?t('这位嘉宾可能有同名者。还记得活动名称、演讲主题或当时代表的机构吗？','Which event, talk topic or affiliation would identify this guest? A name alone may be ambiguous.'):partial?t('同名的人可能有好几位。还记得对方做的项目、所在团队，或你们聊过的一个细节吗？','Do you remember a project, team, or something you discussed? A first name alone could match several people.'):remembered?t('还记得他们做的产品或当时聊的业务吗？同名公司可能有不同的创始人。','What product or industry did you discuss? Companies with the same name may have different founders.'):t('同名的人可能不止一位。你记得对方的机构、职务或代表作吗？','Which organization, role or work do you associate with this name?'),[])
    clarify.identity=true
   }
  }
  return {inferRole,clarify,target,cn}
 }
 // For named works prefer explicit authorship and dates over topical similarity.
 function route(input){
  const book=typeof ScoutBook!=='undefined'&&ScoutBook.intent(input)
  if(book)return book
  const creator=typeof ScoutCreatorSearch!=='undefined'&&ScoutCreatorSearch.intent(input)
  if(creator)return creator
  const grouped=typeof ScoutCompanies!=='undefined'&&ScoutCompanies.intent(input)
  if(grouped&&!grouped.companies.some(name=>/^(?:(?:AI|API|LLM|ML|SaaS|IoT|B2B|B2C|SDK|RAG|NLP|VR|AR|XR)\s*){2,}$/i.test(name)))return {route:'company',role:'founder',dimensions:[],...grouped}
  const works=typeof ScoutBuilders!=='undefined'&&ScoutBuilders.intent(input)
  const office=typeof ScoutLeaders!=='undefined'&&ScoutLeaders.intent(input)
  const record=typeof ScoutAttribution!=='undefined'&&ScoutAttribution.intent(input)
  const cn=/[\u3400-\u9fff]/.test(input)
  if(works)return {route:'builder',role:'developer',name:works.name||'',dimensions:works.products,requireX:works.requireX,requireGitHub:!!works.requireGitHub}
  if(office)return {route:'leader',...office,dimensions:[]}
  if(record){
   const order=record.position===-1?(cn?'末位作者':'last author'):record.position?(cn?'第 '+record.position+' 作者':'author #'+record.position):''
   return {route:'attribution',role:'researcher',dimensions:[record.year,record.venue,...record.hints||[],record.phrase,order].filter(Boolean).map(String)}
  }
  return null
 }
 function portrait(input,p,norm,terms){
  const {inferRole,target,cn}=infer(input)
  const has=(str,k)=>!!k&&(' '+norm(str)+' ').includes(' '+norm(k)+' ')||!!k&&cn&&str.toLowerCase().includes(k.toLowerCase())
  const specific=route(input)
  if(specific){
   const ctx={topic:input,preferences:[],excluded:[],name:'',org:'',region:'',must:'',minimum:1,...specific}
   const query=[ctx.org,ctx.role,...ctx.dimensions].filter(Boolean).join(' ')
   ctx.query=query
   ctx.requireX=ctx.requireX||/必须.{0,8}(?:推特|X)|must have (?:an? )?(?:Twitter|X)\b/i.test(input)
   const features=s=>ctx.dimensions.filter(k=>has(s,k))
   const roleOK=s=>['company','book'].includes(ctx.route)?/founder/i.test(s):ctx.route==='leader'?ScoutLeaders.roleOK(s,ctx.role):['builder','creator'].includes(ctx.route)?/developer|creator/i.test(s):/research|author/i.test(s)
   return {ctx,features,roleOK,taskOK:s=>features(s).length===ctx.dimensions.length,preference:()=>[],placeOK:()=>true,has,query}
  }
  const literal=key=>has(input,trim(p[key]))?trim(p[key]):''
  const social=typeof ScoutX!=='undefined'?ScoutX.intent(input):{}
  const person=social.name||literal('name')||target.match(/(?:创始人|联系人|研究员|找|联络|CEO|CTO|investor|founder)\s*([A-Z][a-z]{1,22}(?: [A-Z][a-z'-]{1,22}){1,3})(?=\s*(?:[。?，,.！]|$))/)?.[1]||''
  const entity=target.match(/\b(?:founded|started|created|co[- ]?founded|founder of) (?:the )?(?:(?:venture|investment|private equity) (?:firm|fund) |company |startup )?([A-Z][a-zA-Z0-9-]+(?: [A-Z][\w-]+){0,4})(?:[?,.]|$)/)?.[1]
  const token=entity||target.match(/\b([A-Z][a-z]+ of [A-Z][a-zA-Z]+)(?:[?,.]|$)/)?.[1]||target.match(/(?:at|of|called|founded|for)\s+([A-Z][\w.-]*(?: (?:of )?[A-Z][\w.-]*){0,3})(?:[,?.]|$)/)?.[1]||
   target.match(/\b([A-Z][A-Za-z0-9.-]+(?: [A-Z][a-z]+)?)\s*(?:的|那位|现任|负责|兼任|\s+的)/)?.[1]||
   target.match(/(?:at|of) ([A-Z][\w-]+),/)?.[1]||''
  let org=literal('org')||token.replace(/\.$/,'')
  if(/^(?:AI|(?:LLM |API |AI )?(?:Gateway|Router)|LLM|API|SDK|CTO|CEO|VC|X|SaaS|B2B|apps?|enterprise|linkedin|twitter|(?:the )?company|startup|team|fund|firm|none|unknown)$/i.test(org)||org===person||social.name&&!literal('org')&&person.includes(org))org=''
  const req=org?lead(target)||target:target
  const targetClause=req.match(/(?:[。！？]|^)([^。！？]*?(?:找|认识|请教|联系|采访|推荐)[^。！？]*?(?:创始人|创业者|创办人|技术合伙人|投资人|工程师|开发者|负责人)[^。！？]*)/)
  const targetJob=targetClause?.[1]||req
  let constraints=jobs.filter(j=>j[1].test(targetJob))
  if(social.handle&&/账号.{0,15}(?:姓名|是谁|叫什么)|公开使用的姓名|(?:name|who).{0,28}(?:handle|account)/i.test(input))constraints=[]
  if(entity&&/\bwho (?:started|created|founded)\b/i.test(input))constraints=jobs.filter(j=>j[0]==='founder')
  if(inferRole&&!entity)constraints=jobs.filter(j=>j[0]===inferRole)
  if(!constraints.length&&!social.handle&&trim(p.role))constraints=jobs.filter(j=>j[1].test(p.role))
  let role=constraints.map(j=>j[0]).join(' + ')||trim(p.role)
  if(!constraints.length&&/^(?:expert|specialist|professional|someone|person|employee|entrepreneur|team|unknown)s?$/i.test(role))role=''
  const region=places.find(([r])=>r.test(req))?.[1]||trim(p.region)
  const preferred=/(?:最好(?=有|是|能|做|在|用)|优先(?=有|是|能|做|在|用|考虑)|加分|preferably|prefer |ideally|bonus)/i
  // A topic the user wants to discuss is not necessarily a qualification
  // when asking for the holder of a specific office or a named founder.
  const namedScope=org?req.split(/[。！？?]|\.\s+(?=(?:who|which|find|what)\b)/i).find(part=>has(part,org)&&jobs.some(j=>j[1].test(part))):''
  const core=(namedScope||(org?req:input)).split(preferred)[0]
  const negatives=[...input.matchAll(/(?:不(?:要|找|考虑|包括)|排除|除去|exclude |excluding |not |no )([^，。,.！;\n]{1,55})/ig)].map(m=>m[1])
  const applyProduct=typeof ScoutMarket!=='undefined'&&ScoutMarket.relevantRole(role)&&!org&&!person
  const allTopics=applyProduct?[...lexicon,...ScoutMarket.identify(input).map(([zh,en,cue,_,test])=>[zh,en,cue,test])]:role==='researcher'&&cn?[...lexicon,...research]:lexicon
  const excluded=allTopics.filter(v=>negatives.some(n=>v[2].test(n)))
  const demand=allTopics.filter(v=>v[2].test(core)&&!excluded.includes(v)&&!(v[1]==='AI'&&/基础设施|生成式|gateway|AI infra|语言模型|大模型|open[- ]source|网关|code.completion/i.test(core)))
  if(role==='researcher'&&demand.some(v=>v[1]==='gender classification')&&/商业性别分类系统|人脸性别分类/.test(core)){
   const broad=demand.findIndex(v=>v[1]==='face recognition')
   if(broad>=0)demand.splice(broad,1)
  }
  if(applyProduct&&demand.length>1&&/控制台|报错|录屏|console logs?|network requests?|bug report/i.test(input)){
   const actor=demand.findIndex(v=>v[1]==='customer support')
   if(actor>=0)demand.splice(actor,1)
  }
  // A specific specialty implies the broader clinical sector.
  if(applyProduct&&demand.some(v=>v[1]==='dental'||v[0]==='牙科'||v[1]==='outpatient clinics')){
   const broad=demand.findIndex(v=>v[1]==='healthcare')
   if(broad>=0)demand.splice(broad,1)
  }
  if(applyProduct&&demand.some(v=>v[1]==='dental care')){
   const redundant=demand.findIndex(v=>v[1]==='outpatient clinics')
   if(redundant>=0)demand.splice(redundant,1)
  }
  if(role==='growth'&&/\bSaaS\b/i.test(core))demand.push(['SaaS','SaaS',/\bSaaS\b/i])
  const optional=allTopics.filter(v=>v[2].test(input)&&!demand.includes(v)&&!excluded.includes(v)&&v[1]!=='AI')
  const must=trim(p.must)
  const topic=trim(p.topic)||input
  const precisely=!!org&&!!role&&!(demand.length||/必须|亲自|做过|主导|responsible for|experience (?:in|with)/i.test(req))
  const stop=new Set(terms([role,org,region,person,'founders cofounder scientist research founder manager leads top best people three current please need who entrepreneur experienced companies startup company firm software building technology technology product country business product engineer professional work early world compare one great working help related highly global relevant across from technical founder expert find public expertise strong experience successful currently investment members executives based real world contact look identify direct directly active person engineer hands best building leadership senior leading named recommend team'].join(' ')))
  const skills=terms((must||topic).replace(/[^\x00-\x7f]/g,' ')).filter(w=>w.length>2&&!stop.has(w)&&!lexicon.some(v=>demand.includes(v)&&v[2].test(w))).slice(0,6)
  const wanted=precisely?[]:demand
  if(wanted.some(v=>v[1]==='open source')&&wanted.some(v=>['open source publishing','open weights'].includes(v[1])))wanted.splice(wanted.findIndex(v=>v[1]==='open source'),1)
  const alternatives=/或(?:者)?|\bor\b/i.test(core)?wanted.filter(v=>['noise reduction','loudness','speech editing'].includes(v[1])):[]
  const facets=wanted.filter(v=>alternatives.length<2||!alternatives.includes(v)).map(v=>({label:v[cn?0:1],en:v[1],test:s=>(v[3]||v[2]).test(s)}))
  if(alternatives.length>=2)facets.push({label:alternatives.map(v=>v[cn?0:1]).join(cn?' 或 ':' or '),en:'audio options',test:s=>alternatives.some(v=>v[2].test(s))})
  if(applyProduct&&!facets.length&&!social.handle){
   const generic=ScoutMarket.genericTerms(must||core).slice(0,6)
   for(const term of generic){
    const key=term.replace(/s$/,'')
    facets.push({label:term,en:term,test:s=>terms(s).includes(key)})
   }
  }
  if(!facets.length&&!precisely&&!person&&!social.handle)for(const w of skills)facets.push({label:w,en:w,test:s=>terms(s).includes(w)})
  if(!facets.length&&!org&&!person&&!social.handle&&cn){
   const subject=target.replace(/(?:我们|我想|想跟|希望|需要|擅长|领域|帮忙|几位|请|想|帮我|寻找|找|推荐|做过|从事|负责|做|认识|本人|合适|顶尖|优秀|最厉害|一位|几位|的|创始人|创业者|股东|投资人|投资者|基金合伙人|工程师|开发者|研究员|研究者|学者|专家|教授|作者|研究|联系|谁|一下|几名|人员|相关)/g,' ')
   for(const k of subject.match(/[\u4e00-\u9fff]{2,16}/g)?.slice(0,3)||[])facets.push({label:k,en:k,test:s=>s.includes(k)})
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
  const requireX=!!social.requireX||!!handle||role==='growth'&&/(?:附上|要有|给出|以及|和|提供).{0,15}(?:推特|\bX\b)|\b(?:include|with|and|their|personal) (?:their |a |personal )?(?:Twitter|X)\b/i.test(input)||/(?:必须|需要|一定要|只要).{0,7}(?:推特|X\s*(?:账号|帐号))|must (?:have|be on) (?:an? )?(?:X\b|Twitter)/i.test(input)
  const technical=/技术合作|工程实现|technical partnership|engineering partner/i.test(input)
  const count=input.match(/(?:至少|找|列出|推荐|需要|给我)?\s*([一二两三四五六七八九十]|\d{1,2})\s*(?:位|名|个(?=不同|创始人|开发者|人选|团队|项目|人\b))|\b(?:at least |top |find (?:me )?|list |recommend (?:me )?|show (?:me )?|suggest |introduce me to |give me |meet |compare |identify |speak (?:to|with) |talk (?:to|with) )(one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\b/i)
  const quantity=(count?.[1]||count?.[2]||input.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\s+(?:different |distinct |qualified |technical )?(?:co-?)?(?:founders?|practitioners?|researchers?|people|experts?|developers?|engineers?|teams?|entrepreneurs?|investors?)\b/i)?.[1]||'').toLowerCase().replace('两','二')
  const minimum=quantity?(Number(quantity)||'一二三四五六七八九十'.indexOf(quantity)+1||'one two three four five six seven eight nine ten'.split(' ').indexOf(quantity)+1):/\b(?:find|show me|recommend|suggest|identify) (?:me )?an? (?:[a-z-]+ ){0,2}(?:founder|co-founder|developer|engineer|investor)\b/i.test(input)?1:0
  const foundedYear=org&&constraints.some(j=>j[0]==='founder')?input.match(/((?:19|20)\d{2})\s*年.{0,7}(?:创办|创立|成立)|(?:found(?:ed|ing)|start(?:ed|ing)).{0,60}\bin ((?:19|20)\d{2})\b/i)?.slice(1).find(Boolean):''
  if(foundedYear)facets.push({label:foundedYear,en:'year',test:s=>s.includes(foundedYear)})
  const practitioner=inferRole==='founder'&&/做过.{0,14}(?:人|团队)|谁(?:做过|实现了|做到了)|who (?:has |have )?(?:built|shipped|created|developed)|someone who (?:has )?(?:built|shipped|developed)|实际做过|谁做成/i.test(input)
  const ctx={practitioner,distinctTeams:/比较.{0,9}(?:各自|他们|不同|各家).{0,4}(?:产品|公司|服务)|compare (?:the |their )?(?:products|services|companies)|不同.{0,10}(?:公司|团队|产品|服务|机构)|different (?:teams|services|companies|startups|organizations)/i.test(input),genericProduct:applyProduct&&!wanted.length,business:applyProduct&&!!demand.some(v=>v[3]),dimensionKeys:facets.map(f=>f.en),foundedYear,minimum,technical,topic,role,org,name:person,region,must,requireX,handle,inferred:!!inferRole,dimensions:facets.map(f=>f.label),preferences:optional.map(v=>v[cn?0:1]),excluded:excluded.map(v=>v[cn?0:1]),query}
  const roleOK=s=>practitioner?/\b(?:founder|co[- ]?founder|cto|engineer|developer|github contributor|maintainer|creator|product lead|head of product|product manager)\b|创始人|工程师|开发者|产品负责人/i.test(s):constraints.length?constraints.every(v=>v[2].test(s)):!role||terms(role).some(w=>terms(s).includes(w))
  const placeOK=s=>!region||has(s,region)||(region==='United States'&&/\(US\)|\bUSA\b/.test(s))||(region==='United Kingdom'&&/\(GB\)|\bUK\b/.test(s))||(region==='San Francisco'&&/bay area/i.test(s))
  const features=s=>facets.filter(v=>v.test(s)).map(v=>v.label)
  const hard=facets.filter(f=>/LLM gateway|trusted execution|paywall conversion|code completion|SDK|podcast|model inference|seed|user acquisition|retention/.test(f.en)||/必须|一定要|must (?:have|be)/i.test(core))
  const taskOK=s=>!excluded.some(v=>(v[3]||v[2]).test(s))&&hard.every(v=>v.test(s))&&features(s).length>=(wanted.length?facets.length:Math.ceil(facets.length*.7))
  const preference=s=>optional.filter(v=>(v[3]||v[2]).test(s)).map(v=>v[cn?0:1])
  return {ctx,features,taskOK,roleOK,placeOK,preference,precisely,has,query}
 }
 return {infer,portrait,route}
})()
