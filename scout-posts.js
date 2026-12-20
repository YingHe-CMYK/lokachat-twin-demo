// A public search result can nominate a URL. Only an independently attributed
// account plus the read-back of its original status can satisfy a post request.
const ScoutPosts=(()=>{
 const activity=/分享|发(?:帖|过|了|文)|发布|写过|推文|原帖|发推|发动态|原创|\b(?:post(?:ed|ing|s)?|tweet(?:ed|ing|s)?|shared|sharing|published)\b/i
 const windowPattern=/(?:过去|最近|近|这|(?:past|last)\s+)\s*(半|一|两|二|三|四|五|六|七|八|九|十|\d{1,3}|one|two|three|four|six|a|an)?\s*(年|个?月|天|周|个?星期|days?\b|weeks?\b|months?\b|years?\b)/i
 function requested(input){
  if(!/(?:\b(?:X|Twitter|tweet(?:ed|ing|s)?)\b|推特|推文)/i.test(input)||!activity.test(input))return false
  if(/(?:无需|不需要|不用|不要|不必).{0,8}(?:原帖|推文|发帖|推特)|\b(?:no need for|without|not|don't need|do not need) (?:an? |the )?(?:original )?(?:X |Twitter )?(?:post|tweet)s?\b/i.test(input))return false
  // Do not convert "I saw this on X" or an independent profile request
  // into a requirement that the candidate has posted about the topic.
  if(/\b(?:I|we) (?:saw|read|found|heard|posted|shared|published|discovered)\b[^.?!]{0,60}\b(?:X|Twitter|tweet)\b|我(?:们)?在\s*(?:X|推特|Twitter).{0,12}(?:看到|读到|发了|分享了)/i.test(input))return false
  return /\b(?:tweet(?:ed|ing|s)?|(?:posts?|posted|posting|published|sharing|shared) (?:on )?(?:X|Twitter)|(?:X|Twitter) (?:posts?|status|tweets?)|(?:posted|posting|shared|sharing|published|posts?)\b[^.!?]{0,105}\b(?:on|via|to) (?:X|Twitter)|(?:on|via) (?:X|Twitter)\b[^.!?]{0,100}\b(?:posted|posting|posts?|shared|sharing|published))\b|原帖|推文|发推|(?:推特|X|Twitter)\s*上?.{0,15}(?:发过|发帖|发布|写过|分享)|(?:发帖|发布|写过|分享).{0,20}(?:推特|X|Twitter)/i.test(input)
 }
 // Strip the channel and publication window only from fallback topic
 // extraction. The original query is retained for all evidence checks.
 function subject(s){
  return s.replace(windowPattern,' ').replace(/\b(?:which|within|twitter|x|original|own|tweet(?:ed|ing|s)?|post(?:ed|ing|s)?|shared|sharing|published|insights?|permalinks?|links?)\b/gi,' ')
   .replace(/(?:在|的)?\s*(?:推特|Twitter|\bX\b)\s*上?|(?:有|附上|提供)?(?:本人|个人)?(?:发布过?|发过|发帖|发推|推文|分享过?|写过|原帖|的原帖|关于|一条)/gi,' ')
 }
 function period(input,now=new Date()){
  if(!requested(input))return ''
  const m=input.match(windowPattern)
  if(!m||/^last /i.test(m[0])&&!m[1])return ''
  const units=m[2],amount=(m[1]||'one').toLowerCase()
  const n=/^\d+$/.test(amount)?Number(amount):({半:6,一:1,两:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,a:1,an:1,one:1,two:2,three:3,four:4,six:6})[amount]
  if(!n||n>366||amount==='半'&&units!=='年')return ''
  const date=new Date(now)
  if(/天|day|周|星期|week/i.test(units))date.setUTCDate(date.getUTCDate()-n*(/周|星期|week/i.test(units)?7:1))
  else{
   const day=date.getUTCDate()
   date.setUTCDate(1)
   date.setUTCMonth(date.getUTCMonth()-n*(amount!=='半'&&/年|year/i.test(units)?12:1))
   const end=new Date(date);end.setUTCMonth(end.getUTCMonth()+1,0)
   date.setUTCDate(Math.min(day,end.getUTCDate()))
  }
  return date.toISOString().slice(0,10)
 }
 // Compatibility prefilter for dated index entries. Its return value is
 // a URL hint only, with neither a trusted excerpt nor a publication date.
 function recent(row,x,brief,since,today=new Date().toISOString().slice(0,10)){
  const id=row.url?.match(/^https:\/\/(?:www\.)?(?:twitter|x)\.com\/([a-z0-9_]{1,15})\/status\/([0-9]{15,20})(?:[?#].*)?$/i)
  if(!id||!x.social||x.accountConflict||x.social.handle.toLowerCase()!==id[1].toLowerCase()||row.url===x.social.source)return null
  const date=row.text?.match(/\bPublished Date:\s*(20\d\d-\d\d-\d\d)/)?.[1]
  if(!date||!Number.isFinite(Date.parse(date))||date<since||date>today||new Date(date).toISOString().slice(0,10)!==date)return null
  const text=row.text.split(/\bText:\s*/)[1]?.trim().slice(0,320)
  if(!text||!brief.ctx.dimensions.length||!brief.taskOK(text)||/\b(?:retweeted|reposted|RT @)|转发自|转推/i.test(text))return null
  return {url:'https://x.com/'+id[1]+'/status/'+id[2]}
 }
 // A biographical search can reduce "AI agents" to "AI", or omit a
 // named author's topic altogether. Preserve concrete nouns from an explicit
 // post subject. This check is in addition to the ordinary task constraints.
 function subjectCheck(input,norm){
  const phrase=input.match(/\b(?:(?:posts?|tweet(?:ed|s)?|posted|published|shared|sharing)(?: (?:on|via) (?:X|Twitter))?) (?:on|about|regarding) (?!X\b|Twitter\b)([^.!?;,，。？！]+)/i)?.[1]
  if(!phrase||/\b(?:or|either)\b/i.test(phrase))return ()=>true
  const focus=subject(phrase.split(/\s+(?:(?:on|via|from) (?:X|Twitter)\b|(?:in |within |over )?(?:the )?(?:past|last)\b|and (?:show|link|give|include)\b)/i)[0])
  const words=s=>norm(s).split(' ').map(w=>w.length>3?w.replace(/(?<![su])s$/,''):w)
  const required=words(focus).filter(w=>w.length>1&&!/^(?:and|the|an|of|in|on|at|by|from|for|to|their|her|his|our|my|they|he|she|how|new|using|with|about)$/.test(w))
  return body=>{const tokens=new Set(words(body));return required.every(w=>tokens.has(w))}
 }
 async function verify(o,brief,x,sources){
  const c=brief.ctx,h=x.social?.handle?.toLowerCase(),since=c.since||''
  const request=ScoutIntent.requiredText(o.b.topic)
  const {status,original,independent,linkedPosts,minimumPosts,discussionLinks}=ScoutDemoPost
  const eligible=()=>h&&x.confirmed&&x.supported!==false&&!x.conflict&&!x.accountConflict&&!o.signal?.aborted&&
   x.social?.handle?.toLowerCase()===h&&ScoutSocial.xAccount(x.social.url).toLowerCase()===h&&
   (!c.handle||h===c.handle.toLowerCase())&&independent(o,x.social.source)&&ScoutSocial.full(x.name)
  const need=minimumPosts(request.replace(/\b(?:X|Twitter) (?=posts?\b)/ig,'').replace(/\s*(?:X|推特)\s*(?=原帖|帖子)/ig,''))
  if(!eligible()||need>3||!c.dimensions.length&&!c.name&&!c.handle&&!c.role)return []
  const onTopic=subjectCheck(request,o.norm)
  // An unbounded scan cannot prove "latest" or an unhandled date range.
  if(/\b(?:latest|most recent|since|before|after|between|this (?:week|month|year)|20\d\d)\b|最新|今年|上周|上个月|20\d\d年/i.test(request)||
    !since&&/(?:近[一二三\d]|最近|过去|近期|\b(?:recent(?:ly)?|past|last)\b)/i.test(request))return []
  const checked=new Set(),found=[],days=new Set(),bodies=new Set()
  let available=true
  const scan=async rows=>{
   const queue=[]
   // Prefer promising dated pointers within the read budget, without
   // discarding a genuine link just because its index snippet is incomplete.
   const preferred=since?rows.map(r=>recent(r,x,brief,since)).filter(Boolean):[]
   for(const p of [...preferred,...rows].map(r=>status(r?.url)).concat(linkedPosts(o,h,rows))){
    if(!p||h!==p.handle||p.date<since||checked.has(p.id)||checked.size>=3)continue
    checked.add(p.id)
    queue.push(p)
   }
   if(!queue.length||!eligible())return
   const results=await o.tool('x','X · @'+h+' · original post',async()=>{
    const replies=await Promise.allSettled(queue.map(async p=>{
     const {name,body}=await original(o,p)||{}
     if(!body||!name||o.norm(name)!==o.norm(x.name)||body.length>2000)return
     const plain=body.replace(/(?:https?:\/\/|pic\.twitter\.com\/|@[a-z\d_])\S*/ig,' ').trim()
     if(!plain||!brief.taskOK(plain)||!onTopic(plain)||/\b(?:reposted|retweeted|retweet|RT @|quote tweet|quoting|replying to)|转发自|转推|引用推文/i.test(body))return
     if(c.fallbackTerms&&brief.features(plain).length<c.dimensions.length)return
     return {p,body,plain}
    }))
    const errors=replies.filter(r=>r.status==='rejected')
    available=errors.length<replies.length&&!errors.some(r=>r.reason?.message==='429')
    if(errors.length===replies.length)throw errors[0].reason
    return replies.map(r=>r.value).filter(Boolean)
   },[])
   for(const {p,body,plain} of results){
    const content=o.norm(plain)
    if(days.has(p.date)||bodies.has(content))continue
    days.add(p.date);bodies.add(content)
    found.push({date:p.date,title:'X · @'+h+' · '+p.date,url:p.url,excerpt:body.slice(0,320)})
   }
  }
  const more=()=>available&&found.length<need&&checked.size<3&&eligible()
  await scan([...sources,...(x.all||[]),...(x.evidence||[]),x.proof].filter(Boolean))
  if(more()&&o.exa){
   const query=['site:x.com/'+h+'/status/',...(c.dimensionKeys||c.dimensions),since?'since:'+since:''].filter(Boolean).join(' ')
   await scan(await o.exa('x',query,'Original X posts by @'+h+' about this topic. Include exact status URLs, not quotes or reposts.',undefined,4500))
  }
  if(more())await scan(await discussionLinks(o,h))
  return eligible()&&found.length>=need?found.slice(0,need):[]
 }
 return {period,recent,requested,subject,verify}
})()
