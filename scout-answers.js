// A request for published answers can start with the technical problem alone.
// Verify question → accepted response → user, never equate advice with shipping a fix.
const ScoutAnswers=(()=>{
 const translated=[
  ['时区转换','timezone conversion'],['时区','timezone'],['跨域','cors'],['并发','concurrency'],
  ['异步','async'],['重连','reconnect'],['内存泄漏','memory leak'],['死锁','deadlock'],['索引','index'],
  ['事务','transactions'],['缓存','cache'],['日期','date'],['排序','sorting'],['合并','merge'],
  ['分组','groupby'],['去重','duplicates'],['查询优化','query optimization'],['序列化','serialization'],
  ['多线程','multithreading'],['图片压缩','image compression'],['数据透视表','pivot table']
 ]
 const unwanted=new Set('find show looking for an someone who has have had good answer answers answering answered helped explain explains with can on this question questions about that the their me to ask give us include and contact public profile accounts account link links way reach help would like accepted technical expert examples example person people developer developers one two three code twitter stack overflow real solving problems problem advice any i want some of a in how handle work'.split(' '))
 function intent(input){
  if(!/解答过|回答过|答疑|采纳过|被采纳|采纳记录|\b(?:accepted answers?|answered|answering questions)\b/i.test(input)||
    /排除|不要|只要|本人(?:的)?邮箱|领投|至少|最近|过去|近[一二三六半0-9]|任职|正式|主导|创始人|维护者|在职|修复过|发帖|邮箱|推文|所在地|@[a-z]|https?:|\b(?:last|recent|only|since|maintainer|based in|founder|posted|implemented|fixed|email|currently|except|not|most|top|20\d\d)\b/i.test(input))return
  const minimum=Number(input.match(/([123])\s*位/)?.[1])||(/两位|二位|\btwo\b/i.test(input)?2:/三位|\bthree\b/i.test(input)?3:1)
  if(/(?:[四五六七八九十4-9]|\d\d)位|\b(?:four|five|six|\d+)\s+(?:developers|people)\b/i.test(input))return
  const raw=input.replace(/\b(?:x|twitter|stack\s*overflow)\b/ig,' ')
  const words=(raw.match(/[a-z][a-z0-9_.+#-]{1,32}/ig)||[]).map(k=>k.toLowerCase().replace(/[.-]$/,'')).filter(k=>k.length>1&&!unwanted.has(k))
  let cn=raw
  for(const [word,value] of translated)if(cn.includes(word)){words.push(...value.split(' '));cn=cn.replaceAll(word,'')}
  // An unparsed requirement must not disappear from the query.
  const remainder=cn.replace(/(?:想(?:要)?请教|帮我|寻找|那种|怎么|这个|碰到|问题|最好|开发者|个人|经验|公开|联系(?:方式)?|技术|需要|解答过|回答过|采纳记录|答案|回答|方案|相关|资料|主页|账号|渠道|出处|链接|示例|答疑|提供|给我|给出|附上|想找|标题|采纳过|被采纳|工程师|程序员|两位|一位|二位|三位|个人网站|推特|记录|找|过|能|已|要|位|谁|的|有|人|里|和|是|们|本人|并|及|给|个|还|请教|过的|查看|提供|与|吗|在|他|她|请|把|做|我|遇到|关于|了|想|请问|下|被)/g,'')
  const dimensions=[...new Set(words)]
  if(/[\u3400-\u9fff]/.test(remainder)||!dimensions.length||dimensions.length>5||!dimensions.some(k=>k.length>=3))return
  return {role:'contributor',route:'answers',dimensions,dimensionKeys:dimensions,minimum,requireX:/推特|\b(?:X|Twitter)\b/i.test(input)}
 }
 const token=t=>t.toLowerCase().replace(/^time[-_]?zones?$/,'timezone').replace(/^(?:convert(?:ing|ed)?|conversion)$/,'convert').replace(/^(?:reconnect(?:ing|ed)?|reconnection)$/,'reconnect').replace(/^(sort(?:ed|ing)?)$/,'sort').replace(/s$/,'')
 const terms=s=>new Set((s.toLowerCase().replace(/time[ -]zone/g,'timezone').replace(/\.net\b/g,'net').match(/[a-z][a-z0-9+#]*/g)||[]).map(token))
 const covers=(s,dimensions)=>{const keys=terms(s);return dimensions.every(k=>[...terms(k)].every(t=>keys.has(t)))}
 const integer=v=>Number.isSafeInteger(v)&&v>0
 const nameOf=p=>String(p?.display_name||'').trim()
 function validOwner(p){
  if(!integer(p?.user_id)||!integer(p.account_id)||!['registered','moderator'].includes(p.user_type)||!ScoutSocial.full(nameOf(p)))return false
  return new RegExp('^https://stackoverflow\\.com/users/'+p.user_id+'(?:/[a-z0-9%_.~-]+)?$','i').test(p.link||'')
 }
 function question(q,c){
  return integer(q?.question_id)&&integer(q.accepted_answer_id)&&integer(q.owner?.user_id)&&q.is_answered===true&&!q.closed_date&&!q.migrated_to&&
   typeof q.title==='string'&&q.title.length<220&&Array.isArray(q.tags)&&covers(q.title+' '+q.tags.join(' '),c.dimensions)&&
   q.link?.startsWith('https://stackoverflow.com/questions/'+q.question_id+'/')
 }
 function signature(q,a,c){
  if(!question(q,c)||a?.question_id!==q.question_id||a.answer_id!==q.accepted_answer_id||a.is_accepted!==true||!validOwner(a.owner)||
     a.owner.user_id===q.owner.user_id||a.owner.account_id===q.owner.account_id||a.community_owned_date||!(a.score>=1)||!(a.creation_date>=q.creation_date))return false
  const body=String(a.body||'').slice(0,40000).replace(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/ig,' ').replace(/<[^>]+>|&\w+;|https?:\/\/\S+/g,' ')
  return body.trim().length>=65&&c.dimensions.some(k=>covers(body,[k]))&&(!/代码|\bcode\b/i.test(c.topic)||/<code>[\s\S]{10}/i.test(a.body))
 }
 const decode=s=>s.replace(/&(?:quot|#39|amp|lt|gt);/g,k=>({'&quot;':'"','&#39;':"'",'&amp;':'&','&lt;':'<','&gt;':'>'})[k])
 // A mention or a recommended account in a bio is not ownership evidence.
 // Accept only a self-labelled, unique social link or the profile URL field.
 function selfLink(profile){
  const bio=String(profile.about_me||'').slice(0,10000)
  const websites=[profile.website_url||'']
  const all=[...bio.matchAll(/<a\b[^>]*\bhref="(https:\/\/[^"]{5,210})"[^>]*>([^<]{1,52})<\/a>/gi)]
  const votes=[]
  for(const [tag,link,label] of all){
   const handle=ScoutSocial.xAccount(link)
   if(!handle)continue
   votes.push(handle.toLowerCase())
   const intro=bio.slice(0,bio.indexOf(tag)).replace(/<[^>]+>/g,' ').trim().slice(-65)
   if(/(?:^|[.!\n ]+)(?:my (?:twitter|x)(?: account)?|follow me (?:on (?:twitter|x))?|find me on (?:twitter|x))\s*[:\-]?$/i.test(intro)&&
      [handle,'@'+handle,'twitter','x',link].some(k=>k.toLowerCase()===label.trim().toLowerCase()))websites.push(link)
  }
  const handle=websites.map(ScoutSocial.xAccount).find(Boolean)
  if(handle&&!/support$|careers$|^(?:team_|news_)/i.test(handle)&&votes.every(v=>v===handle.toLowerCase()))
   return {url:'https://x.com/'+handle,handle,method:'profile',source:profile.link}
 }
 function verify(records,profile,c,cn){
  if(!validOwner(profile))return
  const found=records.filter(({q,a})=>signature(q,a,c)&&a.owner.user_id===profile.user_id&&a.owner.account_id===profile.account_id&&a.owner.link===profile.link&&nameOf(profile)===nameOf(a.owner))
  const list=[...new Map(found.map(d=>[d.q.question_id,d])).values()].sort((a,b)=>Number(covers(b.q.title,c.dimensions))-Number(covers(a.q.title,c.dimensions))||b.a.score-a.a.score)
  if(!list.length)return
  const name=nameOf(profile),url=profile.link,headline=cn?'获采纳的回答作者 · Stack Overflow':'Accepted answer author · Stack Overflow'
  const hits=list.slice(0,3).map(({q,a})=>({title:decode(q.title),url:'https://stackoverflow.com/a/'+a.answer_id,excerpt:decode(q.title),question:q.link,questioner:nameOf(q.owner)}))
  const proof=hits[0],recordsOut=hits.flatMap(h=>[h,{url:h.question,title:(cn?'原问题 · ':'Question · ')+h.questioner}])
  const xAccount=selfLink(profile)
  return {via:'answers',name,url,org:'',place:'',jobs:[headline],headline,about:proof.title,text:proof.title,publicNameOnly:true,xAccount,
    verifiedFocus:c.dimensions.length,answers:{verified:true,proof,records:recordsOut.slice(1),count:list.length,exact:list.filter(r=>covers(r.q.title,c.dimensions)).length}}
 }
 let pauseUntil=0
 async function search(o,{ctx:c}){
  const stats=c.answerScan={questions:0,matched:0,accepted:0,authors:0,verified:0}
  const read=(lane,method,args)=>o.tool(lane,'Stack Overflow · '+method.split('/')[0],async()=>{
   if(Date.now()<pauseUntil)throw Error('429')
   const r=await o.get('https://api.stackexchange.com/2.3/'+method+'?'+new URLSearchParams({site:'stackoverflow',pagesize:80,...args}),{},8500)
   const data=await r.json()
   if(data.backoff||data.quota_remaining===0)pauseUntil=Date.now()+1000*(data.backoff||3600)
   return data.items||[]
  },[])
  const qs=await read('work','search/advanced',{q:c.dimensions.join(' '),accepted:true,sort:'relevance'})
  stats.questions=qs.length
  const matched=qs.filter(q=>question(q,c))
  stats.matched=matched.length
  if(!matched.length)return []
  const answers=await read('work','answers/'+matched.map(v=>v.accepted_answer_id).join(';'),{filter:'withbody'})
  const records=matched.map(q=>({q,a:answers.find(a=>a.answer_id===q.accepted_answer_id)})).filter(({q,a})=>signature(q,a,c))
  stats.accepted=records.length
  const ids=[...new Set(records.map(d=>d.a.owner.user_id))]
  stats.authors=ids.length
  if(!ids.length)return []
  const profiles=await read('identity','users/'+ids.join(';'),{filter:'withbody'})
  const out=profiles.map(p=>verify(records,p,c,o.b.cn)).filter(Boolean)
  stats.verified=out.length
  return out.sort((a,b)=>b.answers.count-a.answers.count||b.answers.exact-a.answers.exact)
 }
 return {intent,question,signature,verify,search,selfLink}
})()
