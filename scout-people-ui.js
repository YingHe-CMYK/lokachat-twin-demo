function linkedinHome(q=''){
 const t=(zh,en)=>localCN?zh:en
 document.documentElement.lang=localCN?'zh-CN':'en'
 document.body.classList.add('scouting','social')
 $('header a.old').textContent=t('交易所名录 ↗','Directory ↗')
 $('header a:last-child').textContent=t('我的分身 ↗','My Twin ↗')
 $('.foot').hidden=true
 const demos=[
  [t('从产品找创始人','Start with a product'),t('想找做播客音频自动化后期处理的奥地利公司创始人。','Who founded an Austrian company for automatic podcast audio leveling and noise reduction?'),'M4 10v4 M8 6v12 M12 3v18 M16 7v10 M20 10v4'],
  [t('从职位找负责人','Look up a role'),t('找开源模型平台 Hugging Face 的 CEO 兼联合创始人。','Find the CEO and co-founder of an open-source model hub called Hugging Face.'),'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M17 11l2 2 4-5'],
  [t('找团队决策人','Map a team'),t('找出 Anthropic 现任的几位高管。','Find executives at Anthropic.'),'M3 21h18 M5 21V4h10v17 M15 9h5v12 M8 8h4 M8 12h4 M8 16h4']
 ]
 view.innerHTML=`<div class="finder"><div class="li-label"><b>in</b> LinkedIn <span>·</span> ${t('公开资料检索','Public profiles')}</div>
 <h1>${t('你想在领英上找到谁？','Who do you want to meet?')}</h1>
 <p>${t('说说你需要解决的问题。Twin 会找出合适的人，核对任职信息，再给你领英主页。','Describe the problem. Twin finds relevant LinkedIn profiles and checks their work against independent sources.')}</p>
 <form id="brief"><textarea rows="3" maxlength="10000" autocomplete="off" spellcheck="false" required aria-label="${t('找人需求','Your brief')}" placeholder="${t('比如，想找做播客音频后期处理的奥地利创业者…','I’m looking for someone who…')}"></textarea>
 <div><small>${scIcon('M6 10V7a6 6 0 0 1 12 0v3 M4 10h16v12H4z M12 15v3')}${t('用公开线索检索，不自动发信','Public search · No messages sent')}</small><button class="primary">${t('找人','Find people')} ${icon('send')}</button></div></form>
 <div id="analysis" aria-live="polite"><h2>${t('试试这些需求','Try a search')}</h2>
 <div class="trials">${demos.map(([title,text,path],i)=>`<button type="button" data-try="${i}"><div>${scIcon(path)}<b>${title}</b>${icon('right')}</div><span>${esc(text)}</span></button>`).join('')}</div>
 <p class="introNote">${t('只搜索公开索引，资料可能滞后。请勿输入机密信息。','Only public, indexed profiles are searchable. Information may lag. Leave out confidential details.')}</p></div>
 <div class="li-footer"><a href="workflow.html">${t('找人流程与实测','Workflow and benchmark')} ↗</a><a href="scout.html?mode=web">${t('查论文、邮箱或核实邀请','Research papers, email and invitations')} ↗</a></div></div>`
 const field=$('#brief textarea')
 field.value=q
 $('#brief').onsubmit=e=>{e.preventDefault();runScout(field.value.trim())}
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('#brief').requestSubmit()}}
 field.oninput=()=>{if(!scoutState.last)return;cancelWeb();scoutState.job++;scoutState.last=null;$('#analysis').innerHTML=`<small>${t('按回车重新检索。','Press Enter to check the updated request.')}</small>`}
 view.querySelectorAll('[data-try]').forEach(btn=>btn.onclick=()=>{field.value=demos[Number(btn.dataset.try)][1];$('#brief').requestSubmit()})
}
function renderLinkedIn(d){
 const box=researchRoot(false),{b,stats,ctx,log,candidates,reason}=d
 if(!box)return
 const cn=localCN||b.cn,t=(zh,en)=>cn?zh:en
 const labels={
 ok:t('推荐联系','Suggested contacts'),
 multiple:t('有多位符合条件的人','More than one person fits'),
 offline:t('暂时无法访问公开索引','Search temporarily unavailable'),
 mismatch:t('暂未确认符合条件的人','No confirmed match yet'),
 conflict:t('任职记录存在冲突','Conflicting employment records'),
 invitation:t('需要先核实这封邀请','Check the invitation first'),
 missing:t('证据还不够','More evidence needed')
 }
 const note={
 multiple:t('这个职位可能由多人担任。可补充职责或产品线来缩小范围。','This role may be shared. Add a responsibility or product line to narrow it down.'),
 offline:t('部分搜索服务没有返回结果，可稍后再试。','The public index did not respond. Please retry shortly.'),
 mismatch:t('没有找到同时满足这些条件的个人主页。试试补充具体产品名或职位。','No public profile met the conditions. Try a product name or a more precise title.'),
 conflict:t('有来源显示职位或公司状态已发生变化，请先确认。','Public sources indicate a change of role or company status. Confirm before reaching out.'),
 invitation:t('领英资料无法证明邀请权限。可以在公开资料检索中核实机构和论文，原信不会作为链接参数传递。','A LinkedIn match cannot prove who authorized an invitation. Check the institution and published work separately.'),
 missing:t('领英记录与独立来源未能充分印证，暂不建议联系。','The profile and independent evidence do not establish a strong enough match.')
 }
 const show=candidates.filter(x=>x.confirmed||reason!=='ok'&&reason!=='invitation')
 const dims=[ctx.name,ctx.org,ctx.role,ctx.region,ctx.must].filter(Boolean)
 const html=show.map((x,i)=>{
  const job=x.jobs[0]||x.headline
  const proof=x.proof
  const verified=x.confirmed
  const status=verified?t('任职有来源支持','Role corroborated'):x.conflict?t('存在冲突','Conflict'):x.supported?t('有多位人选','Shared role'):t('待核实','Unconfirmed')
  return `<article class="net-person"><div class="net-id"><span class="net-mark">${esc(x.name.split(' ').slice(0,2).map(p=>p[0]).join(''))}</span><div><h3>${esc(x.name)}</h3><small>${esc(job)}</small></div></div>
  <div class="li-evidence"><strong>${status}</strong>
  ${x.headline&&x.headline!==job?`<p>${esc(x.headline)}</p>`:''}
  ${proof?link(proof.url,proof.title):`<p>${t('未找到可核对任职的独立来源。','No independent role evidence found.')}</p>`}</div>
  <div class="net-links"><a class="li-open" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><b>in</b> ${t('查看领英主页','Open LinkedIn')} ↗</a>
  ${verified?`<button class="net-action" data-intro="${i}">${t('起草私信','Draft a note')}</button>`:''}</div><div class="li-note" id="intro${i}"></div></article>`
 }).join('')
 const limited=log.some(a=>['limited','unavailable'].includes(a.status))
 box.innerHTML=`<section class="net-done"><div class="net-heading"><h2>${labels[reason]}</h2><button onclick="resetScout()">${t('重新查找','New search')}</button></div>
 ${limited?`<div class="net-limit">${t('部分服务暂不可用，结果可能不完整。','Some services were unavailable. These results may be incomplete.')}<button onclick="document.querySelector('#brief').requestSubmit()">${t('重试','Retry')}</button></div>`:''}
 <div class="net-layout"><div class="net-list">${note[reason]?`<div class="net-empty"><p>${note[reason]}</p>${reason==='invitation'?`<button id="researchLetter">${t('核实机构和论文','Check public records')}</button>`:`<button onclick="editBrief()">${t('调整需求','Edit brief')}</button>`}</div>`:''}${html}</div>
 <aside><h3>${t('搜索条件','Search criteria')}</h3><div class="li-criteria">${[...new Set(dims.length?dims:[ctx.topic||b.domain])].map(v=>`<span>${esc(v)}</span>`).join('')}</div>
 <div class="li-stats">${[[stats.profiles,t('个领英主页','Profiles')],[stats.reviewed,t('人深入核对','Checked')],[stats.confirmed,t('人推荐','Suggested')]].map(([n,k])=>`<div><b>${n}</b>${k}</div>`).join('')}</div>
 <details class="net-log"><summary>${t('检索记录','Research log')} · ${(d.ms/1000).toFixed(1)} s</summary>
 ${log.map(x=>`<div><span>${netNames[x.lane][cn?0:1]} · ${esc(x.name)}</span><small>${esc(cn?({ok:'完成',empty:'无结果',limited:'限流',unavailable:'不可用'})[x.status]:x.status)} · ${(x.ms/1000).toFixed(1)} s</small></div>`).join('')}
 <p>${t('结果来自公开网页索引，领英可能要求登录。','Public web index only. LinkedIn may require sign-in.')}</p></details>
 </aside></div></section>`
 const research=$('#researchLetter')
 if(research)research.onclick=()=>{cancelWeb();startWeb(scoutState.last.q,++scoutState.job,false,'web')}
 box.querySelectorAll('[data-intro]').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.intro),x=show[i],dest=$('#intro'+i)
  if(dest.firstChild){dest.replaceChildren();return}
  const work=x.jobs[0]||x.headline
  dest.innerHTML=`<textarea rows="4" aria-label="${t('私信草稿','Draft')}"></textarea><div class="net-links"><small>${t('仅草稿，请在领英自行发送','Draft only · Send on LinkedIn yourself')}</small><button>${t('复制','Copy')}</button></div>`
  const field=dest.querySelector('textarea')
  field.value=cn?`${x.name} 您好，看到您在做${work}相关的工作。我正在了解${ctx.must||ctx.org||ctx.topic}，想请教您在这方面的经验。方便简单交流一下吗？`:`Hi ${x.name.split(' ')[0]}, I came across your work as ${work}. I’m looking into ${ctx.must||ctx.org||ctx.topic} and would love to hear your perspective. Would you be open to a short conversation?`
  dest.querySelector('button').onclick=async e=>{try{await navigator.clipboard.writeText(field.value);e.target.textContent=t('已复制','Copied')}catch{field.select()}}
  field.focus({preventScroll:true});dest.scrollIntoView({block:'nearest'})
 })
}
