// Named companies only. Never treat the reason for contacting a founder
// (an interview, for example) as the business their company is in.
const ScoutCompanies=(()=>{
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const key=s=>tidy(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/\s*\((?:company|organization|corporation|business|software|app)\)$/,'')
  .replace(/,?\s+(?:incorporated|inc|corporation|corp|llc|ltd|limited|gmbh|plc|pty ltd)\.?$/,'')
  .replace(/[^\p{L}\d]/gu,'')
 const brand=s=>tidy(s).replace(/\s+\((?:formerly(?: known as)?|previously|fka) [^()]{2,60}\)$/i,'')
 const matchesBrand=(record,requested)=>key(record)===key(requested)||key(brand(record))===key(requested)
 const founder=/创始人|创办人|创办者|创办了|创立了|谁创立|谁创办|谁成立|谁创建|谁建立|哪位创立|哪位创办|\b(?:co[- ]?)?found(?:ers?|ed)\b/i
 const skip=/^(?:App|Apps|Platform|Website|CEO|CTO|COO|CFO|AI|ML|B2B|B2C|API|SaaS|X|USA|UK|US|VC|LLM|I|I'm|Find|Who|What|Which|She|Please|Compare|List|For|From|The|A|Founder|Company|Co-Founder|Companies|Team|Interview|Invite|Give|Help|One|Two|Three|Female|Male|Women|Female Founders|Search|Tell|Can|Get|Looking|Need|Open Source|Software|Developers?|Startups?|LinkedIn|Twitter|GitHub|Email)$/i
 // A capitalized term immediately before “founder” can be an adjective
 // or a type of technology. Keep direct names, quoted brands and lists.
 function descriptor(name,input){
  if(!name||!input.includes(name))return false
  const start=input.indexOf(name),before=input.slice(0,start),after=input.slice(start+name.length)
  if(/["“「]\s*$/.test(before)||/^\s*(?:公司|集团|品牌|团队)/.test(after))return false
  if(/^\s+(?:co[- ]?)?founders?\b/i.test(after)&&
    (/-based$/i.test(name)||/^(?:Our|My|Your|Their|These|Those)$/.test(name)||typeof ScoutIntent!=='undefined'&&ScoutIntent.isPlace?.(name)))return true
  if(!/^(?:[a-z])?[A-Z][A-Z0-9-]{1,9}$/.test(name))return false
  const work=/(?:做过|做了|开发过?|研发过?|推出过?|实现过?|主攻|专门做|从事|做)[^，。；！？,;]{0,18}$/.test(before)
  return work&&/^\s*(?:的)?\s*(?:联合)?(?:创始人|创办人|创业者)/.test(after)&&
    (/(?:做过|开发过?|研发过?|主攻|从事|做)[\u3400-\u9fff]{2,}\s*$/.test(before)||/[，,；;]\s*(?:能|可|支持|要求|用来|可以|需要|帮|让)/.test(after))
 }
 function intent(input){
  const text=tidy(input).replace(/https?:\/\/\S+|\S*@\S+/ig,' ').replace(/[’‘]/g,"'").replace(/[“”"「」]/g,'')
   .replace(/\bfounding team\b/ig,'founders').replace(/创始团队/g,'联合创始人')
   .replace(/[,，]\s*(?=(?:Inc|Ltd|Corp|LLC|GmbH|PLC)\b)/g,' ')
   .replace(/\b(Inc|Ltd|Corp)\./g,'$1')
  if(!founder.test(text))return null
  // Current leadership, named people, and technical authorship have stricter
  // checks in their own providers. A founding record alone cannot satisfy them.
  if(/\b(?:chief (?:executive|technology|financial) officer|CEO|CTO|CFO|chairman|personally built|technical co[- ]?founder)\b|现任|董事长|技术(?:联合)?创始人|亲自开发/i.test(text))return null
  const pieces=[]
  // Allow a lowercase brand in a direct question. Do not interpret an
  // industry, a role, or a phrase describing work as a company name.
  const lower=text.match(/^(?:[Ww]ho (?:are the (?:co[- ]?)?founders of|is the (?:co[- ]?)?founder of|(?:co[- ]?)?founded) |谁(?:创办|创立|成立|创建|建立)了?\s*)([a-z][a-z\d-]{2,39})(?=\s*(?:[?？。!！]|\.(?: |$)|$))/)
  if(lower&&!skip.test(lower[1])&&!/^(?:businesses|marketplaces?|healthcare|fintech|banks?|ecommerce|education|investors?|funds?|firms?|organizations?|developers?|tools?|products?|games?|teams?|companies|it|this|that|them)$/.test(lower[1])){
   const end=lower[0].length
   pieces.push({raw:lower[1],start:end-lower[1].length,end})
  }
  // Parse names, not arbitrary capital letters in a narrative. Keep a company
  // list together even when the leading or trailing role is on only one item.
  const pattern=/(?:[A-Z]|[a-z](?=[A-Z])|\d+(?=[A-Za-z]))(?:[a-zA-Z\d&+-]|\.(?=[a-zA-Z\d])){1,40}(?:\s+(?:(?:the|of|for|in|by|to)\s+)?[A-Z](?:[a-zA-Z\d&+-]|\.(?=[a-zA-Z\d])){1,35}){0,4}/g
  for(const m of text.matchAll(pattern)){
   const raw=m[0].replace(/^(?:(?:Find|Invite|List|Compare|At|From|For|Who|The|Please|Contact|Meet|Interview)\s+)+/,'').replace(/\.+$/,'')
   if(!raw||skip.test(raw)||/[a-zA-Z\d_-]/.test(text[m.index-1]||'')||raw.length>75)continue
   const start=m.index+m[0].indexOf(raw),end=start+raw.length
   if(start<pieces.at(-1)?.end)continue
   const suffix=text.slice(end).match(/^\s+\((?:formerly(?: known as)?|previously|fka) [^()]{2,60}\)/i)?.[0]||''
   pieces.push({raw:raw+suffix,start,end:end+suffix.length})
  }
  const join=s=>/^\s*(?:[,，、/;&]|和|及|与|以及|还有|and|or|[,，、]\s*(?:and|以及|和|与))\s*$/i.test(s)
  const groups=[]
  for(const p of pieces){
   const last=groups.at(-1)
   if(last&&join(text.slice(last.at(-1).end,p.start)))last.push(p)
   else groups.push([p])
  }
  for(const group of groups.sort((a,b)=>b.length-a.length)){
   const before=text.slice(0,group[0].start),after=text.slice(group.at(-1).end)
   const named=/(?:\b(?:co[- ]?)?founders?(?:\s+(?:each|of|from|at|behind|for|over|the|company|startup|firm|brand|organization|nonprofit|foundation)){1,6}|\b(?:co[- ]?)?founded(?:\s+(?:the|a|an))?(?:\s+(?:company|organization|nonprofit|foundation))?|(?:谁|哪位)(?:创办|创立|成立|创建|建立)了?)\s*$/i.test(before)||
    /^\s*(?:'s\s+(?:(?:original|first|female|male)\s+)?(?:co[- ]?)?founder|(?:co[- ]?)?founders?\b|(?:公司|品牌|集团)?\s*(?:的)?\s*(?:女性|男性|联合|一位|一名|各|最初|技术|女|男){0,5}(?:创始人|创办人|创办者))/i.test(after)||
    /^\s*(?:was\s+(?:co[- ]?)?founded\s+by\s+whom|(?:是)?由?谁(?:创立|创办|成立|创建|建立))/i.test(after)||
    /^\s*(?:'s\s+(?:ownership|acquisition|sale|transfer)|(?:公司)?(?:的)?(?:所有权|股权|出售|收购|转让|捐赠))/i.test(after)||
    /(?:采访|访谈|请教|关于|讨论|联系|\b(?:about|interview|invite|discuss))\s*$/i.test(before)&&/^.{0,65}(?:创始人|创办人|\b(?:co[- ]?)?founder\b)/i.test(after)||
    group.length>1&&(/(?:从|对比|比较|各找|分别|邀请|\b(?:from|at|compare|between|for))\s*$/i.test(before)||/^\s*(?:这|各|分别|每家|中|的|[,，、:]|for\b)/i.test(after))
   if(!named)continue
   const companies=[...new Map(group.map(p=>[key(p.raw),p.raw])).values()]
   if(companies.length===1&&descriptor(companies[0],input))continue
   if(companies.length>6)return null
   // One founder per company is useful for comparisons. A team request
   // should retain the other people with a documented founding role.
   const team=companies.length===1&&/(?:\b(?:co[- ]?)?founders\b|联合创始人|所有创始人|创始人(?:都)?有哪些)/i.test(text)&&
    !/\b(?:one|each)\b|一位|一人|一名/i.test(before+' '+after)
   return team?{companies,minimum:0,foundingTeam:true}:{companies,minimum:companies.length}
  }
  return null
 }
 // Only explicit requests are filtered by the public P21 statement. No
 // pronoun, name, photo or industry-based classification is used.
 function constraints(topic){
  const female=/女性|女(?:性)?(?:联合)?创始人|\b(?:women|woman|female)\b/i.test(topic)
  const male=/男性|男(?:性)?(?:联合)?创始人|\b(?:men|man|male)\b/i.test(topic)
  const transfer=/ownership (?:change|transfer)|(?:transferr?ed|gave away|donated|sold)\b.{0,50}\b(?:ownership|company|stake|shares|business)|所有权.{0,6}(?:转|变)|(?:转让|捐出|移交|转移|出售).{0,8}(?:股权|所有权|公司)/i.test(topic)
  const acquisition=/收购|兼并|被并购|\b(?:acquired|acquisition|bought out)\b/i.test(topic)
  const date=topic.match(/\b(?:18|19|20)\d{2}\b/)?.[0]||''
  const event=transfer?'transfer':acquisition?'acquisition':''
  const original=/最初|最开始|最早|起初|起家|初创时|原始(?:产品|业务)|创业初期|一开始|第一(?:个|款|代)产品|\b(?:original(?:ly)?|initial(?:ly)?|first|earliest|at launch|started (?:out )?as)\b/i.test(topic)
  const payment=/付费|付款|赞助|筹款|众筹|营收模式|如何收费|怎么收费|\b(?:pay(?:s|ing|ments?)?|moneti[zs]\w*|funding|supporters|backers|revenue model|business model)\b/i.test(topic)
  const oneOff=/一次性|单个项目|单次|\b(?:one[- ](?:off|time)|single) (?:campaign|project|fundraiser|event)\b/i.test(topic)
  const historicWeb=/网页|网站|web\s*(?:pages?|sites?)|\bURLs?\b/i.test(topic)&&/历史|过去|旧版|存档|快照|以前|\b(?:older?|earlier|previous|past|historic\w*|snapshots?|archived|captures?)\b/i.test(topic)
  const demo=historicWeb||/演示|试用|体验入口|\b(?:demo(?:nstrat\w*)?|try it|see it in action)\b/i.test(topic)
  const ownSite=/个人(?:网站|主页|博客)|本人(?:的)?(?:网站|主页)|\b(?:their|his|her|own|personal|founder's) (?:official )?(?:website|web site|homepage|site|blog)\b/i.test(topic)
  return {historicWeb,demo,ownSite,cn:/[\u3400-\u9fff]/.test(topic),gender:female?'Q6581072':male?'Q6581097':'',event,date,original,payment,oneOff,
   unsupported:female&&male||!event&&!!date||/上市|融资|离职|\bIPO\b|\bwent public\b|stepped down/i.test(topic)}
 }
 const article=s=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(s.replace(/ /g,'_'))
 const wd=id=>'https://www.wikidata.org/wiki/'+id
 const idOk=id=>/^Q[1-9]\d*$/.test(id)
 const values=(item,prop)=>[...new Set((item?.claims?.[prop]||[])
  .filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
  .map(c=>c.mainsnak?.datavalue?.value).map(v=>v?.id||v).filter(v=>typeof v==='string'))]
 const refs=/<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig
 const plain=s=>tidy(s.replace(refs,' ').replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1')
  .replace(/'{2,}/g,'').replace(/\{\{[^{}]*}}/g,' ').replace(/<[^>]*>/g,' ').replace(/ +([,.])/g,'$1'))
 const clip=(s,n=210)=>s.length>n?s.slice(0,n-1).replace(/ \S*$/,'')+'…':s
 const phrase=(s,t)=>!!t&&(' '+s.toLowerCase().replace(/[^\p{L}\d]+/gu,' ')+' ').includes(' '+t.toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()+' ')
 function valid(url){
  try{
   const u=new URL(url)
   if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)&&!/\.(?:local|test|example|internal|invalid|onion)$/i.test(u.hostname))return u.href
  }catch{}
  return ''
 }
 const secure=v=>String(v||'').trim().replace(/^http:\/\//i,'https://')
 function linked(url){
  const raw=secure(url)
  if(typeof PeopleScout!=='undefined'&&PeopleScout.profileURL)return PeopleScout.profileURL(raw)
  const m=raw.match(/^https:\/\/(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\/([\w.~-]+)\/?(?:[?#][^\s\\]*)?$/i)
  return m&&/[\w]/.test(m[1])?'https://www.linkedin.com/in/'+m[1]:''
 }
 // Apply punctuation cleanup only after matching the exact directory key.
 // Retain the spelling of initials and nicknames without inventing a surname.
 function founderName(raw){
  const name=tidy(raw).replace(/ (?:\(([\p{Lu}][\p{L}'’-]{1,24})\)|["“]([\p{Lu}][\p{L}'’-]{1,24})["”])(?= \p{Lu})/gu,(_,a,b)=>' '+(a||b))
   .replace(/(^| )(\p{Lu})(?= |$)/gu,'$1$2.')
  return /\p{L}{2}/u.test(name)&&!/(?:^| )(?:CTO|CFO|COO|MBA|PhD|MD|VP)(?: |$)/.test(name)&&ScoutSocial.full(name)?name:''
 }
 const founderTitle=s=>/^(?:co[- ]?)?founder\b/i.test(tidy(s))&&!/advisor|investor|former|retired/i.test(s)
 function account(raw,source,method,org,companyHandle){
  const handle=ScoutSocial.xAccount(secure(raw))
  if(!handle||key(handle)===key(brand(org))||key(handle)===key(companyHandle))return
  return {handle,url:'https://x.com/'+handle,source,method}
 }
 // Require both a dated actor/action statement and an attached, structured
 // citation about that specific event. Do not use a year from a different line.
 function eventRecord(raw,org,name,people,filter){
  const {event,date}=filter
  const action=event==='transfer'?/\b(?:transferred|donated|gave away|sold|handed over|ceded)\b.{0,56}\b(?:ownership|shares?|company|stock|stake|business|control)\b/i:/\b(?:sold|acquired|bought|taken over)\b/i
  const headline=event==='transfer'?/\b(?:ownership|transfer|transfers|gives? away|giving away|gave away|donat\w*|sale|sold|sells?)\b/i:/\b(?:acqui\w+|bought|buys|sell\w*|sold|takeover)\b/i
  const surname=name.split(' ').at(-1)
  const sole=people.filter(v=>v.split(' ').at(-1)===surname).length===1
  for(const block of raw.split('\n')){
   if(!/<ref\b/i.test(block)||!action.test(block))continue
   const text=plain(block)
   for(const line of text.split(/(?<=[.?!]) +/)){
    const at=line.search(action)
    if(at<0||!phrase(line,org))continue
    const years=[...new Set(line.match(/\b(?:18|19|20)\d{2}\b/g))]
    if(years.length!==1||date&&years[0]!==date)continue
    const actor=line.slice(0,at).trim()
    if(!actor.endsWith(name)&&!(sole&&new RegExp('(?:^|, )'+surname.replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'$').test(actor)))continue
    const year=years[0]
    for(const [citation] of block.matchAll(/<ref\b[^>]*>[\s\S]*?<\/ref>/ig)){
     const title=plain(citation.match(/\|\s*title\s*=\s*([^|}]{1,300})/i)?.[1]||'')
     const url=valid(citation.match(/\|\s*url\s*=\s*(https:\/\/[^\s|}<>]+)/i)?.[1])
     const published=citation.match(/\|\s*date\s*=\s*([^|}]{1,60})/i)?.[1]
     if(!url||!published?.includes(year)||!headline.test(title)||!phrase(title,org)||!/(?:founder|owner)/i.test(title)&&!phrase(title,surname))continue
     return {title,url,excerpt:clip(line,270),year}
    }
   }
  }
 }
 // Tailor an interview prompt to the documented capability rather than
 // claiming a personal contribution not supported by the records.
 function question(org,product,event){
  if(event)return [event.year+' 年的所有权变更如何影响了 '+org+' 的长期决策？','How did the '+event.year+' ownership change affect long-term decisions at '+org+'?']
  const angle=[
   [/\b(?:underwear|undergarments|shapewear|lingerie)\b/i,'顾客无法试穿时，如何让她们相信尺码和舒适度？','How did you build trust in fit and comfort before a shopper could try anything on?'],
   [/\b(?:fashion|clothing|dresses|designer apparel)\b/i,'怎样降低顾客第一次租借服装时对成色和退还流程的顾虑？','How did you address first-time renters’ concerns about the quality of clothes and returns?'],
   [/\b(?:genomic|genetics?|genotyping|DNA)\b/i,'在顾客第一次提供样本之前，你们如何说明数据用途与授权范围？','How did you explain consent and use of data before a first-time customer provided a sample?'],
   [/\b(?:grocery|groceries|supermarket|fresh produce)\b/i,'如何连接顾客和本地商超，缺货时怎么选替代品并取得顾客同意？','How do you connect shoppers to local stores and handle substitutions when items are out of stock?'],
   [/\b(?:short[ -]term rentals?|rental accommodations?|homestays?|vacation rentals?|hosts and guests)\b/i,'如何让房东和旅客在第一次预订前就建立信任？','How do you establish trust between hosts and travelers before their first booking?'],
   [/\b(?:food (?:ordering|delivery)|meal delivery|restaurant delivery|takeout)\b/i,'怎样把顾客订单、餐厅出餐和骑手取餐安排在同一个时间窗口？','How do you coordinate customer orders, restaurant preparation and courier pickups at peak times?'],
   [/e[- ]?mail (?:api|delivery|for developers)|transactional email/i,'如何让开发者从发送第一封测试邮件过渡到可靠的批量投递？','How do you help developers move from their first test email to reliable delivery at scale?'],
   [/\bpostgre(?:s|sql)\b|database infrastructure/i,'如何让小团队快速搭好数据库，又能应对后来的扩容？','How do you help small teams launch a database quickly and scale it as they grow?'],
   [/product analytics|feature flags|session replay/i,'如何把用户的实际操作变成下一次产品实验？','How do you turn observed user behavior into the next product experiment?'],
   [/speech.to.text|speech recognition|voice (?:agents?|ai)|audio transcription/i,'最初测试语音识别时，哪类真实对话最容易出错？','When testing your speech models, what kinds of real conversations were hardest to transcribe?'],
   [/graphic design|visual content|design platform/i,'如何让缺少设计经验的人也能完成第一份作品？','How do you help people without design training finish their first design?'],
   [/online dating|dating (?:app|platform)|social network/i,'如何降低用户发起第一次对话的顾虑？','How do you help members feel comfortable starting their first conversation?'],
   [/beauty|cosmetics|skin ?care/i,'如何把用户的护肤或美妆反馈变成下一款产品？','How do you turn customer feedback about beauty routines into your next product?'],
   [/\bpayments?\b/i,'如何减少商家从接入到成功收款所花的时间？','How do you shorten the path from integration to a merchant’s first successful payment?'],
   [/\b(?:marketplace|e-commerce|ecommerce)\b/i,'如何帮第一批卖家找到愿意长期复购的客户？','How did your earliest sellers find customers who kept coming back?'],
   [/\b(?:healthcare|health care|medical|clinical)\b/i,'试点转入日常使用时，医护团队最关注的是什么？','What mattered most to clinicians when moving from a pilot into daily use?'],
   [/\b(?:renewable|solar|battery|energy storage)\b/i,'如何验证首批现场部署的实际运行成本？','How did you measure the operating cost of your first field deployments?'],
   [/\b(?:logistics|freight|shipping|delivery service)\b/i,'如何在提高履约速度的同时控制单次配送成本？','How do you improve delivery times while controlling the cost per shipment?']
  ].find(([re])=>re.test(product))
  return angle?[org+' '+angle[1],org+' · '+angle[2]]:['围绕「'+clip(product,80)+'」，'+org+' 最早解决了哪个具体问题？','Which customer problem did you tackle first at '+org+', and what convinced you to focus on it?']
 }
 // Extract a whole sentence. An ordinary description of today's business
 // cannot be promoted to evidence of what the founders sold at launch.
 const sentences=s=>s.replace(/\b(Inc|Corp|Ltd|Co)\.(?=\s+[a-z])/g,'$1')
  .split(/(?<=[.?!])\s+(?=[A-Z\d])/).map(tidy).filter(s=>s&&!/[{}|]/.test(s))
 function originStory(raw,org){
  const signal=/\b(?:first (?:product|offering|service|version|model|prototype|app|website|business)|(?:initially|originally|first) (?:launched|built|made|focused|sold|developed|offered|provided|marketed|designed|created|sold|operated|distributed|speciali[sz]ed|targeted|started|served|functioned)|(?:started|began|launched|originated|founded|established|created) (?:out )?as (?:an? |the )?|(?:founded|established|created) to (?:help|make|offer|enable|sell|provide|build|develop|connect|allow))\b/i
  const product=/\b(?:app|platform|site|website|business|project|tool|software|company|marketplace|store|product|service|developed|offered|built|sold|provided|delivered|manufactur\w+|distributed|speciali[sz]ed|launched|focused|to help|to enable|to connect)\b/i
  const brand=org.replace(/\s+(?:Inc|Ltd|Corp|LLC|GmbH|PLC)$/i,'')
  for(const block of raw.split('\n')){
   if(!signal.test(plain(block))||/^\s*(?:[|*={#]|<ref)/i.test(block))continue
   const text=plain(block)
   for(const s of sentences(text)){
    if(s.length<36||s.length>520||!signal.test(s)||!product.test(s))continue
    const lead=s.slice(0,s.search(signal))
    if(!phrase(lead,brand)&&!(/^(?:It|Its|The company|The business|The startup|Their|Our|We)\b/i.test(s)&&phrase(text,brand)))continue
    if(/\b(?:acquired|subsidiary|competitor|rival|rumou?red|reportedly|planned to|intended to)\b/i.test(s))continue
    return s
   }
  }
  return ''
 }
 function make(name,org,product,url,proof,records,extra,event,original=''){
  const headline='Founder - '+org
  const description=event?clip(product.split(' · ')[0],85)+' · '+event.excerpt:original||product
  const excerpt=name+' · '+headline+' · '+description
  return {name,org,via:'company',occupation:headline,headline,jobs:[headline],place:'',text:excerpt,about:description,url,...extra,
   company:{proof:{...proof,excerpt},records,verified:true,product,original,question:question(org,original||product,event)}}
 }
 function paymentModel(text,filter){
  if(!filter.payment)return ''
  const fund=/\bcrowd[- ]?funding\b/i.test(text)&&/\b(?:projects?|creativ\w+)\b/i.test(text)
  const goal=/\ball[- ]or[- ]nothing\b|\b(?:goal|target|pledges?)\b.{0,85}(?:not (?:met|reached|collected|charged)|no money|only if|must|unless)|\b(?:only if|unless|must)\b.{0,90}(?:goal|target)/i.test(text)
  const project=fund&&(/\b(?:backers?|pledges?)\b.{0,60}\b(?:fund|projects?)\b|\b(?:back|fund)\b.{0,50}\bprojects?\b/i.test(text))
  if(project)return 'Backers pledge to a specific project.'+(goal?' Funding depends on reaching its goal.':'')+(filter.oneOff?' Best fit for a one-off project with a fixed target.':'')
  if(/\b(?:newsletters?|writers?|publications?|publishers?|journalists?)\b/i.test(text)&&/\b(?:paid (?:newsletters?|subscri\w+)|subscription[- ]based (?:publishing|newsletters?|content)|paid by subscribers)\b/i.test(text)&&/\b(?:paid|payments?|paying)\b/i.test(text))
   return 'Readers pay for subscriptions to a publication, such as a newsletter.'
  if(/\b(?:artists?|creators?|musicians?)\b/i.test(text)&&/\b(?:paid memberships?|membership (?:service|platform)|monthly (?:fee|payment|membership|subscription)|subscription (?:service|platform))\b/i.test(text))
   return 'Fans pay for ongoing creator memberships.'+(/\b(?:rewards|benefits|perks)\b/i.test(text)?' Members can receive rewards or perks.':'')
  return ''
 }
 function pageInfo(p,companies){
  const id=p.pageprops?.wikibase_item
  const org=companies.find(v=>key(v)===key(p.title))
  if(!org||p.ns!==0||!idOk(id)||p.pageprops?.disambiguation!=null)return
  const raw=(p.revisions?.[0]?.slots?.main?.content||'').replace(/<!--[\s\S]*?-->/g,'')
  const intro=raw.split(/^==/m)[0].replace(refs,' ')
  if(!/\{\{\s*infobox[ _]+(?:company|software|business|organi[zs]ation|website|library|museum|nonprofit|university|charity)\b/i.test(intro))return
  // Website boxes often record the people under creator. This supplies
  // identity candidates only. A P112 statement must still confirm founding.
  const field=[...intro.matchAll(/^[ \t]*\|[ \t]*(founders?|creators?)[ \t]*=[ \t]*([\s\S]*?)(?=\n\s*(?:\|\s*[\w -]+?\s*=|}}))/gim)]
   .filter(m=>tidy(m[2])&&(/^founder/i.test(m[1])||/\{\{\s*infobox[ _]+website\b/i.test(intro)))
   .sort((a,b)=>Number(/^founder/i.test(b[1]))-Number(/^founder/i.test(a[1])))[0]?.[2]||''
  const found=tidy(field.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/<br\s*\/?>/gi,' '))
  const start=intro.search(/^\s*(?:The\s+)?'''/im)
  const body=start<0?'':plain(intro.slice(start))
  // The lead of a library or foundation article may name the founder in
  // prose only. Bind the actor to this subject, never to a neighboring org.
  const lead=body.replace(/^The /i,'')
  let names=found
  if(!names&&phrase(lead.slice(0,org.length+2),org)){
   for(const sentence of sentences(body)){
    const passive=sentence.match(/^(?:The )?(.{1,105}?) (?:is|was) (?:co[- ]?)?(?:founded|established) (?:in [\w ,]{4,30} )?by (.{3,180})/i)
    const active=sentence.match(/^(?:In [\w ]{4,20}, )?(.{3,90}?) (?:co[- ]?)?founded (?:the )?(.{1,120})/i)
    const before=sentence.match(/^(?:Initially )?(?:co[- ]?)?founded (?:in [\w ,]{4,30} )?by (.{3,110}?), (?:the )?(.{1,120})/i)
    if(passive&&(key(passive[1])===key(org)||/^it$/i.test(passive[1])))names=passive[2]
    else if(active&&key(active[2].slice(0,org.length))===key(org))names=active[1]
    else if(before&&key(before[2].slice(0,org.length))===key(org))names=before[1]
    if(names)break
   }
  }
  if(!names)return
  return {raw,id,org,title:p.title,names,body}
 }
 function officialSite(raw){
  const box=raw.replace(refs,' ').match(/^\s*\|\s*(?:website|homepage|url)\s*=\s*([\s\S]{1,400}?)(?=\n\s*(?:\||}}))/im)?.[1]||''
  const matches=[...new Set([...box.matchAll(/(?:\{\{\s*url\s*\|\s*(?:1\s*=\s*)?|^\s*)(https?:\/\/[^\s|\]}<>]+)/gi)].map(m=>valid(m[1].replace(/^http:\/\//i,'https://'))).filter(Boolean))]
  return matches.length===1?matches[0]:''
 }
 // Look up linked services independently. A name in the lead is only a
 // candidate: require the product record to link back to this organization.
 async function demonstration(p,filter,query,entities){
  const intro=p.raw.split(/^==/m)[0].replace(refs,' ')
  const links=[...new Set([...intro.matchAll(/\[\[([^\]|:#\n]{2,75})(?:\|[^\]\n]+)?\]\]/g)]
   .map(m=>m[1]).filter(t=>key(t)!==key(p.title)&&!phrase(p.names,t)&&/\p{Lu}/u.test(t)))]
  if(!links.length)return
  const titles=links.sort((a,b)=>Number(phrase(p.body,b))-Number(phrase(p.body,a))).slice(0,18).join('|')
  const pages=(await query('en.wikipedia.org',{action:'query',titles,redirects:1,prop:'pageprops|revisions',rvprop:'content',rvslots:'main',rvsection:0})).query?.pages||[]
  const related=[]
  for(const page of pages){
   const id=page.pageprops?.wikibase_item
   if(page.ns!==0||!idOk(id)||page.pageprops?.disambiguation!=null||!links.some(v=>key(v)===key(page.title)))continue
   const raw=(page.revisions?.[0]?.slots?.main?.content||'').replace(refs,' ')
   if(!/\{\{\s*infobox[ _]+(?:website|software|web service|search engine)\b/i.test(raw))continue
   const text=plain(raw.slice(Math.max(0,raw.search(/^\s*(?:The\s+)?'{3}/im))))
   if(filter.historicWeb&&!/\b(?:web archi\w*|archiv\w+ (?:of (?:the )?)?(?:world wide web|web\s*(?:pages?|sites?))|archiv\w+ of the internet)\b/i.test(text))continue
   related.push({id,title:page.title,text,site:officialSite(raw)})
  }
  if(!related.length)return
  const products=await entities(related.map(v=>v.id)).catch(()=>({}))
  const verified=[]
  for(const {id,title,text,site} of related){
   const service=products[id]
   const owned=['P127','P137','P178','P361','P749','P170'].some(prop=>values(service,prop).includes(p.id))
   const byOrg=sentences(text).some(s=>/\b(?:created|founded|developed|operated|maintained|provided|run|launched|owned) by\b/i.test(s)&&phrase(s.split(/\bby\b/i).at(-1),p.title))
   if(!owned&&!byOrg)continue
   const sites=[...new Set(values(service,'P856').map(u=>valid(u.replace(/^http:\/\//i,'https://'))).filter(Boolean))]
   const url=site||sites[0]
   if(!url||(!site&&sites.length!==1)||site&&sites.length&&!sites.includes(site))continue
   const excerpt=filter.historicWeb?(filter.cn?'输入原网页的网址，从可用的存档中选择日期和时间，就能查看当时保存的版本。':'Enter the original page URL, then choose a capture date and time from the available snapshots to open that saved version.'):clip(sentences(text)[0]||'')
   verified.push({title,url,excerpt,source:article(title),record:sites.includes(url)?wd(id)+'#P856':''})
  }
  if(verified.length===1)return verified[0]
 }
 async function wiki(companies,filter,read,documentation){
  const query=(host,opts)=>read('https://'+host+'/w/api.php?'+new URLSearchParams({...opts,format:'json',formatversion:2,origin:'*'}))
  const titles=[...new Set(companies.flatMap(x=>{
   const base=x.replace(/\s+(?:Inc|Corp|Ltd|LLC|GmbH|PLC)$/i,'')
   const spelled=base.replace(/\b[A-Z]{3,}\b/g,w=>w[0]+w.slice(1).toLowerCase())
   return [x,base,base+' (company)',base+' Inc.',base+', Inc.',base+' (software)',spelled,spelled+', Inc.']
  }))].join('|')
  const pages=(await query('en.wikipedia.org',{action:'query',titles,redirects:1,prop:'pageprops|revisions',rvprop:'content',rvslots:'main',...(filter.event||filter.original||filter.payment?{}:{rvsection:0})})).query?.pages||[]
  const hits=pages.map(p=>pageInfo(p,companies)).filter(Boolean)
  const selected=hits.filter(p=>!hits.some(other=>other.id!==p.id&&key(other.org)===key(p.org)))
  if(!selected.length)return []
  for(const p of selected){
   const business=filter.payment?plain(p.raw.split(/^==\s*(?:Controversies|Criticism|References|External links)\b/im)[0].slice(0,38000)):''
   p.model=paymentModel(business,filter)||paymentModel(p.body,filter)
   p.original=filter.original?originStory(p.raw,p.org):''
   documentation.set(key(p.org),p)
  }
  const entities=async ids=>(await query('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|aliases|descriptions|sitelinks',languages:'en',sitefilter:'enwiki'})).entities||{}
  const demo=filter.demo&&selected.length===1?demonstration(selected[0],filter,query,entities).catch(()=>undefined):undefined
  const orgs=await entities(selected.map(v=>v.id))
  const founders=p=>values(orgs[p.id],'P112').filter(idOk)
  const ids=[...new Set(selected.flatMap(founders))].slice(0,45)
  if(!ids.length)return []
  const [human,example]=await Promise.all([entities(ids),demo])
  // Many Wikidata people do not have a P856. Resolve the exact enwiki
  // sitelink and check its item ID before reading a biography's website.
  const titlesForSites=filter.ownSite?ids.filter(id=>!values(human[id],'P856').length&&values(human[id],'P31').includes('Q5')).map(id=>human[id]?.sitelinks?.enwiki?.title).filter(Boolean).slice(0,15):[]
  const bios=titlesForSites.length?(await query('en.wikipedia.org',{action:'query',titles:titlesForSites.join('|'),prop:'pageprops|revisions',rvprop:'content',rvslots:'main',rvsection:0}).catch(()=>({}))).query?.pages||[]:[]
  return selected.flatMap(p=>{
   const org=p.org,entity=orgs[p.id]
   const names=founders(p).map(id=>human[id]?.labels?.en?.value).filter(Boolean)
   const summary=tidy(entity?.descriptions?.en?.value)
   const intro=sentences(p.body).slice(0,3).find(t=>t.length>24&&!/\b(?:co[- ]?)?founded\b/i.test(t))
   const product=p.model||intro||summary
   const original=p.original
   if(!product)return []
   return founders(p).flatMap(id=>{
    const person=human[id],name=person?.labels?.en?.value
    const labels=[name,...(person?.aliases?.en||[]).map(v=>v.value)]
    if(!name||!ScoutSocial.full(name)||!values(person,'P31').includes('Q5')||!labels.some(v=>v&&ScoutSocial.full(v)&&phrase(p.names,v)))return []
    if(filter.gender){
     const genders=values(person,'P21')
     if(genders.length!==1||genders[0]!==filter.gender)return []
    }
    const event=filter.event?eventRecord(p.raw,org,name,names,filter):null
    if(filter.event&&!event)return []
    const records=[{url:wd(p.id)+'#P112',title:org+' · Wikidata P112',excerpt:org+' · Founder · '+name}]
    if(filter.gender)records.push({url:wd(id)+'#P21',title:name+' · Wikidata P21',excerpt:name+' · '+(filter.gender==='Q6581072'?'female':'male')})
    if(event)records.push(event)
    const biography=person.sitelinks?.enwiki?.title
    const profile=biography?article(biography):wd(id)
    const accounts=values(person,'P2002'),profiles=values(person,'P6634')
    const linkedin=profiles.length===1&&linked('https://www.linkedin.com/in/'+profiles[0])
    const xAccount=accounts.length===1?account('https://x.com/'+accounts[0],wd(id)+'#P2002','wikidata',org,values(entity,'P2002')[0]):undefined
    const orgSites=values(entity,'P856').map(valid).filter(Boolean)
    const primary=orgSites.find(url=>new URL(url).pathname==='/')||orgSites[0]
    if(primary)records.push({url:primary,title:org+' · Organization website'})
    const personalSite=url=>url&&!/(^|\.)(?:linkedin|x|twitter|github|facebook)\.com$/i.test(new URL(url).hostname)&&
     !orgSites.some(orgURL=>new URL(orgURL).hostname.replace(/^www\./,'')===new URL(url).hostname.replace(/^www\./,''))
    const sites=[...new Set(values(person,'P856').map(v=>valid(v.replace(/^http:\/\//i,'https://'))).filter(personalSite))]
    const bio=bios.find(t=>t.ns===0&&t.title===biography&&t.pageprops?.wikibase_item===id&&t.pageprops?.disambiguation==null)
    const bioSite=officialSite(bio?.revisions?.[0]?.slots?.main?.content||'')
    const homepage=sites.length===1?{url:sites[0],source:wd(id)+'#P856'}:personalSite(bioSite)?{url:bioSite,source:profile}:undefined
    if(homepage)records.push({url:homepage.source,title:name+' · Personal website record'})
    if(linkedin)records.push({url:wd(id)+'#P6634',title:name+' · LinkedIn'})
    if(xAccount)records.push({url:xAccount.source,title:name+' · X @'+xAccount.handle})
    const proof={title:p.title+' · Wikipedia',url:article(p.title)}
    const git=values(person,'P2037')
    const github=git.length===1&&/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(git[0])&&key(git[0])!==key(org)&&!values(entity,'P2037').includes(git[0])?'https://github.com/'+git[0]:''
    if(github)records.push({url:wd(id)+'#P2037',title:name+' · GitHub @'+git[0]})
    const row=make(name,org,product,linkedin||homepage?.url||github||profile,proof,records,{personId:id,xAccount,homepage,orgSites},event,original)
    if(example){
     row.company.demo=example
     row.company.question=filter.historicWeb?
      ['如何决定 '+example.title+' 要保存哪些网页，以及多久再抓取一次？','How do you decide which pages '+example.title+' should preserve and how often to capture them?']:
      ['第一次使用 '+example.title+' 的人通常在哪一步遇到困难？','Where do people typically get stuck when they first try '+example.title+'?']
     records.push({title:example.title+' · Wikipedia',url:example.source},example)
     if(example.record)records.push({title:example.title+' · Wikidata P856',url:example.record})
    }
    return [row]
   })
  })
 }
 async function directory(companies,read,tool,filter,live){
  const index=await read('scout-projects.json?v=projects2')
  const lists=companies.map(org=>{
   const found=(index.items||[]).filter(row=>key(row[2])===key(brand(org)))
   return found.length===1?[org,...found[0]]:null
  }).filter(Boolean)
  const rows=await Promise.all(lists.map(([org,id,batch,slug,domain])=>tool('work','YC · '+org,async()=>{
   if(!/^[a-z]+-\d{4}$/.test(batch)||!/^[a-z0-9-]+$/.test(slug))return []
   const source='https://www.ycombinator.com/companies/'+slug
   const entry=await read('https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json')
   const website=valid(entry.website)
   if(entry.id!==id||entry.slug!==slug||entry.url!==source||!matchesBrand(entry.name,org)||!website||
    new URL(website).hostname.replace(/^www\./,'')!==domain.replace(/^www\./,''))return []
   live.add(key(org))
   const about=tidy(entry.long_description||entry.one_liner)
   const product=paymentModel(about,filter)||about
   if(!product)return []
   return (entry.founders||[]).flatMap(f=>{
    const name=founderName(f.full_name)
    const linkedin=linked(f.linkedin_url)
    const xAccount=account(f.x_url||f.twitter_url,source,'catalog',org,ScoutSocial.xAccount(secure(entry.x_url||entry.twitter_url)))
    if(!name||f.is_active!==true||/advisor|investor|former|retired/i.test(f.title))return []
    if(!linkedin&&!xAccount&&!founderTitle(f.title))return []
    const records=[{url:website,title:entry.name+' · Product'}]
    const url=linkedin||xAccount?.url||website
    const row=make(name,entry.name,product,url,{title:entry.name+' · Y Combinator',url:source},records,{xAccount})
    row.foundingRole=tidy(f.title)
    row.about=product
    row.orgSites=[website]
    row.place=tidy(entry.all_locations)
    return [row]
   })
  },[])))
  return rows.flat()
 }
 // A directory entry identifies a founder of a particular business. It
 // cannot corroborate a current job or an event from a different company.
 // A fresh registry response, even one with departures, supersedes the archive.
 async function localFounders(o,read,companies,filter,live){
  if(filter.gender||filter.event||filter.demo||filter.original||filter.payment||!companies.length)return []
  const entries=(await read('directory.json')).projects||[]
  const list=companies.flatMap(name=>{
   const matches=entries.filter(p=>p.founder&&matchesBrand(p.name,name)&&/^https:\/\/www\.ycombinator\.com\/companies\/[a-z0-9-]+$/.test(p.founder_source))
   return matches.length===1?matches:[]
  })
  if(!list.length)return []
  const profiles=await read('profiles.json')
  return list.flatMap(p=>{
   const site=valid(secure(p.url))
   if(!site||typeof p.domain!=='string'||new URL(site).hostname.replace(/^www\./,'')!==p.domain.replace(/^www\./,'')||live.has(key(p.name)))return []
   return p.founder.split(',').flatMap(n=>{
    const name=founderName(n),bio=profiles[p.domain+'|'+tidy(n)],source=p.founder_source
    if(!bio||!name||!founderTitle(bio.title))return []
    const linkedin=linked(bio.linkedin_url),xAccount=account(bio.twitter_url,source,'catalog',p.name)
    // A public founder credit can stand without a personal contact. Keep
    // the product URL as evidence only; channel checks require a real profile.
    const row=make(name,p.name,tidy(p.description),linkedin||xAccount?.url||site,
     {title:p.name+' · Y Combinator (archived)',url:source},[{title:p.name+' · Product',url:site}],{xAccount})
    row.company.archived=true
    row.foundingRole=tidy(bio.title)
    row.orgSites=[site]
    return [row]
   })
  })
 }
 async function search(o,brief,discovered){
  const topic=o.b?.topic||brief.ctx.topic,request=discovered?{companies:discovered.slice(0,5)}:intent(topic)
  if(!request?.companies.length)return []
  const filter=constraints(topic)
  if(filter.unsupported)return []
  const end=Date.now()+15000
  const read=async url=>{
   const ms=end-Date.now()
   if(ms<=0)throw Error('timeout')
   const data=await (await o.get(url,{},Math.min(ms,11500))).json()
   if(!data||data.error)throw Error('source unavailable')
   return data
  }
  const {companies}=request
  const documentation=new Map(),live=new Set()
  const batches=await Promise.all([
   o.tool('work','Wikipedia + Wikidata · founders',()=>wiki(companies,filter,read,documentation),[]),
   filter.gender||filter.event?[]:o.tool('work','YC · named companies',()=>directory(companies,read,o.tool,filter,live),[])
  ])
  // A directory can establish authorship even when Wikidata lacks P112.
  // Attach business facts only on an exact company AND person match, and
  // attribute those facts to their own source, not to the directory.
  for(const row of batches[1]){
   const doc=documentation.get(key(row.org))
   if(!doc||!phrase(doc.names,row.name)||!doc.model&&!doc.original)continue
   const proof={url:article(doc.title),title:doc.title+' · Wikipedia'}
   const records=[row.company.proof,...row.company.records]
   const update=make(row.name,row.org,doc.model||row.company.product,row.url,proof,records,{xAccount:row.xAccount},null,doc.original)
   Object.assign(row,{text:update.text,about:update.about,company:update.company})
  }
  if(!discovered&&!filter.gender&&!filter.event&&!/\b(?:active|current|currently|today|still (?:working|at|with))\b|目前|当前|仍在|在职/i.test(topic)){
   const missing=companies.filter(org=>!live.has(key(org))&&!batches[0].some(row=>key(row.org)===key(org)))
   if(missing.length)batches.push(await o.tool('work','Exchange · archived founder records',()=>localFounders(o,read,missing,filter,live),[]))
  }
  const people=batches.flat()
  const score=x=>32*Number(filter.ownSite&&!!x.homepage)+8*Number(!!x.xAccount)+6*Number(!!linked(x.url))+3*Number(!!x.homepage)+Number(!!x.personId)
  const chosen=[]
  for(const org of companies){
   const matches=people.filter(x=>matchesBrand(x.org,org)&&!chosen.some(y=>key(y.name)===key(x.name)))
   if(!matches.length)continue
   const ranked=matches.sort((a,b)=>Number(!!b.company.original)-Number(!!a.company.original)||score(b)-score(a))
   for(const candidate of ranked){
    // Never edit the rows used for collision checks. Removing a shared
    // handle from the first row must not make it look unique on the next.
    const winner={...candidate}
    if(chosen.some(p=>key(p.name)===key(winner.name)))continue
    const peers=matches.filter(p=>key(p.name)===key(winner.name))
    const handles=new Set(peers.map(p=>p.xAccount?.handle?.toLowerCase()).filter(Boolean))
    if(handles.size>1)continue
    const profile=linked(winner.url)
    if(profile&&matches.some(p=>key(p.name)!==key(winner.name)&&linked(p.url).toLowerCase()===profile.toLowerCase())){
     winner.url=winner.xAccount?.url||winner.orgSites?.[0]
     if(!winner.url)continue
    }
    // One handle cannot verify two different people on the same team.
    if(winner.xAccount&&matches.some(p=>key(p.name)!==key(winner.name)&&
      p.xAccount?.handle?.toLowerCase()===winner.xAccount.handle.toLowerCase())){
     if(!linked(winner.url))continue
     winner.accountConflict=true
     delete winner.xAccount
    }
    winner.company.originalRequested=filter.original
    chosen.push(winner)
    if(!request.foundingTeam)break
   }
  }
  return chosen
 }
 return {intent,search,descriptor}
})()
