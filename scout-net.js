/* Excluded mailboxes stay in this tab. Product searches may send a public brief to the planning service. All discovery
   starts with the current objective. Source services are fixed, people and sites are not. */
const OpenScout=(()=>{
const api='https://lokachat-scout-research.yinghe-vela-live.workers.dev'
const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
const norm=s=>tidy(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const terms=s=>[...new Set(norm(s).split(' ').filter(x=>x.length>=2&&!/^(who|where|what|find|the|for|with|and|looking|please|help|reach|researchers?|contact|team|someone|expert|works?|from|does|our|people|want|need|their|about|can|using|this|into)$/.test(x)).map(x=>x.replace(/s$/,'')))]
const match=(s,w)=>norm(s).includes(norm(w))&&!!norm(w)
const hits=(s,q)=>terms(q).filter(t=>terms(s).includes(t)).length
const unique=(a,key)=>[...new Map(a.map(v=>[key(v),v])).values()]
function valid(s){
 try{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname)||/\.(local|localhost|invalid|internal|test|example)$/.test(u.hostname))return ''
 u.hash='';return u.href}catch{return ''}
}
function host(url){try{return new URL(url).hostname.replace(/^www\./,'')}catch{return ''}}
function root(url){
 const domain=host(url),multi=/\.(edu|ac|co|com|org)\.[a-z]{2}$|\.github\.io$/.test(domain)
 return domain.split('.').slice(multi?-3:-2).join('.')
}
function emailList(s){return [...new Set((s.match(/[A-Z0-9_+%.-]+@[A-Z0-9.-]+\.[A-Z]{2,20}\b/ig)||[]).map(x=>x.toLowerCase()))]}
function signals(q){
 const emails=emailList(q),cn=/[\u3400-\u9fff]/.test(q)
 const verify=/(?:收到|发来|核实|核验|验证|可疑|这封|处理|回复).{0,16}(?:邀约|邀请|邮件)|自称|背景调查|(?:this|received|verify|sent|check|legitimate) (?:an? )?(?:email|invitation)|is this legit/i.test(q)||/(?:同一个人|是否.{0,8}本人|same person)/i.test(q)&&!/(?:\b(?:X|twitter|social|account|proposed|inventor)\b|账号|社交|发明)/i.test(q)
 const domain=Array.from(q.matchAll(/(?:^|[^a-z0-9._-])((?:[a-z0-9-]+\.)+[a-z]{2,})(?![a-z0-9._-])/gi),m=>m[1].toLowerCase().replace(/^www\./,'')).find(d=>!/(^|\.)(gmail|outlook|yahoo|qq|hotmail|icloud|protonmail|163|example)\.(com|net|org)$/.test(d)&&valid('https://'+d))||''
 const letter=!!emails.length||q.length>700||/邮件正文|发件人[：:]|(?:收到|发来).{0,20}邀[请约].{0,15}(?:交流|讨论)|自称|(?:email|invitation) (?:says|from)/i.test(q)||/^\s*(?:dear |from:|subject:)|您好|external email|祝好/im.test(q)
 const alias=q.match(/(?:名为|化名为|网名|alias(?: is)?|known as)\s*[“"‘']?([a-z][a-z0-9_-]{1,28})/i)?.[1]||''
 const sender=q.match(/([A-Za-z]{2,24})\s*[(（]\s*[\w.+-]+@/)?.[1]||''
 // Keep only the profile handle when a shared link includes tracking
 // parameters. A status URL, redirect or embedded link is not a profile.
 const clean=q.replace(/(^|[\s(（【\[，：\u3400-\u9fff])(https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[^\s，。！？）】\])]+)/ig,(_,before,url)=>{
  const handle=typeof ScoutSocial!=='undefined'&&ScoutSocial.xAccount(url.replace(/[.,;!?:]+$/,''))
  return before+(handle?' @'+handle+' ':' ')
 }).replace(/[\w.+-]+@[a-z0-9.-]+\.[a-z]+/ig,' ').replace(/https?:\/\/\S+|(?:\+?[\d -]){7,}|\b[A-Za-z0-9_-]{30,}\b/gi,' ')
 // For a pasted message, extract topic fragments, never a verbatim paragraph or signature.
 const fragment=clean.match(/(?:邀请.{0,8}?(?:交流|讨论)|研究方向为|课题是|研究课题为|想讨论|关于)\s*([^，。！？\n]{3,70}?)(?:相关研究|相关工作|的研究|的邀请|[，。！？\n]|$)/)?.[1]||
  clean.match(/(?:to discuss|research (?:on|about)|invitation (?:about|on)|invitation is about|collaborate on)\s+([^,.;!?\n]{3,80})/i)?.[1]
 const acronyms=[...clean.matchAll(/\b[A-Z][A-Z0-9]{1,9}\b(?:[ -]+[A-Z][a-z]{2,18}\b)?/g)].map(m=>m[0]).filter(w=>!/^RE:|^FWD|^EMAIL/.test(w))
 const topic=tidy(letter?(fragment?.replace(/(?:与|及|和)/g,' ')||acronyms.slice(0,6).join(' ')):clean).slice(0,400)
 const conflict=/意识模型|意识研究|\bconsciousness\b/i.test(q)&&/可信执行|\bTEEs?\b|LLM.{0,10}rout/i.test(q)
 const academic=/论文|学者|博士|研究员|研究人员|学术|导师|教授|研究者|研究团队|研究.{2,26}(?:的人|专家)|\b(research(ers?)?|authors?|papers?|professors?|scientists?|academic|university|arxiv)\b/i.test(q)
 return {cn,verify,letter,domain,alias,sender,topic,conflict,emails,academic}
}
function unpack(body){
 const events=body.trim().startsWith('{')?[body]:body.split(/\r?\n/).filter(x=>x.startsWith('data:')).map(x=>x.slice(5).trim()).filter(x=>x[0]==='{')
 const blocks=events.flatMap(x=>{const obj=JSON.parse(x);if(obj.error||obj.result?.isError)throw Error('provider');return obj.result?.content?.map(v=>v.text||'')||[]})
 return blocks.flatMap(text=>text.replace(/\r/g,'').split(/(?=^(?:Title: |# )[^\n]+\nURL: https?:\/\/)/gm).map(s=>{
  const url=valid(s.match(/^URL: (https?:\/\/[^\s]+)/m)?.[1])
  const title=tidy(s.match(/^(?:Title: |# )(.+)$/m)?.[1]).slice(0,220)
  const author=s.match(/^Author: ([^\n]+)/m)?.[1]||''
  return {title,url,author,lines:s.includes('linkedin.com/in/')?s.split(/\n/).map(tidy).filter(Boolean):[],text:tidy(s.replace(/^URL: .+$/gm,'').replace(/[#*]/g,' ')).slice(0,18000)}
 }).filter(r=>r.title&&r.url))
}
// A shared provider limit applies across briefs in this tab. Mark skipped
// branches as limited so a fallback never looks like a complete web scan.
const cooldown=new Map()
function create(q,signal,progress,mode='people'){
 const b=signals(q),log=[],pending=new Map(),started=performance.now()
 b.inputCN=b.cn
 if(typeof localCN!=='undefined')b.cn=localCN
 const discovery=mode==='people'||mode==='linkedin'
 let running=0,sent=0,discoveryCalls=0,reserveContact=false
 const queue=[]
 // Keep a verification slot free for evidence, identity or a contact.
 // The cap belongs to this data source, not to parallel independent sources.
 async function indexed(lane,urls,fn){
  if(!discovery)return fn()
  if(running>=2)await new Promise(resolve=>queue.push(resolve))
  running++
  try{
   if(signal.aborted)throw signal.reason
   if(Date.now()<(cooldown.get('web')||0))throw Error('429')
   const first=lane==='people'||lane==='work'
   if(sent>=4||first&&(discoveryCalls>=3||sent>=3)||reserveContact&&sent>=3&&lane!=='contact')throw Error('deferred')
   sent++
   if(first)discoveryCalls++
   return await fn()
  }finally{running--;queue.shift()?.()}
 }
 async function tool(lane,name,fn,fallback){
  const item={lane,name,status:'working'},t=performance.now();log.push(item);progress(log)
  try{const out=await fn();item.status=Array.isArray(out)&&!out.length?'empty':'ok';return out}
  catch(e){if(signal.aborted)throw e;item.status=e.message==='429'?'limited':e.message==='deferred'?'deferred':'unavailable';return fallback}
  finally{item.ms=Math.round(performance.now()-t);progress(log)}
 }
 const get=async(url,opt={},timeout=12500)=>{
  const r=await fetch(url,{...opt,signal:AbortSignal.any([signal,AbortSignal.timeout(timeout)]),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok){
   const err=Error(String(r.status))
   const retry=r.headers?.get?.('Retry-After')
   if(r.status===429&&retry)err.retryAt=/^\d+$/.test(retry)?Date.now()+Number(retry)*1000:Date.parse(retry)
   throw err
  }
  return r
 }
 async function decide(lane,task,context,records=[]){
  return tool(lane,'AI · '+task,async()=>{
   if(Date.now()<(cooldown.get(task)||0))throw Error('429')
   const r=await get(api+'/'+task,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic:context.topic,cn:b.cn,org:context.org,role:context.role,name:context.name,records:records.map(x=>x.slice(0,490)).slice(0,5)})},14500).catch(e=>{if(e.message==='429')cooldown.set(task,Date.now()+60000);throw e})
   const {decision}=await r.json()
   if(!decision)throw Error()
   for(const k in decision)if(/^(?:n\/a|null|none|unknown|not specified|undefined)$/i.test(decision[k]))decision[k]=''
   return decision
  },{})
 }
 function exa(lane,query,objective,urls,timeout=17500){
  const name=urls?'web_fetch_exa':'web_search_exa',key=JSON.stringify(urls||query.slice(0,200).trim().replace(/\s+/g,' '))
  if(!pending.has(key))pending.set(key,tool(lane,urls?'Exa · pages':lane==='x'?'X · public index':'Exa · web',()=>indexed(lane,urls,async()=>{
   if(Date.now()<(cooldown.get('web')||0))throw Error('429')
   const args=urls?{urls:urls.filter(valid).slice(0,3),maxCharacters:13000}:{query:query.slice(0,200),objective,numResults:lane==='people'?10:6}
   const r=await get('https://mcp.exa.ai/mcp',{method:'POST',headers:{Accept:'application/json, text/event-stream','Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})},timeout).catch(e=>{if(e.message==='429'){cooldown.set('web',Math.max(cooldown.get('web')||0,e.retryAt||0,Date.now()+60000))}throw e})
   return unpack(await r.text())
  }),[]))
  return pending.get(key)
 }
 async function plan(){
  const automatic=b.academic?'academic':'business'
  const d=b.topic?await decide('plan','plan',{topic:b.topic}):{}
  const technical=b.topic.match(/\b[A-Z][A-Z0-9]{1,8}\b/g)||[]
  const bad=!d.topic||/^(yes|no|other|none|unknown|research|tech|n a|academic|business|search|expert)$/i.test(norm(d.topic))
  const topic=tidy(bad?b.topic:d.topic).replace(/[<>@{}]/g,' ').slice(0,110)
  const preserve=technical.some(x=>!match(topic,x))&&b.topic.length<65
  const health=/临床|医学|患者|蛋白质|基因|细胞|肿瘤|视网膜|通讯作者|\b(clinical|healthcare|single-cell|retinal|retina|oncology|cardiac|cancer|corresponding authors?)\b/i.test(q)
  const english=b.topic.match(/[A-Za-z]{2,}/g)||[]
  const original=preserve||(!b.inputCN&&b.topic.length<110&&english.length<9)||(!b.inputCN&&hits(b.topic,topic)<Math.min(2,terms(topic).length))
  const chosen=original?b.topic:topic
  return {topic:chosen,sector:health||d.sector==='health'?'health':b.academic?'academic':d.sector||automatic,
   role:d.role||'',org:b.letter||!match(b.topic,d.org)||/\b(company|companies|startup|a firm|team)$/i.test(d.org)?'':d.org,name:b.letter||!match(b.topic,d.name)?'':d.name}

 }
 async function publications(ctx){
  const objective='Prioritize original research and publications. Identify authors of the most directly relevant research paper and their university or lab.'
  const topic=ctx.topic
  const [pages,works]=await Promise.all([
   exa('work',topic+' original research paper authors university',objective),
   tool('work','OpenAlex',async()=>{
    const r=await get('https://api.openalex.org/works?search='+encodeURIComponent(topic)+'&per_page=6&select=id,title,authorships,doi,publication_year,primary_location,is_retracted')
    return (await r.json()).results||[]
   },[])
  ])
  const list=works.filter(w=>!w.is_retracted&&w.title&&w.authorships?.length&&valid(w.id)).map(w=>{
   const first=w.authorships.find(a=>a.author?.display_name&&a.author.display_name.length>3)
   const partner=pages.find(x=>match(x.title,w.title)||match(x.text,w.title))
   return {title:w.title,name:first?.author.display_name,org:first?.institutions?.[0]?.display_name||'',affiliations:Object.fromEntries(w.authorships.filter(a=>a.author?.display_name).map(a=>[a.author.display_name,a.institutions?.[0]?.display_name||''])),url:valid(partner?.url)||valid(w.primary_location?.landing_page_url)||valid(w.doi)||w.id,
    record:w.id,year:w.publication_year,score:hits(w.title,topic)+(partner?2:0),partner:!!partner,
    authors:w.authorships.slice(0,8).map(a=>a.author?.display_name).filter(Boolean)}
  }).filter(w=>w.name&&hits(w.title,topic)>=Math.min(2,terms(topic).length)).sort((a,b)=>b.score-a.score)
  if(!list.length){
   for(const x of pages){
    const name=x.author.split(',')[0].trim()
    if(!/(arxiv\.org|pubmed\.ncbi\.nlm\.nih\.gov|acm\.org|openreview\.net)$/.test(host(x.url))||!person(name)||hits(x.title,topic)<Math.min(2,terms(topic).length))continue
    list.push({title:x.title,name,org:'',url:x.url,record:'',authors:[name],score:hits(x.title,topic),partner:false})
   }
  }
  const preferred=ctx.name&&list.find(w=>w.authors.some(n=>norm(n)===norm(ctx.name)))
  const chosen=preferred||list[0]
  if(!chosen||ctx.name&&!preferred)return {pages,list}
  if(preferred&&norm(chosen.name)!==norm(ctx.name)){chosen.name=ctx.name;chosen.org=chosen.affiliations?.[ctx.name]||''}
  // Follow a second, independent high-relevance trail. If the letter is already
  // signed by the first author, look for another contributor on the same paper.
  let alternate
  if(!ctx.name&&ctx.sector!=='health'){
   const coauthor=b.letter&&match(q,chosen.name)&&chosen.authors.find(n=>!match(q,n)&&person(n))
   alternate=coauthor?{...chosen,name:coauthor,org:chosen.affiliations?.[coauthor]||''}:list.find(w=>norm(w.name)!==norm(chosen.name)&&w.score>=chosen.score-1&&hits(w.title,ctx.topic)>=Math.ceil(terms(ctx.topic).length*.6))
  }
  return {chosen,alternate,pages,list}
 }
 async function organization(ctx){
  const key=b.domain||ctx.org
  if(!key||(!b.verify&&!ctx.org&&!b.domain))return null
  const records=await exa('org',key+' official team about contact leadership','Find the actual organization website and its public professional contact page, team and leadership. Exclude similarly named companies and data brokers.')
  const own=records.filter(r=>b.domain?(host(r.url)===b.domain||host(r.url).endsWith('.'+b.domain)):
    norm(host(r.url).split('.')[0])===norm(key).split(' ')[0]&&match(r.text,key))
  if(!own.length)return null
  const d=await decide('org','route',{topic:key,org:key},own.map(x=>x.title+' '+x.text))
  const target=own[Number(d.index)]||own[0]
  const all=own.map(x=>x.text).join(' ').replace(/\b([A-Za-z]+)(?:\s+\1\b)+/gi,'$1')
  const alias=b.alias&&match(all,b.alias)?b.alias:''
  const pos=alias?all.toLowerCase().indexOf(alias.toLowerCase()):-1
  const excerpt=pos<0?'':tidy(all.slice(pos,pos+185).replace(/([.!?])\s+[^.!?]*$/,'$1').replace(/\b(\w+)(?:\s+\1\b)+/gi,'$1'))
  const email=emailList(target.text).find(a=>!b.emails.includes(a)&&a.endsWith('@'+root(target.url))&&/^(info|hello|office|contact|research|partnerships|support)@/.test(a))||''
  return {title:target.title,url:target.url,email,alias,excerpt,listed:!!b.sender&&match(all,b.sender)}
 }
 function person(s){return !!s&&/^\p{L}[\p{L}\p{M}.’'-]+(?: [\p{L}\p{M}.’'-]+){1,4}$/u.test(s)&&!/\b(research|university|team|institute|inc|company|about|department|founder|contact|services|unknown|professor)\b/i.test(s)}
 async function business(ctx){
  const subject=[b.letter?'':b.topic,ctx.name,ctx.org,ctx.topic,ctx.role].filter(Boolean).join(' ')
  const [bio,web]=await Promise.all([
   exa('work',subject+' '+(ctx.role||'leadership')+' official team','Find primary sources naming the person responsible for this exact work, their current organization and role.'),
   exa('identity',subject+' interview leadership professional profile','Find independent coverage of named leaders and professional biographies directly related to the request.')
  ])
  const pages=unique([...bio.slice(0,3),...web.slice(0,2),...bio,...web],x=>x.url)
  const d=pages.length?await decide('work','discover',ctx,pages.map(x=>x.title+' '+x.text)):{}
  // Prefer independent mentions over a single model-proposed person, even if the
  // first result is a company blog or its author is a different employee.
  const named=pages.filter(x=>/linkedin\.com\/in\/|github\.com\/[^/]+\/?$/.test(x.url))
    .map(x=>x.title.split(/ [|\-–·] /)[0].trim()).filter(person)
  const names=[...new Set([ctx.name,d.name,...named].filter(person))]
  const spread=n=>new Set(pages.filter(x=>match(x.text,n)).map(x=>root(x.url))).size
  const name=ctx.name||names.sort((a,b)=>spread(b)-spread(a))[0]
  const supported=person(name)&&pages.filter(x=>match(x.text,name))
  if(!supported?.length)return {pages,list:[]}
  const lead=supported.find(x=>x===pages[Number(d.source)])||supported[0]
  const founder=supported.map(x=>x.text.match(/\b(?:founder|CEO) (?:of |at )?([A-Z][\w-]{2,})\b/i)?.[1]).find(v=>v&&/^[A-Z]/.test(v)&&supported.filter(x=>match(x.text,v)).length>1)
  const domains=supported.map(x=>host(x.url).split('.')[0]).filter(v=>v.length>=4&&!/^(linkedin|github|medium|youtube|podcasts|business|crunchbase|instagram|facebook|theorg|news)$/.test(v))
  const mapped=domains.map(v=>supported.map(x=>x.text.match(/[A-Za-z][A-Za-z0-9-]{3,}/g)?.find(word=>word.toLowerCase()===v)).find(Boolean))
  const org=[ctx.org,d.org,founder,...mapped].filter(v=>v&&v.length>1&&!/^(?:the|our|their|this|that|unknown|company|and|founder|ceo)$/i.test(v))
    .find(v=>new Set(supported.filter(x=>match(x.text,v)).map(x=>root(x.url))).size>=2)||''
  const chosen={name,org:org&&supported.some(x=>match(x.text,org))?org:'',title:lead.title,url:lead.url,record:supported.find(x=>root(x.url)!==root(lead.url))?.url||'',
   role:d.role&&supported.some(x=>match(x.text,d.role))?d.role:'',authors:[],business:true}
  return {chosen,pages,list:[chosen]}
 }
 async function identity(ctx,work){
  if(!work.chosen)return null
  const w=work.chosen
  const query=[w.name,w.org,(!w.org||w.business||!b.verify||match(q,w.name))?ctx.topic:'',w.business?'official leadership bio contact':'academic homepage contact email'].filter(Boolean).join(' ')
  const profiles=await exa('identity',query,'Prioritize the named person’s own homepage, official institutional profile and published professional contact. Exclude people finders, email guessing and aggregators.')
  const credible=x=>!/(rocketreach|contactout|apollo\.io|zoominfo|signalhire|lusha|theorg\.com|leadiq|crunchbase|scribd|researchgate|semanticscholar|alphaxiv|catalyzex|paperswithcode|paperswithlinks|openalex|pubmed\.ncbi|arxiv\.org|dblp\.org)/.test(host(x.url))&&match(x.text,w.name)
  const pool=unique([...profiles,...work.pages].filter(credible),x=>x.url)
  if(!w.business&&w.org&&!pool.some(x=>match(x.title,w.name)&&match(x.text,w.org)&&emailList(x.text).length)){
    const slug=norm(w.name).replace(/ /g,'')
    if(/^[a-z]{5,35}$/.test(slug)){
      const extra=await tool('identity','GitHub Pages',async()=>{
        const resp=await get('https://api.github.com/search/users?q='+slug+'+in%3Alogin&per_page=8',{},5300)
        const users=(await resp.json()).items.filter(x=>new RegExp('^'+slug+'[0-9]*$','i').test(x.login)).slice(0,2)
        const checks=await Promise.allSettled(users.map(async u=>{
          const domain=u.login.toLowerCase()+'.github.io'
          const found=await get('https://api.github.com/repos/'+u.login+'/'+domain,{},4200)
          if(!(await found.json()).has_pages)return null
          const page=await get('https://'+domain+'/',{redirect:'error'},5500)
          const html=(await page.text()).slice(0,180000).replace(/<(script|style)\b[^>]*>[^]*?<\/\1>/gi,' ')
          const text=tidy(html.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&'))
          const title=tidy(html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1])
          if(!match(title,w.name)||!match(text,w.title)||!match(text,w.org))return null
          return {title,url:page.url,text:text+' '+[...html.matchAll(/href=["']mailto:([^?"']+)/ig)].map(m=>m[1]).join(' ')}
        }))
        return checks.map(x=>x.value).filter(Boolean)
      },[])
      pool.push(...extra)
    }
  }
  if(!pool.length)return {...w,confirmed:false}
  const score=x=>(match(x.title,w.name)?2:0)+(match(x.text,w.org)?2:0)+(match(x.text,w.title)?3:0)+(hits(x.text,ctx.topic)>=2?1:0)+(emailList(x.text).length===1?1:0)
  pool.sort((a,b)=>score(b)-score(a))
  const [more,judge]=await Promise.all([
    exa('contact','','',pool.slice(0,2).map(x=>x.url)),
    decide('identity','verify',{...ctx,name:w.name,org:w.org},pool.map(x=>x.title+' '+x.text))
  ])
  const enriched=pool.map((x,i)=>{
    const full=more.find(y=>y.url===x.url&&match(y.text,w.name))
    const text=full?x.text+' '+full.text:x.text
    const sameWork=!w.business&&match(text,w.title)&&!/(pmc\.ncbi|\.pdf(?:\?|$)|sciencedirect|openreview|frontiersin|biorxiv|medrxiv|pubmed|springer\.com)/i.test(x.url),sameOrg=!!w.org&&match(text,w.org)
    const separate=root(w.url)!==root(x.url)&&!/(pmc\.ncbi|\.pdf(?:\?|$)|sciencedirect|openreview|frontiersin|biorxiv|medrxiv|pubmed|springer\.com)/i.test(x.url)
    const individual=match(x.title,w.name)||/\/(?:faculty|people|staff|members|profile|in)\//i.test(x.url)
    const supported=separate&&(w.business?(sameOrg&&(hits(text,ctx.topic)>=1||!!w.record)):individual&&(sameWork||(sameOrg&&hits(text,ctx.topic)>=1)))
    return {...x,text,sameWork,sameOrg,supported,score:score({...x,text})+(supported?5:0)+(String(i)===judge.index?1:0)}
  }).sort((a,b)=>b.score-a.score)
  const best=enriched.find(x=>x.supported)||enriched[0]
  const publiclyListed=emailList(best.text).filter(a=>!b.emails.includes(a)&&!/(example\.|noreply|no-reply|privacy@|support@|admin@)/i.test(a))
  const owner=match(best.title,w.name)&&!/(pmc\.ncbi|journals?\.|sciencedirect|openreview|frontiersin|biorxiv|medrxiv|pubmed|springer\.com|\.pdf(?:\?|$))/i.test(best.url)
  const address=publiclyListed.length===1?publiclyListed[0]:''
  const localPart=address.split('@')[0].replace(/[^a-z]/g,'')
  const names=norm(w.name).split(' ')
  const bound=names.some(n=>n.length>2&&localPart.includes(n))
  const email=best.supported&&owner&&bound&&(best.sameWork||best.sameOrg)&&!/(linkedin|facebook|twitter|x\.com|academia\.edu|reddit|\.pdf$)/i.test(best.url)?address:''
  const alt=work.pages.find(x=>x.url===w.record&&match(x.text,w.name))
  const backed=!!(best.supported||w.business&&alt&&root(alt.url)!==root(w.url)&&w.org&&match(alt.text,w.org))
  const route=w.business&&backed&&pool.find(x=>/^(?:[a-z]{2}\.)?linkedin\.com$/.test(host(x.url))&&/\/in\//.test(x.url)&&match(x.title,w.name))
  return {...w,confirmed:backed,profile:best.url,profileTitle:best.title,email:backed?email:'',sameWork:best.sameWork,sameOrg:best.sameOrg,route:route?.url}
 }
 async function run(){
  const ctx=await plan()
  const academic=b.academic||/academic|health/.test(ctx.sector)
  const jobs=ctx.topic?academic?publications(ctx):business(ctx):Promise.resolve({pages:[],list:[]})
  const routes=b.domain||b.verify?organization(ctx):jobs.then(w=>w.chosen?.business&&w.chosen.org?organization({...ctx,org:w.chosen.org}):null)
  const [org,work,candidate,other,medical]=await Promise.all([routes,jobs,jobs.then(w=>identity(ctx,w)),
    jobs.then(w=>w.alternate?identity(ctx,{...w,chosen:w.alternate}):null),
    ctx.sector==='health'&&typeof window.findCorrespondents==='function'?tool('contact','Europe PMC + OpenAlex',()=>window.findCorrespondents(ctx.topic,signal),[]):[]])
  if(signal.aborted)throw signal.reason
  const candidates=medical.filter(c=>valid(c.url)&&valid(c.proof)&&!b.emails.includes(c.email.toLowerCase())).map(c=>({name:c.name,org:c.affiliation,email:c.email,title:c.title,url:c.url,record:c.proof,confirmed:true,medical:true}))
  if(candidate&&!candidates.some(c=>norm(c.name)===norm(candidate.name)))candidates.push(candidate)
  if(other?.confirmed&&!candidates.some(c=>norm(c.name)===norm(other.name)))candidates.push(other)
  const evidence=unique([...(work.list||[]).map(w=>({title:w.title,url:w.url})),...work.pages],x=>x.url)
    .filter(x=>!candidates.some(c=>[c.url,c.profile,c.record].includes(x.url))&&hits(x.text||x.title,ctx.topic)>=Math.min(2,terms(ctx.topic).length)).slice(0,4)
  if(b.letter)for(const c of candidates){
   if(match(q,c.name)){c.inMessage=true}
  }
  const rank=x=>(x.inMessage?-100:0)+(x.confirmed?15:0)+(x.email?6:0)+(x.medical?4:0)+(x.sameWork?2:0)+(x.score||0)
  candidates.sort((a,b)=>rank(b)-rank(a))
  return {ctx,b,org,candidates,evidence,log,ms:Math.round(performance.now()-started)}
 }
 if(mode==='people'||mode==='linkedin')return PeopleScout.search({api,b,q,get,tool,publications,log,signal,exa,reserveContact:()=>{reserveContact=true},decide,organization,valid,norm,tidy,hits,match,terms,host,root,progress,started})
 return run()
}
return {create,signals,unpack,valid,norm,terms}
})()
