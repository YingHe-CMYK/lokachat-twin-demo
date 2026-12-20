// Local query planner. The bilingual vocabulary is loaded only when needed.
// Search words guide recall. Neither term frequency nor a topic tag is proof.
const ScoutDiscovery=(()=>{
 let data,lex
 const tokens=v=>(v||'').toLowerCase().match(/[a-z][a-z0-9]{2,25}/g)||[]
 const unique=arr=>[...new Set(arr)]
 const stop=new Set(('able about across actual actually address already anyone approach around ask available background based been before best biggest bring build building built business can case ceo challenge changing chat choose chosen colleagues companies company compare complete concerns connect connecting consult contact could creating creator cto current currently customer customers data developer direct directly discuss discussion doing each effective enough entrepreneur even every evidence example experience expert expertise explore fact fellow field find first following founded founder founders founding full further give good great growth guide hard has have head help helps hes how identify implement including industry instead international introducing issue just know launch launched learn like linked list local looking made maker manager many material more most much names nearly need needs new offer offerings old one operating operator organization other own past people person personal picks pitch platform please possible practical private problem product profile project proper proven provide public question real really reason recently recommend records reply requires responsible result results running sales same seeking select service several share shes show showed similar software solution solve someone sort source speaker speaking specialized specific staff start started startup still successful suggestions summary system talk team teams tell that the these they think this time today tool tools top true trying understand use used useful user users using want wants way website what where who working works would year you').split(' '))
 for(const term of 'give show explain comparing compare practical directly different person service services stockholder another similar keeping wants first one two three four first example proof verified instance why what kind newcomers teacher see person find hoping how working'.split(' '))stop.add(term)
 // Narrative phrases should not outrank the object of the task just because
 // they are rare in a directory. Keep action and domain nouns available.
 for(const s of 'whoever lose loses lost spend spent waste wasting wastes today doing done make keep keeps every constantly repeats repeatedly always only whose what their while would ideally like struggling getting having ourselves already them each important trying tried founders started creator makers maker founding launch launched founder developed shipped designed anyone recommendation talking looking meet meetups interested tools driven include includes including twitter linkedin'.split(' '))stop.add(s)
 const junk=/^(?:认识|想要|客人|剩下|找个|谁能|需要|我们|他们|别人|让他|给我|有个|怎么|这类|例子|看到|找到|新人|一步步|步步|有谁|上次|了解|问问|别人|每次|想跟|对方|合作方|请问|经验|同事|帮忙|一次|几个|出来|起来|确认|核实|最好|这样|能不能|希望|算是|联系到|做到|类似|自己|介绍|得能|一下下|做成过|一下|几位|比较|各自|上线|或者|合作|至少|服务|有没有|有人|做过|实现|覆盖|请教|本人|渠道|开发|真实|高峰期|目的|主要|熟悉|之前|挑选|先后|发现|联系|找个|一位|帮我|请|想|找人|了解|我们|希望|告诉|最好|给我|现在|能够|想要|可以|如何|目前|需要|直接|不是|没有|什么|问题|最近|工作|负责人|知道|创业者|管理者|实际|正在|特别|厉害|合适|找出|自己|有过|英语|希望|相关|遇到|一定|进行|搭建|产品|公司|创始人|谁能|朋友|提供|类似|方案|事情|面向|介绍|系统|功能|原来|情况|形式|建议|证明|环节|本人|公开|选择|告诉|领域|第一|联系|同时|真的|优化|应用|做成|工具|找个|发现|创建|最好|方向|决策|降低|用户|看看|已经|技术|背景|真实|证明|项目|想找|资料|负责|团队|推荐|帮助|做过|创办|麻烦|上线|可以|需要|成功|交流|邀请|需求|研究|实战|支持|资源|专业|两位|遇到|一直|如果|无法|只有|过程|专家|有效|问题|个人|行业|选出|方面|这个|找到|想请|创立|请教|执行|实践|重要|任务|具体|举例|一个|一位|最好|谁是|自己|经验|创业|过程|希望|有没有|一款|平台|经过|产品经理|经常|经历|个人简介|信息|小组)$/
 // Resolve polysemy before expanding an independent dictionary sense.
 const preferred={'对账':['reconcile','reconciliation'],'记账':['accounting','bookkeeping'],'财务':['accounting','finance'],'账单':['billing','bills'],'合同':['contract','agreements'],'电子签名':['signature','esignature'],'签字':['signature','signing'],'审批':['approval','approvals'],'人事':['hr','employees'],'报销':['expenses','reimbursement'],'客服':['support','helpdesk'],'工单':['tickets','ticketing'],'物流':['logistics','shipping'],'仓库':['warehouse','warehousing'],'退货':['returns'],'快递':['courier','delivery'],'排班':['scheduling','shifts'],'药房':['pharmacy'],'护士':['nurses','nursing'],'手术':['surgery','surgical'],'宠物':['pet','pets'],'医生':['doctors','physicians'],'远程':['remote','telehealth'],'挂号':['appointment','scheduling'],'课件':['lessons','courseware'],'面试':['interview','interviews'],'发货':['fulfillment','shipping'],'照片':['photo','photos'],'估价':['valuation','appraisal'],'贷款':['lending','loans'],'税务':['tax','taxes'],'酒店':['hotel','hotels'],'配音':['dubbing','voiceover'],'字幕':['subtitles','captions'],'转写':['transcription','transcribe'],'监控':['monitor'],'漏洞':['vulnerabilities'],'收款':['payments','receivables'],'预约':['appointments','booking'],'冰箱':['fridge','refrigerator'],'食材':['ingredients','ingredient'],'做菜':['cooking','recipes'],'食谱':['recipes','recipe'],'菜谱':['recipes','recipe'],'复购':['retention','loyalty'],'会员':['membership','loyalty'],'数学':['math','mathematics'],'拍照':['photo','camera'],'截图':['screenshots'],'分步':['steps'],'文档':['documentation'],'自动生成':['generate'],'生成':['generate'],'网页':['browser','web'],'印刷':['print'],'服装':['apparel','clothing'],'餐具':['tableware'],'故障':['error'],'店铺':['shop','store'],'库存':['inventory'],'算式':['equation'],'截图指南':['guides'],'前台':['receptionist'],'录制':['recording'],'水量':['water'],'家庭':['household','home'],'工地':['construction','jobsite'],'建筑':['construction'],'检查':['inspection'],'安全':['safety'],'分拣':['sorting'],'桥梁':['bridge'],'用户':['user'],'诊所':['clinic'],'厂房':['factory'],'能源':['energy'],'工厂':['factory'],'设备':['equipment'],'工资':['payroll'],'农田':['farmland','farm'],'工人':['worker'],'废料':['waste'],'核对':['reconciliation'],'客户':['customer']}
 const related=new Map()
 for(const row of [
  'inspection inspections inspect inspecting inspected','safety safe hazards','monitor monitoring monitored monitors','sort sorting sorter sorters','vegetable vegetables produce','garbage trash waste rubbish','recycling recycle recycled','clothes apparel clothing garments','energy energies',
  'vehicle vehicles car cars automobile automotive','fleet fleets','solar photovoltaic','warehouses warehouse warehousing','apartment apartments housing',
  'repair maintenance repairs','landlords landlord','restaurant restaurants dining','groceries grocery','booking reservations reservation bookings',
  'crop crops','jobs employment','agriculture agricultural farming farm farms','cargo freight','shipping logistics shipments',
  'education educational learning','aircraft airplane planes','camera cameras','billing bills bill',
  'financial finance','salary salaries payroll','receipts receipt expenses reimbursement','image imagery picture photo photos',
  'dentist dental dentistry','trucking truck trucks','prescription prescriptions medication medications','doctors doctor physicians','climate environmental',
  'mining mine mines','building buildings construction','robot robots robotics robotic','delivery deliver deliveries','translate translated translation translating',
  'children kids child','leasing rent rental rentals','calling calls phone','meeting meetings conference','traveler travel travelers trips','patient patients',
  'medicine medications drugs','healthcare medical health','attendance attendances','inventory inventories','tracking track trace','driving drive driver',
  'freelancers freelance contractors','code coding programming','household households home homes','law legal','lawyers attorneys',
  'travel tourism','email emails inbox','schedule appointments scheduling','reports reporting report','security protection','protein proteins','payments pay payment',
  'language languages','plastic plastics','reuse reusable','refund refunds refunded','fraud fraudulent','ship ships shipping',
  'contract contracts agreements','payroll salaries wages','reconciliation reconcile reconciling','employee employees workforce',
  'signature signatures esignature','transcript transcripts transcription transcribe transcribing','translation translations translate translating',
  'reservation reservations booking bookings','waitlist waitlists','deliveries delivery','forecast forecasting forecasts','returns returning',
  'supplier suppliers vendor vendors','onboarding onboard','survey surveys questionnaires','contractors contractor',
  'ingredient ingredients','recipe recipes cooking','fridge refrigerator','fabric textile textiles','mortgage mortgages','parent parents families','trading trade','translation translate translator'
 ]){
  const group=row.split(' ')
  for(const word of group)if(!related.has(word))related.set(word,group)
 }
 const forms=w=>unique([w,...(related.get(w)||[]),w+'s',w+'es',w+'ing',w.replace(/e$/,'')+'ing',w+'ed',w.replace(/ies$/,'y').replace(/s$/,''),w.replace(/(?:ing|ed)$/,''),...(/ing$/.test(w)?[w.slice(0,-3)+'e']:[])])
 const trim=v=>v.replace(/https?:\/\/\S+|\S*@\S+|\b(?:please|can you|could you|help me|I'd like|would like|we would|I want)\b/gi,' ')
 const safe=w=>w&&!stop.has(w)&&w.length>=3&&!/^(?:who|with|has|him|her|our|they|the|his|from|how|can|will|give|but|any|for|you|and|may|now|are|its|does|social|more|very|way|via|all|non|out|without|own|not|only|such|etc|any|has|than|was|very|into|also|between|especially|was|did|two|three|one|four|what|let|lets|those|make|over|being|like|was|having|some|often|other|down|while|away|during|under|just|four|been|tell|our|try|must|need|new|most|hard|hand|across|after|then|through|want|account|name|names|actual|good|high|run|large|going|anyone|try|real|talk|built|plan|please|job|social|first|part|when|five|week|active|total|paid|fast|come|wants|found|contact|long|already|think|advice|give|human|these|instagram|twitter|linkedin)$/.test(w)
 function concepts(input,dict,index,limit=6){
  const raw=trim(input),entries=[]
  const push=(label,terms)=>{
   const main=unique(terms.filter(safe)).slice(0,3)
   const variants=unique(main.flatMap(forms)).filter(w=>safe(w)&&Object.hasOwn(index.terms,w))
   if(!variants.length||entries.some(e=>e.label===label||e.words.some(v=>variants.includes(v))))return
   const count=Math.max(...variants.map(w=>index.terms[w].split('.').length))
   const narrow=count>=4&&count<=180
   const context=preferred[label]?1.5:/^(?:shop|sell|selling|online|automatic|后台|家长|孩子|自动|地方|应用程序|网站|without|service|software|business|area|platform)$/i.test(label)?-1.65:0
   const score=context+(narrow?3:count<=650?2:1)+(main.length===1?.35:0)+(count===1?-.75:0)
   entries.push({label,words:variants,head:main[0],score})
  }
  for(const block of raw.match(/[\u3400-\u9fff]+|[a-zA-Z][a-zA-Z0-9-]+/g)||[]){
   if(/^[a-z]/i.test(block)){
    for(const w of tokens(block))push(w,[w])
   }else if(dict){
    for(let i=0;i<block.length-1;i++){
     for(let n=Math.min(block.length-i,7);n>=2;n--){
      const word=block.slice(i,i+n)
      if(junk.test(word)){i+=n-1;break}
      const keywords=preferred[word]||dict?.[word]
      if(!keywords)continue
      push(word,keywords)
      i+=n-1;break
     }
    }
   }
  }
  return entries.sort((a,b)=>b.score-a.score).slice(0,limit)
 }
 async function vocabulary(o,input,index){
  if(/[\u3400-\u9fff]/.test(input)&&!lex)lex=(await (await o.get('scout-language.json?v=1',{},10000)).json()).lookup
  return concepts(input,lex,index,15)
 }
 async function corpus(o){
  if(!data)data=await (await o.get('scout-projects.json?v=projects2',{},13000)).json()
  if(!Array.isArray(data?.items)||!data?.terms)throw Error('Missing project metadata')
  return data
 }
 // Test the input → action → output relationship in one continuous passage.
 // An image gallery and an unrelated recipe reader are not visual search.
 function visualFlow(raw,mobile){
  const sentences=String(raw||'').split(/(?:[\n…]|\.{3}|[。！？]|[.!?]\s+)/)
  return sentences.some(s=>{
   if(s.length>560||/without (?:using |juggling )?(?:your |a )?(?:phone|camera)|not yet|coming soon|does not|doesn.t|不需要手机|尚未|不支持/i.test(s))return false
   if(mobile&&!/手机|移动端|\b(?:mobile|app|phone|smartphone|android|ios|iphone)\b/i.test(s))return false
   if(!/冰箱|食材|\b(?:fridge|pantry|refrigerator|ingredients?|leftovers?)\b/i.test(s))return false
   const image=/拍照|拍下|图片|图像|照片|\b(?:photo|image|snap|picture|scan|camera)\w*\b/i
   const output=/菜谱|食谱|做什么菜|菜品|\b(?:recipes?|meal ideas?|what to cook)\b/i
   const verb=/推荐|生成|告诉|给出|匹配|建议|\b(?:suggest|recommend|generat|propos|match|find|return|offer|show|get|give)\w*\b/i
   if(!image.test(s)||!output.test(s)||!verb.test(s))return false
   return s.search(image)<s.search(verb)&&s.search(verb)<s.search(output)||
    s.search(verb)<s.search(output)&&s.search(output)<s.search(image)&&/from|based on|using|根据|通过/i.test(s)
  })
 }
 async function adapt(o,brief,input){
  const c=brief.ctx
  if(c.name||c.handle||c.org||c.route||typeof ScoutMarket==='undefined'||!ScoutMarket.relevantRole(c.role))return brief
  const cn=/[\u3400-\u9fff]/.test(input)
  const generic=c.genericProduct
  // Preserve both ends of a visual workflow when the vocabulary of indexed
  // projects lacks the requested operation. A related category isn't enough.
  if(generic&&/拍照|拍一?下|拍一?张|照片识别|拍摄|识图|take a photo|photograph|scan (?:a |the )?photo/i.test(input)&&
    /识别|从.{1,9}提取|告诉|推荐|生成|提取|导出|转换|detect|recognize|extract|generat|suggest|recommend/i.test(input)){
   const rows=[
    ['拍照识别','photo',/拍照|照片|拍摄|图片|图像|\b(?:images?|photos?|pictures?|photographs?|camera|computer vision)\b/i],
    ['食材','ingredients',/食材|食物|冰箱|\b(?:ingredients?|pantry|fridge|refrigerator|leftovers?)\b/i],
    ['推荐菜谱','recipes',/食谱|菜谱|做什么菜|怎么做菜|菜品推荐|\b(?:recipes?|meal ideas?|what to cook)\b/i],
    ['票据','receipts',/收据|票据|发票|\b(?:receipts?|invoices?)\b/i],
    ['文字提取','OCR',/提取文字|文字识别|\b(?:ocr|text extraction|extract text)\b/i],
    ['植物','plants',/植物|花卉|\b(?:plants?|flowers?)\b/i]
   ].filter((r,i)=>!i||r[2].test(input))
   if(rows.length>1){
    const extend=!c.fallbackTerms&&c.dimensions.length
    const dimensionKeys=unique([...rows.map(r=>r[1]),...(extend?c.dimensionKeys:[])])
    const dimensions=unique([...rows.map(r=>r[cn?0:1]),...(extend?c.dimensions:[])])
    const query=unique([c.role,...dimensionKeys,c.region].filter(Boolean)).join(' ')
    const features=s=>unique([...rows.filter(r=>r[2].test(s)).map(r=>r[cn?0:1]),...(extend?brief.features(s):[])])
    const taskOK=s=>rows.every(r=>r[2].test(s))&&(!extend||brief.taskOK(s))
    const visualEvidence=dimensionKeys.includes('recipes')?s=>visualFlow(s,/手机|移动端|\b(?:phone|mobile|iphone|android)\b/i.test(input)):null
    return {...brief,features,taskOK,query,visualEvidence,ctx:{...c,dimensions,dimensionKeys,query,derived:true,visualInput:true}}
   }
  }
  const plan=await o.tool('plan',cn?'中英工作词表':'Project vocabulary',async()=>{
   const [idx,dictionary]=await Promise.all([corpus(o),cn?(async()=>{
    if(!lex)lex=(await (await o.get('scout-language.json?v=1',{},10000)).json()).lookup
    return lex
   })():null])
   return concepts(input.split(/(?:最好|优先|如果有|加分项|preferably|ideally|bonus if)/i)[0],dictionary,idx)
  },[])
  if(!plan.length)return brief
  // For an understood brief, extra context is a tie-breaker only. A detected
  // technical constraint must never disappear when a secondary term is absent.
  c.searchHints=plan.map(r=>({label:typeof localCN!=='undefined'&&!localCN?r.head:r.label,words:r.words}))
  if(c.excluded?.length||c.foundedYear||c.technical||plan.length<2)return brief
  // A known multiword mechanism may be expressed with different verbs in
  // supporting material. Its synonym test already enforces source and target.
  if(c.dimensionKeys?.includes('direct air capture'))return brief
  // One recognized industry can otherwise swallow the entire use case. Keep
  // specific actions and objects as constraints. Do not relax existing rules.
  const extra=plan.filter(r=>!brief.features([r.label,...r.words].join(' ')).length&&
   !c.dimensionKeys.includes(r.head)&&!c.dimensions.includes(r.label)&&
   (/^[a-z]/.test(r.label)||preferred[r.label])&&r.score>=2)
  if(!generic&&(!c.business||c.dimensions.length!==1||!extra.length))return brief
  const required=generic?plan.slice(0,4):extra.slice(0,3)
  const covered=text=>{
   const set=new Set(tokens(text))
   return required.filter(r=>r.words.some(k=>set.has(k))).map(r=>typeof localCN!=='undefined'&&!localCN?r.head:r.label)
  }
  const features=text=>[...(generic?[]:brief.features(text)),...covered(text)]
  const taskOK=text=>(generic||brief.taskOK(text))&&covered(text).length===required.length
  const dimensionKeys=[...(generic?[]:c.dimensionKeys),...required.map(r=>r.head)]
  const dimensions=[...(generic?[]:c.dimensions),...required.map(r=>typeof localCN!=='undefined'&&!localCN?r.head:r.label)]
  const query=[c.role,...dimensionKeys,c.region].filter(Boolean).join(' ')
  return {...brief,features,taskOK,query,ctx:{...c,query,business:true,derived:true,dimensions,dimensionKeys}}
 }
 function fit(text,ctx){
  const terms=new Set(tokens(text))
  return (ctx.searchHints||[]).reduce((score,r)=>score+Number(r.words.some(w=>terms.has(w))),0)
 }
 return {concepts,fit,adapt,corpus,visualFlow,vocabulary}
})()
