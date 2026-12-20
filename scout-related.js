// The related shelf searches only public snapshots. It never mutates the
// verified candidates, their evidence, or any result counts.
const ScoutRelated=(()=>{
 const fields=[
  ['marketplace','marketplace',/交易所|交易市场|交易平台|双边市场|\b(?:marketplaces?|exchanges?|trading platforms?|two.sided markets?)\b/i,/\b(?:marketplaces?|trading (?:platforms?|systems?)|exchange infrastructure|auction platforms?|stock exchange)\b/i],
  ['voice','voice AI',/语音|语音识别|\b(?:voice|speech|dictation|transcription)\b/i,/\b(?:voice|speech|dictation|transcri(?:be|ption)|phone (?:agents?|calls?)|ai receptionist)\b/i],
  ['developer','developer tools',/开发者工具|编程助手|开发工具|代码助手|\b(?:developer (?:tools?|platforms?)|coding agents?|API tools?|open.source tools?)\b/i,/\b(?:developer tools?|APIs? for developers|developer platforms?|coding agents?|code review|observability)\b/i],
  ['infra','AI infrastructure',/基础设施|模型网关|\b(?:infrastructure|AI infra|LLM gateway|model serving)\b/i,/\b(?:infrastructure|developer tools?|developer platforms?|model serving|inference|cloud computing|GPU)\b/i],
  ['sales','sales technology',/销售|获客|拓客|\b(?:sales|prospecting|outbound|lead generation|customer acquisition)\b/i,/\b(?:outbound|sales|prospecting|lead generation|customer acquisition)\b/i],
  ['health','healthcare',/医疗|临床|健康|\b(?:healthcare|health tech|medical|clinical|hospitals?|patients?)\b/i,/\b(?:medical|clinical|healthcare|health care|patients?|hospitals?)\b/i],
  ['finance','financial technology',/金融|保险|支付|\b(?:fintech|banking|payments?|insurance)\b/i,/\b(?:fintech|financial technology|banking|payments?|insurance)\b/i],
  ['education','education',/教育|教学|\b(?:education|edtech|teaching|schools?|tutoring)\b/i,/\b(?:education|edtech|schools?|teaching|tutoring|tutors?)\b/i],
  ['ai','AI',/人工智能|大模型|\b(?:AI|LLMs?|artificial intelligence)\b/i,/\b(?:AI|LLMs?|artificial intelligence|machine learning)\b/i]
 ]
 const key=s=>String(s||'').normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const urlKey=s=>{
  try{
   const url=new URL(PeopleScout.profileURL(s)||s)
   return url.hostname.replace(/^www\./,'').replace(/^twitter\.com$/,'x.com')+url.pathname.toLowerCase().replace(/\/$/,'')
  }catch{return ''}
 }
 function topicFor(q,ctx,investor){
  const researcher=ctx.role==='researcher'
  const field=fields.find(([, ,ask])=>ask.test(q))
  if(investor)return field||(/种子|早期|\b(?:seed|early.stage)\b/i.test(q)?['capital','early-stage investing']:null)
  if(researcher)return !field||field[0]==='ai'?['research','research']:null
  if(!field||ctx.role&&!/founder|executive|operations|growth|developer|product|technical lead/.test(ctx.role))return null
  return field
 }
 async function suggest(d){
  const none={people:[],note:''}
  const {ctx={},b={},candidates=[]}=d
  const p=ctx.exchange,q=b.topic||ctx.topic||''
  const confirmed=candidates.filter(x=>x.confirmed).length
  const slots=9-confirmed
  if(slots<=0||!q||b.letter||b.verify||!['ok','missing','mismatch','offline'].includes(d.reason)||
     ctx.minimum>0&&ctx.minimum<9||ctx.name||ctx.org||ctx.companies?.length||ctx.handle||ctx.region||ctx.staff||ctx.compareParts||
     ctx.excluded?.length||ctx.requireX||ctx.requireGitHub||ctx.contactNeed==='email'||ctx.route&&ctx.route!=='exchange'||
     p&&(p.person||p.job||p.proof||p.tooSpecific||p.venue||p.count||p.market!=='cash'||p.need&&!['buyers','launch'].includes(p.need))||
     /@\w|https?:|邮箱|最近|亲自|现任|必须|排除|不要|只找|学者|论文|加密货币|证券交易所|\b(?:personally|exclude|only|current|must|email|crypto|securities|stock exchange|author|professor|paper|patent)\b/i.test(q))return none
  if(/\b(?:at|from|employed by|worked for|currently with)\s+[A-Z][\w.-]+|(?:在|来自|就职于|任职于)\s*[A-Z][\w.-]+|币安|纳斯达克|纽交所|上交所/.test(q))return none
  const fund=/investor|partner/.test(ctx.role)||!p&&!ctx.role&&/融资|融种子轮|募资|\b(?:fundrais\w*|raising (?:a |our )?(?:seed|capital)|seed round|investors?)\b/i.test(q)
  const topic=topicFor(q,ctx,fund)
  if(!topic)return none
  const [field,label,,evidence]=topic
  const buyers=field==='marketplace'&&(p?.need==='buyers'||/买家|买方|\bbuyers?\b/i.test(q))
  const names=new Set(),urls=new Set(),companies=new Set()
  function remember(row){
   names.add(key(row.name))
   companies.add(key(row.org||row.company))
   for(const u of [row.url,row.li,row.linkedin,row.social?.url,row.x,row.source,...(row.also||[])])if(u)urls.add(urlKey(u))
  }
  candidates.forEach(remember)
  ;(d.missingRoutes||[]).forEach(remember)
  const lists=ScoutRecommend.collections()
  const pool=lists.flatMap(list=>list.people)
  if(!fund&&field!=='research')pool.push(...await ScoutRecommend.professionals())
  const terms=Array.from(new Set((q.toLowerCase().match(/[a-z]{4,}/g)||[]).map(s=>s.replace(/s$/,'')).filter(w=>!/^(?:find|someone|founder|contact|people|give|their|about|show|with|company|investor|worked|help|built|startup|include|please|linkedin|leader|marketplace|exchange|meet|want|need|have|which|that|from|build|what|first)$/.test(w))))
  const ranked=[]
  for(const person of pool){
   if(!!person.investor!==fund||!person.source||!PeopleScout.profileURL(person.linkedin))continue
   const focus=(person.focus||[]).join(' '),text=person.description
   const work=evidence?.test(text),theme=evidence?.test(focus)
   if(!(person.field===field||work||theme||field==='capital'&&fund))continue
   let score=Number(work)*12+Number(theme)*4+Number(person.field===field)*8
   if(field==='marketplace'){
    if(buyers&&/\bmarketplace\b/i.test(text))score+=12
    if(/交易所|\bexchange\b/i.test(q)&&/\b(?:trading|exchange|capital markets)\b/i.test(text))score+=12
   }
   const words=new Set((text.toLowerCase().match(/[a-z]{4,}/g)||[]).map(s=>s.replace(/s$/,'')))
   score+=terms.filter(w=>words.has(w)).length*6
   const why=fund?(field==='capital'?'The fund is listed for pre-seed or seed investing.':work?'The public investment record mentions '+label+'.':'The fund’s published focus includes '+label+'.'):
    person.prior?'The founder’s public bio describes work in '+label+'.':'The company’s public record describes work in '+label+' and lists '+person.name+' as a founder.'
   let ask=''
   if(buyers){
    const project=person.prior&&/^[A-Z][a-z]+$/.test(person.prior)?person.prior:person.company
    ask=person.prior&&/trading|exchange|coinbase|auction|insurance/i.test(person.prior)?
     'From your experience with marketplaces, what would convince you that a prospective buyer is ready to transact?':
     `Thinking about ${project}, what would you try first to bring committed buyers to a new marketplace?`
   }else if(fund&&field!=='capital')ask=`When reviewing a seed investment in ${label}, what evidence of customer demand matters most to you at ${person.company}?`
   ranked.push({...person,score,why,ask})
  }
  const people=[]
  for(const row of ranked.sort((a,b)=>b.score-a.score)){
   if(names.has(key(row.name))||companies.has(key(row.company))||[row.linkedin,row.x,row.source].some(v=>v&&urls.has(urlKey(v))))continue
   remember(row)
   people.push(row)
   if(people.length===slots)break
  }
  if(!people.length)return none
  const note=fund?'These fund profiles show related investment interests. The individual partner’s deal history and current mandate still need checking.':
   buyers?'These founders have marketplace experience. Their public profiles don’t establish who brought in the first buyers.':
   'These public profiles show related work in '+label+'. They don’t establish every detail of your request.'
  return {people,note}
 }
 return {suggest}
})()
