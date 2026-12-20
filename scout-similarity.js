// Two independent retrieval signals. The index uses product descriptions and excludes founder roster fields.
// A nearest neighbour is a lead. Never promote it to a verified match on score.
const ScoutSimilarity=(()=>{
 let matrix
 // A broad sector may be just one word in a long operational request.
 // Do not call a match exact when the product passage supports that alone.
 function coarse(ctx,input){
  if(!ctx?.dimensions?.length||ctx.dimensions.length>2||!need(input,ctx))return false
  const specific=(ctx.searchHints||[]).filter(h=>!ctx.dimensions.includes(h.label))
  return specific.length>=3&&(/[\u3400-\u9fff]/.test(input)?input.length>=21:input.split(/\s+/).length>=9)
 }
 const channel=/\b(?:show|return|provide|include|give me|with|including|also|need|and)(?: me)? (?:a |an |the |their |his |her |own |personal )*(?:X|Twitter|LinkedIn)\b(?: (?:profile|account|handle|link)s?)?|(?:附上|带上|提供|需要|给我|希望有|最好有)(?:他|她|他们)?的?(?:本人|个人)?(?:的)?(?:推特|领英|X)(?:账号|主页|账户)?/gi
 const build=/\b(?:who (?:is |are )?behind (?:the |an? )?(?:app|tool|software|product|platform|service|company)|(?:builders?|creators?|makers?) of (?:the |an? )?(?:app|tool|software|product|platform|service))\b|(?:谁|哪家团队|哪个团队).{0,28}(?:研发|上线|推出|创办|创立|开发)[了过]|(?:做出|推出|研发|搭建)过.{1,38}的(?:人|团队)|\b(?:co[- ]?)?founders?\b|\b(?:who(?:['’]s)?|someone who|anyone who|person who|team (?:that|who)) (?:has |have |actually |already |ever |successfully )*(?:[a-z-]+ ){0,2}(?:started|created|launched|built|solved|developed|founded|made|shipped|automated|runs|makes|builds)\b|创始人|创业者|创办[者人]|创立.{0,10}的人|(?:谁|有人|哪些人|想找|找个|找一[个位家]|找一批|想认识|找做|请教).{0,22}(?:做过|做出|做了|在做|造过|落地|解决|开发|产品|平台|软件|工具|创办|创立|团队)|(?:做过|解决过|开发过|打造).{1,35}的[人团队]/i
 const strict=/https?:\/\/|@|\b(?:researchers?|professors?|scientists?|investors?|angel|venture capital|paper|employees? (?:from|of|at|who)|maintainers?|personally|exclusively|only|must|before 20\d\d|after 20\d\d|since|excluding|exclude|not (?:include|acquired|be |an? |from |the |in |yet |sold|funded|based|hired|backed|employed|owned|part |working)|never (?:been |raised|acquired|sold|worked|funded)|except|independent(?:ly)?|unacquired|unfunded|non-acquired|inurl|based (?:in|out of)|original posts?|tweets?|posted|currently|personal (?:website|site|homepage|blog)|own (?:website|site|homepage|blog)|no (?!code\b)|without (?:any |an? )?(?:acquisitions?|investors?|funding|revenue|customers?)|phone number|C[ET]O|VP|founded (?:in|before|after)|hiring|headhunter)\b|发过帖|发过推|发过论文|原帖|原推|本人亲自|独立做|亲手|亲自|必须|限定|只要|位于|常驻|在职|不要|排除|主导|投资人|投资者|研究者|研究员|学者|教授|招聘(?:一|到|位)|本人(?:的)?(?:网站|站点|主页)|个人(?:网站|官网)|未(?:曾|被)?(?:并购|收购|融资)|没(?:有)?被|不得|不曾|不能|不含|不包括|电话号|融资额|营收超过/i
 function need(input,ctx={}){
  const raw=String(input||'').trim()
  // A usage constraint on a participant does not restrict the founder.
  const constraints=raw.replace(/\b((?:customers|participants|clients|students|members|users|guests|friends|families|employees|passengers|patients) )only (?=[a-z]+ )/gi,'$1')
  if(raw.length>360||!build.test(raw)||strict.test(constraints)||
   (typeof PeopleScout!=='undefined'&&PeopleScout.emailRequired?.(raw))||ctx.name||ctx.handle||ctx.org||ctx.profession||ctx.route||ctx.region||
   ctx.investment||ctx.technical||ctx.requireGitHub||ctx.verifiedAction||ctx.salesTargets||ctx.foundedYear||ctx.leadRound||ctx.compareParts||ctx.excluded?.length||
   ctx.visualInput||ctx.fieldStudy||ctx.assistive||ctx.practice||ctx.guestPlan?.interview||ctx.requireDemoPost||ctx.requireOriginalPost||
   ctx.staff||ctx.contactNeed==='email'||ctx.productNeed||ctx.pickupPlan)return ''
  if(ctx.role&&ctx.role!=='founder'&&!(ctx.role==='developer'&&/创始人|创业者|\bfounders?\b/i.test(raw)&&!/找.{0,5}工程师|(?:find|hire) (?:a |an )?(?:developer|engineer)/i.test(raw)))return ''
  // Remove the person-seeking wrapper but keep the user's concrete situation.
  const s=raw.replace(channel,' ').replace(/\b(?:who|a founder who|founders who|someone who|anyone who) (?:has |have |already |actually )*(?:founded|created|built|developed|launched|shipped|made|started) (?:a |an |the )?(?:(?:startup|company|app|product|tool|platform|service|software) (?:that |to |which |for )?)?|\b(?:find|introduce me to|looking for|want to meet|looking to meet|talk to) (?:me )?(?:a |an |the |some )?(?:co[- ]?)?founders?\b/gi,' ')
   .replace(/(?:希望|想|能不能|请|帮我|有没有|我要|我想)?(?:介绍|认识|请教|找|找到|联系|聊聊)(?:一个|一家|一位|最好的|一批|几位)?(?:能帮忙|解决过|做过|做|开发过|打造过)?|(?:公司|团队)?的?(?:联合)?(?:创始人|创业者)|(?:有)?谁(?:曾经)?(?:做过|开发过|解决过|创办了|做了|做出过|已经做过)/g,' ')
   .replace(/[?？。！!，,、]+/g,' ').replace(/\s+/g,' ').trim()
  return s.replace(/\s/g,'').length>=(/[\u3400-\u9fff]/.test(s)?7:16)?s:''
 }
 function decode(buffer,index){
  const v=new DataView(buffer),n=index.items.length
  if(buffer.byteLength!==8+516*n||v.getUint32(0)!==0x53433239||v.getUint32(4,true)!==n)throw Error('Unknown project vector version')
  const m=new Int8Array(1024*n),lengths=new Float32Array(n)
  for(let i=0;i<n;i++){
   const off=8+i*516
   if(v.getUint32(off,true)!==index.items[i][0])throw Error('Stale project index')
   let sum=0
   for(let j=0;j<512;j++){
    const q=v.getUint8(off+4+j),a=(q&15)-8,b=(q>>4)-8
    m[i*1024+j*2]=a;m[i*1024+j*2+1]=b
    sum+=a*a+b*b
   }
   if(!sum)throw Error('Empty product vector')
   lengths[i]=Math.sqrt(sum)
  }
  return {m,lengths}
 }
 function nearest(index,{m,lengths},values,hints=[],plan){
  if(values?.length!==1024||!values.every(v=>Number.isInteger(v)&&Math.abs(v)<=100000))throw Error('Invalid query vector')
  const norm=Math.hypot(...values)
  if(!norm)throw Error('Empty query vector')
  const v=Float32Array.from(values,x=>x/norm),n=lengths.length
  // Rare matching words can break near ties. No lexical overlap is required.
  const bonus=new Float32Array(n)
  for(const hint of hints){
   const covered=new Set()
   for(const word of hint.words||[]){
    const s=index.terms[word]
    if(typeof s!=='string')continue
    const ids=s.split('.')
    if(ids.length>500)continue
    let k=0
    for(const d of ids){k+=parseInt(d,36);covered.add(k)}
   }
   if(covered.size<=600)for(const k of covered)bonus[k]+=Math.min(.018,.004*Math.log(n/(1+covered.size)))
  }
  const ranked=[]
  for(let i=0;i<n;i++){
   let dot=0
   for(let j=0;j<1024;j++)dot+=v[j]*m[i*1024+j]
   const cos=dot/lengths[i],weight=plan?Math.min(.136,bonus[i]*1.65):Math.min(.052,bonus[i])
   if(cos>=.41)ranked.push({row:index.items[i],cos,weight,rank:cos+weight})
  }
  return ranked.sort((a,b)=>b.rank-a.rank||a.row[0]-b.row[0]).slice(0,12)
 }
 const clean=s=>String(s||'').replace(/!?\[([^\]]*)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+|\S+@\S+|\+?\d[\d ().-]{9,}\d|[<>*_#]/gi,' ').replace(/\s+/g,' ').trim()
 function evidence(p){
  const line=clean(p.one_liner),long=clean(p.long_description)
  const lines=(long.toLowerCase().startsWith(line.toLowerCase())?[long]:[line,long]).flatMap(x=>x.split(/(?<=[.!?])\s+/))
  const current=lines.filter(s=>s.length>=12&&!/\b(?:previously worked|when we were|used to work|formerly worked|unlike|other companies|competitors?|plans? to|coming soon|not yet|wish to|shut down|used to offer|no longer|does not|do not|discontinued|looking to hire|looking for|apply to|prior to founding)\b/i.test(s))
  let body=''
  for(const part of current){
   if(body.length+part.length>620&&body.length>235)break
   body+=(body?' ':'')+part
  }
  return body.length>620?body.slice(0,615).replace(/\s+\S*$/,'')+'…':body
 }
 const send=(o,path,body)=>o.get(o.api+'/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},8000).then(r=>r.json())
 // Keep explicit market names from the original brief, even when an
 // English paraphrase drops them. A local team alone is at most a lead.
 function localFit(row,markets){
  if(!markets.length)return true
  const place=String(row.p?.all_locations||'')
  return markets.every(([,label,,,serves])=>serves(row.passage)||place.split(/[,;]/).some(s=>s.trim().toLowerCase()===label.toLowerCase()))
 }
 async function search(o,brief,input){
  const c=brief.ctx,topic=need(input,c)
  if(!topic||!o.api)return []
  const markets=typeof ScoutMarket!=='undefined'&&ScoutMarket.markets?ScoutMarket.markets(input,true):[]
  const places=markets.map(m=>m[1])
  const indexed=o.tool('work','Multilingual product index',async()=>{
   const index=await ScoutDiscovery.corpus(o)
   if(!matrix)matrix=decode(await (await o.get('scout-vectors.bin?v=29',{},12000)).arrayBuffer(),index)
   return {index,matrix}
  },null)
  const planning=typeof ScoutOpenProducts!=='undefined'&&topic.length>=7?
   o.tool('plan','Interpret product requirements',async()=>ScoutOpenProducts.details(input,await send(o,'product-plan',{topic:input})),null):null
  const vector=o.tool('plan','Product meaning',()=>send(o,'embedding',{topic}),null)
  const [data,q,proposed]=await Promise.all([indexed,vector,planning])
  const apps=typeof ScoutAppProducts==='undefined'?null:ScoutAppProducts
  const query=apps?.interpret(input,c)
  if(apps?.recognized(query))c.capability=query
  const plan=proposed||apps?.outline(topic,c,query)
  const software=query&&!markets.length&&!c.requireX&&!c.contactNeed?
   o.tool('work','Software listings by capability',()=>apps.search(o,c,query,plan),[]):[]
  const outside=proposed?o.tool('work','Published company and founder records',()=>ScoutOpenProducts.search(o,plan,c),[]):[]
  const hints=plan?[...(c.searchHints||[]),...ScoutOpenProducts.hints(plan)]:c.searchHints
  const shortlist=data&&q?nearest(data.index,data.matrix,q.values,hints,plan):[]
  const rows=await Promise.all(shortlist.map(async s=>{
   const [id,batch,slug,host]=s.row
   if(!/^[a-z]+-\d{4}$/.test(batch)||!/^[a-z0-9-]{1,149}$/.test(slug))return null
   const p=await o.tool('work','Founder record · '+slug,async()=>{
    const url='https://devasheeshg.github.io/yc-api/batches/'+batch+'/'+slug+'.json'
    const p=await(await o.get(url,{},5700)).json()
    if(p.id!==id||p.slug!==slug||new URL(p.website).hostname.toLowerCase().replace(/^www\./,'')!==host)return null
    return p
   },null)
   if(!p)return null
   const passage=evidence(p)
   return passage.length>=32?{...s,p,passage}:null
  }))
  const publicRows=[...await software,...await outside]
  const active=rows.filter(Boolean)
  if(plan){
   for(const row of active)row.support=ScoutOpenProducts.coverage(row.passage,plan)
   active.sort((a,b)=>(b.rank+.19*b.support)-(a.rank+.19*a.support))
   for(const row of publicRows){
    row.support=ScoutOpenProducts.coverage(row.passage,plan)
    row.rank=(row.credit ? .59 : .53)+Math.min(.14,.26*row.support)
   }
  }
  const valid=[...publicRows,...active].filter(r=>localFit(r,markets)&&(!query||apps.covers(query,r.passage))).slice(0,12)
  if(!valid.length)return []
  // Compare what the product does only after filtering by market. Repeating
  // the place in the reranker can make an unrelated local project outrank it.
  const rankingQuery=(query&&plan?.local?query+' '+topic:plan?.goal||topic).slice(0,350)
  const scored=await o.tool('work','Compare product descriptions',()=>send(o,'passages',{topic:rankingQuery,records:valid.map(x=>x.passage)}),null)
  if(!Array.isArray(scored?.scores)||scored.scores.length!==valid.length)return []
  // An ineligible roster must not set the cutoff for everyone else.
  const eligible=ScoutProducts.related(o,brief,valid.filter(r=>r.p))
  const bySource=new Map(eligible.map(x=>[x.catalog.source,x]))
  const filtered=valid.map((r,i)=>({...r,score:scored.scores[i]}))
   .filter(r=>!r.p||bySource.has(r.p.url))
  const results=prioritize(filtered,filtered.map(r=>r.score),plan)
  c.semantic={focus:plan?.labels,markets:places,projects:data?.index.items.length||0,read:valid.length,publicRecords:publicRows.length,shortlisted:results.length}
  const people=results.filter(r=>r.p).map(r=>{
   const person=bySource.get(r.p.url)
   return {...person,similar:{...person.similar,fit:r.fit,relevance:r.relevance}}
  })
  if(!plan)return people
  const combined=[...people,...results.filter(x=>x.person).map(ScoutOpenProducts.adapt)]
  if(apps)combined.push(...results.filter(x=>x.credit).map(apps.adapt))
  const seen=new Set(),seenOrg=new Set()
  return combined.sort((a,b)=>b.similar.fit-a.similar.fit).filter(p=>{
   const name=o.norm(p.name),org=o.norm(p.org)
   if(seen.has(name)||seenOrg.has(org))return false
   seen.add(name);seenOrg.add(org)
   return true
  }).slice(0,9)
 }
 function prioritize(rows,scores,plan){
  const ranked=rows.map((r,i)=>{
   const relevance=scores[i]
   const shortfall=r.passage?.length<60?.065:0
   const fit=r.rank+.065*Math.log10(.0001+relevance)-shortfall+(plan?.groups?.length ? .21*r.support : 0)
   return {...r,relevance,fit}
  }).filter(r=>Number.isFinite(r.relevance)&&r.relevance>=.003&&r.relevance<=1&&r.rank>=.48&&r.fit>=.405)
   .sort((a,b)=>b.fit-a.fit||(b.cos||0)-(a.cos||0))
  return ranked.filter(r=>ranked[0].fit-r.fit<.115)
 }
 return {need,coarse,decode,nearest,evidence,prioritize,localFit,search}
})()
