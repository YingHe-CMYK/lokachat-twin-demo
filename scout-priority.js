// Ranking is downstream of eligibility. It never fills missing facts, changes a
// confirmation or makes an outreach decision. No popularity or follower input.
const ScoutPriority=(()=>{
 const norm=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const unique=a=>[...new Set(a.filter(Boolean))]
 const short=s=>String(s||'').replace(/\s+/g,' ').trim().replace(/^(.{1,84})\s.{3,}$/u,'$1…').replace(/^(.{84}).+$/u,'$1…')
 const sameOrg=s=>norm(s).replace(/(?: (?:inc|llc|ltd|limited|corp|corporation|plc|gmbh|co))+$/,'').replace(/ /g,'')
 const usable=x=>x.confirmed!==false&&x.supported!==false&&!x.conflict&&!x.stageMissing&&!x.responsibilityMissing&&
  ![x.eligible,x.roleOk,x.orgOk,x.regionOk,x.outcomeOk,x.productOk].includes(false)
 function link(value){
  try{
   const u=new URL(value)
   if(u.protocol!=='https:'||u.port||u.username||u.password)return
   u.hash=''
   u.hostname=u.hostname.replace(/^www\./,'')
   for(const k of [...u.searchParams.keys()])if(/^(?:utm_.+|ref|fbclid|gclid|source|mc_cid)$/i.test(k))u.searchParams.delete(k)
   u.searchParams.sort()
   return u
  }catch{}
 }
 function family(host){
  if(/(?:^|\.)(?:wikipedia|wikidata|wikimedia)\.org$/.test(host))return 'wikimedia'
  if(/(?:^|\.)(?:github\.com|githubusercontent\.com)$/.test(host))return 'github'
  if(/(?:^|\.)(?:twitter|x)\.com$/.test(host))return 'x'
  return host.split('.').slice(/\.(?:co|ac|gov|com|org)\.[a-z]{2}$/.test(host)?-3:-2).join('.')
 }
 // Syndicated copies, translations in the same encyclopedia, and two
 // bibliography records of one DOI must not count as independent work.
 function citations(x){
  const sources=[],passages=[],seen=new Set()
  const entries=[x.proof,...(x.evidence||[]),x.catalog?.corroboration]
  for(const r of entries){
   const u=link(r?.url)
   if(!u||r.stale||r.titleOK===false)continue
   const key=u.href.replace(/\/$/,'')
   const text=norm(r.excerpt||r.near)
   const title=norm(r.title)
   const duplicate=passages.some(p=>text&&p.text===text||title.length>=42&&p.title===title||
    text.length>=40&&(p.text.includes(text)||p.text.length>=40&&text.includes(p.text))||
    text.length>=75&&p.text.slice(0,75)===text.slice(0,75))
   if(seen.has(key)||duplicate)continue
   seen.add(key)
   sources.push(r)
   const bibliographic=(x.paperEvidence||x.attribution)&&/(?:^|\.)(?:doi\.org|openalex\.org|crossref\.org|pubmed\.ncbi\.nlm\.nih\.gov)$/.test(u.hostname)
   passages.push({text,title,r,publisher:bibliographic?'publication':family(u.hostname)})
  }
  return {sources,passages}
 }
 function dimensions(ctx){
  return (ctx.dimensions||[]).map((label,i)=>{
   const hints=ctx.searchHints?.find(h=>norm(h.label)===norm(label))?.words||[]
   return unique([label,ctx.dimensionKeys?.[i],...hints].map(norm))
  })
 }
 function namedAction(x,passages,hits,needed){
  // An organization's site is first-party evidence, not evidence that the
  // person implemented the product. Require the person as the acting subject.
  const person=norm(x.name)
  if(!person)return ''
  for(const {r} of passages){
   for(const raw of [r.near,r.excerpt].filter(Boolean)){
    for(const sentence of raw.split(/(?:[.!?]\s+|[。！？;；])/)){
     const text=norm(sentence),part=text.split(person)
     if(part.length!==2||part[0].trim()&&!/^(?:dr|prof|professor|engineer|developer|founder|co founder|ceo|cto)$/.test(part[0].trim()))continue
     const after=part[1].trim()
     if(!/^(?:(?:has |personally |co |jointly ){0,2}(?:built|developed|implemented|shipped|maintains|maintained|authored|designed|launched|created|wrote|published|deployed|ran|invested in|led (?:the )?(?:investment|development|design|implementation|launch) of|backed)\b|(?:亲自|直接|曾|共同|独立)?(?:开发了?|实现了?|设计了?|主导了?|负责开发|维护了?|创建了?|撰写了?|发布了?|投资了|领投了?|完成了?))/.test(after))continue
     if(/\b(?:not|never|no longer|without|instead of|unlike|planned|plans to)\b|并非|没有|未曾|未能|不含/.test(after))continue
     if(needed&&hits(after)<needed)continue
     return sentence.trim()
    }
   }
  }
  return ''
 }
 function assess(x,ctx){
  const {sources,passages}=citations(x)
  const groups=dimensions(ctx)
  const hits=s=>{
   const text=' '+norm(s)+' '
   return groups.filter(g=>g.some(k=>/[\u3400-\u9fff]/.test(k)?text.includes(k):text.includes(' '+k+' ')||text.includes(' '+k+'s '))).length
  }
  const relevant=unique((x.relevant||[]).map(norm)),requested=unique((ctx.dimensions||[]).map(norm))
  const coverage=requested.filter(k=>relevant.includes(k)).length
  const expected=Math.max(coverage,Number(!!groups.length))
  const action=namedAction(x,passages,hits,expected)
  const kind=x.kind||x.catalog?.kind
  const historical=x.catalog?.historical||x.history
  const credit=x.store&&x.interview?.verified?'founder':x.interview?.verified?'interview':x.builder?.verified?'builder':x.attribution?.verified||x.paperEvidence&&x.paperRecord?'paper':
   x.githubEvidence?'commit':x.deal?.company&&x.deal?.proof?'deal':action?'action':
   x.leader?.verified?'leader':kind==='fund'?'fund':x.company?.verified||x.venture?.verified||historical||x.catalog&&/founder|创始人/i.test(x.occupation||x.headline)?'founder':
   kind==='x'?'account':'role'
  const direct=['builder','paper','commit','action'].includes(credit)
  const project=credit==='interview'||credit==='founder'||credit==='deal'
  const personTask=ctx.route==='leader'||ctx.handle||ctx.name&&!groups.length
  const track=direct?3:credit==='deal'||credit==='interview'?2:personTask||project?1:0
  const concrete=passages.filter(({text,r})=>text&&(!groups.length||hits(text+' '+r.title)>=expected||r===x.proof&&(direct||credit==='deal')))
  const publishers=new Set(concrete.map(p=>p.publisher))
  const work=direct||credit==='deal'?3:project||concrete.length&&credit!=='fund'?2:sources.length?1:0
  const focus=Math.max(0,...passages.map(({text,title})=>hits(text+' '+title)))
  const pref=unique((x.pref||[]).filter(p=>!ctx.preferences||ctx.preferences.some(q=>norm(q)===norm(p))))
  const routes=[x.paperContact?.email&&link(x.paperContact.source)?'Email':'',x.li&&link(x.li)?'LinkedIn':'',!x.accountConflict&&x.social?.source&&link(x.social.url)?'X':'',
   link(x.github?.url)||credit==='commit'&&link(x.url)?'GitHub':'',link(x.homepage?.url)?'web':''].filter(Boolean)
  // Lexicographic order. User preferences cannot compensate for a weaker
  // task match. Contact availability is used only after team diversification.
  const key=[coverage,work,track,focus,Math.min(3,publishers.size),Number(!!x.corroborated),Number(!historical),pref.length]
  return {key,action,credit,sources,publishers,pref,routes,historical}
 }
 function rank(confirmedArray,ctx={}){
  const rows=confirmedArray.map((x,i)=>({x,i,a:usable(x)?assess(x,ctx):null}))
  const compare=(p,q)=>{
   for(let i=0;i<p.key.length;i++)if(p.key[i]!==q.key[i])return q.key[i]-p.key[i]
   return 0
  }
  const chosen=[],used=new Map()
  const sorted=rows.filter(r=>r.a).sort((p,q)=>compare(p.a,q.a)||q.a.routes.length-p.a.routes.length||p.i-q.i)
  const diverse=!ctx.org&&!ctx.name&&!ctx.handle&&ctx.minimum!==1&&ctx.diversify!==false
  for(let i=0;i<sorted.length;){
   let j=i+1
   while(j<sorted.length&&!compare(sorted[i].a,sorted[j].a))j++
   const batch=sorted.slice(i,j)
   for(const row of batch){
    const k=sameOrg(row.x.org)
    row.order=diverse&&k?used.get(k)||0:0
    if(k)used.set(k,row.order+1)
   }
   batch.sort((p,q)=>p.order-q.order)
   chosen.push(...batch.map(r=>r.x))
   i=j
  }
  return [...chosen,...rows.filter(r=>!r.a).map(r=>r.x)]
 }
 function describe(x,ctx={}){
  const cn=ctx.cn??/[\u3400-\u9fff]/.test(ctx.topic||'')
  const t=ctx.t||((zh,en)=>cn?zh:en)
  if(!usable(x))return {work:'',contribution:'',evidence:'',preference:'',contact:'',caveat:t('仍需核实必要条件','Required checks pending'),reasons:[],sources:[]}
  const {credit,action,sources,publishers,pref,routes,historical}=assess(x,ctx)
  const work=short(action||x.deal?.company||x.company?.original||x.company?.product||x.paperEvidence?.title||
   x.attribution?.proof?.title||x.githubEvidence?.title||x.builder?.proof?.excerpt||x.catalog?.summary||x.proof?.excerpt||x.proof?.title||x.org)
  const [contribution,caveat]=({
   interview:[t('访谈记录了具体做法','Actions documented in an interview'),t('业绩为访谈自述，现职待确认','Self-reported outcomes. Current role unconfirmed.')],
   action:[t('原文写明本人做过这项工作','Named in the work description')],
   builder:[t('项目有本人署名','Credited on the project')],
   commit:[t('有本人代码贡献记录','Code contributions on record')],
   paper:[t('已核对作者署名','Authorship checked'),t('机构以发表时为准','Affiliation at publication')],
   deal:[t('项目列有这位合伙人','Named partner on the deal'),t('是否领投仍待核实','Lead investor unconfirmed')],
   founder:[t('有相关产品的创办记录','Founder of a relevant product'),historical?t('现任职务待核实','Current role unconfirmed'):t('个人分工待核实','Individual contribution unclear')],
   leader:[t('任职记录相符','Role on record')],
   fund:[t('基金方向相关','Relevant fund mandate'),t('个人投资记录待核实','Individual deals unconfirmed')],
   account:[t('公开资料列有该账号','Public account reference'),t('未核实账号控制权','Account control unverified')],
   role:[t('有相关任职记录','Relevant role on record'),t('个人成果待核实','Personal work unconfirmed')]
  })[credit]
  const evidence=publishers.size>1?t(publishers.size+' 个不同来源有相关记录',publishers.size+' distinct sources on this work'):
   publishers.size===1?t('一处相关工作记录','One source on this work'):sources.length?t('可查公开记录','Public record available'):''
  const preference=short(pref.join(' · '))
  const contact=routes.map(s=>s==='web'?t('个人网站','Website'):s).join(' · ')
  return {work,contribution,evidence,preference,contact,caveat:caveat||'',reasons:[work,contribution,evidence].filter(Boolean),sources}
 }
 return {rank,describe}
})()
