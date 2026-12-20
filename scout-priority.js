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
 const actionStart=/^(?:(?:has |personally |co |jointly ){0,2}(?:built|developed|implemented|shipped|maintains|maintained|authored|designed|launched|created|wrote|published|deployed|ran|invested in|led (?:the )?(?:investment|development|design|implementation|launch) of|backed)\b|(?:亲自|直接|曾|共同|独立)?(?:开发了?|实现了?|设计了?|主导了?|负责开发|维护了?|创建了?|撰写了?|发布了?|投资了|领投了?|完成了?))/
 // Keep coordinated work by one person together ("built X and shipped Y").
 // A new subject starts a separate claim, even without a sentence boundary.
 function actionClauses(sentence){
  const pieces=sentence.split(/([，,]\s*(?:(?:while|whereas|and|but)\s+|而(?!且)|但(?:是)?)?|\s+(?:while|whereas|and|but)\s+|而(?!且)|但(?:是)?)/i)
  const clauses=[pieces[0]]
  for(let i=1;i<pieces.length;i+=2){
   const join=pieces[i],next=pieces[i+1]
   const predicate=norm(next).replace(/^(?:并且|并|还|又|随后|同时|也|also |later |then )/,'')
   const newActor=/while|whereas|but|而|但/i.test(join)||
    /^(?:[\p{L}\d]+ ){1,6}(?:built|developed|implemented|shipped|maintains?|maintained|authored|designed|launched|created|wrote|published|deployed|ran|invested|led|backed|was|were|is|are|owns?|handled|took)\b/iu.test(predicate)||
    /^[\u3400-\u9fffA-Za-z ]{1,16}(?:开发|实现|设计|主导|负责|维护|创建|撰写|发布|投资|领投|完成|打造|由)/.test(predicate)
   if(newActor&&!actionStart.test(predicate))clauses.push(next)
   else clauses[clauses.length-1]+=join+next
  }
  return clauses
 }
 function namedAction(x,passages,hits,needed){
  // An organization's site is first-party evidence, not evidence that the
  // person implemented the product. Require the person as the acting subject.
  const person=norm(x.name)
  if(!person)return ''
  for(const {r} of passages){
   for(const raw of [r.near,r.excerpt].filter(Boolean)){
    for(const sentence of raw.split(/(?:[.!?]\s+|[。！？;；])/).flatMap(actionClauses)){
     const text=norm(sentence),part=text.split(person)
     if(part.length!==2||part[0].trim()&&!/^(?:dr|prof|professor|engineer|developer|founder|co founder|ceo|cto)$/.test(part[0].trim()))continue
     const after=part[1].trim()
     if(!actionStart.test(after))continue
     if(/\b(?:not|never|no longer|without|instead of|unlike|planned|plans to)\b|并非|没有|未曾|未能|不含/.test(after))continue
     if(needed&&hits(after)<needed)continue
     return sentence.trim()
    }
   }
  }
  return ''
 }
 function annotate(x,brief){
  // Keep the exact decision used for a human-readable explanation after the
  // discovery text is discarded. Use the same synonyms on the *action clause*.
  const {passages}=citations(x)
  const need=brief.ctx.dimensions?.length||0
  const facetCount=s=>new Set(brief.features(s)).size
  x.verifiedAction=namedAction(x,passages,s=>brief.taskOK(s)?facetCount(s):0,need)
  x.verifiedFocus=x.capital||x.fixes?x.verifiedFocus:x.engineering?x.changes.depth:Math.max(0,...passages.map(({r})=>facetCount([r.title,r.excerpt,r.near].filter(Boolean).join(' '))))
  return x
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
  const action=x.track?.summary??x.verifiedAction??namedAction(x,passages,hits,expected)
  const kind=x.kind||x.catalog?.kind
  const historical=x.catalog?.historical||x.history
  const credit=x.track?.verified?'action':x.landscape?.verified?'landscape':x.guests?.verified?'guests':x.discussions?.verified?'discussions':x.maintenance?.verified?'maintenance':x.guides?.verified?'guides':x.answers?.verified?'answers':x.store&&x.interview?.verified?'founder':x.interview?.verified?'interview':x.builder?.verified?'builder':x.attribution?.verified||x.paperEvidence&&x.paperRecord?'paper':
   x.fixes?.verified||x.changes?.verified?'implementation':x.githubEvidence&&x.contribution?.url?'commit':x.githubEvidence?'repository':x.deal?.company&&x.deal?.proof?'deal':action?'action':
   x.leader?.verified?'leader':kind==='fund'?'fund':x.company?.verified||x.venture?.verified||historical||x.catalog&&/founder|创始人/i.test(x.occupation||x.headline)?'founder':
   kind==='x'?'account':'role'
  const direct=['discussions','maintenance','guides','answers','builder','paper','commit','action','implementation'].includes(credit)
  const project=credit==='landscape'||credit==='guests'||credit==='interview'||credit==='founder'||credit==='deal'
  const personTask=ctx.route==='leader'||ctx.handle||ctx.name&&!groups.length
  const track=direct?3:credit==='deal'||credit==='interview'?2:personTask||project?1:0
  const concrete=passages.filter(({text,r})=>text&&(!groups.length||hits(text+' '+r.title)>=expected||r===x.proof&&(direct||credit==='deal')))
  const publishers=new Set(concrete.map(p=>p.publisher))
  const work=direct||credit==='deal'?3:project||concrete.length&&credit!=='fund'?2:sources.length?1:0
  const focus=x.verifiedFocus??Math.max(0,...passages.map(({text,title})=>hits(text+' '+title)))
  const pref=unique((x.pref||[]).filter(p=>!ctx.preferences||ctx.preferences.some(q=>norm(q)===norm(p))))
  if(ctx.preferences?.includes('Personal X')&&!x.accountConflict&&x.social?.source&&link(x.social.url)&&!pref.includes('Personal X'))pref.push('Personal X')
  const routes=[x.paperContact?.email&&link(x.paperContact.source)?'Email':'',x.li&&link(x.li)?'LinkedIn':'',!x.accountConflict&&x.social?.source&&link(x.social.url)?'X':'',
   link(x.github?.url)||['commit','repository'].includes(credit)&&link(x.url)?'GitHub':'',link(x.homepage?.url)?'web':''].filter(Boolean)
  // Lexicographic order. User preferences cannot compensate for a weaker
  // task match. Contact availability is used only after team diversification.
  const key=[coverage,work,track,focus,x.paperCount||x.guests?.count||x.maintenance?.count||x.answers?.count||x.changes?.depth||0,x.answers?.exact||x.guides?.exact||0,Math.min(3,publishers.size),Number(!!x.corroborated),Number(!historical),pref.length,Math.min(3,x.changes?.count||0)]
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
   x.attribution?.proof?.title||x.contribution?.excerpt||x.githubEvidence?.title||x.builder?.proof?.excerpt||x.catalog?.summary||x.proof?.excerpt||x.proof?.title||x.org)
  const [contribution,caveat]=({
   discussions:[x.cli?t('核对了项目文档和本人的两条提交记录','Checked project documentation and two authored commits'):t('核对了本人提交的实现文件','Checked the implementation in an authored commit'),t('公开提问由项目团队处理','Public questions go to the project team')],
   landscape:[t('项目资料和访谈均有相关记录','Work and interview records agree'),t('历史经历，当前职责需另行确认','Past contribution. Confirm current responsibility.')],
   guests:[t('不同节目均提到本人及其创办的公司','Distinct shows credit the same founder and company'),t('职务以访谈时为准','Role at time of interview')],
   interview:[t('访谈记录了具体做法','Actions documented in an interview'),t('业绩为访谈自述，现职待确认','Self-reported outcomes. Current role unconfirmed.')],
   action:[t('原文写明本人做过这项工作','Named in the work description')],
   builder:[t('项目有本人署名','Credited on the project')],
   repository:[t('在相关代码库有贡献记录','Repository contributor'),t('具体功能分工待核实','Feature ownership unverified')],
   implementation:[x.engineering?t('有署名及实现文件','Authored change and implementation file'):t('本人提交了已合并的功能改动','Submitted a merged feature change'),t('署名不代表独立完成','May have had collaborators')],
   commit:[t('有本人代码贡献记录','Code contributions on record')],
   maintenance:[t('已核对仓库所有者的多条署名提交','Owner authored multiple relevant changes'),t('项目文档说明了适用范围，实际效果待测试。','See the project documentation for limitations. Performance untested.')],
   guides:[t('核对了署名教程中的代码示例','Code examples in a bylined tutorial'),t('未验证授课效果或代码运行结果','Teaching ability and execution unverified.')],
   answers:[t('问题、已采纳回答与作者编号一致','Question, accepted answer and public user ID match'),t('回答获采纳，实际项目经历待核实','Accepted answer. Project implementation unverified.')],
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
 function whyFirst(rows,ctx={}){
  const [a,b]=rows
  if(!a||!b||!usable(a)||!usable(b))return ''
  const p=assess(a,ctx),q=assess(b,ctx),i=p.key.findIndex((v,k)=>v!==q.key[k])
  // A comparative task may deliberately reorder candidates by the user's
  // outcome. Never describe a lower score as a higher one.
  if(ctx.branchSummary||i>=0&&p.key[i]<q.key[i])return ''
  const t=ctx.t||((zh,en)=>ctx.cn?zh:en)
  const reason=[
   t('覆盖更多必要条件','covers more required criteria'),
   t('有更直接的实际成果','has more direct work evidence'),
   t('个人分工更明确','has clearer individual credit'),
   t('同一份材料覆盖了更多条件','has more criteria documented in one record'),
   a.guests?t('有更多不同节目佐证','is credited by more distinct shows'):a.paperCount?t('有更多相关署名论文','has more matching publications'):a.answers?t('有更多获采纳的回答','has more matching accepted answers'):t('功能实现能在代码里直接核对','has a closer match in the code itself'),
   t('标题与需求更吻合','has a closer title match'),
   t('有更多来源直接提到这项工作','has more sources describing this specific work'),
   t('另有公开记录佐证','has additional corroboration'),
   t('有更近期的任职依据','has more recent role evidence'),
   t('更符合你的偏好「'+p.pref.join('、')+'」','matches your preference for '+p.pref.join(', ')),
   t('本次检索找到更多相关合并记录','has more relevant merged changes in this search')
  ][i]
  return reason?t('与 '+b.name+' 相比，'+a.name+' '+reason+'。','Compared with '+b.name+', '+a.name+' '+reason+'.'):
   t('前两位的匹配依据相当。'+(p.routes.length>q.routes.length?'第一位有更多公开联系渠道。':'可以先对比各自做过的项目。'),'The first two are equally supported. '+(p.routes.length>q.routes.length?'The first has more public contact options.':'Compare their projects to choose whom to ask.'))
 }
 return {rank,describe,annotate,whyFirst}
})()
