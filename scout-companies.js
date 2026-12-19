// Named companies only. Never treat the reason for contacting a founder
// (an interview, for example) as the business their company is in.
const ScoutCompanies=(()=>{
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const key=s=>tidy(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/\s*\((?:company|organization|corporation|business|software|app)\)$/,'')
  .replace(/,?\s+(?:incorporated|inc|corporation|corp|llc|ltd|limited|gmbh|plc|pty ltd)\.?$/,'')
  .replace(/[^\p{L}\d]/gu,'')
 const founder=/创始人|创办人|创办者|创办了|创立了|谁创立|谁创办|\b(?:co[- ]?)?found(?:ers?|ed)\b/i
 const skip=/^(?:CEO|CTO|COO|CFO|AI|ML|B2B|B2C|API|SaaS|X|USA|UK|US|VC|LLM|I|I'm|Find|Who|What|Which|She|Please|Compare|List|For|From|The|A|Founder|Company|Co-Founder|Companies|Team|Interview|Invite|Give|Help|One|Two|Three|Female|Male|Women|Female Founders|Search|Tell|Can|Get|Looking|Need|Open Source|Software|Developers?|Startups?|LinkedIn|Twitter|GitHub|Email)$/i
 function intent(input){
  const text=tidy(input).replace(/https?:\/\/\S+|\S*@\S+/ig,' ').replace(/[’‘]/g,"'").replace(/[“”"「」]/g,'')
  if(!founder.test(text))return null
  // Current leadership, named people, and technical authorship have stricter
  // checks in their own providers. A founding record alone cannot satisfy them.
  if(/\b(?:chief (?:executive|technology|financial) officer|CEO|CTO|CFO|chairman|personally built|technical co[- ]?founder)\b|现任|董事长|技术(?:联合)?创始人|亲自开发/i.test(text))return null
  const pieces=[]
  // Parse names, not arbitrary capital letters in a narrative. Keep a company
  // list together even when the leading or trailing role is on only one item.
  const pattern=/(?:[A-Z]|[a-z](?=[A-Z])|\d+(?=[A-Za-z]))[a-zA-Z\d&.+-]{1,40}(?:\s+(?:(?:the|of|for|in|by|to)\s+)?[A-Z][a-zA-Z\d&.+-]{1,35}){0,4}/g
  for(const m of text.matchAll(pattern)){
   const raw=m[0].replace(/^(?:(?:Find|Invite|List|Compare|At|From|For|Who|The|Please|Contact|Meet|Interview)\s+)+/,'').replace(/\.+$/,'')
   if(!raw||skip.test(raw)||/[a-zA-Z\d_-]/.test(text[m.index-1]||'')||raw.length>75)continue
   const start=m.index+m[0].indexOf(raw),end=start+raw.length
   pieces.push({raw,start,end})
  }
  const join=s=>/^\s*(?:[,，、/;&]|和|及|与|以及|还有|and|or|,\s*and)\s*$/i.test(s)
  const groups=[]
  for(const p of pieces){
   const last=groups.at(-1)
   if(last&&join(text.slice(last.at(-1).end,p.start)))last.push(p)
   else groups.push([p])
  }
  for(const group of groups.sort((a,b)=>b.length-a.length)){
   const before=text.slice(0,group[0].start),after=text.slice(group.at(-1).end)
   const named=/(?:\b(?:co[- ]?)?founders?(?:\s+(?:each|of|from|at|behind|for|over|the|company|startup|firm|brand)){1,6}|\b(?:co[- ]?)?founded|(?:谁|哪位)(?:创办|创立)了?)\s*$/i.test(before)||
    /^\s*(?:'s\s+(?:(?:original|first|female|male)\s+)?(?:co[- ]?)?founder|(?:co[- ]?)?founders?\b|(?:公司|品牌|集团)?\s*(?:的)?\s*(?:女性|男性|联合|一位|一名|各|最初|技术|女|男){0,5}(?:创始人|创办人|创办者))/i.test(after)||
    /^\s*(?:'s\s+(?:ownership|acquisition|sale|transfer)|(?:公司)?(?:的)?(?:所有权|股权|出售|收购|转让|捐赠))/i.test(after)||
    /(?:采访|访谈|请教|关于|讨论|联系|\b(?:about|interview|invite|discuss))\s*$/i.test(before)&&/^.{0,65}(?:创始人|创办人|\b(?:co[- ]?)?founder\b)/i.test(after)||
    group.length>1&&(/(?:从|对比|比较|各找|分别|邀请|\b(?:from|at|compare|between|for))\s*$/i.test(before)||/^\s*(?:这|各|分别|每家|中|的|[,，、:]|for\b)/i.test(after))
   if(!named)continue
   const companies=[...new Map(group.map(p=>[key(p.raw),p.raw])).values()]
   if(companies.length>6)return null
   return {companies,minimum:companies.length}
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
  return {gender:female?'Q6581072':male?'Q6581097':'',event,date,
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
   if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)&&!/\.(?:local|test|example|internal|invalid)$/i.test(u.hostname))return u.href
  }catch{}
  return ''
 }
 const linked=url=>/^https:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[\w.~-]+\/?$/i.test(url||'')?url.replace(/\/$/,''):''
 function account(raw,source,method,org,companyHandle){
  const handle=ScoutSocial.xAccount(raw)
  if(!handle||key(handle)===key(org)||key(handle)===key(companyHandle))return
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
   [/graphic design|visual content|design platform/i,'如何让缺少设计经验的人也能完成第一份作品？','How do you help people without design training finish their first design?'],
   [/online dating|dating (?:app|platform)|social network/i,'如何降低用户发起第一次对话的顾虑？','How do you help members feel comfortable starting their first conversation?'],
   [/beauty|cosmetics|skin ?care/i,'如何把用户的护肤或美妆反馈变成下一款产品？','How do you turn customer feedback about beauty routines into your next product?'],
   [/\bpayments?\b/i,'如何减少商家从接入到成功收款所花的时间？','How do you shorten the path from integration to a merchant’s first successful payment?'],
   [/\b(?:marketplace|e-commerce|ecommerce)\b/i,'如何帮第一批卖家找到愿意长期复购的客户？','How did your earliest sellers find customers who kept coming back?'],
   [/\b(?:healthcare|health care|medical|clinical)\b/i,'试点转入日常使用时，医护团队最关注的是什么？','What mattered most to clinicians when moving from a pilot into daily use?'],
   [/\b(?:renewable|solar|battery|energy storage)\b/i,'如何验证首批现场部署的实际运行成本？','How did you measure the operating cost of your first field deployments?'],
   [/\b(?:logistics|freight|shipping|delivery service)\b/i,'如何在提高履约速度的同时控制单次配送成本？','How do you improve delivery times while controlling the cost per shipment?']
  ].find(([re])=>re.test(product))
  return angle?[org+' '+angle[1],org+' · '+angle[2]]:['围绕「'+clip(product,80)+'」，'+org+' 最早解决了哪个具体问题？','For '+org+', what was the first customer problem you solved around “'+clip(product,80)+'”?']
 }
 function make(name,org,product,url,proof,records,extra,event){
  const headline='Founder - '+org
  const description=event?clip(product.split(' · ')[0],85)+' · '+event.excerpt:clip(product,245)
  const excerpt=name+' · '+headline+' · '+description
  return {name,org,via:'company',occupation:headline,headline,jobs:[headline],place:'',text:excerpt,about:description,url,...extra,
   company:{proof:{...proof,excerpt},records,verified:true,question:question(org,product,event)}}
 }
 function pageInfo(p,companies){
  const id=p.pageprops?.wikibase_item
  const org=companies.find(v=>key(v)===key(p.title))
  if(!org||p.ns!==0||!idOk(id)||p.pageprops?.disambiguation!=null)return
  const raw=(p.revisions?.[0]?.slots?.main?.content||'').replace(/<!--[\s\S]*?-->/g,'')
  const intro=raw.split(/^==/m)[0].replace(refs,' ')
  if(!/\{\{\s*infobox[ _]+(?:company|software|business|organization|website)\b/i.test(intro))return
  const field=intro.match(/^\s*\|\s*founders?\s*=\s*([\s\S]*?)(?=\n\s*(?:\|\s*[\w -]+?\s*=|}}))/im)?.[1]||''
  const found=tidy(field.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/<br\s*\/?>/gi,' '))
  const start=intro.indexOf("'''")
  const body=start<0?'':plain(intro.slice(start))
  const narrative=body.match(/(?:^|[.!?]\s+)([^.]{1,110}?) (?:is|was) (?:co[- ]?)?founded (?:in \d{4} )?by ([^.]{3,200})/i)
  const names=found||(narrative&&(key(narrative[1])===key(org)||narrative[1]==='It'&&key(body.slice(0,org.length))===key(org))?narrative[2]:'')
  if(!names)return
  return {raw,id,org,title:p.title,names,body}
 }
 async function wiki(companies,filter,read){
  const query=(host,opts)=>read('https://'+host+'/w/api.php?'+new URLSearchParams({...opts,format:'json',formatversion:2,origin:'*'}))
  const titles=companies.flatMap(x=>[x,x+' (company)']).join('|')
  const pages=(await query('en.wikipedia.org',{action:'query',titles,redirects:1,prop:'pageprops|revisions',rvprop:'content',rvslots:'main',...(filter.event?{}:{rvsection:0})})).query?.pages||[]
  const selected=pages.map(p=>pageInfo(p,companies)).filter(Boolean)
  if(!selected.length)return []
  const entities=async ids=>(await query('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|descriptions|sitelinks',languages:'en',sitefilter:'enwiki'})).entities||{}
  const orgs=await entities(selected.map(v=>v.id))
  const founders=p=>values(orgs[p.id],'P112').filter(idOk)
  const ids=[...new Set(selected.flatMap(founders))].slice(0,45)
  if(!ids.length)return []
  const human=await entities(ids)
  return selected.flatMap(p=>{
   const org=p.org,entity=orgs[p.id]
   const names=founders(p).map(id=>human[id]?.labels?.en?.value).filter(Boolean)
   const summary=tidy(entity?.descriptions?.en?.value)
   const intro=p.body.split(/(?<=[.?!])\s+(?=[A-Z])/).slice(0,2).filter(t=>!/\b(?:co[- ]?)?founded\b/i.test(t)&&!/[{}|]/.test(t)).join(' ')
   const product=[summary,intro].filter(Boolean).join(' · ')
   if(!product)return []
   return founders(p).flatMap(id=>{
    const person=human[id],name=person?.labels?.en?.value
    if(!name||!ScoutSocial.full(name)||!values(person,'P31').includes('Q5')||!phrase(p.names,name))return []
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
    const sites=values(person,'P856').map(valid).filter(url=>url&&!orgSites.includes(url))
    const homepage=sites.length===1?{url:sites[0],source:wd(id)+'#P856'}:undefined
    if(linkedin)records.push({url:wd(id)+'#P6634',title:name+' · LinkedIn'})
    if(xAccount)records.push({url:xAccount.source,title:name+' · X @'+xAccount.handle})
    const proof={title:p.title+' · Wikipedia',url:article(p.title)}
    return [make(name,org,product,linkedin||homepage?.url||profile,proof,records,{personId:id,xAccount,homepage},event)]
   })
  })
 }
 async function directory(companies,read,tool){
  const index=await read('scout-projects.json?v=projects2')
  const lists=companies.map(org=>{
   const found=(index.items||[]).filter(row=>key(row[2])===key(org))
   return found.length===1?[org,...found[0]]:null
  }).filter(Boolean)
  const rows=await Promise.all(lists.map(([org,id,batch,slug,domain])=>tool('work','YC · '+org,async()=>{
   if(!/^[a-z]+-\d{4}$/.test(batch)||!/^[a-z0-9-]+$/.test(slug))return []
   const source='https://www.ycombinator.com/companies/'+slug
   const entry=await read('https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json')
   const website=valid(entry.website)
   if(entry.id!==id||entry.slug!==slug||entry.url!==source||key(entry.name)!==key(org)||!website||
    new URL(website).hostname.replace(/^www\./,'')!==domain.replace(/^www\./,''))return []
   const product=tidy(entry.long_description||entry.one_liner)
   if(!product)return []
   return (entry.founders||[]).flatMap(f=>{
    const name=tidy(f.full_name)
    const linkedin=linked(f.linkedin_url)
    const xAccount=account(f.x_url,source,'catalog',org,ScoutSocial.xAccount(entry.x_url))
    if(!ScoutSocial.full(name)||f.is_active!==true||!linkedin&&!xAccount||/advisor|investor|former|retired/i.test(f.title))return []
    const records=[{url:website,title:entry.name+' · Product'}]
    const url=linkedin||xAccount.url
    const row=make(name,entry.name,product,url,{title:entry.name+' · Y Combinator',url:source},records,{xAccount})
    row.about=tidy(f.founder_bio).slice(0,360)||row.about
    row.place=tidy(entry.all_locations)
    return [row]
   })
  },[])))
  return rows.flat()
 }
 async function search(o,brief){
  const topic=brief.ctx.topic,request=intent(topic)
  if(!request)return []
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
  const batches=await Promise.all([
   o.tool('work','Wikipedia + Wikidata · founders',()=>wiki(companies,filter,read),[]),
   filter.gender||filter.event?[]:o.tool('work','YC · named companies',()=>directory(companies,read,o.tool),[])
  ])
  const people=batches.flat()
  const score=x=>8*Number(!!x.xAccount)+6*Number(!!linked(x.url))+3*Number(!!x.homepage)+Number(!!x.personId)
  const chosen=[]
  for(const org of companies){
   const matches=people.filter(x=>key(x.org)===key(org)&&!chosen.some(y=>key(y.name)===key(x.name)))
   if(!matches.length)continue
   const winner=matches.sort((a,b)=>score(b)-score(a))[0]
   if(matches.some(p=>key(p.name)===key(winner.name)&&p.xAccount&&winner.xAccount&&key(p.xAccount.handle)!==key(winner.xAccount.handle)))continue
   chosen.push(winner)
  }
  return chosen
 }
 return {intent,search}
})()
