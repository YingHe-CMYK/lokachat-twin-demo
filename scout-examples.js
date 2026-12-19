// Search live RSS / Atom entries, not preselected articles. The local directory
// contains feed endpoints and profile links for pages without CORS. A profile
// alone cannot qualify: require a live work with authorship and real controls.
const ScoutExamples=(()=>{
 const topics=[
  ['CSS',/\bcss\b|层叠样式表/i],['layout',/\blayouts?\b|\bflexbox\b|\bcss grid\b|布局/i],
  ['flexbox',/\bflexbox\b|弹性盒/i],['grid',/\bgrid\b|网格/i],['SVG',/\bsvg\b|矢量图/i],
  ['paths',/\bpaths?\b|路径/i],['animation',/\banimat(?:ion|ions|ing|ed|e)\b|动画|动效/i],
  ['spring',/\bsprings?\b|弹簧/i],['physics',/\bphysics\b|物理/i],['gradients',/\bgradients?\b|渐变/i],
  ['colors',/\bcolou?rs?\b|颜色|色彩/i],['React',/\breact\b/i],['JavaScript',/\bjavascript\b|\bjs\b/i],
  ['WebGL',/\bwebgl\b/i],['shaders',/\bshaders?\b|着色器/i],['3D',/\b3d\b|三维/i],
  ['lighting',/\blighting\b|光照/i],['AVIF',/\bavif\b/i],['JPEG',/\bjpe?g\b/i],
  ['compression',/\bcompress(?:ed|ion|ing)?\b|压缩/i],['performance',/\bperformance\b|性能/i],
  ['audio',/\baudio\b|音频/i],['typography',/\btypography\b|排版/i],['fonts',/\bfonts?\b|字体/i],
  ['accessibility',/\baccessibility\b|无障碍/i],['canvas',/\bcanvas\b|画布/i]
 ]
 const standalone=s=>solo.test(s||'')&&!/\b(?:not|formerly|previously|used to be|ex[- ]|aspiring|looking for|hiring|seeking)\b/i.test(s)
 const solo=/\b(?:independent (?:developer|creator|author|educator|designer|writer|engineer)|solo (?:indie )?(?:creator|developer|hacker|designer)|self[- ]employed|freelance[r]?)\b/i
 function intent(input){
  if(!/\b(?:creators?|educators?|bloggers?|authors?|teachers?|writers?|someone|who)\b|创作者|博主|作者|讲师|谁|的人/i.test(input)||
   !/\b(?:interactive|playgrounds?|hands[- ]on|demos?|simulations?|sliders?)\b|互动|交互|演示|模拟器|能操作/i.test(input)||
   !/\b(?:explain\w*|teach\w*|illustrat\w*|learning|tutorials?|guides?|creators?|educators?|bloggers?)\b|创作者|博主|讲解|解释|教学|教程|科普/i.test(input))return
  if(/@[\w-]|https?:|\b(?:linkedin|founders?|maintainers?|investors?|professors?|papers?|exclude|except|without|based in|from [A-Z][a-z]+|recently|last week|followers?|not)\b|排除|只要|不要|创始人|投资人|论文|粉丝|上周|位于|来自|近期/i.test(input))return
  const dimensions=topics.filter(([,re])=>re.test(input)).map(([k])=>k)
  if(!dimensions.length)return
  const independent=/\b(?:independent|indie|solo|freelance|self[- ]employed)\b|独立|个人创作/i.test(input)
  return {route:'examples',role:'creator',dimensions:[...dimensions,'interactive demo',...independent?['independent']:[]],
   subjects:dimensions,independent,requireX:/\b(?:x|twitter)\b|推特/i.test(input)}
 }
 const tidy=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&(?:apos|#39|#x27);/gi,"'").replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim()
 const field=(s,k)=>tidy(s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1])
 const key=s=>tidy(s).toLowerCase().replace(/[^\p{L}\d]/gu,'')
 const eq=(a,b)=>!!a&&!!b&&key(a)===key(b)
 const attr=(s,k)=>s.match(new RegExp('\\s'+k+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1]||''
 const single=xs=>[...new Set(xs.filter(Boolean))].length===1?xs.find(Boolean):''
 const link=s=>{try{const u=new URL(s);if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&!u.search&&/^([a-z\d-]+\.)+[a-z]{2,}$/i.test(u.hostname))return u}catch{}}
 const handle=s=>{const h=ScoutSocial.xAccount(s);return /^(team_|support|careers)|(?:support|careers)$/i.test(h)?'':h.toLowerCase()}
 const clean=s=>s?.replace(/\/$/,'')
 const matches=(s,ctx)=>ctx.subjects.every(k=>topics.find(([label])=>k===label)?.[1].test(s))
 function items(xml,feed,ctx){
  const site=link(feed.url)?.origin
  if(!site||site!==link(feed.profile)?.origin)return []
  const author=field(xml.split(/<(?:entry|item)\b/i)[0],'title').match(/^(.+?)['’]s blog$/i)?.[1]
  const rows=[]
  for(const [,type,entry] of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)){
   const title=field(entry,'title'),desc=field(entry,'description')||field(entry,'summary')
   const url=type==='entry'?field(entry,'id'):field(entry,'link')
   const person=field(entry,'dc:creator')||field(fieldRaw(entry,'author'),'name')||author
   if(!person||!ScoutSocial.full(person)||link(url)?.origin!==site||!title||title.length>180||!matches(title+' '+desc+' '+new URL(url).pathname.split('/')[1],ctx))continue
   if(/guest (?:post|author)|repost|roundup|collection of|sponsored|originally published by/i.test(title+' '+desc))continue
   const score=Number(/interactive|playground|simulator/i.test(title))*5+Number(/interactive|playground|simulator/i.test(desc))*2+
    topics.filter(([k,re])=>ctx.subjects.includes(k)&&re.test(title)).length
   rows.push({url,title,person,score,feed})
  }
  return rows.sort((a,b)=>b.score-a.score).slice(0,3)
 }
 function fieldRaw(s,k){return s.match(new RegExp('<'+k+'>([\\s\\S]*?)</'+k+'>','i'))?.[1]||''}
 function verify(row,raw,ctx,profile,user,cn=false){
  const {url,title,person,feed}=row,site=link(url)?.origin
  if(!site||site!==link(feed.url)?.origin||site!==link(feed.profile)?.origin||!ScoutSocial.full(person))return
  const html=raw.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
  const meta=(html.match(/<meta\b[^>]*>/gi)||[])
  const values=k=>meta.filter(m=>attr(m,'name').toLowerCase()===k).map(m=>attr(m,'content'))
  const authors=values('author'),byline=single(authors)
  const headline=field(html,'title')
  if(authors.some(n=>!eq(n,person))||!key(headline).includes(key(title))||
   !byline&&!key(headline).includes(key(person))||!matches(headline+' '+tidy(html).slice(0,3500),ctx))return
  const controls=(html.match(/<input\b[^>]*>/gi)||[]).filter(tag=>/^(range|number|color)$/i.test(attr(tag,'type'))&&!/\sdisabled\b/i.test(tag))
  if(!controls.length||!/\b(?:demo|interactive|try|adjust|slide[rs]?|drag|playground|experiment|comparison)\b/i.test(tidy(html)))return
  const anchors=(html.match(/<a\b[^>]*>/gi)||[]).map(t=>attr(t,'href'))
  const creator=values('twitter:creator').map(t=>handle('https://x.com/'+t.replace(/^@/,'')))
  const links=anchors.map(handle).filter(Boolean)
  const records=[],lang=(zh,en)=>cn?zh:en
  let account,source,method='linked',name=byline||person,github,independent=false
  if(row.dev){
   const {byline,article}=row.dev
   const declared=handle('https://x.com/'+(byline.twitter_username||''))
   if(!declared||!user||user.type_of!=='user'||!Number.isSafeInteger(byline.user_id)||user.id!==byline.user_id||
    byline.username!==user.username||!eq(user.name,person)||link(user.website_url)?.origin!==site||
    handle('https://x.com/'+(user.twitter_username||''))!==declared||!eq(authors[0],person)&&!eq(field(html,'title').split(/ [|•–—-] /).pop(),person)||
    links.length&&!links.includes(declared))return
   account=declared;source='https://dev.to/'+user.username;method='dev'
   independent=standalone(user.summary)
   records.push({title:name+' · DEV / X @'+account,url:source,excerpt:lang('同一 DEV 个人资料列出作品网站和 X 账号。','The DEV profile identifies the author’s own site and X handle.')},
    {title:'DEV · '+article.title,url:article.url})
  }else if(profile){
   const d=profile.directory,login=profile.github?.match(/^https:\/\/github\.com\/([\w-]+)\/?$/)?.[1]
   if(!d||!eq(profile.author,person)||profile.url!==feed.profile||d.website!==site+'/'||!link(d.source)||!login||
    !eq(d.byline,person.replace(/\s[A-Z]\.\s/g,' '))||clean(d.github)!==clean(profile.github)||
    !anchors.some(a=>clean(a)===clean(profile.github))||!handle(d.social))return
   if(!user||!profile.dev.match(/^https:\/\/dev\.to\/[a-z0-9_-]+$/i)||profile.dev!=='https://dev.to/'+user.username||
    user.type_of!=='user'||user.github_username!==login||handle('https://x.com/'+user.twitter_username)!==handle(d.social))return
   account=handle(d.social);source=profile.dev;method='dev'
   github={login,url:clean(profile.github),source:d.source}
   independent=standalone(profile.bio)
   records.push({title:d.byline+' · '+new URL(d.source).hostname,url:d.source,excerpt:lang('作者资料同时列出作品网站、GitHub 和 X 账号。','The publisher links the same website, GitHub profile and X account.')},
    {title:'DEV · @'+account,url:source,excerpt:'GitHub @'+login+' · X @'+account})
  }else{
   account=single(links)
   if(!account||!creator.length&&!eq(name,field(html,'h1'))&&!key(headline).endsWith(key(person)+'com'))return
   source=url
   name=headline.match(/(?:blog of |[|•–—] )([\p{L}.'’-]+(?: [\p{L}.'’-]+)+)$/iu)?.[1]||person
   if(!eq(name,person))return
  }
  if(!account||creator.some(h=>h!==account)||ctx.independent&&!independent)return
  const control=controls[0],min=attr(control,'min'),max=attr(control,'max')
  const range=attr(control,'type')==='range'&&/^-?\d+(?:\.\d+)?$/.test(min)&&/^-?\d+(?:\.\d+)?$/.test(max)&&+min<+max
  const action=range?lang('可拖动滑块，调节范围为 ','Try the slider from ')+min+lang(' 到 ',' to ')+max:lang('页面包含可调节的演示控件','The page includes adjustable controls')
  const connection=profile?lang('作者资料页和 DEV 同时列出相同的 GitHub 与 X 账号。','The publisher profile and DEV link the same GitHub and X accounts.'):
   row.dev?lang('DEV 个人资料同时列出作品网站和 X 账号。','The DEV profile links this website and the X account.'):
   lang('作者网站直接链接到该 X 账号。','The author’s site links directly to the X account.')
  const excerpt=name+lang(' 署名的交互教程。',' is credited on this interactive guide. ')+action+lang('。','. ')+connection
  const proof={title,url,excerpt},role=independent?'Independent author':'Author'
  const summary=row.dev&&independent?lang('DEV 简介表明其独立创作身份。','The DEV biography identifies the author as independent.'):independent?lang('作者本人介绍其独立创作身份。','The author describes their solo work here.'):lang('个人网站链接到这篇署名作品。','Personal site for this bylined work.')
  records.push({title:name+' · '+role,url:feed.profile,excerpt:summary})
  if(feed.url!==url)records.push({title:name+' · RSS / Atom',url:feed.url})
  const headlineText=role+' · '+title
  return {name,org:'',headline:headlineText,jobs:[headlineText],text:headlineText+' '+excerpt,about:excerpt,
   url:feed.profile,homepage:{url:feed.profile,source:row.dev?source:profile?.directory?.source||feed.url},github,place:'',via:'examples',examples:true,
   demo:proof,builder:{verified:true,proof,records},xAccount:{handle:account,url:'https://x.com/'+account,source,method}}
 }
 // A public DEV byline binds the author's website to an account. Discover
 // new origins by tagged posts, not by constructing URLs from display names.
 // Only visit the canonical public article on that same personal website.
 function discover(articles,ctx){
  const rows=new Map()
  for(const article of articles){
   const a=article?.user,u=link(article?.canonical_url),home=link(a?.website_url)
   if(!u||!home||u.origin!==home.origin||home.pathname!=='/'||u.pathname==='/'||!/^\/[\w.%/-]{1,220}$/.test(u.pathname)||
    /(?:^|\.)(?:dev\.to|linkedin\.com|medium\.com|github\.com|x\.com|twitter\.com|example|local|test|internal|invalid|onion|localhost|nip\.io|sslip\.io|localtest\.me|workers\.dev|arpa)$/i.test(u.hostname)||
    !/^[a-z0-9_-]{1,40}$/i.test(a.username)||!ScoutSocial.full(a.name)||!Number.isSafeInteger(a.user_id)||article.organization||
    !article.url?.startsWith('https://dev.to/'+a.username+'/')||!link(article.url)||!handle('https://x.com/'+(a.twitter_username||''))||
    !article.title||article.title.length>180||/guest post|sponsored|roundup|collection of/i.test(article.title))continue
   const text=article.title+' '+(article.description||'')+' '+(article.tag_list||[]).join(' ')
   const direct=matches(text,ctx)
   const score=5*Number(direct)+Number(/demo|interactive|playground|experiment/i.test(text))
   if(!rows.has(u.origin)||rows.get(u.origin).score<score)rows.set(u.origin,{score,direct,person:a.name,title:article.title,url:u.href,
    feed:{url:u.href,profile:home.href},dev:{byline:a,article}})
  }
  return [...rows.values()].sort((a,b)=>b.score-a.score).slice(0,3)
 }
 function alternate(raw,row){
  for(const tag of raw.match(/<link\b[^>]*>/gi)||[]){
   if(attr(tag,'rel')!=='alternate'||!/^application\/(rss|atom)\+xml$/i.test(attr(tag,'type')))continue
   let url
   try{url=new URL(attr(tag,'href'),row.url)}catch{continue}
   if(link(url.href)?.origin===link(row.url)?.origin&&url.href!==row.url&&url.pathname!=='/')return {url:url.href,profile:row.feed.profile}
  }
 }
 async function openSearch(o,ctx){
  const tag=ctx.subjects[0].toLowerCase()
  const list=await o.tool('work','DEV · #'+tag,async()=>{
   const r=await o.get('https://dev.to/api/articles?'+new URLSearchParams({tag,top:'3650',per_page:'100'}),{},5000)
   return discover(await r.json(),ctx)
  },[])
  const read=async url=>{
   const r=await o.get(url,{redirect:'error'},4400)
   if(r.url&&r.url!==url||Number(r.headers?.get('content-length'))>2200000)return ''
   return (await r.text()).slice(0,2200000)
  }
  const groups=await Promise.all(list.map(row=>o.tool('identity','DEV · '+new URL(row.url).hostname,async()=>{
   const a=row.dev.byline
   const user=await (await o.get('https://dev.to/api/users/by_username?url='+a.username,{},3800)).json()
   if(user.id!==a.user_id||!eq(user.name,a.name)||link(user.website_url)?.origin!==link(row.url)?.origin||
     ctx.independent&&!standalone(user.summary))return []
   const html=await read(row.url)
   if(!html)return []
   const first=row.direct&&verify(row,html,ctx,null,user,o.b?.cn)
   if(first)return [first]
   const feed=alternate(html,row)
   if(!feed)return []
   const entry=items(await read(feed.url),feed,ctx).find(e=>eq(e.person,row.person)&&e.url!==row.url)
   if(!entry)return []
   const next=verify({...entry,dev:row.dev},await read(entry.url),ctx,null,user,o.b?.cn)
   return next?[next]:[]
  },[])))
  return groups.flat()
 }
 async function search(o,brief){
  const ctx=brief.ctx
  if(ctx.route!=='examples'||!ctx.subjects?.length)return []
  const all=(await Promise.all([indexed(o,ctx),openSearch(o,ctx)])).flat()
  return all.filter((x,i)=>all.findIndex(y=>eq(y.name,x.name))===i&&!all.some(y=>eq(y.name,x.name)&&y.xAccount.handle!==x.xAccount.handle))
 }
 function devProfile(html,url){
  const page=html.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
  const links=(page.match(/<a\b[^>]*>/gi)||[]).map(a=>attr(a,'href'))
  const social=single(links.map(handle))
  const creator=single((page.match(/<meta\b[^>]*>/gi)||[]).filter(t=>attr(t,'name')==='twitter:creator').map(t=>handle('https://x.com/'+attr(t,'content').replace(/^@/,''))))
  const login=single(links.map(s=>s.match(/^https:\/\/github\.com\/([\w-]+)\/?$/i)?.[1]))
  if(social&&creator===social&&login)return {type_of:'user',username:url.split('/').pop(),github_username:login,twitter_username:social}
 }
 async function indexed(o,ctx){
  const index=await o.tool('work','RSS / Atom · '+ctx.subjects.join(' + '),async()=>(await o.get('scout-examples.json?v=1',{},4000)).json(),null)
  if(!index?.feeds)return []
  const profiles=index.profiles||[]
  const result=await Promise.all(index.feeds.map(async feed=>{
   const profile=profiles.find(p=>p.url===feed.profile)
   if(ctx.independent&&!solo.test(profile?.bio||''))return []
   const host=link(feed.url)?.hostname
   if(!host||!link(feed.profile))return []
   const rows=await o.tool('work',host+' · RSS / Atom',async()=>{
    const response=await o.get(feed.url,{redirect:'error'},6800)
    return items((await response.text()).slice(0,2000000),feed,ctx)
   },[])
   if(!rows.length)return []
   const user=profile?.dev&&/^https:\/\/dev\.to\/[a-z0-9_-]{1,45}$/i.test(profile.dev)?
    o.tool('identity','DEV · GitHub / X',async()=>{
     const page=await o.get(profile.dev,{redirect:'error'},6400)
     return devProfile(await page.text(),profile.dev)
    },null):null
   const checked=await Promise.all(rows.slice(0,2).map(row=>o.tool('identity',host+' · '+row.title,async()=>{
    const response=await o.get(row.url,{},7800)
    if(response.url&&clean(response.url)!==clean(row.url))return []
    const x=verify(row,(await response.text()).slice(0,2200000),ctx,profile,await user,o.b?.cn)
    if(x&&profile){
     x.profileAsOf=index.asOf
     const author=x.builder.records.find(r=>r.url===profile.url)
     if(author)author.title+=' · '+index.asOf
    }
    return x?[x]:[]
   },[])))
   return checked.flat().slice(0,1)
  }))
  return result.flat()
 }
 return {intent,items,verify,discover,alternate,devProfile,search}
})()
