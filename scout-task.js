// A request may describe a frustrating task rather than name a job title.
// Match independent parts of the task. These aliases contain no brands or people.
// Literal overlap is a retrieval signal, never personal attribution.
const ScoutTask=(()=>{
 const vocabulary=[
  ['QR code','qr','二维码|扫码|扫桌'],
  ['restaurant','restaurant restaurants dining diner diners tableside','餐馆|点菜|餐厅|饭店|堂食','dine-in'],
  ['ordering','order orders ordering preorder','点菜|点餐|下单|订单'],
  ['payment','payment payments pay paying checkout','付款|付账|支付|买单|结账'],
  ['mobile','mobile smartphone iphone android smartphones','手机|移动端|移动设备','(?:my|a|your|the) phone|phone app'],
  ['booking','booking bookings reservation reservations reserve','预约|预订|订位|预定'],
  ['scheduling','schedule scheduling appointments appointment','排班|日程|安排会议'],
  ['calendar','calendar calendars','日历'],
  ['travel','travel travelers travelling traveler travelers travellers traveling','旅行|出差|旅游|出国'],
  ['eSIM','esim esims','电子卡|虚拟卡'],
  ['roaming','roaming','漫游'],
  ['top up','recharge topup topups','充值|续费流量','top[- ]ups?'],
  ['shipping','shipping shipment shipments ship freight logistics cargo','发货|物流|货运|寄件|运单|海运|空运|货代'],
  ['sea freight','sea ocean maritime seafreight','海运|海上运输'],
  ['air freight','airfreight','空运','air freight|cargo by air|air cargo'],
  ['customs','customs clearance','通关|清关|报关|海关'],
  ['imports','imports import importing','进口'],
  ['exports','exports exporting','出口贸易|外贸出口'],
  ['labels','label labels labeling','面单|标签'],
  ['API','api apis','接口'],
  ['online stores','ecommerce merchants retailers','网店|电商|独立站','online stores?|e-commerce'],
  ['warehouse','warehouse warehouses warehousing','仓库|仓储'],
  ['delivery','deliver delivery deliveries','配送|外卖|送餐|快递'],
  ['inventory','inventory stock stocks','库存|盘点|缺货'],
  ['storage','storage lockers locker','仓储|存储|寄存|存放'],
  ['screen','screen screens','屏幕|录屏'],
  ['recording','recording recordings recorder recorded','录制|录屏|录音'],
  ['transcription','transcribe transcription transcripts transcript transcribes','转写|转录|转文字|字幕'],
  ['monitoring','monitor monitoring monitors monitored tracker tracking','监控|监测|追踪|盯着|跟踪'],
  ['alerts','alert alerts notify notification notifications notifies notified callouts','通知|预警|告警|报警'],
  ['reminder','reminder reminders remind reminds','提醒|闹钟'],
  ['medication','medication medicine medications pills prescriptions','吃药|药物|服药|用药|处方'],
  ['voice','voice speech spoken conversational','语音|说话|声控'],
  ['companionship','companion companionship companions','陪聊|聊天|陪伴'],
  ['calls','calls calling dialer','来电|打电话|通话|外呼|电话'],
  ['messaging','messaging chat messages chats','发消息|短信|会话'],
  ['email','email emails inbox','邮箱|电子邮件|邮件'],
  ['website','website websites webpage webpages','网页|网站|站点'],
  ['screenshot','screenshot screenshots','截图|截屏'],
  ['changes','change changes changed changing','变更|变动|变化|改动',.65],
  ['price','price prices pricing','价格|报价|比价|降价'],
  ['customer feedback','feedback suggestions','客户意见|用户反馈|意见反馈|用户建议','feature (requests?|suggestions?)'],
  ['voting','vote voting votes upvote upvotes','投票|点赞'],
  ['roadmap','roadmaps roadmap','路线图|产品规划'],
  ['credit history','credit','信用记录|信用历史|征信','credit (history|data|reports?|scores?|bureau)'],
  ['international','international foreign immigrants immigrant newcomers','跨国|海外|国外|国际|移民'],
  ['credit cards','cards','信用卡','credit cards?|card issuer'],
  ['CRM','crm','客户关系'],
  ['Postgres','postgres postgresql',''],
  ['data sync','sync synced syncs syncing synchronization synchronise synchronize','同步'],
  ['two-way','bidirectional','双向','two[- ]way|bi-directional|both (?:ways|directions|sides)'],
  ['real time','realtime instantly immediately','实时|即时','real[- ]time|edit[^.]{0,42} live(?! in (?:one|the same|a single|your) (?:project|folder|place))|live collaboration'],
  ['integration','integrations integration integrate integrates','集成|对接|打通'],
  ['billing','bill bills billing','账单|收款'],
  ['invoices','invoices invoice invoicing','发票|开票'],
  ['expense','expenses expense spending','支出|开销|费用|报销'],
  ['receipts','receipts receipt','收据|票据|小票'],
  ['split','split splitting splits','分摊|平摊|均摊|AA制'],
  ['document','documents document','文档|文件',.6],
  ['PDF','pdf pdfs',''],
  ['export','export exports exporting','导出'],
  ['scanning','scan scans scanner scanning','扫描|扫一扫|扫一下|扫码'],
  ['OCR','ocr','文字识别'],
  ['measurement','measure measures dimensions measurements measurement','量尺寸|测量|尺寸'],
  ['floor plan','floorplan floorplans','户型图|平面图','floor plans?'],
  ['camera','camera cameras webcam','摄像头|摄像机|相机'],
  ['pets','pet pets dogs dog cats cat','宠物|狗狗|小狗|猫咪'],
  ['live video','livestream streaming','直播|实时视频','live (?:video|feed|stream)'],
  ['wireless','wireless cellular wifi','无线|无线网'],
  ['metering','meter meters metering','水表|电表|抄表|计量'],
  ['water','water','水表|供水|用水'],
  ['electricity','electric electricity power','供电|电表|用电|电力'],
  ['dental','dental dentists dentist dentistry','牙医|牙科|口腔'],
  ['no-shows','noshow noshows','爽约|失约|没来赴约','no[- ]shows?|missed appointments?'],
  ['data entry','entry','录入|录数据|抄录','manual entry|data entry|manual input'],
  ['overdue','overdue unpaid','逾期|拖欠|催款|催收','past due|late payments?'],
  ['remote','remote remotely','远程|异地',.65],
  ['audio','audio sound','录音|音频'],
  ['podcast','podcasts podcast podcasters','播客'],
  ['subtitles','subtitles captions captioning','字幕'],
  ['language learning','languages vocabulary','外语|背单词|学语言|学英语','language learning|learn languages'],
  ['visa','visa visas','签证'],
  ['rent','rent tenants rental rentals renters','租房|房租|租客'],
  ['maps','map maps mapping','地图|制图'],
  ['expense reports','reimbursement reimbursements','报销|费用报告','expense reports?'],
  ['subscription','subscription subscriptions','订阅|续订'],
  ['refunds','refund refunds','退款|退钱'],
  ['assessment','grading grade graded grades assessment marking','评分|批改|阅卷|考核'],
  ['writing','essays essay writing written','作文|写作'],
  ['rubric','rubrics rubric','评分标准|评分细则'],
  ['paywall','paywall paywalls','付费墙'],
  ['experiment','experiments experimentation testing tests test','实验|测试|试验','a\/b(?: test)?'],
  ['editing','editor editors edit editing edits','编辑|修改器'],
  ['browser','browser browsers','浏览器','browser[- ]based'],
  ['code','code coding programming','代码|编程'],
  ['collaboration','collaboration collaborative collaborate multiplayer','协作|多人同时|协同|一起编辑'],
  ['photo','photo photograph photographs image photos images photography photographers photographer','相片|照片|摄影|拍照|拍张|拍一张|照相|拍摄|图片'],
  ['gallery','gallery galleries portfolios portfolio','图库|相册|作品集'],
  ['privacy','private privacy confidential','私密|隐私|保密'],
  ['music','music songs musicians song melodies melody','曲子|音乐|乐谱|歌曲|旋律|琴谱'],
  ['playback','playback play plays playing','回放|播放|演奏|弹奏'],
  ['crops','plant plants crop crops farms farmer agricultural','作物|庄稼|农田|农作物|农业|种植'],
  ['diagnosis','diagnosis diagnose diagnosing diagnoses diagnostic diagnostics detect detection','诊断|确诊|病虫害|什么病|患病|病害|生病'],
  ['emergency response','emergency emergencies responders dispatch incidents','应急|急救|出警|救援|抢险','emergency response|fire callouts?'],
  ['volunteers','volunteers volunteer volunteering','志愿者|志愿服务|义工'],
  ['firefighting','firefighters firefighter firefighting','消防|火警|火灾|灭火','fire calls?|fire callouts?|fire stations?|fire departments?|fire services?'],
  ['translation','translate translates translation translations translator','翻译|同传'],
  ['meetings','meetings meeting','会议|开会'],
  ['fraud','fraud fraudulent scams','诈骗|欺诈|反诈'],
  ['returns','returns','退货'],
  ['payroll','payroll salaries wages','发薪|工资|薪资']
 ]
 const groups=vocabulary.map(([label,terms,cn,extra])=>{
  const words=terms.split(' ')
  const match=new RegExp('\\b(?:'+words.join('|')+(typeof extra==='string'?'|'+extra:'')+')\\b'+(cn?'|'+cn:''),'i')
  // Do not count a generic word (e.g. "cards") as a multiword concept.
  const phrase=typeof extra==='string'&&['credit history','credit cards','data entry','language learning'].includes(label)
  return {label,words,match:phrase?new RegExp('\\b(?:'+extra+')\\b|'+cn,'i'):match,w:typeof extra==='number'?extra:1}
 })
 const narrative=/^(?:sends|shows|reduce|which|where|every|rather|given|along|come|month|asks|pass|seems|able|starting|scratch|know|whenever|enough|changes|need|good|place|details|which|doing|where|whose|anything|build|built|person|looking|users?|customer|help|tries|stuck|talk|find|want|keep|takes|daily|hour|work|task|trying|still|done|really|only|able|people|meet|rather|every|love|days|worry|home|would|should|could|business|working|founders?|team|today|before|someone|engineers?|hours|week|much|manual|often|development|developers?|time|company|tools?|helped|start|change|tired|sometimes|faster|back|instead|look|from|using|solution|together|best|keeps|used|ideas?|products?|features?|anymore|access|experience|making|better|running|other|single|anyone|biggest|main|again|website|having|service|software|when|different|thing|he|she|they|many|pain|world|each|posts?|clients?|businesses|manually|helping|hard|sides|waiting|long|several|any|possible|first|hours?|most|makes|constantly|lots|automatically|designed|finds|china|canada|india|united|states|europe|germany|england|australia|america|france)$/i
 function situation(text){
  if(/\b(?:best|top|hire|candidate|engineer|analyst|expert|doctor|nurse|attorney|lawyer|consultant|coach|mentor|designer|leader|director|head of|broker|architect|recruit)\b|专家|经理|最强|最好|最牛|工程师|招聘|顾问|总监|设计师|律师|医生|负责人/i.test(text))return false
  const pain=/\b(?:we|our|my|I|customers|users|when|every|anyone|someone|how can|how do|who could)\b|我们|公司|每天|总是|每到|每次|经常|老是|总要|我|怎么|怎样|客户|用户/i
  const action=/\b(?:how do|how can|would like|need|want|can't|can’t|wish|manually|hard|spend|takes?|keep|always|hours?|automate|losing|fix|reduce|strugg\w+|trying|forgot|missing|improve|slow|stuck|tired|help|problem|costs?|avoid|instead)\b|希望|需要|想|太慢|麻烦|自动|手动|很难|怎么办|耗时|时间|效率|总要|经常|解决|减少|不想|有没有|能不能|提高|帮忙|困难|找不到/i
  const firstPerson=pain.test(text)||/(?:想|希望|打算|需要).{2,40}(?:如何|怎么|解决|处理|提醒|识别|保存|核对|提取|自动|转换|判断|知道|分析|检查|验证|生成)/.test(text)
  return firstPerson&&action.test(text)&&(groups.some(g=>g.match.test(text))||text.replace(/\s/g,'').length>32)
 }
 const mechanism=/^(?:qr code|ocr|pdf|two-way|esim|wireless|voting|roadmap|top up|screenshot|no-shows|transcription|credit history|floor plan|data sync)$/i
 // A named workflow needs an action on the right object. Integrations,
 // customer categories and co-occurring words do not establish that link.
 const relationships=[
  // An explicit domain must agree with the source, even if the mechanism
  // (e.g. image analysis) transfers readily between different industries.
  [/作物|农田|农场|种植|庄稼|农作物|\b(?:crops?|agricultural|agriculture|farmland|farmers?)\b/i,
   /\b(?:crops?|agricultur\w*|farming|farmers?|farms?|agronom\w*|orchards?|plant diseases?|plant health)\b|作物|农业|农田|种植/i],
  [/牙科|牙医|口腔诊所|\b(?:dental|dentists?|dentistry)\b/i,/\b(?:dental|dentists?|dentistry|orthodont\w+)\b|牙科|牙医|正畸/i],
  [/\b(?:source )?code editors?\b|代码编辑器/i,/\b(?:(?:source )?code editors?|(?:edit|editing|write|writing) (?:the |your |source )?code|programming environments?|IDEs?)\b|代码编辑器|编辑代码/i],
  ...[['photo|image','照片|图片'],['video','视频'],['audio','音频'],['PDF','PDF']].map(([object,cn])=>[
   new RegExp('\\b(?:'+object+') editors?\\b|(?:'+cn+')编辑器','i'),
   new RegExp('\\b(?:'+object+') edit(?:ing|ors?)\\b|\\bedit (?:your )?(?:'+object+')s?\\b|(?:'+cn+')编辑','i')
  ]),
  [/\b(?:send|push|deliver|text)(?:s|ing)?\b.{0,55}\b(?:alerts?|notifications?|callouts?|reminders?)\b.{0,70}\b(?:phones?|customers?|volunteers?|patients?|members?|staff|workers?)\b|(?:发送|推送).{0,12}(?:提醒|警报|通知)/i,
    /\b(?:alerts?|notifications?|notify|notifies|notified|push messages?|text messages?|SMS|reminders?|paging|pagers?|callouts?)\b|通知|提醒|警报/i]
 ]
 function aligned(text,passage){
  const visual=/拍(?:一?张|照|下)|照片|图片|\b(?:photo|picture|image)s?\b/i
  const identify=/诊断|什么病|识别|认出|辨认|\b(?:diagnos\w+|recognize|identify|identification|detect\w*)\b/i
  if(visual.test(text)&&identify.test(text)&&!(visual.test(passage)&&identify.test(passage)))return false
  return relationships.every(([ask,source])=>!ask.test(text)||String(passage).split(/(?<=[.!?])\s+|…|\n/).some(line=>
   !/\b(?:not|no longer|competitors?|plans? to|coming soon|unlike|used to|previously)\b/i.test(line)&&source.test(line)))
 }
 function analyze(text,hints=[],index){
  const hits=groups.filter(t=>t.match.test(text))
  if(!hits.some(g=>g.label==='shipping')){
   const position=hits.findIndex(g=>g.label==='exports')
   if(position!==-1)hits.splice(position,1)
  }
  // A protocol, file format or data direction is more discriminating than the broad industry.
  for(let i=0;i<hits.length;i++)if(mechanism.test(hits[i].label))hits[i]={...hits[i],w:1.6}
  const coverage=t=>t.words.reduce((n,k)=>n+(index?.terms[k]?.split('.').length||0),0)
  const known=new Set(hits.flatMap(g=>g.words))
  for(const h of hints){
   const label=h.head||h.label
   if(!/^[a-z]{4,22}$/i.test(label)||narrative.test(label)||!h.words?.length||h.words.some(w=>known.has(w)))continue
   const literal=/^[a-z]+$/i.test(h.label)&&text.toLowerCase().includes(label)
   if(hits.length>=(literal?5:2))continue
   if(!literal&&h.words.some(w=>narrative.test(w)))continue
   const words=h.words.filter(w=>/^[a-z]+$/.test(w)&&!narrative.test(w))
   if(!words.length||!literal&&words.length>3)continue
   const g={label,words,w:literal?.6:.38,extra:true,match:new RegExp('\\b(?:'+words.join('|')+')\\b','i')}
   if(coverage(g)>850)continue
   hits.push(g)
   for(const w of words)known.add(w)
  }
  const ordered=hits.sort((a,b)=>b.w-a.w||(coverage(a)||15)-(coverage(b)||15)).slice(0,8)
  // External requests contain only controlled product terms. Never use arbitrary proper names.
  const words=ordered.filter(g=>!g.extra).sort((a,b)=>Number(/^(?:top up|changes|mobile|international|export|alerts|PDF)$/.test(a.label))-Number(/^(?:top up|changes|mobile|international|export|alerts|PDF)$/.test(b.label))).map(g=>g.label.toLowerCase())
  const search=words.length>=2?words.slice(0,2).join(' '):''
  return {groups:ordered,search}
 }
 function measure(task,passage){
  const safe=String(passage||'').replace(/\bwithout (?:having to )?(?:installing|downloading|using) (?:an? |the )?app,/gi,',').split(/(?:\n|…|(?<=[.!?])\s+)/)
   .map(s=>s.replace(/\b(?:Claude Code|Visual Studio Code|VS Code|no[- ]code|low[- ]code|QR code|promo code|discount code|zip code)\b/gi,m=>/^QR/i.test(m)?'QR':' '))
   .filter(s=>!/\b(?:unlike|not yet|competitors?|coming soon|do(?:es)? not|doesn.t|don.t|won.t|cannot|can't|no longer|without|previously|former(?:ly)?|plans? to|will soon|not supported|shut down|used to|merely|lack of|unable to|doesn’t)\b/i.test(s))
  const hits=[],gaps=[]
  let mass=0,total=0
  for(const g of task.groups){
   total+=g.w
   if(safe.some(s=>g.match.test(s))){hits.push(g.label);mass+=g.w}
   else gaps.push(g.label)
  }
  const strongest=Math.max(0,...safe.map(s=>task.groups.reduce((v,g)=>v+(g.match.test(s)?g.w:0),0)))
  return {hits,gaps,mass,main:hits.filter(k=>task.groups.some(g=>g.label===k&&!g.extra)).length,ratio:total?(mass*.77+strongest*.23)/total:0}
 }
 function missedMechanisms(text,proof){
  const required=groups.filter(g=>mechanism.test(g.label)&&g.match.test(text))
  if(!required.length)return []
  const match=measure({groups:required},proof)
  return match.gaps
 }
 function lexical(task,index){
  const n=index.items.length,rows=new Map()
  for(const g of task.groups){
   const indices=new Set()
   for(const word of g.words){
    const encoded=index.terms[word]
    if(!encoded||typeof encoded!=='string')continue
    let i=0
    for(const delta of encoded.split('.')){i+=parseInt(delta,36);indices.add(i)}
   }
   if(indices.size>n*.35)continue
   const weight=g.w*Math.log(n/(indices.size+1))
   for(const i of indices){
    const r=rows.get(i)||{row:index.items[i],count:0,weight:0}
    r.count++;r.weight+=weight
    rows.set(i,r)
   }
  }
  return [...rows.values()].filter(r=>r.count>=2&&r.weight>=5).map(r=>({...r,rank:.48+Math.min(.15,r.weight*.009)}))
   .sort((a,b)=>b.weight-a.weight||a.row[0]-b.row[0]).slice(0,8)
 }
 function reading(task,row,data){
  const [id,,,host]=row.row
  if(data?.id!==id||data.host!==host||!Array.isArray(data.pages))return
  let best=measure(task,row.passage)
  for(const page of data.pages.slice(0,3)){
   let url
   try{url=new URL(page.url)}catch{continue}
   if(url.protocol!=='https:'||url.hostname.replace(/^www\./,'')!==host||url.username||url.password||url.port||url.search||url.hash||typeof page.text!=='string')continue
   const lines=page.text.slice(0,3000).split('\n').map(t=>t.trim()).filter(t=>t.length>=24&&t.length<=420)
    .map(t=>({t,m:measure(task,t)})).filter(v=>v.m.mass>=.9).sort((a,b)=>b.m.mass-a.m.mass)
   const pick=[]
   for(const {t} of lines){
    if([...pick,t].join(' … ').length>590)continue
    if(measure(task,[...pick,t].join(' … ')).mass>measure(task,pick.join(' … ')).mass)pick.push(t)
    if(pick.length===3)break
   }
   const excerpt=pick.join(' … '),m=measure(task,excerpt)
   if(m.hits.length>=2&&m.ratio>best.ratio){
    best=m;row.website=url.href;row.passage=excerpt
   }
  }
 }
 return {situation,analyze,aligned,measure,missedMechanisms,lexical,reading}
})()
