// A comparison has two separate proof obligations. Search for each job,
// link the work to a named founder, then select a pair across companies.
const ScoutBranches=(()=>{
 const key=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
 const surplus=/剩餐|剩食|余餐|卖不完|剩余餐|临期食|\b(?:surplus|leftover|unsold|excess)[- ](?:food|meals?|produce)\b/i
 const waste=/食物浪费|食品浪费|厨余|餐厨|厨房.{0,8}(?:垃圾|浪费)|\b(?:kitchen|food|restaurant|catering) (?:food )?waste\b/i
 const weighing=/称重|称量|电子秤|秤重|\b(?:weigh(?:s|ed|ing)?|(?:smart|digital|kitchen|industrial|connected|waste|weighing) scales?|scales? (?:to weigh|under|beneath|measure)|weight sensors?|load cells?)\b/i
 const commercial=/平台|卖|销售|售卖|转售|\b(?:marketplaces?|sell(?:s|ing)?|buy(?:s|ing)?|purchase\w*|sold|resell\w*|selling|resale)\b/i
 const sale=/售卖|转售|折价|销售|卖|\b(?:sells?|sold|resell\w*|selling|buy\w*|purchase\w*|discount\w*|resale|paid|price[sd]?|bargain\w*)\b/i
 const kitchen=/厨余|厨房|餐厨|\b(?:kitchens?|chefs?|catering|restaurants?|foodservice|food service|hospitality)\b/i
 const before=/备餐过量|多做|做多|过量生产|餐前|出餐前|过量备|厨房源头|减少备餐|overproduction|over.produc|before (?:service|cooking|prep)|forecast (?:food|meal)|prep quantities/i
 const stop=/^(?:built|created|designed|founded|launched|led|made|helped|started|works?|who|the|and|for|our|with|that|from|tools?|services?|products?|founders?|used|has|one|into|doing|building|focuses|focused|working)$/
 function facet(part){
  const label=part.replace(/^(?:(?:built|created|founded|designed) (?:an? |the )?|做过|负责|主做|专做|开发了?|做|是)/i,'').trim()
  if(surplus.test(part)&&commercial.test(part))return {label,kind:'resale',queries:['surplus food marketplace','surplus food founder'],fits:s=>surplus.test(s)&&(commercial.test(s)||sale.test(s))&&(!sale.test(part)||sale.test(s))&&(!/marketplace|平台/i.test(part)||/marketplace|app\b|platform|平台/i.test(s))}
  if(waste.test(part)&&weighing.test(part))return {label,kind:'measurement',queries:['food waste AI','food waste tracking'],fits:s=>waste.test(s)&&weighing.test(s)&&(!kitchen.test(part)||kitchen.test(s))}
  const normalized=typeof ScoutGuests!=='undefined'&&ScoutGuests.plan('founders '+label+' interviews')
  const words=(normalized?.terms||key(label).split(' ')).filter(k=>!stop.test(k)&&k.length>1)
  const terms=[...new Set(words)].slice(0,10)
  if(!terms.length||terms.length!==new Set(words).size)return
  return {label,kind:'topic',queries:[terms.join(' ')+' founder',terms.join(' ')],fits:s=>{
   const set=new Set(key(s).split(' ').map(v=>v.replace(/s$/,'')))
   return terms.every(t=>/[\u3400-\u9fff]/.test(t)?s.includes(t):set.has(t.replace(/s$/,'')))
  }}
 }
 function plan(input){
  if(!/创始人|创办人|创业者|\bfounders?\b/i.test(input)||/亲自|现任|仅限|年内|位于|排除|不要|在职|最近|限定|@|https?:|[0-9]+%|\b(?:except|exclude|without|currently|recently|personally|since|based in|last year|only|not|founders? at|20\d\d)\b/i.test(input))return
  const cn=/[\u3400-\u9fff]/.test(input)
  const m=input.match(/\bone (?:who |that )?([^;.!?]{4,110}?)[,;]?\s+(?:and |versus |vs\.? )?(?:another|the other|one) (?:who |that )?([^;.!?]{4,110})(?=[.!?;]|$)/i)||
   input.match(/(?:一位|一个|一人|一名|一家)([^，,。？；！？]{2,75})[，,、；]\s*另?(?:一位|一个|一人|一名|一家)([^，,。？；！？]{2,75})/)
  if(!m||m[1].includes('founders'))return
  const parts=m.slice(1).map(x=>x.trim()),branches=parts.map(facet)
  if(branches.some(b=>!b)||key(branches[0].label)===key(branches[1].label))return
  const goal=input.replace(m[0],' ').replace(/(?:比较|对比|找|compare|find)\s*(?:两位|两名|两个|two|2)\s*(?:创始人|创业者|founders?)/ig,' ').trim()
  return {cn,parts,branches,goal}
 }
 const pickup=/取餐|自提|到店取|\b(?:pick(?:s|ed|ing)?[- ](?:it |them |your (?:bag|meal|food) )?up|collect(?:s|ing)? (?:it|your|their|the|food|a|meals?))\b/i
 const reserve=/预订|预定|下单|\b(?:reserv(?:e[sd]?|ing|ations?)|confirm your purchase.{0,55}secure your spot|purchase .{0,30} in advance|pre[- ]?order\w*|book (?:it|your|a bag)|order (?:it|your|the|a bag))\b/i
 const late=/打烊|闭店|关店|临近关门|(?:clos(?:e|es|ing) (?:time|hours?)|(?:day|evening)['’]s end|end[- ]of[- ](?:the[- ])?day|before (?:closing|they close)|near closing|at closing)/i
 const dining=/餐厅|饭馆|饭店|餐馆|\b(?:restaurants?|caf[eé]s?|eateries?)\b/i
 function pickupPlan(input){
  if(!/创始人|创业者|\bfounders?\b/i.test(input)||!surplus.test(input)||!sale.test(input)||!dining.test(input)||!pickup.test(input)||!reserve.test(input))return
  const cn=/[\u3400-\u9fff]/.test(input)
  const tests=[[cn?'餐厅剩餐销售':'Restaurant surplus sales',s=>surplus.test(s)&&sale.test(s)&&dining.test(s)]]
  if(late.test(input))tests.push([cn?'打烊前':'At closing',s=>late.test(s)])
  tests.push([cn?'顾客预订':'Customer reservation',s=>reserve.test(s)],[cn?'到店取餐':'In-store pickup',s=>pickup.test(s)])
  return tests
 }
 // A short operational symptom can identify a useful line of work.
 // No named targets or fabricated user constraints. Do not turn an inferred
 // approach into a requirement to find two people.
 function kitchenProblem(c,input){
  if(!dining.test(input)||input.length>110||c.role&&c.role!=='founder'||c.requirements?.length||c.minimum>1)return
  if(/(?:限定|只要|只找|不想|不需要|不要|拒绝|融资|研究|求职|招聘|捐|回收|预订|自提|外卖|食品安全|[0-9]|https?:|@)|\b(?:only|not|without|donate|funding|investor|hire|recycle|research)\b/i.test(input))return
  const cn=/[\u3400-\u9fff]/.test(input)
  const prep=before.test(input)||/备餐.{0,5}(?:太多|过多|偏多|超量)|(?:饭|菜|餐|食物).{0,4}做.{0,3}太多|(?:make|makes|cook|cooks|prepares?|prepping|preparing) too much food/i.test(input)
  const excess=surplus.test(input)||/剩菜|剩.{0,4}(?:菜|饭)|剩下.{0,4}食物|剩.{0,4}太多|leftovers?/i.test(input)
  const resale=excess&&sale.test(input)
  if(!resale&&(!prep||sale.test(input)))return
  const label=resale?(cn?'剩餐转售平台':'marketplace for selling surplus meals'):(cn?'厨房厨余称重':'weighing kitchen food waste')
  return {goal:input,cn,parts:[label],branches:[facet(label)],inferred:true}
 }
 function adapt(brief,input){
  const c=brief.ctx,p=plan(input)||kitchenProblem(c,input)
  if(c.route||c.name||c.org||c.region||c.handle||c.investment||c.excluded?.length||c.foundedYear)return brief
  const tests=!p&&pickupPlan(input)
  if(tests){
   const dimensions=tests.map(([label])=>label)
   const features=s=>tests.filter(([,test])=>test(s)).map(([label])=>label)
   const taskOK=s=>features(s).length===dimensions.length
   const ctx={...c,pickupPlan:{input},dimensions,dimensionKeys:['surplus food','restaurant pickup','reserve food'],role:'founder',minimum:1,guestPlan:undefined,practitioner:false}
   return {...brief,ctx,features,taskOK,scopeOK:taskOK,roleOK:s=>/创始人|创办人|\b(?:co[- ]?)?founder\b/i.test(s)}
  }
  if(!p)return brief
  const branchPlan={...p,branches:p.branches.map(({kind,label,queries})=>({kind,label,queries}))}
  const ctx={...c,branchPlan,compareParts:p.inferred?undefined:p.parts,minimum:p.inferred?1:2,inferred:!!p.inferred||c.inferred,role:'founder',scope:false,guestPlan:undefined,practitioner:false,
   dimensions:p.branches.map(b=>b.label),dimensionKeys:p.branches.map(b=>b.queries[0]),requirements:[]}
  const features=s=>p.branches.filter(b=>b.fits(s)).map(b=>b.label)
  return {...brief,ctx,features,scopeOK:s=>features(s).length>0,taskOK:s=>features(s).length>0,roleOK:s=>/创始人|创办人|\b(?:co[- ]?)?founder\b/i.test(s)}
 }
 const sameTeam=(a,b)=>key(a).replace(/ (?:inc|llc|ltd|limited|co|corp|plc|gmbh)$/,'')===key(b).replace(/ (?:inc|llc|ltd|limited|co|corp|plc|gmbh)$/,'')
 // The shared guest extractor stops at three title-case words. Restore a
 // longer trading name only if the source actually spells it out.
 function company(a){
  const tail=a.excerpt.slice(a.excerpt.indexOf(a.org)+a.org.length)
  return a.org+(tail.match(/^(?: [A-Z][a-z0-9&-]+){1,3}(?=[,.:;]|\s[a-z]|$)/)?.[0]||'')
 }
 const deny=/\b(?:not|cannot|doesn['’]t(?! go to waste)|don['’]t(?! know who)|never|formerly|previously|no longer|not involved|never built|does not|used to|competitor|unrelated|plans to|intends to|hopes to|also founded|new company|prior to)\b/i
 function extended(a,b){
  if(b.kind!=='measurement'||b.fits(a.excerpt))return a
  const start=a.r.intro.indexOf(a.name)
  const quote=ScoutGuests.bound(a.r.intro.slice(start,start+710),a.name,a.org).split(/(?<=[.!?])\s+/).slice(0,3).join(' ')
  if(!quote.startsWith(a.excerpt.slice(0,65))||!b.fits(quote)||deny.test(quote)||/another (?:founder|guest|company)|joined by|also (?:featuring|joined)/i.test(quote))return a
  return {...a,excerpt:quote}
 }
 function corroborate(a,rows){
  const found=ScoutGuests.corroborate(a,rows)
  if(found)return found
  // A trading name may also appear as its domain. Only accept an exact
  // spelling, full personal name, explicit founder credit and another show.
  const normalized=s=>key(s.replace(/\.(?:io|com|org|ai)$/i,''))
  const other=rows.filter(r=>r.id!==a.r.id&&r.guest!==a.r.guest&&key(r.intro).slice(0,130)!==key(a.r.intro).slice(0,130))
   .flatMap(ScoutGuests.owners).find(v=>v.name===a.name&&normalized(v.org)===normalized(a.org)&&v.org!==a.org&&!deny.test(v.excerpt))
  if(!other)return
  const cite=v=>({url:v.r.url,excerpt:v.excerpt,title:v.r.title})
  const job=a.title+' · '+a.org
  return {via:'interview',name:a.name,org:a.org,jobs:[job],headline:job,text:a.excerpt,about:a.excerpt,url:other.r.url,
   guests:{verified:true,count:2,proof:cite(a),records:[cite(other)]}}
 }
 function credited(a,b){
  if(!a||deny.test(a.excerpt))return false
  return b.fits(a.excerpt)
 }
 async function search(o,brief){
  const c=brief.ctx,p=c.branchPlan
  if(!p&&!c.pickupPlan)return []
  const end=Date.now()+17000,queries=new Map()
  function episodes(term,lane){
   if(!queries.has(term))queries.set(term,o.tool(lane,'Interviews · '+term,async()=>{
    const left=end-Date.now()
    if(left<400||o.signal?.aborted)throw Error('timeout')
    const params=new URLSearchParams({term,entity:'podcastEpisode',country:'us',limit:lane==='work'&&term==='food waste AI'?100:60})
    const data=await (await o.get('https://itunes.apple.com/search?'+params,{},Math.min(8000,left))).json()
    if(!Array.isArray(data?.results))throw Error('invalid')
    return data.results.map(ScoutInterviews.episode).filter(Boolean)
   },[]))
   return queries.get(term)
  }
  if(c.pickupPlan)return searchPickup(o,brief,episodes)
  const branches=p.parts.map(facet)
  const scans=c.branchScan=branches.map(b=>({label:b.label,queries:b.queries,episodes:0,found:0,verified:0}))
  return (await Promise.all(branches.map(async(b,i)=>{
   const stats=scans[i]
   const rows=[...new Map((await Promise.all(b.queries.map(q=>episodes(q,'work')))).flat().map(r=>[r.url,r])).values()]
   stats.episodes=rows.length
   const leads=new Map()
   for(const r of rows)for(const raw of ScoutGuests.owners(r)){
    const a=extended(raw,b)
    if(!credited(a,b)&&!(b.kind==='resale'&&/food waste|surplus|unsold/i.test(a.excerpt)&&!deny.test(a.excerpt))&&
       !(b.kind==='measurement'&&waste.test(a.excerpt)&&/track|measure|monitor|technology/i.test(a.excerpt)))continue
    leads.set(key(a.name)+'|'+key(a.org),a)
   }
   stats.found=leads.size
   const hits=await Promise.all([...leads.values()].sort((u,v)=>Number(credited(v,b))-Number(credited(u,b))).slice(0,4).map(async a=>{
    const org=company(a),more=await episodes(a.name+' '+org,'identity')
    const all=rows.concat(more)
    const proof=[a,...more.flatMap(ScoutGuests.owners)].find(v=>v.name===a.name&&company(v)===org&&credited(v,b))
    if(!proof)return
    const x=corroborate(proof,all)
    if(x&&p.inferred){
     x.branchLabel=b.label
     x.branchReason=b.kind==='measurement'?
      (p.cn?'这个团队用称重记录追踪哪些食物被浪费，能帮你判断备餐量该从哪里减。':'Their team tracks kitchen waste by weight to identify where to cut back on prep.'):
      (p.cn?'团队做过剩餐转售，可以请教如何在打烊前卖掉多余的餐食。':'Their team built a surplus marketplace. Ask how they sell extra meals before closing.')
    }
    if(x)x.org=org
    if(x&&x.org!==proof.org)x.headline=x.jobs[0]=proof.title+' · '+org
    return x?{...x,branchEvidence:{index:i,label:b.label,url:x.guests.proof.url}}:null
   }))
   const people=hits.filter(Boolean)
   stats.verified=people.length
   return people
  }))).flat()
 }
 // Verify an ordered customer journey on a single published product.
 // Each cited step comes from the publisher, never from the search terms.
 async function searchPickup(o,brief,episodes){
  const c=brief.ctx,tests=pickupPlan(c.pickupPlan.input),cn=/[\u3400-\u9fff]/.test(c.pickupPlan.input)
  const stats=c.pickupScan={listings:0,matched:0,verified:0}
  c.branchMissing=brief.ctx.dimensions.slice()
  if(typeof ScoutStore==='undefined')return []
  const queries=['surplus food','leftover food']
  const records=await Promise.all(queries.map(term=>o.tool('work','App Store · '+term,async()=>{
   const params=new URLSearchParams({entity:'software',term,country:'us',limit:30})
   const data=await (await o.get('https://itunes.apple.com/search?'+params,{},6000)).json()
   if(!Array.isArray(data?.results))throw Error('invalid')
   return data.results
  },[])))
  const listings=[...new Map(records.flat().map(row=>[row.trackId,row])).values()]
  stats.listings=listings.length
  const products=[]
  for(const row of listings){
   const parts=String(row.description||'').slice(0,7000).split(/\n+|(?<=[.!?])\s+/).map(v=>v.trim()).filter(s=>s.length>4&&s.length<360&&!deny.test(s)&&!/\b(?:coming soon|soon|future|unofficial|planning|competitors?|third.party)\b/i.test(s))
   const app=ScoutStore.listing(row,{ctx:{dimensions:['surplus']},taskOK:s=>surplus.test(s),features:s=>surplus.test(s)?['surplus']:[]})
   if(!app)continue
   const excerpt=parts.filter(s=>surplus.test(s)||sale.test(s)||dining.test(s)||late.test(s)||reserve.test(s)||pickup.test(s)).join(' … ')
   if(!tests[0][1](excerpt))continue
   const missing=tests.filter(([,test])=>!test(excerpt)).map(([label])=>label)
   if(missing.length<c.branchMissing.length)c.branchMissing=missing
   if(missing.length&&!((missing.length===1&&tests.length===4)&&missing[0]===tests[1][0]))continue
   const proof=tests.slice(1).map(([label,test])=>({title:app.name+' · '+label,url:app.url,excerpt:parts.find(test)}))
   if(proof.slice(-2).some(e=>!e.excerpt))continue
   const saleProof=[...new Set([parts.find(s=>surplus.test(s)),parts.find(s=>sale.test(s)),parts.find(s=>dining.test(s))])].join(' … ')
   products.push({app:{...app,excerpt:saleProof},proof})
  }
  stats.matched=products.length
  const results=await Promise.all(products.slice(0,4).map(async({app,proof})=>{
   const rows=(await Promise.all([episodes(app.brand+' founder','identity'),episodes('surplus food marketplace','work')])).flat()
   const owners=rows.flatMap(ScoutGuests.owners).filter(a=>sameTeam(company(a),app.brand)&&!deny.test(a.excerpt)&&/food|restaurant|meals?|surplus/i.test(a.excerpt))
   const first=owners[0]
   if(!first)return
   const more=await episodes(first.name+' '+app.brand,'identity')
   const credits=owners.concat(more.flatMap(ScoutGuests.owners).filter(v=>v.name===first.name&&sameTeam(company(v),app.brand)&&!deny.test(v.excerpt)))
   const lead=credits.find(a=>proof[0].excerpt||late.test(a.excerpt))
   if(!lead)return
   const person=ScoutGuests.corroborate(lead,rows.concat(more))
   if(!person)return
   if(!proof[0].excerpt)proof[0]={title:lead.r.title,url:lead.r.url,excerpt:lead.excerpt}
   person.org=app.brand
   person.headline=person.jobs[0]=lead.title+' · '+app.brand
   const steps=proof.slice(-2)
   const product={title:app.name+' · App Store',url:app.url,excerpt:app.excerpt}
   const text=[person.text,app.excerpt,...proof.map(e=>e.excerpt)].join(' ')
   if(!brief.taskOK([app.excerpt,...proof.map(e=>e.excerpt)].join(' ')))return
   return {...person,store:app,text,branchReason:steps.map(e=>e.title.split(' · ').pop()+' — '+e.excerpt).join(' '),
    guests:{...person.guests,records:[person.guests.records[0],{...product,excerpt:[app.excerpt,...proof.filter(e=>e.url===app.url).map(e=>e.excerpt)].join(' … ')},...person.guests.records.slice(1)]}}
  }))
  const hits=results.filter(Boolean)
  stats.verified=hits.length
  if(hits.length)c.branchMissing=[]
  if(!hits.length&&!c.branchMissing.length)c.branchMissing=[cn?'两家独立来源确认创始人身份':'Founder credit from two independent sources']
  return hits
 }
 function pair(ctx,shown){
  const {parts,goal,cn}=ctx.branchPlan,branches=parts.map(facet)
  const groups=branches.map((b,i)=>shown.filter(x=>x.supported!==false&&x.confirmed!==false&&x.org&&x.name&&
   /创始人|创办人|\b(?:co[- ]?)?founder\b/i.test(x.occupation||x.headline||'')&&
   (x.evidence||[]).some(e=>e.url&&e.excerpt&&!deny.test(e.excerpt)&&b.fits(e.excerpt)&&
     ((' '+key(e.excerpt)+' ').includes(' '+key(x.org)+' ')||x.branchEvidence?.index===i&&x.branchEvidence.url===e.url))))
  ctx.branchMissing=branches.filter((_,i)=>!groups[i].length).map(b=>b.label)
  for(const a of groups[0])for(const b of groups[1]){
   if(key(a.name)===key(b.name)||sameTeam(a.org,b.org))continue
   const rows=[a,b]
   const goalScore=i=>Number(branches[i].fits(goal))*4+Number(branches[i].kind==='measurement'&&before.test(goal))*6+
    Number(branches[i].kind==='resale'&&sale.test(goal)&&surplus.test(goal))*6+
    (branches[i].kind==='topic'?branches[i].queries[1].split(' ').filter(w=>(' '+key(goal)+' ').includes(' '+w+' ')).length:0)
   const delta=goalScore(1)-goalScore(0)
   const order=delta>0?[1,0]:[0,1]
   for(const [rank,i] of order.entries()){
    const x=rows[i],branch=branches[i]
    x.branchRank=rank+1
    x.branchLabel=branch.label
    x.relevant=[branch.label]
    x.branchReason=branch.kind==='measurement'&&before.test(goal)?
     (cn?'厨房称重记录可用于调整备餐量。建议先问团队如何把称重数据用在下一轮备餐。':'Kitchen waste measurements can inform the next prep plan. Ask how the team uses weight data to adjust quantities.'):
     branch.kind==='resale'&&before.test(goal)?(cn?'转售处理的是做多以后的剩餐，适合讨论如何减少剩餐损失。':'Resale addresses leftovers once food is already prepared. Ask how the team recovers value from surplus meals.'):
     ((cn?'已核实的经历为':'Verified experience in ')+branch.label)
   }
   const top=rows[order[0]]
   ctx.branchSummary=delta?(cn?'建议先联系 '+top.name+'。':'Start with '+top.name+'. ')+top.branchReason:
    (cn?'两类经历均有依据。现有目标不足以区分优先次序。':'Both backgrounds are documented. The goal does not establish a clear priority.')
   return order.map(i=>rows[i])
  }
  if(!ctx.branchMissing.length)ctx.branchMissing=branches.map(b=>b.label)
  return []
 }
 return {plan,adapt,search,pair}
})()
