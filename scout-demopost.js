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
 const firstHand=s=>/\b(?:first[- ]?hand (?:accounts?|experiences?)|personal experiences?|their own experiences?|what they personally)\b|亲身经历|亲历|实操经验|亲自负责/i.test(s)
 const required=s=>/(?:\b(?:X|twitter|tweets?)\b|推特|推文)/i.test(s)&&(demo.test(s)||artPost(s)||firstHand(s))&&
   /\b(?:post(?:ed|s|ing)?|tweet(?:ed|s|ing)?|share[ds]?|publish(?:ed|es)?|permalink|status)\b|原帖|推文|发过|发帖|发布|发了|分享|链接/i.test(s)&&
   !/(?:不用|不要|无需|不需要).{0,6}(?:原帖|演示|推文|推特|链接)|\b(?:no need for|without needing) (?:the |a )?(?:demo|post|tweet)\b/i.test(s)
 const status=s=>{
  const m=String(s||'').match(/^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/status\/([1-9]\d{14,19})\/?(?:[?#].*)?$/i)
  if(!m||!ScoutSocial.xAccount('https://x.com/'+m[1]))return
  const handle=m[1].toLowerCase(),id=m[2],timestamp=Number(BigInt(id)>>22n)+1288834974657
  if(timestamp>Date.now()+60000)return
  return {handle,id,url:'https://x.com/'+handle+'/status/'+id,date:new Date(timestamp).toISOString().slice(0,10)}
 }
 const text=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&(?:#39|apos);/g,"'").replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim()
 function relevant(body,request,ctx){
  if(firstHand(request)&&!demo.test(request)&&!artPost(request)){
   if(!body||body.length>1000||negative.test(body)||/\b(?:never|would|could|hope to|planning to|used to hear|did not|not my)\b|并非|没有|计划|希望/i.test(body))return false
   const topics=(ctx.dimensionKeys||[]).filter(v=>!/^(?:personal|firsthand|account|experience|work|help|operat(?:e|ions?))s?$/i.test(v))
   if(!topics.length)return false
   const active=/(?:\bI (?:personally |currently |also |regularly |have |just )*(?:run|ran|manage[d]?|operate[d]?|built|founded|led|launch(?:ed)?|start(?:ed)?|host(?:ed)?|produce[d]?|schedule[d]?|train(?:ed)?|hire[d]?|fix(?:ed)?|book(?:ed)?|set up|work(?:ed)?)\b|我(?:个人|自己|亲自)?(?:在|曾|刚)?(?:创办|负责|管理|开办|经营|主持|运营|排班|制作|组织|维护))/i
   const normalized=s=>s.toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
   return body.split(/[。！？]|(?<=[.!?])\s+/).some(line=>active.test(line)&&topics.every(t=>normalized(line).includes(normalized(t))))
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
  return topics.every(v=>(' '+body.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ')+' ').includes(' '+v.toLowerCase()+' '))
 }
 // Only the original author's paragraph counts. References and linked
 // articles may nominate a status, but never substitute for its content.
 async function original(o,post){
  const u='https://publish.twitter.com/oembed?'+new URLSearchParams({url:post.url.replace('x.com/','twitter.com/'),omit_script:'true',hide_thread:'true'})
  const v=await (await o.get(u,{redirect:'error'},3400)).json()
  if(ScoutSocial.xAccount(v.author_url).toLowerCase()!==post.handle||status(v.url)?.url!==post.url)return ''
  const html=String(v.html||'')
  const paragraphs=[...html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)]
  if(paragraphs.length!==1||!Array.from(html.matchAll(/href="([^"]+)"/gi),m=>status(m[1])?.url).includes(post.url))return ''
  return text(paragraphs[0][1])
 }
 async function verify(o,ctx,shown){
  const request=o.b?.topic||ctx.core||ctx.topic||''
  if(!required(request)||o.signal?.aborted)return
  const valid=shown.filter(x=>x.confirmed&&x.supported!==false&&x.proof?.url&&!x.accountConflict&&!x.conflict&&
    x.social?.handle&&x.social.source&&ScoutSocial.xAccount(x.social.url).toLowerCase()===x.social.handle.toLowerCase()).slice(0,5)
  await Promise.all(valid.map(async x=>{
   const h=x.social.handle.toLowerCase()
   const query=firstHand(request)&&!demo.test(request)&&!artPost(request)?(ctx.dimensionKeys||[]).join(' '):artPost(request)?'pixel art game': [...new Set([...(ctx.dimensionKeys||[]),phone.test(request)?'phone':'',local.test(request)?'on-device':'','demo'])].filter(Boolean).join(' ')
   const records=[...(x.all||[]),...(x.evidence||[]),x.recentPost,x.proof]
   const collect=()=>[...new Map(records.map(r=>status(r?.url)).filter(p=>p?.handle===h&&(!ctx.since||p.date>=ctx.since)).map(p=>[p.id,p])).values()]
   if(!collect().length&&o.exa)records.push(...await o.exa('x','site:x.com/'+h+'/status/ '+query,'Original posts about '+query+' by @'+h+' only. Include exact status URLs, no retweets, articles or profiles.'))
   if(o.signal?.aborted)return
   const checks=collect().slice(0,3)
   if(!checks.length)return
   const posts=await o.tool('x','X · @'+h+' · original post',async()=>{
    const results=await Promise.allSettled(checks.map(async p=>{
     const body=await original(o,p)
     if(relevant(body,request,ctx))return {title:'X · @'+h+' · '+p.date,url:p.url,excerpt:body}
    }))
    if(results.every(v=>v.status==='rejected'))throw results[0].reason
    return results.map(v=>v.value).filter(Boolean)
   },[])
   if(!posts.length||o.signal?.aborted||x.accountConflict||!x.confirmed)return
   x.demoPost=posts[0]
   x.evidence=[...(x.evidence||[]).filter(v=>v.url!==x.demoPost.url),x.demoPost]
  }))
 }
 return {required,verify,relevant}
})()
