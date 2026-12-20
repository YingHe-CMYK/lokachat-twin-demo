// A symptom is useful only when it implies a specific task. Never weaken an
// identity, profession, geography, integration or channel to fill a page.
const ScoutProductFit=(()=>{
 const both=(a,b)=>s=>a.test(s)&&b.test(s)
 const extra=[]
 function add(label,words,request,proof,ask){
  extra.push({label,terms:words.split(' '),request,test:text=>String(text).split(/(?<=[.!?。])\s+| · |\n/).some(line=>
   !/\b(?:unlike|competitors?|previously|plan to|soon|not|never|no longer|doesn't|don't|unable to|wish to|looking for)\b|不提供|计划推出/i.test(line)&&proof(line)),ask})
 }
 const medical=/医院|医生|医疗|诊所|门诊|护士|牙科|口腔|\b(?:healthcare|medical|clinical|clinics?|physicians?|hospitals?|doctors?|dentists?|dental|patients?|health systems?|care providers?|practices?)\b/i
 const apparel=/服装|衣服|衣物|成衣|鞋类|\b(?:clothes|clothing|fashion|apparel|garments?|footwear|shoes?|outfits?|wardrobe)\b/i
 const factory=/工厂|质检|生产线|制造业|产线|\b(?:manufactur\w+|production lines?|assembly lines?|factories|factory|industrial)\b/i
 const calls=/电话|来电|\b(?:phones?|phone calls?|calls?|callers?|inbound calling)\b/i
 add('Incoming call handling','answering inbound calls receptionist phones',
  both(calls,/接听|接不到|接不完|漏接|接通率|无人接|\b(?:miss\w*|answer\w*|receptionists?|unanswered|pick up|inbound|incoming)\b/i),
  both(calls,/\b(?:answers?|answering|handl\w*|receptionists?|inbound|incoming|pick up|respond\w*|takes?|taking|fielding)\b/i),
  'How do you decide which incoming calls need a person to step in?')
 add('Clinical documentation','documentation scribe scribing notes charting records',
  both(medical,/录入病历|写病历|医疗记录|病历书写|记录病历|(?:记录|录入|书写).{0,8}病历|\b(?:clinical documentation|medical scrib\w*|charting|visit notes|writing notes|doctor.s notes|patient notes)\b/i),
  both(/\b(?:notes?|charting|clinical documentation|medical records?|scrib\w*)\b/i,/\b(?:scrib\w*|transcrib\w*|generat\w*|automat\w* (?:clinical documentation|charting|note taking)|draft\w*|writ\w*|ambient)\b/i),
  'How do clinicians check the notes before they enter the medical record?')
 add('Size and fit','size fit sizing fitting sizes',
  both(apparel,/尺码|大小不合|不合身|\b(?:sizes?|sizing|fit|fits|fitting)\b/i),
  both(apparel,/\b(?:siz(?:e|ing) (?:recommend\w*|predict\w*|charts?|guides?)|(?:predict\w*|recommend\w*|right|perfect|best|accurate|correct|find\w*|true|better) (?:the |their |your |a )?(?:sizes?|fit)|virtual (?:fitting|try.on)|body measurements?|sizing)\b/i),
  'How did you check whether size recommendations actually reduced returns?')
 add('Defect detection','defects inspection quality visual detection',
  both(factory,/瑕疵|检测缺陷|识别缺陷|质检|\b(?:defects?|flaws?|visual inspection|quality inspection)\b/i),
  both(/\b(?:defects?|flaws?|quality (?:control|inspection|assurance))\b/i,/\b(?:inspect\w*|detect\w*|identif\w*|spot\w*|vision|automated)\b/i),
  'Which defects did the system miss, and how did operators catch them?')
 add('Reservation no-shows','cancellations no-shows deposits bookings reminders',
  both(/餐馆|餐厅|餐饮|订位|预订|餐位|订座|\b(?:restaurants?|diners?|dining|tables?)\b/i,/爽约|不来|放鸽子|没来|\b(?:no[- ]?shows?|last.minute cancellations?|never (?:show|turn) up)\b/i),
  s=>/\b(?:no[- ]?show\w*|last.minute cancellations?|missed reservations?|unfilled reservations?)\b/i.test(s)&&/\b(?:avoid\w*|reduc\w*|stop\w*|prevent\w*|cut\w*|protect\w*|reminders?|deposit\w*|backfill\w*|fill\w*)\b/i.test(s),
  'Which booking policy reduced no-shows without deterring guests?')
 const filters=[
  ['Apparel','fashion clothing apparel garments',apparel],['Healthcare','patients medical clinics healthcare',medical],
  ['Dentistry','dentist dental dentists',/牙科|口腔|\b(?:dentists?|dental|dentistry|orthodontists?)\b/i],
  ['Hospitals','hospital hospitals',/医院|\b(?:hospitals?|health systems?)\b/i],
  ['Manufacturing','manufacturing factory industrial',factory],
  ['Computer vision','vision cameras inspection',/机器视觉|计算机视觉|\b(?:computer vision|machine vision|vision systems?|visual inspection)\b/i],
  ['ERP','erp',/\bERPs?\b|企业资源计划/i]
 ].map(([label,terms,re])=>({label,terms:terms.split(' '),test:s=>re.test(s),request:s=>re.test(s)}))
 function plan(input,c={}){
  if(c.org||c.name||c.handle||c.route||c.technical||c.staff||c.foundedYear||c.investment||c.salesTargets||c.excluded?.length||c.requireGitHub||c.profession||c.role&&!/^(?:founder|ceo|cto|executive)$/i.test(c.role))return
  const q=input.replace(/(?:I (?:need|want)|with|show|including|include|on|give me|provide)?\s*(?:their |an? )?(?:personal )?(?:X|Twitter|LinkedIn) (?:accounts?|handles?|profiles?)\b|(?:附上|给我|要有|需要|提供|带上)?(?:个人|本人)?(?:的)?(?:推特|X|领英)(?:账号|账户|主页)/gi,'').trim()
  const main=ScoutProblem.plan(input)||ScoutProblem.plan(q.replace(/订了位却不来|预订了?却没来|订位后爽约/g,'订座爽约').replace(/(?:returning|sending) (?:the |their )?(?:clothes|clothing|garments) back/gi,'clothing product returns'))
  if(main?.obligations)return main
  const selected=extra.filter(g=>g.request(q))
  if(!main&&(!selected.length||/\b(?:investor\w*|director|engineer\w*|hiring|research\w*|personally|since|before|only|must|located|based|former|github|tweet\w*|published|author\w*|not|exclude\w*|professors?)\b|\d+\s*(?:%|万|年)|亲自|研究员|工程师|投资|主导|目前|现任|排除|限定|必须|不要|负责过|招聘|论文|原帖|https?:/i.test(q)))return
  const goals=[...main?.goals||[],...selected]
  for(const g of filters)if(g.request(q)&&!goals.some(x=>x.label.toLowerCase()===g.label.toLowerCase()||g.label==='Healthcare'&&/^(?:clinics|hospitals|dentistry)$/i.test(x.label)))goals.push(g)
  const ask=selected[0]?.ask||main?.ask
  return {goals,ask}
 }
 function adapt(brief,input){
  let c=brief.ctx
  const exact=ScoutProblem.plan(input)
  const roleInBackground=/(?:\b(?:our|the|my) (?:sales |support |software )?(?:engineers?|developers?)\b|(?:工程师|开发者).{0,7}(?:漏|忙|加班|手动|手工|花)|\bwho (?:started a company|founded|built a (?:tool|product|service))\b)/i.test(input)
  if(exact?.obligations&&roleInBackground&&/developer/.test(c.role)&&!/\b(?:hire|find|talk to|meet) (?:an? |the )?(?:developer|engineer)|(?:找|认识).{0,6}(?:工程师|开发者)/i.test(input))c={...c,role:'founder',inferred:true}
  if(exact?.obligations&&c.route==='company'&&c.companies?.length===1&&exact.goals.some(g=>g.label.toLowerCase()===c.companies[0].toLowerCase())){
   const {route,companies,...base}=c
   c={...base,minimum:0}
  }
  const p=plan(input,c)
  if(!p)return brief
  const {goals,ask}=p,role=c.role||'founder'
  const labels=goals.map(g=>g.label)
  const searchHints=goals.map(g=>({label:g.label,words:g.terms.flatMap(s=>s.toLowerCase().split(/[^a-z0-9]+/)).filter(Boolean)}))
  const query=[role,...labels,c.region].filter(Boolean).join(' ')
  const features=s=>goals.filter(g=>g.test(s)).map(g=>g.label)
  const taskOK=s=>goals.every(g=>g.test(s))
  const roleOK=role==='founder'?s=>/\b(?:co[- ]?)?founder\b|创始人/i.test(s):brief.roleOK
  const requireX=c.requireX||/(?:include|provide|show|require|need|with) (?:their |his |her |an? )?(?:own |personal )+(?:X|Twitter)\b|(?:需要|要有|附上|提供|必须有).{0,9}(?:本人|个人).{0,4}(?:X|推特)/i.test(input)&&!/(?:preferably|ideally|optional|if available|最好|可选|不需要|无需)/i.test(input)
  const ctx={...c,role,query,requireX,inferred:c.inferred||!c.role,dimensionKeys:labels,dimensions:labels,derived:true,
   business:true,practitioner:false,fallbackTerms:false,searchHints,productNeed:{ask}}
  return {...brief,ctx,query,features,taskOK,roleOK}
 }
 // The posting list only orders requests. Missing or stale ID hints cannot
 // admit a candidate. Each original record still passes the normal checks.
 function order(items,ctx,index){
  const groups=ctx.dimensionKeys.map(label=>new Set(index[label]||[]))
  const score=row=>groups.reduce((n,set)=>n+Number(set.has(row[0])),0)
  return items.map((row,i)=>({row,i,n:score(row)})).sort((a,b)=>b.n-a.n||a.i-b.i).map(v=>v.row)
 }
 return {adapt,plan,order,indexGoals:()=>[...ScoutProblem.indexGoals(),...extra,...filters]}
})()
