// A biography, demo landing page, and a link to an account are not a post.
// Follow only direct statuses attributed independently to a verified person.
const ScoutDemoPost=(()=>{
 const demo=/\b(?:demos?|demoed|demoing|demonstrat(?:ion|e|ed|ing)s?|walkthrough|screen recording|screencast)\b|演示|实机|录屏|实测/i
 const phone=/\b(?:iPhones?|smartphones?|phones?|Android|iOS|handsets?)\b|手机|安卓|苹果手机/i
 const model=/\b(?:LLMs?|SLMs?|language models?|Llama[\d.-]*|Qwen[\d.-]*|Mistral|Gemma[\d.-]*|Phi[- ]?\d+|DeepSeek|GPT[- ]?\d+)\b|语言模型|大模型/i
 const local=/\b(?:on[- ]device|locally|local inference|offline|airplane mode|no (?:server|internet|cloud)|without (?:a |an |any )?(?:server|internet|cloud))\b|本地|端侧|离线|飞行模式|无需联网/i
 const own=/\b(?:I|we)(?:['’]ve|['’]m|['’]re| have| just| finally| also| recently| successfully| personally| am| are| been| now| managed to){0,4} (?:built|made|implemented|ported|developed|trained|created|wrote|shipped|released|optimized|got|building|developing|porting)\b|\bmy (?:own )?(?:app|implementation|project|prototype|port|build|library)\b|我(?:们)?(?:自己|刚|终于|成功|亲自|新|做了个|独立|刚刚|已经|在){0,3}(?:写|做|开发|实现|移植|构建|训练|上线|发布)/i
 const negative=/\b(?:reposted|retweeted|retweet|RT @|quote tweet|quoting|replying to|not (?:mine|my own)|someone else['’]s|coming soon|plan(?:ning)? to|would like to|wish I|mockup|mock-up|simulator|emulator)\b|转发|转推|引用推文|计划做|模拟器|并非我|不是我/i
 const cloud=/\b(?:remote (?:API|server|GPU|inference)|cloud[- ](?:API|based|hosted|inference)|via (?:an? |the )?(?:API|server|cloud)|uses? (?:an? |the )?(?:[a-z]+ )?API|server[- ]side|streamed from|not (?:running )?(?:locally|on[- ]device|offline)|requires? (?:an? )?(?:server|internet))\b|云端(?:推理|运行|调用)|调用.{0,8}接口|非本地|并非离线/i
 const pixelArt=/像素(?:画|艺术|美术)|\bpixel[ -]?art\b/i
 const artPost=s=>pixelArt.test(s)&&/游戏|\bgames?\b/i.test(s)&&/本人|自己的|\b(?:own|their|original)\b/i.test(s)
 const firstHand=s=>/\b(?:first[- ]?hand (?:accounts?|experiences?)|personal experiences?|their own experiences?|what they personally)\b|亲身经历|亲历|实操经验|亲自负责|(?:自己|本人|亲手|亲自)(?:用[^，。？！,.!?]{1,25})?(?:做|开发|搭建|编写|写)(?:的|过|了)/i.test(s)
 const restoration=/\b(?:restor(?:e[ds]?|ing|ation[s]?)|refinish(?:ed|es|ing)?)\b|修复|翻新|修缮/i
 const behind=/\b(?:behind[ -]the[ -]scenes|work[ -]in[ -]progress|step[ -]by[ -]step|making[ -]of|process|workflow)\b|幕后|花絮|过程|制作步骤|创作流程/i
 const processPost=s=>behind.test(s.replace(/\b(?:process (?:automation|engineering|management)|(?:hiring|application|selection) process)\b/gi,''))||restoration.test(s)||/\bhow (?:they|she|he) (?:personally )?(?:make|build|craft|create|draw|paint|edit|shoot|design)s?\b|亲自.{0,8}(?:制作|创作)/i.test(s)
 const recurring=/\b(?:regular(?:ly)?|often|frequently|repeatedly|consistently|ongoing|multiple (?:posts|examples)|more than once)\b|经常|频繁|长期|定期|持续|多次|多条|常常/i
 function minimumPosts(request){
  // A few dated examples cannot establish a precise publication schedule.
  if(/\b(?:daily|weekly|monthly|every (?:day|week|month))\b|每(?:个)?(?:天|周|星期|月)/i.test(request))return Infinity
  const n=request.match(/\b(\d+|two|three|four|five) (?:different |original )?(?:posts?|tweets?|examples?)\b/i)?.[1]||request.match(/(\d+|两|二|三|四|五)[条篇个](?:不同的?|本人|原创)?(?:原帖|帖子|推文|例子)/)?.[1]
  return Math.max(recurring.test(request)?2:1,Number(n)||({two:2,three:3,four:4,five:5,两:2,二:2,三:3,四:4,五:5})[n?.toLowerCase()]||1)
 }
 const misstep=/\b(?:mistakes?|setbacks?|mishaps?|rework|fail(?:ed|ures?)?|messed up|went wrong|redo|redid|start(?:ed)? over|do[- ]overs?)\b|失误|翻车|犯错|返工|重做|失败|踩坑/i
 const admitsMisstep=s=>misstep.test(s)&&!/\b(?:no|without|avoid(?:ed|ing)?|common|prevent) (?:any |making )?(?:mistakes?|failures?|rework)\b|(?:没有|避免|防止|无需)(?:出现)?(?:失误|返工|犯错|失败)/i.test(s)
 const required=s=>/(?:\b(?:X|twitter|tweets?)\b|推特|推文)/i.test(s)&&(demo.test(s)||artPost(s)||firstHand(s)||processPost(s))&&
   /\b(?:post(?:ed|s|ing)?|tweet(?:ed|s|ing)?|share[ds]?|sharing|publish(?:ed|es|ing)?|show(?:s|ed|ing)?|document(?:s|ed|ing)?|permalink|status)\b|原帖|推文|发过|发帖|发布|发了|在发|分享|链接|展示|记录|晒出/i.test(s)&&
   !/(?:不用|不要|无需|不需要).{0,6}(?:原帖|演示|推文|推特|链接)|\b(?:no need for|without needing) (?:the |a |any )?(?:original )?(?:demo|posts?|tweets?)\b/i.test(s)
 const status=s=>{
  const m=String(s||'').match(/^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/status\/([1-9]\d{14,19})\/?(?:[?#].*)?$/i)
  if(!m||!ScoutSocial.xAccount('https://x.com/'+m[1]))return
  const handle=m[1].toLowerCase(),id=m[2],timestamp=Number(BigInt(id)>>22n)+1288834974657
  if(timestamp>Date.now()+60000)return
  return {handle,id,url:'https://x.com/'+handle+'/status/'+id,date:new Date(timestamp).toISOString().slice(0,10)}
 }
 const text=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&(?:#39|apos);/g,"'").replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim()
 const words=s=>String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]
 const productTerms=new Map([['client','客户端'],['plugin','插件'],['dashboard','仪表盘'],['extension','浏览器扩展']])
 const subjectMatch=(body,key)=>{
  const source=' '+words(body).join(' ')+' ',term=words(key).join(' ')
  if(/[\u3400-\u9fff]/.test(term))return source.includes(term)
  if(productTerms.has(term)&&body.includes(productTerms.get(term)))return true
  return !!term&&(source.includes(' '+term+' ')||/[a-z]{4,}$/.test(term)&&!term.endsWith('s')&&source.includes(' '+term+'s '))
 }
 // Require the author's own work and its subject together, plus evidence
 // of the process. A finished piece or a third-party tutorial is not enough.
 const furniture=/\b(?:furniture|dressers?|tables?|chairs?|cabinets?|desks?|sideboards?|wardrobes?|nightstands?|stools?|sofas?)\b|家具|桌子|柜子|椅子|沙发|衣柜|木桌|木椅/i
 const oldPiece=/\b(?:old|antique|vintage|mid[- ]century|\d+[- ]year[- ]old)\b|旧|老|古董|古典|中古/i
 const personalWork=/\bI(?:['’]m|['’]ve| am| have| just| personally| recently| started| finished| had to| was| been| finally){0,4} (?:restor|refinish|repair|rebuild|rebuilt|strip|sand|stain|reupholster|paint|draw|drew|design|illustrat|sculpt|film|shot|edit|animat|sew|throw|threw|glaz|carv|mak|made|creat|build|built|craft|produc|record|print|work on|working on)\w*\b|\bmy (?:own )?(?:restoration|process|workflow|work in progress|build|painting|illustration|design|animation|film|project)\b|我(?:自己|亲自|刚|在|正在|刚刚|这次|又|的){0,3}(?:修复|翻新|修缮|打磨|制作|创作|拍摄|剪辑|画|雕刻|做|设计|上色)/i
 const progress=/\b(?:before (?:and|&) after|first I|then I|step \d|next step|part \d|in progress|halfway|strip(?:ped|ping)|sand(?:ed|ing)|stain(?:ed|ing)|reupholster(?:ed|ing)|underpainting|sketch(?:ed|ing)?|storyboard(?:ing)?|rough cut|test shot)\b|前后对比|第.{1,3}步|先.{2,20}再|打磨|脱漆|上色|草稿|分镜|初剪|中途/i
 const processTopics=ctx=>(ctx.dimensionKeys||[])
  .map(v=>v.replace(behind,' ').replace(restoration,' ').replace(misstep,' ').trim())
  .filter(v=>v&&!/^(?:personal(?:ly)?|own|their|regular(?:ly)?|about|how|they|show|shows|sharing|shares?|post(?:s|ing)?|behind|the|scenes?|work|examples?|creators?|artists?|old|antique|vintage|someone|who|can|you|document(?:s|ing)?|分享|创作者)$/i.test(v))
 function processEvidence(body,request,ctx){
  if(!body||body.length>1000||negative.test(body)||/\b(?:I never|I did not|I didn't|not my|I hope to|I want to)\b|并非|没做|计划|打算/i.test(body))return false
  if(!behind.test(body)&&!progress.test(body)&&!admitsMisstep(body))return false
  const pieces=/\bfurniture\b|家具/i.test(request)
  const topics=processTopics(ctx).filter(v=>!pieces||!furniture.test(v))
  if(!pieces&&!topics.length)return false
  return body.split(/[。！？]|(?<=[.!?])\s+/).some(line=>{
   if(!personalWork.test(line)||restoration.test(request)&&!restoration.test(line))return false
   if(pieces&&(!furniture.test(line)||oldPiece.test(request)&&!oldPiece.test(line)))return false
   const words=' '+line.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ')+' '
   return topics.every(t=>/[\u3400-\u9fff]/.test(t)?line.includes(t):words.includes(' '+t.toLowerCase()+' '))
  })
 }
 function relevant(body,request,ctx){
  if(processPost(request)&&!demo.test(request)&&!artPost(request))return processEvidence(body,request,ctx)
  if(firstHand(request)&&!demo.test(request)&&!artPost(request)){
   if(!body||body.length>1000||negative.test(body)||/\b(?:never|would|could|hope to|planning to|used to hear|did not|not my)\b|并非|没有|计划|希望/i.test(body))return false
   const topics=(ctx.dimensionKeys||[]).filter(v=>!/^(?:personal|firsthand|account|experience|work|help|operat(?:e|ions?))s?$/i.test(v))
   if(!topics.length)return false
   const active=/(?:\bI (?:personally |currently |also |regularly |have |just )*(?:run|ran|manage[d]?|operate[d]?|built|founded|led|launch(?:ed)?|start(?:ed)?|host(?:ed)?|produce[d]?|schedule[d]?|train(?:ed)?|hire[d]?|fix(?:ed)?|book(?:ed)?|set up|work(?:ed)?)\b|我(?:个人|自己|亲自)?(?:在|曾|刚)?(?:创办|负责|管理|开办|经营|主持|运营|排班|制作|组织|维护|开发|实现|搭建|编写|写了|做了))/i
   return body.split(/[。！？]|(?<=[.!?])\s+/).some(line=>active.test(line)&&topics.every(t=>subjectMatch(line,t)))
  }
  if(artPost(request))return !!body&&body.length<1000&&!negative.test(body)&&pixelArt.test(body)&&
   /\b(?:my|our) (?:own )?(?:indie )?game\b|我(?:们)?(?:自己的|的|开发的|制作的)游戏/i.test(body)&&
   (!/独立|\bindie\b/i.test(request)||/独立游戏|\bindie[ -]?game\b/i.test(body))&&
   /pic\.twitter\.com\/[a-z0-9]+/i.test(body)
  if(!body||body.length>1000||negative.test(body)||!own.test(body)||
    !demo.test(body)&&!/\bpic\.twitter\.com\/[a-z0-9]+|演示视频/i.test(body))return false
  if(phone.test(request)&&!phone.test(body)||model.test(request)&&!model.test(body))return false
  if(local.test(request)||phone.test(request)&&model.test(request)){
   if(!local.test(body)||cloud.test(body)||!/\b(?:run(?:s|ning)?|ran|inference|generat(?:es?|ing)|tok(?:en)?s?\/s|working)\b|运行|跑|推理|生成/i.test(body))return false
  }
  const topics=(ctx.dimensionKeys||[]).filter(v=>!model.test(v)&&!phone.test(v)&&!local.test(v))
  if(!topics.length&&!model.test(request)&&!phone.test(request))return false
  return topics.every(v=>subjectMatch(body,v))
 }
 // Only the original author's paragraph counts. References and linked
 // articles may nominate a status, but never substitute for its content.
 async function original(o,post){
  const cache=o.postCache??=new Map()
  if(!cache.has(post.url))cache.set(post.url,readOriginal(o,post))
  return cache.get(post.url)
 }
 async function readOriginal(o,post){
  const u='https://publish.x.com/oembed?'+new URLSearchParams({url:post.url.replace('x.com/','twitter.com/'),omit_script:'true',hide_thread:'true'})
  // The old publish.twitter.com host sends a 301. Retain redirect protection.
  const response=await o.get(u,{redirect:'error'},3400).catch(e=>{
   if(e.message!=='404')throw e
  })
  if(!response||response.ok===false||response.status&&response.status!==200)return ''
  const v=await response.json()
  if(ScoutSocial.xAccount(v.author_url).toLowerCase()!==post.handle||status(v.url)?.url!==post.url)return ''
  const html=String(v.html||'')
  const paragraphs=[...html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)]
  if(paragraphs.length!==1)return ''
  // A link in a quoted paragraph is not the permalink of the author.
  const footer=html.slice(paragraphs[0].index+paragraphs[0][0].length)
  const links=Array.from(footer.matchAll(/<a\b[^>]*?\shref=(["'])([^"']+)\1/gi),m=>status(m[2])?.url).filter(Boolean)
  if(links.length!==1||links[0]!==post.url)return ''
  return {body:text(paragraphs[0][1]),name:text(v.author_name||'')}
 }
 // Only the public index is read here. Links inside a discussion or
 // project log nominate status IDs, never a verified author or excerpt.
 const decode=s=>String(s||'').replace(/&#(?:x2f|47);/gi,'/').replace(/&#x27;/gi,"'").replace(/&amp;/gi,'&')
 const embedded=s=>Array.from(decode(s).replace(/&quot;|&#34;/ig,'"').matchAll(/(?:^|[\s"'(<\[【（：，。])(https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[a-z0-9_]{1,15}\/status\/[1-9]\d{14,19})(?=\/?(?:[?#\s"'<>\])】），。；！]|$|[.,;!](?:\s|$)))/ig),m=>status(m[1])).filter(Boolean)
 function independent(o,url){
  try{
   const u=new URL(url)
   return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&
    (!o.valid||!!o.valid(url))&&!/(?:^|\.)(?:twitter|x|threadreaderapp)\.com$/i.test(u.hostname)&&!ScoutSocial.mirror(u.href)
  }catch{return false}
 }
 // Keep candidate status IDs in memory only. Read neither the interview URL
 // nor any embedded URL: the sole network destination here is official oEmbed.
 function linkedPosts(o,handle,rows){
  const found=new Map()
  for(const r of rows){
   const page=r?.page||r
   if(!independent(o,page?.url))continue
   const content=[page.text,page.body,page.intro,page.excerpt].filter(Boolean).join(' ').slice(0,30000)
   for(const p of embedded(content)){
    if(p.handle===handle&&!found.has(p.id))found.set(p.id,{...p,source:page.url})
   }
  }
  return [...found.values()]
 }
 function searchTerms(request,c){
  if(artPost(request))return 'pixel art game'
  if(phone.test(request)&&model.test(request))return 'LLM '+(/Android|安卓/i.test(request)?'Android':/iPhone|苹果手机/i.test(request)?'iPhone':'phone')
  if(restoration.test(request)&&/\bfurniture\b|家具/i.test(request))return 'furniture restoration'
  const keys=processPost(request)?processTopics(c):(c.dimensionKeys||[])
  return [...new Set(keys.filter(k=>typeof k==='string'&&/^[\p{L}\p{N} -]{2,44}$/u.test(k)).flatMap(words))].slice(0,4).join(' ')
 }
 async function discussionLinks(o,term,handle=''){
  if(!term||o.signal?.aborted)return []
  const query=[term,handle,'status'].filter(Boolean).join(' ')
  // Only retrieve the fields needed for candidate permalinks. Full
  // highlighted comment bodies duplicate the largest part of the payload.
  const u='https://hn.algolia.com/api/v1/search?'+new URLSearchParams({query,hitsPerPage:'40',
   attributesToRetrieve:'objectID,url,title,story_title,author,story_text,comment_text',attributesToHighlight:'none',attributesToSnippet:'none'})
  return o.tool('x','Hacker News · public project links',async()=>{
   const result=await (await o.get(u,{redirect:'error'},5400)).json()
   const links=[]
   for(const h of (result.hits||[]).slice(0,40)){
    if(!/^\d+$/.test(h.objectID)||h.title==='[dead]'||h.title==='[deleted]')continue
    const content=decode([h.story_text,h.comment_text].join(' ')).slice(0,16000)
    const title=String(h.title||h.story_title||'')
    const direct=status(h.url)
    const score=4*Number(own.test(title+' '+text(content)))+3*Number(/^Show HN:/i.test(title))+Number(!!direct)
    const source='https://news.ycombinator.com/item?id='+h.objectID
    const submitter=/^[a-z0-9_-]{1,32}$/i.test(h.author)?h.author:''
    for(const post of [direct,...embedded(content)].filter(Boolean)){
     if(!handle||post.handle===handle)links.push({...post,source,submitter,score})
    }
   }
   return links.sort((a,b)=>b.score-a.score)
  },[])
 }
 async function publicProfiles(o,post){
  // Never infer ownership from similar usernames. Require a public
  // profile that *explicitly* supplies the same full name and X account.
  const {name,handle,submitter}=post
  const tasks=[o.tool('identity','DEV · author profile',async()=>{
   const r=await o.get('https://dev.to/api/users/by_username?'+new URLSearchParams({url:handle}),{redirect:'error'},3300)
   const v=await r.json()
   if(!v?.name||o.norm(v.name)!==o.norm(name)||v.username?.toLowerCase()!==handle||v.twitter_username?.toLowerCase()!==handle)return []
   return [{url:'https://dev.to/'+v.username,title:v.name,text:['https://x.com/'+handle,v.summary,v.location].filter(Boolean).join(' ')}]
  },[])]
  if(submitter)tasks.push(o.tool('identity','Hacker News · contributor profile',async()=>{
   const v=await (await o.get('https://hn.algolia.com/api/v1/users/'+submitter,{redirect:'error'},3300)).json()
   if(v.username!==submitter||!v.about)return []
   const about=decode(v.about)
   const intro=text(about)
   if(!intro.toLowerCase().includes(name.toLowerCase()))return []
   const urls=Array.from(about.matchAll(/https:\/\/(?:www\.)?(?:twitter|x)\.com\/[a-z0-9_]{1,15}\/?(?=[?#\s"'<)]|$)/ig),m=>m[0])
   if(!urls.length||!urls.every(u=>ScoutSocial.xAccount(u).toLowerCase()===handle))return []
   return [{url:'https://news.ycombinator.com/user?id='+submitter,title:'Hacker News · '+submitter,text:intro+' '+urls[0].replace(/\/$/,'')}]
  },[]))
  return (await Promise.all(tasks)).flat()
 }
 // Search in the reverse direction as well. A matching post nominates an
 // author. A second, non-social page must bind that name to the same handle.
 async function discover(o,brief,pages,keep){
  const c=brief.ctx
  if(!c.requireDemoPost||!required(o.b.topic)||o.signal?.aborted)return []
  const stats=c.originalScan={links:0,read:0,matched:0,linked:0,embedded:0,discussion:0}
  const minimum=minimumPosts(o.b.topic),term=searchTerms(o.b.topic,c)
  if(minimum>3)return []
  const seen=new Map()
  const add=p=>{
   if(!p||c.since&&p.date<c.since||c.handle&&p.handle!==c.handle.toLowerCase()||seen.has(p.id))return
   seen.set(p.id,p)
  }
  for(const page of pages)add(status(page.url))
  for(const page of pages){
   if(!page.text||!keep(page))continue
   for(const p of embedded(page.text.slice(0,18000))){
    const before=seen.size
    add({...p,source:page.url})
    stats.embedded+=seen.size-before
   }
  }
  const searchDiscussion=async handle=>{
   const before=seen.size
   for(const p of await discussionLinks(o,term,handle))add(p)
   stats.discussion+=seen.size-before
  }
  const indexed=seen.size<minimum
  if(indexed)await searchDiscussion(c.handle?.toLowerCase())
  if(!seen.size||o.signal?.aborted)return []
  const read=async selected=>o.tool('x','X · public originals',async()=>{
   stats.links=seen.size
   const results=await Promise.allSettled(selected.map(async p=>{
    const raw=await original(o,p)
    if(!raw)return
    stats.read++
    if(!relevant(raw.body,o.b.topic,c))return
    stats.matched++
    if(!ScoutSocial.full(raw.name)||c.name&&o.norm(c.name)!==o.norm(raw.name))return
    return {...p,...raw}
   }))
   if(results.every(r=>r.status==='rejected'))throw results[0].reason
   return results.map(r=>r.value).filter(Boolean)
  },[])
  const initial=[...seen.values()]
  // For recurring work, prioritize authors with more than one dated URL.
  if(minimum>1){
   const dates=new Map()
   for(const p of initial){
    if(!dates.has(p.handle))dates.set(p.handle,new Set())
    dates.get(p.handle).add(p.date)
   }
   initial.sort((a,b)=>Math.min(minimum,dates.get(b.handle).size)-Math.min(minimum,dates.get(a.handle).size))
  }
  const checked=initial.slice(0,5)
  const matches=await read(checked)
  if(!indexed&&!matches.length&&checked.length<5&&!o.signal?.aborted){
   await searchDiscussion(c.handle?.toLowerCase())
   const extra=[...seen.values()].slice(initial.length,5)
   if(extra.length){
    checked.push(...extra)
    matches.push(...await read(extra))
   }
  }
  const lead=matches[0]
  if(minimum>1&&lead&&!o.signal?.aborted&&new Set(matches.filter(p=>p.handle===lead.handle).map(p=>p.date)).size<minimum){
   if(!c.handle)await searchDiscussion(lead.handle)
   const more=[...seen.values()].filter(p=>p.handle===lead.handle&&!checked.includes(p)&&p.date!==lead.date).slice(0,3)
   if(more.length)matches.push(...await read(more))
  }
  stats.links=seen.size
  stats.sources=[...new Set(matches.map(p=>p.source).filter(Boolean))]
  const rows=[]
  const attempted=new Set()
  for(const post of matches){
   if(o.signal?.aborted)break
   const {name,handle,body}=post
   const distinct=matches.filter(x=>o.norm(x.name)===o.norm(name))
   if(distinct.some(x=>x.handle!==handle)||matches.some(x=>x.handle===handle&&o.norm(x.name)!==o.norm(name))||attempted.has(handle))continue
   attempted.add(handle)
   const literal=name.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&')
   const exact=new RegExp("(?<![\\p{L}\\p{N}_'’-])"+literal+"(?![\\p{L}\\p{N}_’'-])",'iu')
   const credited=/^[\s,:(\[|·–—-]*(?:(?:on )?(?:X|Twitter)(?: profile)?[\s:)\](|·–—-]*)?$/i
   let conflict=false
   const identity=page=>{
    if(!keep(page)||!independent(o,page.url))return false
    const data=page.title+' '+page.text
    const at=data.search(exact)
    if(at===-1)return false
    const around=data.slice(Math.max(0,at-80),at+name.length+200)
    const links=Array.from(around.matchAll(/(?<![^\s"'(<\[])https:\/\/(?:www\.|mobile\.)?(?:twitter|x)\.com\/([a-z0-9_]{1,15})\/?(?=$|[\s\]),?#"'<>])/ig))
    if(!links.length)return false
    // Proximity alone often picks up a host's or co-author's link. Require
    // a personal link label, or a short unambiguous single-author bio.
    const end=around.search(exact)+name.length
    const linked=links.some(m=>{
     if(m.index<end)return false
     const between=around.slice(end,m.index)
     return credited.test(between)||o.norm(page.title||'')===o.norm(name)&&between.length<90&&
      !/\b(?:host|interviewer|guest|follow|sponsor|company|team|editor|moderator|contact|via|coauthor|by)\b|https?:|[@;.!?]/i.test(between)&&
      !/\p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+/u.test(between)
    })
    if(!linked||!brief.taskOK(around+' '+body)||!brief.roleOK(around)||!brief.placeOK(around)||c.org&&!brief.has(around,c.org))return false
    if(links.some(m=>m[1].toLowerCase()!==handle)){conflict=true;return false}
    return true
   }
   let ref=pages.filter(identity)[0]
   if(!conflict&&!ref&&post.source&&attempted.size<=2)ref=(await publicProfiles(o,post)).filter(identity)[0]
   if(!conflict&&!ref&&o.exa){
    const bios=await o.exa('identity','"'+name+'" "'+handle+'" '+c.dimensionKeys.join(' '),'An independent author page linking to the exact personal X profile, including full URL, project and role.')
    ref=bios.filter(identity)[0]
   }
   if(!ref||conflict)continue
   const proof={url:post.url,title:'X · @'+handle+' · '+post.date,excerpt:body}
   const url='https://x.com/'+handle
   const xAccount={url,handle,source:ref.url,method:'author link'}
   const at=(ref.title+' '+ref.text).search(exact)
   const bio=(ref.title+' '+ref.text).slice(Math.max(0,at-80),at+name.length+200)
   rows.push({name,via:'social',org:c.org||'',jobs:[],headline:bio.slice(0,125),url,place:bio,text:bio+' '+body,about:body,xEvidence:proof,xAccount,
    xRecord:{title:ref.title,url:ref.url,excerpt:bio},xRecords:distinct.filter(p=>p.id!==post.id).map(p=>({url:p.url,title:'X · @'+handle+' · '+p.date,excerpt:p.body}))})
  }
  stats.linked=rows.length
  return rows
 }
 async function verify(o,ctx,shown){
  const request=o.b?.topic||ctx.core||ctx.topic||''
  if(!required(request)||o.signal?.aborted)return
  const minimum=minimumPosts(request),multiple=minimum>1
  const process=processPost(request)&&!demo.test(request)&&!artPost(request)
  const needsMistake=process&&misstep.test(request)
  // Re-check from scratch when a candidate is reused for a stricter request.
  for(const x of shown)delete x.demoPost
  if(minimum>3)return
  const keys=ctx.dimensionKeys||[]
  const query=process?[...new Set([...processTopics(ctx),/\bfurniture\b|家具/i.test(request)?'furniture':'',restoration.test(request)?'restoration':'process'])].filter(Boolean).join(' '):
   artPost(request)?'pixel art game':firstHand(request)&&!demo.test(request)?keys.join(' '):
   [...new Set([...keys,phone.test(request)?'phone':'',local.test(request)?'on-device':'','demo'])].filter(Boolean).join(' ')
  const valid=shown.filter(x=>x.confirmed&&x.supported!==false&&x.proof?.url&&!x.accountConflict&&!x.conflict&&
    x.social?.handle&&independent(o,x.social.source)&&ScoutSocial.xAccount(x.social.url).toLowerCase()===x.social.handle.toLowerCase()).slice(0,5)
  await Promise.all(valid.map(async x=>{
   const h=x.social.handle.toLowerCase()
   const records=[...(x.all||[]),...(x.evidence||[]),x.recentPost,x.proof]
   const collect=()=>[...new Map([...records.map(r=>status(r?.url)),...linkedPosts(o,h,records)].filter(p=>p?.handle===h&&(!ctx.since||p.date>=ctx.since)).map(p=>[p.id,p])).values()]
   if(o.exa&&new Set(collect().map(p=>p.date)).size<minimum)records.push(...await o.exa('x','site:x.com/'+h+'/status/ '+query,'Original posts about '+query+' by @'+h+' only. Include exact status URLs, no retweets, articles or profiles.'+(multiple?' Include examples from different dates.':'')+(needsMistake?' Include mistakes or rework.':'')))
   if(o.signal?.aborted)return
   const found=collect()
   const byDay=new Map(found.map(p=>[p.date,p]))
   const checks=(multiple?[...new Set([...byDay.values(),...found])]:found).slice(0,3)
   if(!checks.length)return
   const posts=await o.tool('x','X · @'+h+' · original post',async()=>{
    const results=await Promise.allSettled(checks.map(async p=>{
     const {body,name}=await original(o,p)||{}
     if(x.name&&(!name||o.norm(name)!==o.norm(x.name)))return
     if(relevant(body,request,ctx))return {title:'X · @'+h+' · '+p.date,url:p.url,excerpt:body}
    }))
    if(results.every(v=>v.status==='rejected'))throw results[0].reason
    return results.map(v=>v.value).filter(Boolean)
   },[])
   if(!posts.length||o.signal?.aborted||x.accountConflict||!x.confirmed)return
   const first=needsMistake?posts.find(p=>admitsMisstep(p.excerpt)):posts[0]
   if(!first)return
   const verified=[first]
   const content=p=>p.excerpt.toLowerCase().replace(/(?:https?:\/\/|pic\.twitter\.com\/)\S+/g,'').replace(/\s+/g,' ').trim()
   for(const post of posts){
    if(verified.length>=minimum)break
    if(!verified.some(p=>status(p.url).date===status(post.url).date||content(p)===content(post)))verified.push(post)
   }
   if(verified.length<minimum)return
   x.demoPost=first
   x.evidence=[...(x.evidence||[]).filter(v=>!verified.some(p=>p.url===v.url)),...verified]
  }))
 }
 // A search index or a quoted URL only nominates a post. Read it back
 // from the platform and check its author, status ID and trading content.
 async function marketIndex(o,x,market,handle,since,requested){
  const topic=market==='stock'?'stock exchange trading':market==='crypto'?'crypto exchange liquidity':x.operator.model==='receivables'?'recurring revenue trading marketplace':'marketplace buyers sellers'
  const query='site:x.com/'+handle+'/status/ '+x.org+' '+(requested||topic)+(since?' since:'+since:'')
  const pages=await o.exa('x',query,'Find original posts on the marketplace, with direct status links by @'+handle+' only.',undefined,5200)
  // An index can suggest an ID. Only an official response can attribute it.
  // Prefer explicit permalinks over thread IDs and mirrored index entries.
  const direct=[],threads=[],indirect=[]
  for(const page of pages){
   const url=String(page.url||''),title=String(page.title||'')
   direct.push(status(url),...embedded(page.text))
   const thread=url.match(/^https:\/\/threadreaderapp\.com\/thread\/([1-9]\d{14,19})(?:\.html)?\/?(?:[?#].*)?$/i)
   if(thread&&new RegExp('^Thread by @'+handle+'\\b','i').test(title)){
    threads.push(status('https://x.com/'+handle+'/status/'+thread[1]))
   }
   const ref=url.match(/^https:\/\/[\w.-]+\/(?:([a-z0-9_]{1,15})\/status|tweets?)\/([1-9]\d{14,19})\/?(?:[?#].*)?$/i)
   if(ref&&(!ref[1]||ref[1].toLowerCase()===handle)&&new RegExp('(?:^|[ (])@'+handle+'\\b','i').test(title)){
    indirect.push(status('https://x.com/'+handle+'/status/'+ref[2]))
   }
  }
  return [...direct,...threads,...indirect].filter(p=>p?.handle===handle)
 }
 // Previously indexed thread IDs are pointers only. Never take the author's
 // name, the text, or a proof URL from a mirror. Use canonical strings to
 // avoid rounded 64-bit status IDs, aliases, redirects and lookalike hosts.
 function threadHints(hints,handle){
  if(!Array.isArray(hints))return []
  const posts=[]
  for(const h of hints){
   if(h?.handle!==handle||typeof h.id!=='string'||!/^[1-9]\d{14,19}$/.test(h.id)||
      h.source!=='https://threadreaderapp.com/thread/'+h.id)continue
   const p=status('https://x.com/'+handle+'/status/'+h.id)
   if(p)posts.push(p)
  }
  return posts
 }
 async function marketPost(o,x,market,rows=[],{index=true,hints=[],since='',taskOK=null,topic=''}={}){
  const handle=x.social?.handle?.toLowerCase()
  const eligible=()=>!o.signal?.aborted&&x.confirmed!==false&&x.eligible!==false&&x.supported!==false&&
   !x.conflict&&!x.accountConflict&&x.social?.handle?.toLowerCase()===handle&&
   independent(o,x.social.source)&&ScoutSocial.xAccount(x.social.url).toLowerCase()===handle
  if(!handle||!x.operator||!ScoutSocial.full(x.name)||!x.org||!eligible())return
  // A former brand must be explicitly attached to this person's job in the
  // current sources. A shared suffix or a word resembling the brand won't do.
  const quote=s=>s.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&')
  const rootName=s=>s.replace(/\.(?:com|io|ai|org|net)$/i,'')
  const names=[x.org]
  for(const alias of (x.operator.aliases||[]).slice(0,8)){
   if(typeof alias!=='string'||alias.length<3||alias.length>85)continue
   const employer=quote(o.norm(rootName(alias))),name=quote(o.norm(x.name))
   const role='(?:(?:co )?founder|ceo|president|cfo|coo|managing director)'
   const job=new RegExp(' (?:'+name+' (?:(?:is|the|a|was|former) ){0,4}'+role+'(?: and '+role+')? (?:of |at )?'+employer+'|'+employer+' (?:s )?'+role+' '+name+'|'+name+' (?:co )?founded '+employer+') ')
   if(employer&&(x.operator.live||[]).some(r=>[r.title,r.excerpt].some(t=>t&&job.test(' '+o.norm(t)+' '))))names.push(alias)
  }
  const compact=s=>o.norm(s).replace(/ /g,'')
  if(names.some(n=>compact(rootName(n))===compact(handle))||/^(?:team|support|help|official)_|(?:careers|jobs|support|press)$/i.test(handle))return
  const mentions=names.map(brand=>{
   const stem=rootName(brand)
   const exact='@?'+quote(brand)+(brand!==stem?'|@'+quote(stem):'')
   return new RegExp('(?:^|[^a-z0-9_@.])(?:'+exact+')(?![a-z0-9_]|\\.[a-z0-9])','gi')
  })
  const subject=market==='stock'?/\b(?:exchange|stock trading|order flow|equities)\b/i:market==='crypto'?/\b(?:exchange|dex|liquidity|token swaps?)\b/i:/\b(?:marketplace|buyers?|sellers?|trad(?:e|ing|able)|acquisitions?|cash flows?|recurring revenue|receivables)\b/i
  async function confirm(p){
   const {body,name}=await original(o,p)||{}
   if(!body||body.length>1000||!name||o.norm(name)!==o.norm(x.name)||negative.test(body))return
   // A URL, handle or word inside the company name cannot prove the topic.
   const plain=body.replace(/https?:\/\/\S+/gi,v=>' '.repeat(v.length))
   const brands=mentions.flatMap(re=>Array.from(plain.matchAll(re)))
   const masked=mentions.reduce((s,re)=>s.replace(re,v=>' '.repeat(v.length)),plain).replace(/@[a-z0-9_]+/gi,v=>' '.repeat(v.length))
   for(const match of brands){
    const from=Math.max(0,match.index-170),to=match.index+match[0].length+170
    for(const cue of masked.slice(from,to).matchAll(new RegExp(subject,'gi'))){
     const at=from+cue.index
     const first=Math.min(match.index,at),last=Math.max(match.index+match[0].length,at+cue[0].length)
     if(last-first>220)continue
     // Do not carry a brand into an unrelated sentence. A labelled business
     // update may introduce first-party statistics in the following lines.
     const span=masked.slice(first,last)
     if(/[.!?]\s|[。！？]/.test(span)&&!(first===match.index&&
        /\b(?:updates?|highlights?|report|results?|recap)\b/i.test(span.split(/[.!?]/)[0])&&
        /\b(?:our|we|\d+)\b/i.test(span)))continue
     if(/\b(?:never|did not|does not|do not|not a|no longer|unrelated to|unaffiliated with)\b/i.test(span))continue
     const start=Math.max(0,Math.min(first,Math.max(last-220,first-55),body.length-220))
     if(taskOK&&!taskOK(plain.slice(start,start+220)))continue
     return {title:'X · @'+handle+' · '+p.date,url:p.url,excerpt:body.slice(start,start+220),...(p.source?{source:p.source}:{})}
    }
   }
  }
  const checked=new Set()
  let unavailable=false
  async function check(links){
   const posts=[]
   for(const p of links){
    // The canonical status ID gives us a date before spending a read.
    // Stale linked posts and archive hints cannot consume the live budget.
    if(since&&(!p.date||p.date<since))continue
    if(checked.size>=3)break
    if(checked.has(p.id))continue
    checked.add(p.id)
    posts.push(p)
   }
   if(!posts.length||!eligible())return
   const accepted=await o.tool('x','X · @'+handle+' · original post',async()=>{
    const replies=await Promise.allSettled(posts.map(confirm))
    const errors=replies.filter(r=>r.status==='rejected')
    unavailable=errors.length===posts.length||errors.some(r=>r.reason?.message==='429')
    if(errors.length===posts.length)throw errors[0].reason
    return replies.map(r=>r.value).filter(Boolean)
   },[])
   if(eligible())return accepted[0]
  }
  const sources=[...(x.operator.live||[]),...(x.operator.socialProof||[]),...rows]
  const linked=await check(linkedPosts(o,handle,sources))
  if(linked||unavailable||checked.size>=3||!eligible())return linked
  const hinted=x.confirmed===true?await check(threadHints(hints,handle)):undefined
  if(hinted||unavailable||checked.size>=3||!eligible())return hinted
  const indexed=index&&o.exa?await check(await marketIndex(o,x,market,handle,since,topic)):undefined
  if(indexed||!since||unavailable||checked.size>=3||!eligible())return indexed
  // A time-bound query can still surface public permalinks during a web
  // outage. Only the independently verified handle leaves this search.
  const links=await discussionLinks(o,handle)
  return check(links.filter(p=>p.handle===handle))
 }
 return {required,verify,relevant,discover,productTerms,marketPost,status,original,independent,linkedPosts,minimumPosts,discussionLinks}
})()
