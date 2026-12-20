let netController
function cancelWeb(){netController?.abort();netController=null;scoutState.online=null}
const netNames={people:['职业经历','Professional profiles'],x:['X 公开线索','X public traces'],plan:['理解需求','Goal'],org:['机构核实','Organization'],work:['寻找候选','Discovery'],identity:['核对个人工作','Check work'],contact:['公开渠道','Contact']}
function researchRoot(append){
 let root=$('#net')
 if(!root&&$('#analysis')){
  root=document.createElement('div');root.id='net'
  if(append)$('#analysis').append(root);else $('#analysis').replaceChildren(root)
 }
 return root
}
async function startWeb(q,id,append,mode=directoryMode?'web':'people'){
 const controller=netController=new AbortController()
 const cn=localCN,t=(zh,en)=>cn?zh:en
 let portrait
 const update=(log,ctx)=>{
  if(ctx)portrait=ctx
  if(id!==scoutState.job||controller.signal.aborted)return
  const box=researchRoot(append)
  if(!box)return
  const lanes=[...new Set(log.map(x=>x.lane))]
  if(mode==='people'){
   const line=lanes.includes('contact')?t('正在核对公开联系方式','Checking public contact details'):
    lanes.includes('identity')?t('正在核对人选和相关经历','Checking names and work history'):
    lanes.some(k=>k!=='plan')?t('正在找做过类似工作的人','Finding people with relevant experience'):t('正在梳理你的需求','Understanding your goal')
   if(!box.querySelector('#stopNet'))box.innerHTML='<div class="net-progress"><div class="net-running"></div><button type="button" id="stopNet">'+t('停止','Stop')+'</button></div>'
   const status=box.querySelector('.net-running')
   if(status.textContent!==line)status.textContent=line
  }else box.innerHTML=`${portrait?overview(portrait,t):''}<div class="net-progress"><div class="net-running">${t('正在查找公开证据','Checking public sources')}</div><div class="net-lanes">${lanes.map(k=>{
   const items=log.filter(x=>x.lane===k)
   return `<span>${items.some(x=>x.status==='working')?'◌':items.some(x=>x.status==='ok')?'✓':'–'} ${netNames[k][cn?0:1]}</span>`
  }).join('')}</div><button type="button" id="stopNet">${t('停止','Stop')}</button></div>`
  $('#stopNet').onclick=()=>{cancelWeb();box.innerHTML=`<p>${t('已停止，可直接修改需求。','Stopped. Edit the brief to try again.')}</p>`}
 }
 update([])
 try{
  const suggested=mode==='people'&&typeof ScoutPurpose!=='undefined'&&typeof ScoutRecommend!=='undefined'&&
   !scoutState.ignoreProfile&&ScoutPurpose.personalize(q,ScoutRecommend.profile)
  scoutState.ignoreProfile=false
  const result=await OpenScout.create(suggested?.q||q,controller.signal,update,mode)
  if(suggested)result.suggested=suggested
  if(id!==scoutState.job||controller.signal.aborted)return
  scoutState.online=result
  renderWeb(result,append)
 }catch(e){
  if(id!==scoutState.job||controller.signal.aborted)return
  const box=researchRoot(append)
  if(box)box.innerHTML=`<div class="net-done net-problem">${t('这次检索未完成，请稍后重试。','Couldn’t finish this search. Try again shortly.')}<button onclick="document.querySelector('#brief').requestSubmit()">${t('重试','Retry')}</button></div>`
 }
}
function renderWeb(data,append){
 if(data.mode==='people')return renderPeople(data)
 const box=researchRoot(append)
 if(!box)return
 const {b,ctx,org,candidates,evidence,log,ms}=data
 const cn=b.cn,t=(zh,en)=>cn?zh:en
 const source=(url,label)=>OpenScout.valid(url)?link(url,label):''
 const brief=esc(ctx.topic||b.domain)
 const main=candidates.find(x=>x.confirmed&&!x.inMessage)
 const status=log.filter(x=>['limited','unavailable'].includes(x.status))
 const header=b.verify?t('先核实邀请，再决定是否联系','Verify the invitation before replying'):append?t('来自公开网络的线索','From the public web'):main?t('建议优先联系','People worth contacting'):t('待核实的线索','Leads to check')
 const draft=(i,label)=>`<button type="button" class="net-action" data-draft="${i}">${icon('edit')} ${label}</button>`
 const risk=b.verify||b.conflict?`<div class="net-warning">
 <h3>${t('身份和授权还没有确认','Identity and authority remain open')}</h3>
 <p>${b.conflict?t('来信中的研究方向存在差异。请先核对项目任务和相关论文，不能仅凭相似经历认定是同一人。','The research interests in the message differ. Ask what the project involves. The topics cannot establish identity.'):t('网站上出现相似的经历或化名，仍不足以确认身份。','Similar biographies or aliases cannot establish identity.')}</p>
 ${org?.alias?`<p>${esc(org.alias)} · ${t('官网摘录','Site excerpt')}<br><q>${esc(org.excerpt)}</q></p>`:''}
 <p>${esc(b.sender)} ${t('发起邀请的权限需要另行核实。请从机构官网另起会话，询问项目负责人和授权情况。','Verify the sender’s authority in a new thread through the organization’s official site. Ask for the project owner and a public reference.')}</p>
 ${org?`<div class="net-links">${source(org.url,org.title)} ${org.email?esc(org.email):''} ${draft(-1,t('起草核实邮件','Draft a check'))}</div><div id="note-org"></div>`:`<small>${t('没有找到能与原信域名核对的机构页面。','No matching organization site was established.')}</small>`}
 </div>`:''
 const profiles=candidates.map((x,i)=>{
 const label=x.medical?t('通讯作者','Corresponding author'):x.business?(x.role||t('相关负责人线索','Professional lead')):t('论文作者','Paper author')
 const title=x.inMessage?t('原信已提及 · 仅作背景','Already in the message · Background only'):x.confirmed?label:t('仅作线索，身份待核对','Lead only · Check identity')
 const explanation=x.medical?t('论文和数据库中的作者、机构、通讯标记与邮箱均能对应。','The author, affiliation, correspondence marker and published email match across records.'):
  x.business?(x.profileTitle&&x.profileTitle!==x.title?t('交叉来源','Corroboration')+' · '+x.profileTitle:t('请先核对当前职责及合作范围。','Confirm the current role and scope before reaching out.')):
  x.sameWork?t('公开资料与论文署名匹配，可从这项工作聊起。','Their public profile lists the same work. Start with a question about the study.'):
  t('从论文署名和机构信息核对研究方向。','Check the publication and affiliation against your goal.')
 const why=x.inMessage?t('这位作者的名字已出现在原信中。论文可以帮助核对研究方向，不能证明邀请方的身份。','This author already appears in the message. Their research cannot establish who sent the invitation.'):x.confirmed?explanation:t('未找到足够的独立证据把这个人和联系渠道对应起来，暂不提供直接联络建议。','I could not link this name to a contact route with enough supporting evidence.')
 return `<article class="net-person"><div class="net-id"><span class="net-mark" aria-hidden="true">${esc(x.name.split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join(''))}</span><div><h3>${esc(x.name)}</h3><small>${esc([title,x.org].filter(Boolean).join(' · '))}</small></div></div>
 <div class="net-basis">${source(x.url,x.title)}<p>${esc(why)}</p></div>
 <div class="net-links">${x.record&&x.record!==x.url?source(x.record,x.business?t('相关报道','Additional source'):'OpenAlex'):''}
 ${x.profile&&x.profile!==x.url&&x.profile!==x.record?source(x.profile,x.confirmed?t('公开资料','Public source'):t('待核对的资料','Possible source')):''}</div>
 ${x.confirmed&&!x.inMessage?`<div class="net-contact">${x.email?`<span>${esc(x.email)}</span>${draft(i,t('起草邮件','Draft email'))}`:`<span>${t('未核实到公开邮箱','No verified email')}</span>`}</div>`:''}
 <div id="note-${i}"></div></article>`
 }).join('')
 const traces=`<details class="net-log"><summary>${t('检索记录','Research log')} · ${(ms/1000).toFixed(1)} s</summary>
 <p>${brief}</p>${log.map(x=>`<div><span>${netNames[x.lane][cn?0:1]} · ${esc(x.name)}</span><small>${esc(cn?({ok:'完成',empty:'无结果',limited:'限流',unavailable:'不可用'})[x.status]:x.status)} · ${(x.ms/1000).toFixed(1)} s</small></div>`).join('')}
 <p>${t('不同索引可能引用同一篇论文。公开资料无法证明邮件由本人发送。','Indexes can reference the same work. Public information cannot authenticate a message.')}</p></details>`
 const company=!b.verify&&org&&candidates.some(x=>x.business&&x.confirmed)?`<div class="net-warning"><h3>${t('机构官网','Organization website')}</h3><p>${source(org.url,org.title)}</p>${org.email?esc(org.email):''}</div>`:''
 const extra=evidence.length?`<details class="net-extra" ${main?'':'open'}><summary>${t('更多来源','Further reading')} · ${evidence.length}</summary>${evidence.map(x=>`<div>${source(x.url,x.title)}</div>`).join('')}</details>`:''
 const empty=!profiles?`<div class="net-empty"><h3>${t('暂时没有可靠人选','No supported match yet')}</h3><p>${t('补充一个具体课题、产品或想解决的问题，我会重新查找。','Try a specific project, topic or problem to narrow the search.')}</p><button onclick="editBrief()">${t('修改需求','Refine search')}</button></div>`:''
 box.innerHTML=`<section class="net-done"><div class="net-heading"><h2>${header}</h2>${append?'':`<button onclick="resetScout()">${t('重新查找','New search')}</button>`}</div>
 ${status.length?`<div class="net-limit">${t('有些来源暂不可用，仅显示已查到的结果。','Some providers were unavailable. Showing partial results.')} <button onclick="document.querySelector('#brief').requestSubmit()">${t('重试','Retry')}</button></div>`:''}
 <div class="net-layout"><div class="net-list">${profiles}${empty}</div><aside>${risk}${company}${extra}${traces}</aside></div></section>`
 box.querySelectorAll('[data-draft]').forEach(btn=>btn.onclick=()=>draftWeb(data,Number(btn.dataset.draft)))
}
function draftWeb({b,ctx,org,candidates},i){
 const card=i===-1?org:candidates[i]
 if(!card||card.inMessage||i!==-1&&(!card.confirmed||!card.email))return
 const dest=$('#note-'+(i===-1?'org':i))
 if(dest.children.length){dest.replaceChildren();return}
 const title=ctx.topic||'the proposed project'
 const body=i===-1?(b.cn?`您好，我想核实一份关于 ${title} 的交流邀请。请问${b.sender||'发件人'}是否获贵机构授权？能否提供项目负责人、所在团队和公开项目链接？谢谢。`:`Hello, could you confirm whether ${b.sender||'the sender'} was authorized to invite participants to discuss ${title}? Could you share the lead’s name and a public project page? Thank you.`):
  b.cn?`${card.name} 您好，我看到了《${card.title}》。我正在了解 ${title}，想请教这项工作适用于哪些场景，以及是否有可以一起验证的问题。您方便做一次简短交流吗？谢谢！`:
  `Hello ${card.name}, I came across “${card.title}” while looking into ${title}. Which applications do you see as the best fit? Would you be open to a short conversation about a possible collaboration?`
 dest.innerHTML=`<textarea aria-label="Draft" rows="6" spellcheck="false"></textarea><div class="net-links"><small>${b.cn?'仅草稿，未发送':'Draft only · Nothing sent'}</small><button>${b.cn?'复制草稿':'Copy draft'}</button></div>`
 const field=dest.querySelector('textarea');field.value=body
 dest.querySelector('button').onclick=async e=>{try{await navigator.clipboard.writeText(field.value);e.target.textContent=b.cn?'已复制':'Copied'}catch{field.select()}}
 field.focus({preventScroll:true});dest.scrollIntoView({block:'nearest'})
}
