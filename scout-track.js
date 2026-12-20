// A record represents one dated attribution. A person, the work, the sector
// and (for investments) the round must agree within that same record.
const ScoutTrackRecord=(()=>{
 const host=url=>{
  try{
   const u=new URL(url)
   return u.protocol==='https:'&&!u.username&&!u.password?u.hostname.replace(/^www\./,''):''
  }catch{return ''}
 }
 function valid(r){
  if(!r?.person||!r.company||!r.role||!r.topics?.length||!Array.isArray(r.sources)||
    !/^\d{4}-\d\d-\d\d$/.test(r.date)||!(Date.parse(r.date)<=Date.now()))return false
  const publisher=s=>host(s.url).split('.').slice(/\.co\.uk$/.test(host(s.url))?-3:-2).join('.')
  return r.sources.every(s=>s.title&&s.proof&&host(s.url))&&new Set(r.sources.map(publisher)).size>=2
 }
 async function load(o){
  if(!o.get||o.signal?.aborted)return []
  try{
   const data=await (await o.get('./scout-track-records.json?v=people27',{},3000)).json()
   return data.entries.filter(valid)
  }catch{return []}
 }
 function account(r){
  const a=r.x
  if(!a||!host(a.source)||!/^\w{1,15}$/.test(a.handle))return
  return {handle:a.handle,url:'https://x.com/'+a.handle,source:a.source,method:'profile'}
 }
 function attribution(r,ask,limit){
  const [proof,...records]=r.sources.map(({url,title,proof})=>({url,title,excerpt:proof}))
  return {action:r.action,company:r.company,date:r.date,summary:proof.excerpt,verified:true,proof,records,ask,limit}
 }
 async function operators(o,p,result,tasks){
  if(p.market!=='cash'||p.type&&p.type!=='business'||p.person||p.venue||p.job||p.proof||p.tooSpecific||
    p.handsOn||p.processor||p.count||p.needs.length!==1||!['buyers','sellers','launch'].includes(p.need))return
  const q=o.b?.topic||''
  const acquisition=p.software||/交易所|\bexchanges?\b|acquisition|business(?:es)? for sale|company sales|sell (?:my|our|their) (?:company|business)|business(?:es)? (?:listed|sale|broker)|收购|买卖公司|公司挂|卖公司|企业买卖|出售公司|挂牌/i.test(q)
  const existing=new Set(result.candidates.map(x=>x.name.toLowerCase()))
  for(const r of await load(o)){
   if(!['recruited buyers','recruited sellers','launch'].includes(r.action))continue
   if(p.need!=='launch'&&r.action!=='recruited '+p.need)continue
   const business=r.topics.includes('business acquisitions')
   if(acquisition&&!business||p.software&&!r.topics.includes('micro SaaS')||existing.has(r.person.toLowerCase()))continue
   const topic=tasks[p.need].label[1]
   const ask=business?tasks[p.need].question[1]:p.need==='buyers'?'What persuaded your first customers to try the marketplace?':p.need==='sellers'?'How did you get the first providers to join?':'How did you get the two sides to meet for the first time?'
   const scope='Historical account of '+r.company+' published '+r.date+'. Current responsibilities may have changed.'
   const track=attribution(r,ask,scope),evidence=[track.proof,...track.records]
   const occupation=r.role+' · '+r.company
   const side=r.action.split(' ').at(-1)
   result.candidates.push({name:r.person,org:r.company,occupation,headline:occupation,kind:'operator',proof:track.proof,
    url:track.proof.url,evidence,text:track.summary,track,social:account(r),li:'',
    operator:{topic,why:track.summary,ask,scope,refs:[],live:[],archived:evidence,asOf:r.date,aliases:[],
     priority:3,proximity:business?2:1,work:[side],model:business?'business':'services'},
    missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true,roleOk:true,orgOk:true,regionOk:true,outcomeOk:true,productOk:true})
   existing.add(r.person.toLowerCase())
   for(const field of ['profiles','reviewed','corroborated'])result.stats[field]++
  }
 }
 async function search(o,b){
  const c=b.ctx,q=c.core||o.b?.topic||''
  const sale=c.salesTargets?.length===1&&c.salesTargets[0]==='hospitals'
  const inv=c.investment
  if(c.route||c.org||c.region||c.name||c.handle||c.staff||c.profession||c.foundedYear||c.since||c.requireOriginalPost||
    c.requireDemoPost||c.requireGitHub||c.requireLi||c.fallbackTerms||c.salesTargets&&!sale||
    !sale&&(!inv?.sectors.length||inv.unresolved||c.excluded?.length||!b.stageOK||!b.sectorOK))return []
  if(/\b(?:currently|actively|recently|last year|this year|since|after|before|202\d|19\d\d|pre[- ]revenue|wrote (?:the|a) check)\b|正在|今年|去年|近期|近[一两三\d]+年|现在还|尚无营收|自己出钱|\$\s*\d/i.test(q))return []
  const rows=[]
  for(const r of await load(o)){
   const product=r.topics.join(' · ')
   let ask,limit,org
   if(sale){
    if(r.action!=='sold to hospitals'||c.role&&!['sales','founder','ceo'].includes(c.role)||
     /phone|calls?|reception|scheduling|telephony|dentist|dental|billing|电话|前台|挂号|预约|牙科|账单/i.test(q)||
     !b.taskOK(product)||b.features(product).length<c.dimensions.length)continue
    org=r.company
    ask='What made the hospital agree to the first pilot, and what did you measure before expanding it?'
    limit='The contract covered clinical documentation. Phone agents and reception workflows are outside its scope.'
   }else{
    if(!['invested','led'].includes(r.action)||!r.firm||!r.stage||!b.stageOK(r.stage)||!b.sectorOK(product)||
     !b.taskOK(r.stage+' '+product))continue
    if((c.leadRound||/\bled\b|\blead(?:ing)? (?:the |a |our |my )?(?:investment|round)|领投|主导投资/i.test(q))&&r.action!=='led')continue
    if(/\b(?:angels?|personally invested|individual investors?)\b|天使投资人|个人出资|个人投资者/i.test(q)&&r.role!=='Angel investor')continue
    if(/\b(?:vc funds?|venture capitalists?|fund partners?)\b|基金合伙人|基金投资人/i.test(q)&&r.firm==='Independent')continue
    org=r.firm==='Independent'?r.company+' · '+r.stage+' round':r.firm
    ask='What evidence mattered most when you assessed '+r.company+' at the '+r.stage+' stage?'
    limit='Historical '+r.stage+' investment in '+r.company+'. '+(r.action==='led'?'Lead role documented. ':'Participation documented. No individual lead role inferred. ')+'Current investment plans are unknown.'
   }
   const xAccount=account(r)
   if(c.requireX&&!xAccount)continue
   const track=attribution(r,ask,limit)
   const headline=r.role+' · '+org
   rows.push({name:r.person,org,headline,jobs:[headline],place:'',via:'track',url:track.records[0].url,
    text:[headline,product,track.summary].join(' '),about:track.summary,xAccount,track})
  }
  return rows
 }
 return {operators,search,valid}
})()
