// Discover founders from interviews on an arbitrary subject. The query supplies
// the topic. There is no guest list, institution list or profile directory.
const ScoutGuests=(()=>{
 const fold=v=>String(v||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
 const has=(s,t)=>!!t&&(' '+fold(s)+' ').includes(' '+fold(t)+' ')
 const translations=[
  ['碳移除','carbon removal'],['碳清除','carbon removal'],['直接空气捕集','direct air capture'],['气候科技','climate tech'],
  ['语言学习','language learning'],['开发者工具','developer tools'],['开发工具','developer tools'],['开源软件','open source software'],
  ['设计系统','design systems'],['支付','payments'],['网络安全','cybersecurity'],['机器人','robotics'],['人工智能','AI'],
  ['太空','space'],['卫星','satellite'],['电池回收','battery recycling'],['食品浪费','food waste'],['远程医疗','telemedicine'],
  ['语音识别','speech recognition'],['数据库','database'],['数字健康','digital health'],['儿童','children'],['应用','app']
 ]
 const noise=new Set(('i me my we us you your who what please want would like could can need find list help to for some one two three four five a an the in on of at by this someone people which company companies startups startup founder founders co cofounders cofounder founded building builds built does makes making working work works about doing that has have is are with that specialize specializing looking show give share their them his her guest guests interviews interview podcasts podcast appeared episodes episode public personal profile profiles account accounts contact contacts way reach how where links link include also and x twitter').split(' '))
 function plan(raw){
  if(!/(创始人|创办人|\b(?:co[- ]?)?founders?\b|\bfounded\b)/i.test(raw)||
   /排除|不含|不要|不能|除外|拒绝|现任|现在|邮箱|融资|投资|负责人|联合创始|地区|位于|最近|营收|独立|限定|唯一|@|\d{3}|[€$%]|\b(?:co[ -]?founders?|must also|but|only|or|exclude|except|not|without|based|former|current|email|investor|CEO|CTO|last|since|recent|before|after|funding|raised|revenues?|ARR|MRR|LinkedIn)\b/i.test(raw))return
  const interview=/访谈|采访|播客|\b(?:interviews?|podcasts?)\b/i.test(raw)
  const needsX=/推特|(?:\bX\b|Twitter)(?:\s|账号|主页|$|[,.?，。])/i.test(raw)
  let text=raw.replace(/(?:给我|推荐|帮我|想要|我想|想|寻找|找|请|一位|两位|二位|三位|几位|[1-5]位|几名|从事|做过|做|专注于|方向|创业公司|公司|的|创始人|创办人|他们|她们|个人|公开|本人的?|附上|附|提供|列出|一个|有|过|接受|做客|上过|访谈|采访|播客|联系方式|怎么联系|和|也|以及|相关|账号|推特|主页|链接|记录|节目|出处|资料|证据|他|她|来|要|能|并|把|给|曾)/g,' ')
  for(const [zh,en] of translations)text=text.replaceAll(zh,' '+en+' ')
  // Untranslated qualifiers (including geography) stay with the general
  // planner. The interview lane cannot silently discard them.
  if(/[\u3400-\u9fff]/.test(text))return
  const terms=[...new Set(fold(text).split(' ').filter(w=>w.length>=2&&!noise.has(w)))]
  if(!terms.length||terms.length>6||!interview&&terms.length<2)return
  const minimum=Number(raw.match(/([1-5])\s*(?:位|名|founders?)/i)?.[1])||(/两位|二位|\btwo\b/i.test(raw)?2:/三位|\bthree\b/i.test(raw)?3:/一位|\bone\b/i.test(raw)?1:0)
  return {terms,interview,needsX,minimum,topic:terms.join(' ')}
 }
 function match(s,p){
  const tokens=new Set(fold(s).split(' ').map(k=>k.replace(/s$/,'')))
  return p.terms.every(k=>tokens.has(k.replace(/s$/,'')))
 }
 function adapt(brief,input){
  const c=brief.ctx
  if(c.route||c.excluded?.length||c.handle||c.foundedYear||c.investment||c.region||c.name||c.org)return brief
  const p=plan(input)
  if(!p)return brief
  // Interview queries can discover extra candidates, but a bag of words
  // must never replace an already resolved product or engineering brief.
  if(!c.fallbackTerms&&c.dimensions?.length&&(p.interview||c.business||c.dimensionKeys?.some(k=>k.includes(' ')))){
   const query=c.dimensionKeys?.join(' ')||p.topic
   return {...brief,ctx:{...c,guestPlan:{...p,topic:query,keepBrief:true},requireX:c.requireX||p.needsX,minimum:c.minimum||p.minimum}}
  }
  const ctx={...c,guestPlan:p,requireX:c.requireX||p.needsX,minimum:p.minimum||c.minimum,role:'founder',practitioner:false,
   inferred:false,query:p.topic+' founders',dimensions:[p.topic],dimensionKeys:[p.topic],requirements:p.interview?[/[\u3400-\u9fff]/.test(input)?'公开访谈':'Public interviews']:[]}
  return {...brief,ctx,query:ctx.query,features:s=>match(s,p)?ctx.dimensions:[],taskOK:s=>match(s,p),roleOK:s=>/\b(?:co[- ]?)?founder\b|创始人/i.test(s)}
 }
 function bound(text,name,org){
  const sentences=text.split(/(?<=[.!?])\s+/)
  const result=[]
  const named=s=>s.startsWith(name+' ')||s.startsWith(name.split(' ')[0]+' ')&&!/^\p{Lu}[\p{L}’-]+ \p{Lu}[\p{L}’-]+/u.test(s)
  const tied=s=>(' '+fold(s)+' ').startsWith(' '+fold(org)+' ')||named(s)
  const nameIntro=/^If you don['’]t know who ([^,]+?) is, (?=they['’]re |it['’]s )/
  for(const sentence of sentences){
   // An explicit company definition or a connected account of its evolution
   // can span the clauses that describe the product and its founder.
   const intro=sentence.match(nameIntro)
   const prefix=intro&&tied(intro[1])?intro[0]:''
   const part=prefix+ScoutSocial.creditClause(sentence.slice(prefix.length))
   const evolution=/^(?:What (?:started|began) as (?:a|an) [a-z -]{1,60}|The|This) (?:business|company|startup|product|platform) (?:has )?(?:evolved|grew|grown|expanded|pivoted|turned) (?:from|to|into) /.test(part)&&named(sentences[result.length+1]||'')
   if(result.length&&!prefix&&!tied(part)&&!evolution)break
   result.push(part)
   if(part!==sentence.trimEnd())break
  }
  return result.join(' ')
 }
 function owners(r){
  if(!r)return []
  const out=[]
  for(const name of ScoutInterviews.names(r)){
   const at=r.intro.indexOf(name)
   if(at<0||has(r.guest,name)||/^(?:I['’]m|His|Her|Our|Today|Host|For|When|As|Now|CEO|Welcome|CEO|In|The|Join|We|Meet|They|Also)\b/i.test(name))continue
   const lead=r.intro.slice(at+name.length,at+name.length+140)
   const who=lead.match(/^(?:,?\s+(?:who\s+)?(?:is|was)|\s*[,–—(-])\s*(?:(?:the|a|an)\s+)?((?:(?:CEO|CTO|President|CEO & President)\s*(?:and|&|,|\/)\s*)?(?:Co[- ]?)?Founder(?:\s*(?:and|&|,|\/)\s*(?:CEO|President|CTO))?)\s+(?:of|at)\s+/i)
   const spanish=/^,?\s+(?:es (?:el |la )?)?(?:co)?fundador(?:a)?(?: y CEO)? de\s+/i.exec(lead)
   if(!who&&!spanish)continue
   const org=lead.slice((who||spanish)[0].length).match(/^[A-Z][A-Za-z0-9&-]{1,38}(?:\.[a-z]{2,8})?(?: [A-Z][\w&-]+){0,2}\b/)?.[0]
   if(!org||has(name,org)||/^(?:The|Their|Her|His|This|That|An|CEO|AI|New York|My|Our|Its|Open Source|A |Founder|Software|Technology)\b/i.test(org))continue
   const raw=r.intro.slice(at,at+405).split(/https?:|(?:Follow|Find|Connect with) \w+/)[0].split(/(?<=[.!?])\s+(?=(?:On this|This episode|Today|We |Join |Host |Our |For more|You |Listen |Topics ))/)[0].trim()
   const excerpt=bound(raw,name,org)
   if(/\b(?:not|never|fictional|falsely|unrelated|mistaken|no longer)\b/i.test(excerpt))continue
   out.push({name,title:who?.[1]||"Founder",org,excerpt,r})
  }
  return out
 }
 function extract(r,p){
  return owners(r).filter(a=>{
   // The show title is a discovery hint, not a guest's work record.
   if(/\b(?:other (?:company|business)|new company|previously|also founded|before (?:joining|founding)|unrelated|used to work)\b/i.test(a.excerpt))return match(a.excerpt.split(/(?<=[.!?])\s/)[0],p)
   return match(a.excerpt,p)
  })
 }
 // First-name-only references must agree across two different credited
 // shows. Never use an unlabelled list of links, or a handle guessed from a name.
 function guestLinks(b){
  const first=b.name.split(' ')[0]
  const links=new Set()
  if(!/^\p{L}{3,26}$/u.test(first))return links
  const body=b.r.body.replace(/\s+/g,' ')
  const personal=new RegExp('\\b'+first+'(?: on |[’\\x27]s )(?:X|Twitter)(?: profile)?(?: at|:) +(?:https://\\S+)','ig')
  const labelled=new RegExp('\\b'+first+' is (?:the )?(?:co[- ]?)?founder(?:/CEO)? of ([^.!?•]{2,50})\\.\\s*•?\\s*(?:Twitter|X):\\s*(https://\\S+)','ig')
  for(const m of body.matchAll(personal))links.add(ScoutSocial.xAccount(m[0].split(' ').pop()))
  for(const m of body.matchAll(labelled))if(fold(m[1])===fold(b.org))links.add(ScoutSocial.xAccount(m[2]))
  links.delete('')
  return links
 }
 function corroborate(a,rows){
  const shows=new Set(),ids=new Set(),descriptions=new Set(),sources=[]
  for(const r of [a.r,...rows]){
   const excerpt=fold(r.intro).slice(0,136)
   if(shows.has(r.guest)||ids.has(r.id)||descriptions.has(excerpt))continue
   const link=owners(r).find(b=>fold(b.name)===fold(a.name)&&fold(b.org)===fold(a.org))
   if(!link)continue
   shows.add(r.guest);ids.add(r.id);descriptions.add(excerpt);sources.push(link)
  }
  if(sources.length<2)return
  const cite=b=>({title:b.r.title,url:b.r.url,excerpt:b.excerpt})
  const handles=new Map(),profiles=new Map(),partial=new Map()
  // A show may credit the work in prose but put the person's link in a
  // separate footer. Accept only a full-name label, an individual profile
  // path and the exact company in the same guest description.
  const profileRefs=new Map()
  for(const r of rows){
   if(!r.body||!has(r.intro,a.org)||!has(r.intro,a.name)||has(r.guest,a.name))continue
   for(const line of r.body.replace(/<br\s*\/?>|<\/p>/gi,'\n').split(/\r?\n/)){
    const m=line.trim().match(/^(?:[-•]\s*)?([\p{L}'’ .-]{5,72}?)\s*[-–—:|]\s*(https:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?)\s*$/u)
    if(!m||fold(m[1])!==fold(a.name))continue
    const profile=PeopleScout.profileURL(m[2])
    const slug=fold(profile.split('/').at(-1)).replace(/ /g,'')
    if(profile&&slug.startsWith(fold(a.name).replace(/ /g,''))){
     profiles.set(profile,r.url)
     profileRefs.set(profile,{url:r.url,title:r.title,excerpt:m[0].trim()})
    }
   }
  }
  for(const b of sources){
   const links=ScoutInterviews.routes(b.r,b.name)
   for(const h of guestLinks(b)){
    const handle=h.toLowerCase()
    if(handle!==fold(a.org).replace(/ /g,''))partial.set(handle,new Set([...(partial.get(handle)||[]),b.r.url]))
   }
   for(const h of links.x)if(h!==fold(a.org).replace(/ /g,''))handles.set(h,b.r.url)
   for(const url of links.li)profiles.set(url,b.r.url)
  }
  for(const [handle,refs] of partial)if(refs.size>1)handles.set(handle,[...refs][0])
  const handle=handles.size===1?[...handles.keys()][0]:''
  const li=profiles.size===1?[...profiles.keys()][0]:''
  const xAccount=handle?{url:'https://x.com/'+handle,handle,source:handles.get(handle),method:'guest'}:null
  const job=a.title+' · '+a.org
  const relevant=sources.slice(1).sort((a,b)=>Number(!!partial.get(handle)?.has(b.r.url))-Number(!!partial.get(handle)?.has(a.r.url)))
  return {via:'interview',name:a.name,org:a.org,jobs:[job],headline:job,text:a.excerpt,about:a.excerpt,
   guests:{verified:true,count:sources.length,proof:cite(a),records:[...relevant.slice(0,6).map(cite),...(li&&profileRefs.has(li)&&!sources.some(v=>v.r.url===profileRefs.get(li).url)?[profileRefs.get(li)]:[])]},
   url:li||xAccount?.url||sources[1].r.url,xAccount,accountConflict:handles.size>1}
 }
 async function search(o,brief){
  const c=brief.ctx,p=c.guestPlan
  if(!p)return []
  const stats=c.guestScan={episodes:0,found:0,verified:0}
  const until=Date.now()+17200
  const episodes=(term,lane)=>o.tool(lane,'Interviews · '+term,async()=>{
   const remaining=until-Date.now()
   if(remaining<400)throw Error('timeout')
   const url='https://itunes.apple.com/search?'+new URLSearchParams({term,entity:'podcastEpisode',country:'us',limit:60})
   const data=await (await o.get(url,{},Math.min(8000,remaining))).json()
   if(!Array.isArray(data.results))throw Error('bad response')
   return data.results.map(ScoutInterviews.episode).filter(Boolean)
  },[])
  const rows=await episodes(p.topic+' founders','work')
  const byName=new Map()
  stats.episodes=rows.length
  const personCredit=r=>p.keepBrief?owners(r).filter(a=>brief.taskOK(a.excerpt)&&
   !/\b(?:mission|plan|aim|hopes?|goal|wants?|intends?) to |\b(?:coalition|association|nonprofit|alliance|think tank|consortium)\b/i.test(a.excerpt)):extract(r,p)
  for(const r of rows)for(const a of personCredit(r)){
   const key=fold(a.name)+'|'+fold(a.org)
   if(!byName.has(key))byName.set(key,a)
  }
  stats.found=byName.size
  const results=await Promise.all([...byName.values()].slice(0,5).map(async a=>{
   const more=await episodes(a.name+' '+a.org,'identity')
   const candidate=corroborate(a,rows.concat(more))
   if(!candidate)return
   if(p.keepBrief&&(!brief.taskOK(a.excerpt)||!brief.roleOK(candidate.headline)))return
   if(typeof ScoutX!=='undefined'&&ScoutX.github&&(!candidate.xAccount||p.needsX)&&!candidate.accountConflict){
    const read=async url=>{
     const left=until-Date.now()
     if(left<300)throw Error('timeout')
     return (await o.get(url,{},Math.min(4200,left))).json()
    }
    const [ref]=await o.tool('x','GitHub · '+a.name,()=>ScoutX.github({name:a.name,org:a.org,coOwner:true},read,o.norm),[])
    if(ref){
     if(candidate.xAccount&&candidate.xAccount.handle!==ref.xAccount.handle){
      if(candidate.url===candidate.xAccount.url)candidate.url=candidate.guests.proof.url
      candidate.accountConflict=true
      candidate.xAccount=null
     }else{
      candidate.xAccount=ref.xAccount
      candidate.developerProof=ref.url
      candidate.github={url:ref.url,login:ref.url.split('/').pop(),source:ref.url}
      candidate.guests.records.push({title:ref.name+' · '+ref.org,url:ref.url,excerpt:ref.name+' · @'+ref.xAccount.handle})
     }
    }
   }
   if((p.needsX||c.requireX)&&candidate.accountConflict)return
   return candidate
  }))
  const valid=results.filter(Boolean)
  stats.verified=valid.length
  return valid
 }
 return {plan,adapt,bound,owners,extract,corroborate,search}
})()
