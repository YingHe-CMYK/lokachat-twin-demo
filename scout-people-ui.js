function peopleHome(q=''){
 const t=(zh,en)=>localCN?zh:en
 document.documentElement.lang=localCN?'zh-CN':'en'
 document.body.classList.add('scouting','social')
 document.title=t('LokaChat · 找到有相关经验的人','LokaChat · Find people with relevant experience')
 $('.foot').hidden=true
 view.innerHTML=`<div class="finder">
 <div class="twin-intro"><span class="twin-mark" aria-hidden="true">T</span><span><b>Your Twin · Personal AI</b><small>Your counterpart understands your goals and stays in control of every search and introduction.</small></span></div>
 <h1>${t('你的 Twin 帮你找到','Your Twin finds people who’ve')}<em>${t('真正做过这件事的人','solved this before')}</em></h1>
 <p class="home-caption">Describe the outcome you need. Your Twin decides what to look for; research agents work in the background to find and cross-check people. Your Twin explains the evidence, recommends who to contact, and prepares the next step.</p>
 <div class="twin-search-model" aria-label="How your Twin finds and learns"><div><b>5 evidence scores</b><span>Request fit · Role · Work · Sources · Contact</span></div><div><b>Learns from outcomes</b><span>Your match feedback and confirmed replies improve later recommendations and drafts.</span></div><div class="twin-agent-boundary"><b>Agents are research workers</b><span>They do not replace your Twin or contact anyone on their own.</span></div></div>
 <form id="brief"><textarea rows="2" maxlength="10000" autocomplete="off" spellcheck="false" required aria-label="${t('你想找谁，或想向谁请教','What are you trying to achieve?')}" placeholder="${t('比如，找做过交易所冷启动的人','We have sellers on our marketplace, but no buyers yet. Who’s solved this?')}"></textarea>
 <div><small>${scIcon('M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2a5 5 0 0 1 5-5h4M15 17l2.5 2.5L23 13')}${t('核对公开经历和联系方式','Checked against public sources')}</small><button class="primary">${t('帮我找人','Find people')} ${icon('send')}</button></div></form>
 <div class="people-home"></div>
 <div class="search-examples"></div>
 <div id="analysis" aria-live="polite"></div></div>`
 const field=$('#brief textarea')
 field.value=q
 const finder=field.closest('.finder')
 const refreshPeople=ScoutShowcase.mount(finder.querySelector('.people-home'))
 showTopics(finder.querySelector('.search-examples'),t)
 $('#brief').onsubmit=e=>{e.preventDefault();if(field.value.trim())runScout(field.value.trim());else field.focus()}
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('#brief').requestSubmit()}}
 field.oninput=()=>{
  if(!field.value.trim()&&finder.classList.contains('compact')){finder.classList.remove('compact');refreshPeople()}
  if(!scoutState.last||field.value.startsWith(scoutState.last.q+' · ')&&$('#analysis .net-question'))return
  cancelWeb();scoutState.job++;scoutState.last=null
  $('#analysis').replaceChildren()
 }
}
// Examples only supply a brief. They never select a person or change the ranking.
function showTopics(root,t){
 const groups=[
  [t('推荐','Featured'),[]],
  [t('创始人','Founders'),[
   [t('交易平台创始人','Marketplace founders'),t('找做过交易所冷启动、招募过第一批买家的创始人','Find marketplace founders who brought in the first buyers.')],
   [t('语音 AI 创始人','Voice AI founders'),t('找做过餐厅电话接听和自动预约产品的创始人','Find founders who built voice receptionists that book restaurant reservations.')],
   [t('开发者工具创始人','Developer tool founders'),t('找一位做开发者工具的创始人，附上公开访谈和本人的 X 账号','Find a developer tool founder with a public interview and a personal X account.')]
  ]],
  [t('投资人','Investors'),[
   [t('种子轮投资人','Seed investors'),t('我做 AI 基础设施，准备融种子轮，该先和谁聊？','We build AI infrastructure and are raising a seed round. Who should we meet?')],
   [t('企业软件投资人','Enterprise investors'),t('找亲自投过早期团队协作软件的基金合伙人，附上投资案例','Find fund partners who backed collaboration software at seed and show their investments.')],
   [t('气候科技投资人','Climate investors'),t('我们做出了空气碳捕集设备样机，种子轮融资应该先找谁？','Who funds direct air capture prototypes at seed?')]
  ]],
  [t('交易专家','Deal experts'),[
   [t('买家审核负责人','Buyer verification leads'),t('找帮交易所核验过买家资金实力的运营负责人','Find marketplace operators who verified buyers’ proof of funds.')],
   [t('并购经纪人','Acquisition brokers'),t('我想找亲自做过上百笔线上生意买卖的经纪人','Find a broker who personally closed at least 100 online business deals.')],
   [t('机构买方代表','Institutional buyers'),t('我想知道真正买过订阅应收款的机构为什么下单，谁是买方？','Who purchased subscription receivables and why?')]
  ]],
  [t('开发者','Developers'),[
   [t('开源项目作者','Open source creators'),t('找同时创建 FastAPI 和 Typer 的开发者，附上本人的 X 账号','Find the developer who created both FastAPI and Typer and include their personal X account.')],
   [t('语音识别开发者','Speech developers'),t('找维护过开源 Python 说话人分离工具、能讨论重叠语音的开发者','Find maintainers of open source Python diarization tools who can discuss overlapping speech.')],
   [t('图像处理开发者','Imaging developers'),t('找做过浏览器本地图片去背景工具的开发者，给出具体贡献','Find a developer of a client-side image background remover and show their contributions.')]
  ]],
  [t('研究者','Researchers'),[
   [t('脑机接口研究者','Brain interface researchers'),t('找研究脑机接口和语音解码的学者，给我论文和公开联系方式','Find researchers studying brain-computer interfaces and speech decoding, with papers and public contact details.')],
   [t('物理实验研究者','Physics researchers'),t('谁发表过用手机拍摄物体下落、测量重力加速度的论文？','Who published experiments measuring gravity with a smartphone camera?')],
   [t('射电成像论文作者','Radio imaging authors'),t('找在 2016 年 CVPR 上提出 CHIRP 方法的 VLBI 成像论文第一作者','Find the first author of the 2016 CVPR paper introducing CHIRP for VLBI imaging.')]
  ]]
 ]
 const symbols=[
  'M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M13.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4a4 4 0 0 1 0 7m1 4q4 1 4 6',
  'M12 21v-6C6 15 3 12 3 6c6 0 9 3 9 9Zm0-3C12 6 15 3 21 3c0 6-3 9-9 9Z',
  'M4 19h16M5 14l5-5 4 4 6-7m-6 0h6v6',
  'M3 7h17l-4-4m4 14H3l4 4M3 7l4 4m13 6-4-4',
  'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  'M2 9l10-5 10 5-10 5L2 9Zm4 2v5q6 5 12 0v-5M22 9v7'
 ]
 const examples=groups.map(([,items],i)=>items.map(([role,brief])=>({role,brief,path:symbols[i]})))
 examples[0]=[examples[1][0],examples[2][0],examples[4][0]]
 root.innerHTML=`<div class="topic-filter" role="group" aria-label="${t('按角色浏览找人示例','People search examples by role')}">${groups.map(([label],i)=>`<button type="button" data-topic="${i}">${label}</button>`).join('')}</div>
 <h2>${t('按经历找人','Find people by experience')}</h2>
 <div class="topic-cards"></div>`
 function select(n){
  root.querySelectorAll('[data-topic]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)))
  root.querySelector('.topic-cards').innerHTML=examples[n].map(({brief,role,path})=>`<button type="button" data-example><strong>${esc(brief)}</strong><span>${scIcon(path)}${esc(role)}${icon('send')}</span></button>`).join('')
 }
 select(0)
 root.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.topic!==undefined){
   select(Number(button.dataset.topic))
   button.scrollIntoView({block:'nearest',inline:'nearest'})
   return
  }
  const form=$('#brief')
  form.querySelector('textarea').value=button.querySelector('strong').textContent
  form.requestSubmit()
  if(root.closest('.compact'))window.scrollTo(0,0)
 }
}
function roleLabel(role,t){
 const cn={operations:'业务与运营负责人',organizer:'活动组织者',contributor:'技术答疑者',educator:'教程作者',creator:'发明人',developer:'开发者',maintainer:'维护者',founder:'创始人',executive:'公司高管',investor:'投资人',partner:'基金合伙人',growth:'增长负责人',product:'产品负责人',researcher:'研究者','technical lead':'技术负责人'}
 return (role||'').split(' + ').map(r=>t(cn[r]||r,r)).join(' · ')
}
function overview(ctx,t){
 const criteria=[ctx.name,ctx.org,...(ctx.companies||[]),ctx.route==='examples'?t('独立创作者','Independent creator'):ctx.proposalTerm?t('提议人','Proponent'):ctx.practitioner&&!ctx.scope?t('产品开发或负责人','Product builders'):roleLabel(ctx.role,t),ctx.distinctTeams?t('不同团队','Different teams'):'',ctx.technical?t('技术合作','Technical partnership'):'',ctx.region,...(ctx.dimensions||[]),...(ctx.requirements||[]),ctx.staff?t('有任职依据','Employment record'):'',ctx.linkedinRoutes?.length?ctx.linkedinRoutes.join(' or '):ctx.contactNeed==='email'?t('公开邮箱','Public email'):ctx.contactNeed?t('公开联系渠道','Public contact route'):'',ctx.handle?'@'+ctx.handle:ctx.requireX?'X':'',ctx.requireGitHub&&!['engineering','maintenance','discussions'].includes(ctx.route)?'GitHub':''].filter(Boolean)
 return `<div class="portrait"><div><b>${ctx.inferred?t('我建议先找','Suggested focus'):t('目标画像','Target profile')}</b><div class="traits">${[...new Set(criteria.length?criteria:[ctx.topic])].map(k=>`<span>${esc(k)}</span>`).join('')}</div></div>
 ${ctx.preferences?.length||ctx.excluded?.length?`<small>${ctx.preferences.length?t('加分项 ','Preferred ')+esc(ctx.preferences.join(' · ')):''} ${ctx.excluded.length?t('排除 ','Exclude ')+esc(ctx.excluded.join(' · ')):''}</small>`:''}
 ${ctx.inferred?`<small>${ctx.practitioner?t('先查哪些产品确实做到了，再核实谁参与了开发或负责交付。','I’ll check the product first, then look for people who built or led it.'):ctx.role==='investor'?t('融资阶段决定先找哪类投资人，再看对方关注的产品。','Prioritizing investors at this stage who focus on your product area.'):ctx.role==='developer'?t('先查相关项目的公开贡献者，再核对他们的提交记录。','Prioritizing project contributors with a public change history.'):ctx.role==='founder'&&!ctx.technical?t('先找有同类产品的团队，再查创始人的公开职责。','I’ll look for a comparable product and check who founded the team.'):ctx.role==='founder'?t('合作需要能判断技术方向的团队负责人。','Prioritizing founders with technical responsibility.'):ctx.role==='researcher'?t('从相关作品和署名记录找作者。','Looking for relevant papers and bylines.'):t('优先找在产品团队里做过相关实验的人。','Prioritizing people with hands-on growth experience.')}</small>`:''}
 <button type="button" onclick="editBrief()">${t('调整目标','Refine')}</button></div>`
}
// Show the decision in the search column, without needing to open the log.
function selectionFocus(ctx,suggested){
 const role=ctx.practitioner&&!ctx.scope?'Product builders':({investor:'Investors',operations:'Marketplace operators',founder:'Founders',researcher:'Researchers',maintainer:'Maintainers',developer:'Developers',sales:'Sales experience',growth:'Growth leads',partner:'Fund partners',product:'Product leads'})[ctx.role]||ctx.role
 const parts=ctx.profession?[ctx.profession.title,ctx.profession.region,...ctx.dimensions||[]]:
  [ctx.exchange?.need==='buyer'?'Buyers':role,ctx.org,...(ctx.companies||[]),ctx.region,...(ctx.fallbackTerms?[]:ctx.dimensions||[]),...ctx.requirements||[]]
 if(ctx.exchange?.need==='vet'&&ctx.exchange.earnings&&ctx.exchange.software)parts.push('SaaS revenue verification')
 if(ctx.leadRound)parts.push('Led a matching round')
 if(ctx.requireX&&!ctx.exchange?.requirePost)parts.push(ctx.since?'Original X post since '+ctx.since:ctx.requireDemoPost||ctx.requireOriginalPost||ctx.exchange?.requirePost?'Original X post':'Personal X account')
 if(ctx.contactNeed==='email')parts.push('Public email')
 const fields=Array.from(new Set(parts.filter(part=>part&&!/[\u3400-\u9fff]/.test(part)).map(s=>String(s).trim())))
 const prefs=ctx.preferences?.filter(s=>!/[\u3400-\u9fff]/.test(s))
 if(!fields.length&&!suggested)return ''
 const label=suggested?'From your profile':ctx.inferred||ctx.exchange?.implicit?'Suggested focus':'Matching on'
 const text=suggested?suggested.label:fields.join(' · ')
 const action=suggested?'<button type="button" data-without-profile>Ignore profile</button>':'<button type="button" onclick="editBrief()">Refine</button>'
 return `<div class="selection-focus"><div><b>${label}</b> ${esc(text)}${ctx.productNeed?'<small>Product capabilities and founding roles are checked separately.</small>':''}${prefs?.length?`<small>Preferred · ${esc(prefs.join(' · '))}</small>`:''}</div>${action}</div>`
}
// Keep the most relevant complete sentence visible on narrow cards. The
// untouched product excerpt is available in place without leaving the search.
function productExcerpt(text,ctx){
 if(text.length<=220)return text
 const groups=(ctx.searchHints||[]).map(h=>h.words||[h.label])
 for(const label of ctx.semantic?.focus||[])for(const w of label.toLowerCase().match(/[a-z0-9]{3,}/g)||[])groups.push([w,w+'s'])
 const sentences=text.split(/\s+…\s+|(?<=[.?!])\s+(?=[A-Z0-9])/)
 let best=-Infinity,pick=text
 for(const sentence of sentences){
  if(sentence.length<26)continue
  const words=' '+sentence.toLowerCase().replace(/[^\p{L}\d]+/gu,' ')+' '
  const hits=groups.filter(group=>group.some(w=>w&&words.includes(' '+w.toLowerCase()+' '))).length
  const pitch=/\b(?:check out|jobs page|we.re hiring|apply now|book a demo|sign up|join us)\b/i.test(sentence)
  const score=hits*5+Math.min(1,sentence.length/90)-(pitch?10:0)
  if(score>best){best=score;pick=sentence}
 }
 return pick.length>280?pick.slice(0,275).replace(/\s+\S*$/,'')+'…':pick
}
function renderPeople(d){
 const box=researchRoot(false),{b,stats,ctx,log,candidates,reason}=d
 if(!box)return
 const cn=localCN,t=(zh,en)=>cn?zh:en
 const labels={
 ok:t('优先了解','Best matches'),
 multiple:t('这个职位有多人担任','This role may be shared'),
 offline:t('暂时无法完成检索','Search temporarily unavailable'),
 mismatch:t('还没找到符合条件的人','No match yet'),
 conflict:t('任职记录存在冲突','Conflicting records'),
 invitation:t('先核实这封邀请','Verify the invitation'),
 missing:t('还缺少关键证据','More evidence needed'),
 clarify:d.clarify?.prompt||t('你最想先解决什么问题？','What are you trying to solve?')
 }
 const note={
 multiple:t('无法确定唯一人选。你可以补充负责的业务或产品。','Add a product or responsibility to distinguish between them.'),
 offline:t('公开索引未完整返回，请稍后重试。','The public index did not respond. Retry shortly.'),
 mismatch:ctx.semantic?.focus?.length?'No source confirmed the full request. I checked '+ctx.semantic.focus.join(' · ')+'.':ctx.productRecords?.length?t('产品符合需求，个人分工还缺少直接证据。','The product fits. The person’s role is still unclear.'):ctx.derived||ctx.projectLeads?.length||ctx.softwareLeads?.length?t('还没有资料能同时证明「'+ctx.dimensions.join('、')+'」。我保留了这些条件。','No source established all of these together — '+ctx.dimensions.join(', ')+'.'):t('目前查到的公开资料不足以确认人选，我保留了原条件。','No public record met all your requirements. Your criteria are unchanged.'),
 conflict:t('来源显示职位或公司状态可能已变化，暂不建议联系。','The role or company status may have changed.'),
 invitation:t('任职信息不能证明邀请已获授权。可以继续核对机构和研究记录。','A job title cannot confirm authorization. Check the institution and published work.'),
 missing:t('以下线索尚未通过交叉核对，暂不推荐联系。','The leads below have not been corroborated.')
 }
 if(!stats.confirmed&&['mismatch','offline','missing'].includes(reason)){
  const inv=ctx.investment
  if(ctx.incompletePair)note[reason]=t('还没分别核实这两类经历，暂时不能判断该先联系谁。','I could not verify a distinct person for each of the two roles, so I cannot recommend whom to approach first.')+' '+ctx.compareParts.join(' / ')
  else if(ctx.requireDemoPost||ctx.requireOriginalPost)note[reason]=t('还没有核对到本人发布且符合要求的原帖。已找到的账号只作为线索。','I could not verify the requested work in an original post by the creator. Accounts remain leads only.')
  else if(ctx.since)note[reason]=t('没有核对到本人在 '+ctx.since+' 之后发布的相关原帖。仅有 X 主页不足以确认近期活动。','No relevant post from a confirmed account since '+ctx.since+'. A profile alone cannot establish recent activity.')
  else if(candidates.some(x=>x.contactMissing==='linkedin'))note[reason]='The work matches, but I couldn’t confirm a '+(ctx.linkedinRoutes?.join(' or ')||'LinkedIn')+' contact for this person.'
  else if(candidates.some(x=>x.contactMissing))note[reason]=ctx.contactNeed==='email'?t('找到相关工作，还没有核对到本人的公开邮箱。','Relevant work found. A published email for this person is still missing.'):t('找到相关工作，还没有核对到公开联系渠道。下面只列线索。','Relevant work found, but no public contact route was corroborated. See leads below.')
  else if(ctx.scope)note[reason]=t('没有核实到同一人同时符合「'+ctx.requirements.join('、')+'」。我保留了全部要求。','No person was verified against all of these requirements together: '+ctx.requirements.join(', ')+'.')
  else if(ctx.unresolvedTopics?.length)note[reason]=t('没能确认「'+ctx.unresolvedTopics.join('、')+'」对应的学术术语。可以补充英文关键词，我会保留其他条件。','Could not resolve the technical terms. Add an English keyword to refine the search.')
  else if(ctx.dealLeads?.length)note[reason]=ctx.dealLeads.some(v=>v.missingRevenue)?t('找到了融资报道，但无法确认投资时的收入情况。','I found funding reports, but could not verify revenue at the time of investment.'):t('找到了相关融资报道，还没同时核实本人职责和联系入口。','I found relevant deals, but could not verify both personal responsibility and a contact route.')
  else if(inv?.unresolved)note[reason]=t('只识别出了融资阶段。你的产品做什么？','Only the funding stage is clear. What does your product do?')
  else if(inv?.stage&&inv.sectors?.length)note[reason]=t('暂时没有资料能把「'+ctx.dimensions.join('、')+'」和当前负责投资的本人同时对上。只投过相同轮次，还不足以推荐。','No current investor profile was corroborated for '+ctx.dimensions.join(' and ')+'. Stage alone is insufficient.')
  else if(ctx.practitioner&&!ctx.semantic?.focus?.length&&ctx.dimensions?.length>1)note[reason]=t('需要确认同一个产品满足「'+ctx.dimensions.join('、')+'」，还要找到本人参与的记录。目前没有查全。','I could not verify both personal involvement and all of these capabilities in one product: '+ctx.dimensions.join(', ')+'.')
 }
 const market=ctx.exchange
 if(market&&reason==='offline'){
  const pending=market.requirePost?t('本人发布的相关 X 原帖','a relevant original X post'):market.proof==='price'?t('亲自决定底价的记录','who personally set the reserve price'):
   market.proof==='metric'?t('个人业绩变化与前后数字','the person’s measurable results'):
   market.proof==='ads'?t('用广告账户原始数据核对收入的经历','firsthand checks of ad revenue'):
   market.need==='deals'?t('本人经手的交易笔数','the individual deal count'):
   market.handsOn?t('谁亲自做过这件事','who personally did this work'):t('人选的相关经历','the relevant experience')
  note.offline=t('公开检索暂时受限，未能查完'+pending+'。你的要求已保留，稍后可以直接重试。','Public search is limited. I could not verify '+pending+'. Your original request is saved in this tab for retry.')
 }
 if(market&&reason==='ok')labels.ok=market.requested?.length?market.requested.join(cn?'、':' · '):t('先看','Start with ')+ScoutExchange.markets[market.market].label[cn?0:1]
 if(market&&reason==='mismatch')note.mismatch=t('还没找到同时符合这些条件的公开记录。','No one met the requested role, market and channel checks.')
 if(market&&reason==='mismatch'){
  if(market.requested?.length>1)note.mismatch=t('未找到能同时证明同一个人做过「'+market.requested.join('」和「')+'」的资料。','No single person has evidence for all of these tasks: '+market.requested.join(', ')+'.')
  if(market.requirePost)note.mismatch=t('没有核实到符合要求的本人 X 原帖。','No matching original X post was verified.')
  if(market.need==='buyer')note.mismatch=t('本轮未能同时核实买入记录和买方身份。','Unable to verify both the purchase and the buyer’s identity.')
  if(market.handsOn)note.mismatch=t('能查到平台的做法，还没有足够证据证明谁亲自执行过这一步。','I could not verify who personally carried out this step.')
  if(market.need==='deals')note.mismatch=t('没有查到能同时核实个人经手笔数和任职的材料。平台或团队的累计成交量没有计入。','No individual record met the deal and affiliation checks. Platform and team totals are excluded.')
  if(market.proof==='metric')note.mismatch=t('你要核实的是个人带来的业绩变化。还无法同时核对同一口径的数字、时间和负责人的实际贡献。','I could not verify comparable figures, the time period and the person responsible for this result.')
  if(market.proof==='duration')note.mismatch=t('你关心的是如何缩短交割时间。现有资料无法同时核对起止环节、前后用时和负责人。仅有成交笔数还不够。','The time to close needs comparable periods, consistent milestones and a named operator. Transaction counts alone do not establish that.')
  if(market.proof==='billing')note.mismatch=t('尚未核实本人讲过怎样接入支付系统核对收入。','I could not verify a first-hand account of checking billing records.')
  if(market.proof==='current')note.mismatch=t('你需要现在能接单的买方。我暂时无法核对仍有效的采购意向和可用额度，所以没有把历史买家列为推荐。','I cannot verify a current purchase mandate and available capacity. Past buyers were excluded.')
  if(market.proof==='conversion')note.mismatch=t('你要核实从询盘到交割的转化率。现有资料无法核对同一时段、同一批询盘的总数、交割数和负责人，所以暂不推荐。','I cannot verify the inquiries, closings and attributed operator for the same cohort and time period. No one was recommended.')
  if(market.proof==='price')note.mismatch=t('参与平台运营不能证明是谁定的底价。还缺能把那次定价决定归到本人的记录。','I could not identify who actually set the reserve price for that auction.')
  if(market.proof==='ads')note.mismatch=t('还没核实到本人讲过怎样用广告账户原始记录复核进账的资料。','I could not verify an operator’s account of checking revenue against ad platform records.')
  if(d.missingRoutes?.length)note.mismatch=t('有相关经历，但还没核实你要求的联系渠道。','The work matches, but the requested contact channel is unverified.')
 }
 if(!stats.confirmed&&['missing','mismatch'].includes(reason)){
  if(ctx.salesTargets)note[reason]='I couldn’t verify who personally sold to '+ctx.salesTargets.join(' and ')+'. A company’s customer list alone doesn’t identify the person who closed the sale.'
  if(ctx.profession)note[reason]='I couldn’t confirm the current role and location for the same person.'
  if(ctx.leadRound)note[reason]='I couldn’t verify who personally led a matching round. A fund’s investment focus alone doesn’t establish that.'
  if(ctx.pair)note[reason]='I couldn’t tie the same change in both projects to one maintainer using two merged pull requests.'
  if(ctx.pairNote)note[reason]=ctx.pairNote
  if(market?.requirePost&&market.since)note[reason]='I couldn’t verify a relevant original X post by this founder since '+market.since+'. Older interviews do not qualify.'
  const author=candidates.find(x=>x.attribution?.verified&&x.missing?.includes('X')&&x.productOk&&x.outcomeOk)
  if(ctx.requireX&&author)note[reason]=author.name+' is credited on the paper. I couldn’t verify a personal X account.'
 }
 if(reason==='offline'&&ctx.profession)note[reason]='The profile search is temporarily unavailable. Your role and location are saved for this retry.'
 if(reason==='offline'&&market?.requirePost&&market.since)note[reason]='I couldn’t check recent X posts. No post since '+market.since+' has been verified.'
 if(!stats.confirmed&&candidates.some(x=>x.profileOnly))labels[reason]=ctx.similarCount?'Founders to consider':'Profiles to check'
 const header=`<div class="net-heading"><h2>${esc(labels[reason])}${reason==='ok'?`<small>${t('按任务匹配度排序','Ranked by relevance')} · ${stats.confirmed} ${t('人',stats.confirmed===1?'person':'people')}</small>`:''}</h2><button onclick="resetScout()">${t('重新查找','New search')}</button></div>`
 if(reason==='clarify'){
  box.innerHTML=`<section class="net-done net-question">${header}<div class="net-links">${(d.clarify?.choices||[]).map(k=>`<button type="button" data-choice>${esc(k)}</button>`).join('')}</div><small>${d.clarify?.choices?.length?t('点一下就能继续，也可以直接改上面的内容。','Pick one to search, or edit your request above.'):t('在上方补充这条线索就好。','Just add this detail above.')}</small></section>`
  if(!d.clarify?.choices?.length){
   const field=$('#brief textarea')
   if(!field.value.includes(' · '))field.value=field.value.trim()+' · '
   field.focus({preventScroll:true})
  }
  box.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>{
   const field=$('#brief textarea')
   const goal=field.value.trim().replace(/\s*·$/,'')
   if(!goal){field.focus();return}
   field.value=goal+' · '+btn.textContent
   $('#brief').requestSubmit()
  })
  return
 }
 if(reason==='invitation'){
  box.innerHTML=`<section class="net-done">${header}<div class="net-empty"><p>${note.invitation}</p><button id="researchLetter">${t('核实机构和论文','Check the public record')}</button></div></section>`
  $('#researchLetter').onclick=()=>{cancelWeb();startWeb(scoutState.last.q,++scoutState.job,false,'web')}
  return
 }
 const confirmed=candidates.filter(x=>x.confirmed)
 if(typeof ScoutLearning!=='undefined')confirmed.sort((a,b)=>{
  const pref=x=>ScoutLearning.preferenceAdjustment([...(x.relevant?.length?x.relevant:[roleLabel(ctx.role,t),ctx.org].filter(Boolean)),...(x.pref||[]),...(x.operator?.fit?[x.operator.fit]:[])])
  return pref(b)-pref(a)
 })
 const profiles=candidates.filter(x=>x.profileOnly&&!x.confirmed)
 const rest=candidates.filter(x=>reason==='multiple'||(!x.profileOnly&&!x.confirmed&&!x.supported&&
  !(ctx.derived&&x.venture&&!x.venture.verified)&&(!ctx.capability||
   ScoutAppProducts.covers(ctx.capability,x.catalog?.summary||x.proof?.excerpt||x.proof?.near||''))))
 // The proceedings confirm byline order. Indexer affiliation labels can
 // identify a geographic subsidiary that is absent from the original work.
 const work=x=>x.attribution?.verified&&x.via==='paper'?x.occupation.split(' - ')[0]:x.kind==='x'&&x.demoPost?x.demoPost.title:x.occupation||x.headline||x.org
 const postPreview=x=>{
  const text=x.demoPost.excerpt.replace(/https?:\/\/\S+|#[\p{L}\p{N}_]+/gu,'').replace(/\s+/g,' ').trim()
  const first=text.split(/(?<=[。？！]|[.?!]\s)/)[0].trim()
  return first.length>145?first.slice(0,142).trimEnd()+'…':first
 }
 function dealSummary(x){
  const {company,phase,product,date}=x.financing
  const stage=({'seed':'种子轮','pre-seed':'种子前轮','series a':'A 轮','series b':'B 轮'})[phase.toLowerCase()]||phase
  const related=/钠离子|sodium[- ]ion/i.test(ctx.core)&&!/钠离子|sodium[- ]ion/i.test(product)
  return t(date.slice(0,4)+' 年，负责 '+x.org+' 对 '+company+' 的'+stage+'投资。', 'Led '+x.org+'’s '+phase+' investment in '+company+' in '+date.slice(0,4)+'.')+
    (related?t('有电池领域经验，未证实投过钠离子项目。',' Battery experience documented. Sodium-ion deal unverified.'):'')
 }
 const gap=x=>x.linkedinConflict?'Conflicting LinkedIn profiles':x.contactMissing==='linkedin'?(ctx.linkedinRoutes?.join(' or ')||'LinkedIn')+' contact unconfirmed':x.contactMissing==='email'?t('未核实公开邮箱','No verified public email'):x.contactMissing?t('未核实公开联系渠道','Contact channel unconfirmed'):x.capital?.missing?x.capital.missing:x.siteMissing?t('已有 X 线索，尚未从本人网站核实','X reference found, but personal site confirmation is missing'):x.leader&&!x.leader.verified?t('机构官网尚未确认这项任职','Official reference missing'):x.venture&&!x.venture.verified?t('项目与创始人同列，缺少独立身份依据','Founder on record, second reference missing'):x.stageMissing?t('只有基金阶段或早期投资线索，待核实本人种子轮职责','Individual seed remit unconfirmed'):x.responsibilityMissing?t('产品方向相符，待核实个人技术职责','Technical responsibilities unconfirmed'):!x.outcomeOk?t('未核实个人实绩','Personal contribution unclear'):x.conflict?t('任职记录冲突','Conflicting roles'):x.missing?.length?t('待核实 ','Check ')+x.missing.join(' · '):!x.corroborated?t('缺少独立任职证据','Role not corroborated'):t('暂未确认具体职责','Remit unclear')
 const strengths=x=>x.relevant?.length?x.relevant.join(' · '):x.occupation
 function angle(x){
  if(ctx.productNeed?.ask)return ctx.productNeed.ask
  if(x.track?.ask)return x.track.ask
  if(x.operator)return x.operator.ask
  const lane=x.branchEvidence&&ctx.branchPlan?.branches?.[x.branchEvidence.index]
  if(lane?.kind==='measurement')return t('称重后，厨房会根据哪些数据调整第二天的备餐量？','Which measurements change how much the kitchen prepares the next day?')
  if(lane?.kind==='resale'||ctx.pickupPlan)return t('你们怎么决定打烊前放出多少份剩餐，又如何避免顾客到店扑空？','How do you decide how much surplus to list before closing and make sure every reservation can be picked up?')
  if(x.practice)return t('可以用一段真实录音现场演示吗？我们需要先准备哪些模型和权限？','Could you walk us through an actual recording? Which models and permissions should we prepare?')
  if(x.financing)return t('当时评估 '+x.financing.company+'，哪项验证最影响你的决定？','Which signal mattered most when you evaluated '+x.financing.company+'?')
  if(x.workFirst)return t('你在 '+x.org+' 做这项工作时，最先验证的假设是什么？','What was the first assumption you tested at '+x.org+'?')
  if(x.assistive)return t('用户拍照后，怎样才能尽快听到有用的场景描述？','How do you help a user hear a useful description immediately after taking a photo?')
  if(x.methods)return t('按这篇论文的方法复现实验，哪些误差来源最值得先排查？','When replicating this method, which sources of error should I check first?')
  if(x.paperEvidence)return t('如果把论文中的方法用在新的场景里，您最建议先验证哪项假设？','Which assumption should we test before applying the method to a new setting?')
  if(x.discussions)return t('你在实现这部分时遇到了哪些边界情况？有哪些测试能复现问题？','Which edge cases did you encounter in this implementation? Which tests reproduce the issue?')
  if(x.landscape)return x.landscape.mode==='creator'?t('你们是怎么决定作品里保留哪些细节的？','How did you decide what to keep in the finished work?'):x.landscape.mode==='launch'?t('试点时，第一个合作网点是怎么跑通的？','How did you get the first partner outlet working during the pilot?'):t('从样品到门店上架，最先要解决的是什么？','What was the first hurdle between a sample and a store shelf?')
  if(x.guests)return t('你们当时怎么判断第一批客户的需求，做过哪些验证？','How did you identify and test the needs of your first customers?')
  if(x.maintenance&&ctx.speech)return t('两个人同时说话时，字幕经常分错人。你会怎样判断问题出在分段还是说话人归属？','When two people talk over each other, how would you distinguish segmentation errors from speaker attribution errors?')
  if(x.maintenance)return t('项目文档提到的这个场景，在实际使用中有哪些限制？','What limitations should I expect in the scenario mentioned in the documentation?')
  if(x.guides)return t('如果带新人做一次练习，你会先演示教程中的哪一步？','Which example from your tutorial would you show a beginner first?')
  if(x.answers)return t('如果换到我们的使用场景，采用这个方案前最需要检查什么？','What would you check before using this solution in a different environment?')
  if(x.fixes)return t('你是怎么复现原来的故障，并确认修改后不会再发生的？','How did you reproduce the original failure and test for regressions?')
  if(x.capital)return t('你们现在会考虑'+x.capital.phase+'的项目吗？最想先看到哪些数据？','Does your fund consider '+ctx.investment.stage+' companies today? Which signals carry the most weight?')
  if(x.changes&&!x.engineering)return ctx.dimensionKeys.includes('prompt caching')?t('哪些请求适合缓存，怎么确认节省的费用超过写入成本？','Which requests are worth caching, and how did you check that the savings exceeded write costs?'):t('你们在实现 '+ctx.dimensionKeys.join(' · ')+' 时，遇到的第一个边界情况是什么？','What was the first edge case you hit when implementing '+ctx.dimensionKeys.join(' · ')+'?')
  if(ctx.dimensionKeys?.includes('surplus food'))return t('门店如何设置折扣和自取时段，才能在打烊前卖掉余量？','How do shops time discounts and pickups to sell surplus before closing?')
  if(x.interview&&!x.store){
   if(ctx.dimensionKeys.includes('paywall conversion'))return t('你们怎样区分试用流程和定价对付费转化的影响？','How did you separate the impact of onboarding from pricing on paid conversion?')
   if(ctx.dimensionKeys.includes('retention'))return t('当时哪类用户最容易流失？你们怎样验证改动真的有效？','Which users were most likely to leave, and how did you test the change?')
   return t('最初用什么信号判断这条获客渠道值得继续投入？','What was the first sign this acquisition channel was worth pursuing?')
  }
  const sample=x.proof?.excerpt||''
  if(x.contribution&&!x.engineering)return t('你在 '+x.org+' 做这项改动时，哪种使用场景最容易出错？','What was the hardest use case to get right in this change to '+x.org+'?')
  if(ctx.route==='creator')return t('在开发这个项目时，你是怎样验证核心功能在真实环境下可靠的？','How did you test that this feature worked reliably in real use?')
  if(ctx.dimensionKeys?.includes('booking link'))return t('客户打开链接到确认预约之间，如何避免同一个时段被重复预订？','How do you prevent double booking between opening a link and confirming a time?')
  if(ctx.dimensionKeys?.includes('music recognition'))return t('环境嘈杂、只能采集几秒声音时，你们最初怎么判断识别结果可靠？','How did you first test recognition with a few seconds of noisy audio?')
  if(ctx.dimensionKeys?.includes('flight delay'))return t('从收到旅客申请到航司同意赔偿，最常缺的是哪份证据？','What evidence is most often missing between a passenger’s claim and an airline’s approval?')
  if(x.examples)return t('你怎样把布局规则拆成读者可以亲自尝试的步骤？','How do you turn a layout rule into a hands-on demonstration?')
  if(x.engineering&&ctx.route==='maintainer')return t('你在 '+x.org+' 做这次改动时，怎么验证它解决了实际问题？','How did you verify that your change to '+x.org+' solved the original problem?')
  if(x.engineering)return ctx.module==='dialog'?t('打开弹窗后如何让焦点留在里面，关闭后又准确回到触发按钮？','How do you keep keyboard focus inside a dialog and restore it on close?'):ctx.module==='image'?t('如何在用户电脑上处理截图，同时保证原图不离开浏览器？','How would you process screenshots without the image leaving the browser?'):t('怎样把一次前端报错定位到用户操作回放中的准确时间？','How do you map a frontend error to the exact point in a replay?')
  if(x.company?.question)return t(...x.company.question)
  if(ctx.dimensionKeys?.includes('line items'))return t('遇到一张跨页、带折扣的发票，系统怎样把每行金额和原文对应起来？','How do you match each item to its source on a multi-page invoice with discounts?')
  if(ctx.dimensionKeys?.includes('console logs'))return t('客户录屏后，研发能否直接看到出错那一秒的请求和控制台日志？','Can a developer see the request and console output at the exact moment of failure?')
  if(ctx.dimensionKeys?.includes('visual impairment'))return t('接通后，志愿者能看到哪些画面？用户如何随时退出？','What can the volunteer see, and how can the user end the call?')
  if(x.deal?.question)return t(...x.deal.question)
  if(x.kind==='x')return ''
  if(x.proposal)return t('当时为什么想到用这种方式组织讨论？','What made you propose organizing discussions this way?')
  if(x.origin)return t('当时这项发明解决的第一个实际问题是什么？','Which practical problem did this invention solve first?')
  if(x.handbook&&ctx.dimensionKeys?.includes('paid preview'))return t('怎样决定免费试读在哪里结束，才能让读者愿意继续订阅？','How do you decide where the free preview should end to encourage subscriptions?')
  if(x.handbook)return t('在把这套流程交给第一批用户时，你们遇到的最大障碍是什么？','What was the biggest obstacle when real users first tried this workflow?')
  if(x.builder&&ctx.dimensions.length===1)return t('最初开发 '+ctx.dimensions[0]+' 时，你为什么选择现在的设计？','What informed your original design for '+ctx.dimensions[0]+'?')
  if(x.builder)return t('从 '+ctx.dimensions.join(' 到 ')+'，哪条设计原则最值得沿用？','Which design principle carried over between '+ctx.dimensions.join(' and ')+'?')
  if(x.history)return t('在 '+x.org+' 从最初设想到实际运营的过程中，哪一步最难验证？','Which assumption was hardest to validate when starting '+x.org+'?')
  if(x.leader)return t('贵机构评估新的合作提案时，最希望先看到哪些信息？','What would your team want to see first in a partnership proposal?')
  if(x.attribution)return t('如果把这项成果用在另一个场景，最应该先验证哪个假设？','Which assumption would you test before adapting this work to a new setting?')
  if(/推理部署|model inference/.test(ctx.dimensions.join(' '))){
   if(/\bceo\b/i.test(x.occupation))return t('如果共同试点一款实时产品，用哪些指标判断上线后值得扩大部署？','Which pilot milestones would justify rolling a real-time product out at scale?')
   if(/serverless|cold start|autoscal/i.test(sample))return t('能否用我们的突发流量验证冷启动延迟和扩缩容成本？','Could we benchmark cold starts and autoscaling costs with our burst traffic?')
   if(/fine[- ]?tun|custom model/i.test(sample))return t('不同微调版本共用一套部署时，怎样隔离资源并保证响应时间？','How could we isolate fine-tuned variants without sacrificing latency?')
   return t('能否一起测同一批请求在不同 GPU 上的首字延迟和每千字成本？','Could we benchmark time to first token and cost per 1,000 tokens on the same traffic across GPUs?')
  }
  if(/播客|podcast/i.test(ctx.dimensions.join(' '))){
   if(/noise|denois/.test(sample))return t('能否用同一段远程访谈对比降噪效果和人声损失？','Could we compare noise removal and voice fidelity on one remote interview?')
   return t('能否用一段多嘉宾对谈，验证剪掉口头禅后各音轨是否仍然同步？','Could we test whether tracks stay in sync after removing filler words from a panel recording?')
  }
  if(x.kind==='fund')return t('这个阶段，哪些产品信号会让你愿意继续尽调？','What product signals would make you take a second look at this stage?')
  if(x.kind==='github')return t('第一次接入 '+x.proof.title.split(' · ')[0]+'，哪一步最容易踩坑？','What would you check first when integrating '+x.proof.title.split(' · ')[0]+'?')
  if(x.kind==='paper')return t('如果要复现这项研究，最应先核对哪个实验条件？','Which experimental condition should I check first when reproducing this work?')
  if(ctx.technical&&/模型网关|LLM gateway/i.test(ctx.dimensions.join(' '))){
   if(/evals|evaluation|production traffic/i.test(sample))return t('如何用真实流量验证路由策略，避免离线评测和线上效果脱节？','How do you validate routing on live traffic against offline evaluations?')
   if(/market|price|cost/i.test(sample))return t('模型价格和延迟实时变化时，怎样取舍成本与响应质量？','How do you balance quality and cost when model prices and latency change?')
   return t('如果先接一个业务场景，怎样确定路由策略和失败回退规则？','How would you test routing and fallback on a single use case?')
  }
  if(ctx.business&&(x.catalog||x.venture)){
   const subject=ctx.dimensions.join(cn?'、':' and ')
   if(/智能购物车|smart carts/i.test(subject))return t('商品被放回货架或有遮挡时，你们如何减少误计费？','How do you prevent incorrect charges when a shopper removes an item or blocks a camera?')
   if(/去除背景|background removal/i.test(subject))return t('如何在批量去背时保住透明材质和商品边缘的细节？','How do you preserve transparent materials and fine edges during batch background removal?')
   if(/商户线上收款|online merchant payments/i.test(subject))return t('商家接入收款后，哪一步最容易导致买家付款失败？','After merchant integration, where do customers most often run into payment failures?')
   if(/无人机|drones/i.test(subject))return t('从试飞到持续配送，你们用什么指标判断这条航线值得保留？','From pilot to regular deliveries, what determined whether a route was worth keeping?')
   if(/hospitals?|health systems?|医院|医疗集团/i.test(subject)&&/voice|语音/i.test(subject))return /translat|interpret/i.test(sample)?'How did you test clinical accuracy across languages before a hospital pilot?':'Which hospital workflow did you test first, and how did you check for errors?'
   if(/phone|电话|voice|语音/i.test(subject))return /order/i.test(sample)?t('顾客临时改菜或加了忌口要求时，怎么保证厨房收到的是最终订单？','How do you handle substitutions or allergies without sending a stale order to the kitchen?'):/book|reservation/i.test(sample)?t('预约发生临时变更时，怎么让系统决定何时转人工？','How do you decide when to hand a booking change to a person?'):t('高峰期电话里出现噪音或打断时，怎么判断对方的真实需求？','How do you capture intent on a busy line with interruptions and background noise?')
   if(/review|审查/.test(subject))return t('哪些条款可以自动审，哪些还要交给律师判断？','Which clauses can be reviewed automatically, and when should a lawyer step in?')
   if(/退换货|returns/.test(subject))return t('怎么在加快退款和识别异常退货之间做取舍？','How do you speed up refunds while catching unusual returns?')
   if(/转写|transcription|摘要|summaries/.test(subject))return t('多人同时讲话时，怎么验证摘要里的结论和负责人都记对了？','How do you check that a summary attributes decisions correctly when people speak over each other?')
   return t('在 '+x.org+' 做'+subject+'时，最先替客户省下时间的是哪一步？','Which part of '+subject+' first saved your customers time at '+x.org+'?')
  }
  return ''
 }
 const describe=x=>x.operator?{contribution:x.operator.topic}:typeof ScoutPriority==='undefined'?{}:ScoutPriority.describe(x,{...ctx,t})
 const [first,second]=confirmed
 const difference=ctx.module==='dialog'&&first?.engineering&&second?.engineering&&first.changes.depth>second.changes.depth?
  first.engineering.features.filter(k=>!second.engineering.features.includes(k)).map(k=>({loop:t('约束焦点范围','focus containment'),return:t('恢复焦点','return focus'),escape:t('Esc 操作','Escape handling'),tab:t('Tab 操作','Tab handling')})[k]).filter(Boolean):[]
 const tied=ctx.module==='dialog'&&first?.engineering&&second?.engineering&&first.changes.depth===second.changes.depth
 const marketSummary=()=>{
  if(market.need&&!first.operator.priority)return t('查到了运营记录，但还没核实谁负责你关心的环节。','I found operators, but could not verify who owned the step you asked about.')
  if(!market.need&&first.operator.counterparty)return t('先找 '+first.name+'，他做过订阅回款交易。再问买方 '+first.operator.counterparty.name+'，当时为什么愿意出价。','Start with '+first.name+' for how institutions bid on subscription payments. Ask a buyer when they walked away.')
  if(market.need==='deals')return first.operator.record.direct?t('先找 '+first.name+'。公开资料把成交记录归到了本人，团队的总业绩另算。','Start with '+first.name+'. A published account credits this broker with completed transactions.'):t('查到了参与交易的记录，单独主导的笔数还需确认。','Participation is documented. Sole responsibility remains unverified.')
  if(first.operator.hit?.billing)return t('先从收款记录入手，再对照订单、退款和成本。','Start with payments, then reconcile orders, refunds and costs.')
  if(first.operator.hit?.ad)return t('先看第三方平台核过的收入，再看卖家申报值。','Compare provider-verified income with the seller’s claims.')
  if(market.capital&&market.need==='funds')return t('优先看接洽前如何验资，排除只判断购买意愿的经验。','I looked for evidence of funds checks before an introduction.')
  return t('建议先找 '+first.name+'，聊聊「'+first.operator.topic+'」。','Start with '+first.name+' to discuss '+first.operator.topic.toLowerCase()+'.')
 }
 const ranking=market&&first?marketSummary():ctx.branchSummary?'':first?.answers&&second?.answers?(first.answers.count>second.answers.count?t(first.name+' 有更多符合条件的获采纳回答，建议先请教这位作者。',first.name+' has more matching accepted answers. Start with this author.'):t('两人的采纳记录数量相同，先看哪条问题更接近你的场景。','Both have the same number of matching answers. Compare the original problems.')):first?.kind==='paper'&&second?.kind==='paper'?
  (first.paperCount>second.paperCount?t('建议先请教 '+first.name+'。在本次核对的论文中，这位作者有 '+first.paperCount+' 篇符合全部主题，另一位有 '+second.paperCount+' 篇。','Start with '+first.name+'. We verified '+first.paperCount+' matching publications compared with '+second.paperCount+' for the next author.'):first.paperContact&&!second.paperContact?t('建议先联系 '+first.name+'。两人的论文都符合主题，前者还核对到了公开通讯邮箱。','Both published on the topic. Start with '+first.name+', who has a corroborated correspondence address.'):
  t('两人的论文都与主题相关。可以对比论文题目和发表时的机构，署名本身无法说明个人贡献大小。','Both published on this topic. Compare their papers and affiliations. Authorship alone does not establish individual contribution.')):
  tied?t('两位的公开提交都覆盖了'+first.engineering.detail+'，目前证据不足以区分谁更适合授课。','The code evidence is equally strong for both. It does not distinguish teaching ability.'):difference.length?t('建议先找 '+first.name+'。两位都有弹窗键盘交互的代码，和 '+second.name+' 相比，前者这次提交中还可以看到'+difference.join('、')+'的处理。','Start with '+first.name+'. Both have worked on keyboard interaction. Compared with '+second.name+', the first change also demonstrates '+difference.join(' and ')+'.'):typeof ScoutPriority!=='undefined'&&ScoutPriority.whyFirst?.(confirmed,{...ctx,t})
 // A broad request gets a starting point plus direct links to the right people.
 // Jump within this result set. No additional brief or search is necessary.
 const alternatives=[]
 if(market?.market==='cash'&&!market.need&&!market.type&&first?.operator.counterparty){
  for(const [key,topic] of [['buyers',t('找第一批买家','First buyers')],['vet',t('核实卖家收入','Checking sales')],['auction',t('设计竞拍','Auction design')]]){
   const i=confirmed.findIndex((x,i)=>i>0&&x.operator.work?.includes(key)&&!alternatives.some(a=>a.i===i))
   if(i>0)alternatives.push({i,topic})
  }
 }
 const shortcuts=alternatives.length?`<div class="exchange-links">${alternatives.map(({i,topic})=>`<a href="#match-${i}">${topic} · <b>${esc(confirmed[i].name)}</b> ↘</a>`).join('')} </div>`:''
 const comparison=confirmed.length>1?`<details class="fit-compare"><summary>${t('比较这 '+confirmed.length+' 位人选','Compare '+confirmed.length+' matches')}</summary>
  <div class="compare-grid heading"><b>${t('人选与职责','Person and role')}</b><b>${t('相关工作','Relevant work')}</b><b>${t('公开渠道','Public links')}</b></div>
  ${confirmed.map((x,i)=>{
   const info=describe(x)
   const text=x.operator?x.operator.why:x.paperEvidence?x.proof.title:x.company?(x.company.original||x.company.product||x.proof?.excerpt||angle(x)):x.deal?.company||x.proof?.excerpt||x.proof?.title||''
   const sample=text.length>158?text.slice(0,155).replace(/\s+\S*$/,'')+'…':text
   const routes=[x.paperContact||x.operator?.email?t('邮箱','Email'):'',x.li?'LinkedIn':'',x.social?'X':'',x.operator?.personalPage?t('业务主页','Profile'):x.operator?.team?t('团队','Team'):'',x.homepage?t('网站','Website'):'',x.github||x.kind==='github'?'GitHub':''].filter(Boolean)
   return `<a class="compare-grid" href="#match-${i}"><div><b>${esc(x.name)}</b><small>${esc(work(x))}</small></div>
    <span>${esc(sample)}<small class="fit-byline">${esc([info.contribution,info.evidence,info.preference].filter(Boolean).join(" · "))}</small></span><small>${esc(routes.join(' · ')||t('待核实','Unverified'))} ↘</small></a>`
  }).join('')}
  <p>${t('先核对必需条件，再比较实际工作、个人职责和补充偏好。同等条件下优先展示不同团队。','Required criteria come first, followed by relevant work, responsibilities and preferences. Comparable matches from different teams appear first.')}</p></details>`:''
 const counterparty=y=>`<details class="counterparty"><summary>${t('向买方核实','Cross-check with a buyer')} · ${esc(y.name)} / ${esc(y.org)}</summary><p>${esc(y.why)} ${esc(y.ask)}</p><div>${link(y.proof,(y.published?y.published+' · ':'')+t('买方访谈','Buyer interview'))} ${link(y.team,t('团队联系方式','Team contact'))}</div></details>`
 const cards=confirmed.map((x,i)=>{
  const proof=x.proof,info=describe(x)
  const referenceCount=new Set([...x.evidence,x.catalog?.corroboration].map(e=>e?.url).filter(Boolean)).size
  const known=ScoutShowcase.knownPerson(x)
  const pathHint=ScoutShowcase.pathNote(x.linkedinConflict?'':x.li,x.org,x.name)
  const where=x.place&&!/connections|about|experience|\[|http|©/i.test(x.place)&&x.place.length<62&&x.place!==x.occupation?x.place:''
  const matched=x.relevant.length?x.relevant:[roleLabel(ctx.role,t),ctx.org].filter(Boolean)
  const social=x.accountConflict?null:x.social
  const label=x.catalog?.asOf?'Product documentation · Reviewed '+x.catalog.asOf:x.track?'Dated work record':x.operator?.asOf?t('历史资料','Archive'):x.operator?t('本次检索','Live search'):x.financing?t('融资报道','Financing report'):x.workFirst?t('实绩出处','Work record'):x.assistive?t('应用发布者说明','App publisher documentation'):x.practice?t('项目论文与代码','Research code and byline'):x.landscape?t('与项目相关的访谈','Interview about the work'):x.guests?t('创始人访谈','Founder interview'):x.discussions?t('本人提交的改动','Authored changes'):x.methods?t('论文与实验方法','Publication and method'):x.maintenance?t('项目说明','Project documentation'):x.guides?t('署名教程','Bylined tutorial'):x.answers?t('已采纳的回答','Accepted answer'):x.fixes?t('署名修复','Authored fix'):x.capital?t(x.capital.matchedRound?'已核对机构投资轮次':'机构方向匹配 · 个人交易待核实',x.capital.matchedRound?'Firm’s round confirmed':'Sector match · personal deal unverified'):x.engineering?t('本人提交记录','Authored change'):({changes:t('已合并的改动','Merged change'),interview:t('具名访谈','Named interview'),company:t('公司与创办人','Company record'),leader:t('任职记录','Tenure'),attribution:t('作品与作者','Work and author'),builder:t('作品署名','Creator credits'),history:t('创办记录','Founding records'),portfolio:t('基金项目与合伙人','Portfolio record'),yc:t('YC 团队资料 · 第三方同步','YC team · third-party feed'),x:t('公开账号与履历','Public handle and profile'),venture:t('创业记录','Company history'),paper:t('论文署名','Publication'),wiki:t('机构任职记录','Company record'),github:t('项目贡献记录','Contribution history'),exchange:t('交易所项目与团队资料','Exchange project and team'),snapshot:t('交易所存档','Exchange snapshot'),fund:t('基金与团队资料','Fund directory')})[x.kind]|| (proof.direct?t('机构资料','Organization'):t('补充来源','Additional record'))
  const intro=String(x.catalog?.summary||'').trim().replace(/\s+/g,' ')
  const scopeLine=!intro||/[\u3400-\u9fff]|https?:\/\//.test(intro)?'':intro.length<=195?intro:intro.match(/^.{35,194}?[.!?](?=\s)/)?.[0]||intro.slice(0,188).replace(/\s+\S*$/,'')+'…'
  const emphasis=(ctx.productNeed&&scopeLine?intro:'')||x.track?.summary||x.salesCredit||x.leadCredit||x.operator?.why||x.branchReason||(known&&x.company&&known.company===x.org&&!known.prior?known.description:'')||(x.financing?dealSummary(x):'')||(x.kind==='x'&&x.demoPost?postPreview(x):'')||(x.workFirst?t('一份资料写明本人做了什么，另一处资料中的姓名、机构与职务一致。','This source credits the work. A second record lists the same name, organization and role.'):'')||(x.fieldstudy&&ctx.relationship?t('摘要涉及所问的研究关系，论文题名与作者署名已核对。','The abstract addresses the requested relationship. The title and author byline match across sources.'):'')||(x.fieldstudy?t('论文记录了现场实测。可核实作者署名，具体采样分工还需确认。','The paper reports field measurements. Authorship is verified, individual sampling duties remain unconfirmed.'):'')||(x.landscape?(x.landscape.mode==='creator'?t('作品署名和设计师访谈都能核对。','Credited on the work and interviewed about it.'):x.landscape.mode==='launch'?t('参与过早期试点，另有独立访谈记录上线过程。','On the original team, with a separate interview covering the pilot.'):t('可核对创办经历和零售渠道。具体由谁谈下商超合作，还需向团队确认。','Founder and retail distribution confirmed. Ask who negotiated the retail contracts.')):'')|| (x.maintenance?.limitation?t('文档明确记录了功能限制，只能证明他维护过该项目。重叠语音问题是否解决仍需向本人确认。','The documentation describes a limitation. Maintenance is verified. Ask whether the overlap problem is resolved.'):x.cli?t('项目文档说明了默认行为，两条不同的提交记录指向 @'+x.github.login+'。可在项目 Issues 提问，未逐行审查代码。','The documentation confirms the defaults. Two distinct commit records credit @'+x.github.login+'. Use the project’s Issues for questions. Code changes were not reviewed line by line.'):x.guests?t(x.guests.count+' 个不同节目提及同一位创始人和同一家公司。现职待确认。',x.guests.count+' different shows credit this founder at the same company. Current role unconfirmed.'):x.discussions?t('提交记录与实现文件相符。可按项目规则在 Issues 里提问并提及 @'+x.github.login+'。','The commit matches the implementation. Follow project guidelines to ask a question and mention @'+x.github.login+'.'):x.methods?t('已核对作者署名与实验方法。','Checked the author byline and experimental method.'):x.maintenance?t('在该项目查到仓库所有者的 '+x.maintenance.count+' 条相关署名提交。下方是项目说明，请留意功能限制。可按项目规则在 Issues 里提问并提及 @'+x.github.login+'。','The repository owner has '+x.maintenance.count+' related commits. Check the limitations below. Follow the project guidelines to ask a question in Issues and mention @'+x.github.login+'.'):x.guides?t('正文有 '+x.guides.examples+' 段代码示例。文章署名和作者主页一致，均来自 DEV。','Found '+x.guides.examples+' code examples. The byline and author record agree on DEV.'):x.answers?t('查到 '+x.answers.count+' 条符合条件、由其他提问者采纳的回答。可以请教解法，尚未核实实际项目经验。','Found '+x.answers.count+' matching answers accepted by other users. This establishes technical advice, not hands-on project delivery.'):x.fixes?t('已核对合并记录、改动文件和提交者的账号。未在真机复现。','Checked the merged change, files and author account. The fix has not been tested on a device.'):x.capital?[x.capital.personal,x.capital.why].join(cn?'':' '):x.maker?t('开发包署名、发布者和源码仓库账号相符，均来自同一软件包的公开资料。','Package byline, publisher and repository login agree. All are from one package.'):x.engineering?x.engineering.why:x.examples?t('已核对互动作品、作者署名和公开账号。','Interactive example, byline and public account checked.'):x.handbook?t('官网列出了创办人及其主页，另有产品创建记录。操作说明可以证实产品功能，具体功能由谁编写仍需确认。','Official creator link and separate product origin record. The manual confirms the features, but does not identify their individual developers.'):x.proposal?t('已对照提议日期、原帖编号和人物资料中公开的账号。账号当前由谁操作、能否私信，仍需另行确认。','The date, post ID and publicly listed account agree. Account control and messaging access are unverified.'):x.origin?t('已核对发明记录和发明人署名。机构信息以当时为准。','Invention and inventor credits checked. Affiliation refers to that time.'):x.changes?t('核对了提交人、合并记录和相关源文件。三项记录均来自 GitHub，不能据此认定由本人独立完成。','Submitter, merged change and source file checked on GitHub. Other contributors may have collaborated.'):x.store?.partial&&x.interview?t('两档节目都提到这位创办人。具体使用方式来自嘉宾介绍，应用商店提供补充说明。','Two shows identify the founder. Guest notes explain the workflow, with further details from the app listing.'):x.store&&x.interview?t('两档访谈核实了创办人身份，产品功能可在应用商店查看。','Two shows credit this founder. See the app listing for product features.'):x.interview&&ctx.dimensionKeys?.includes('paywall conversion')&&/trial/i.test(proof.excerpt)?t('这位嘉宾在访谈中谈到如何让试用用户转为付费。另一档节目也印证了当时的任职经历。','This guest discussed converting trial users to paying customers. A second show corroborates their role at the time.'):x.interview?t('两档节目都提到这位嘉宾及其团队。任职信息以访谈当时为准。','Two shows identify this guest and team. Role as of the interview.'):x.book?t('两档节目分别核对了书名和联合创始人身份。X 账号来自标明嘉宾姓名的访谈说明。','Two shows confirm authorship and the co-founder role. The X account is linked in the guest notes.'):x.store?t('产品功能来自开发商发布的应用介绍，创办关系另有记录。当前分工仍需核实。','The publisher describes these features. The founding role is documented separately. Confirm current responsibilities.'):x.company?t('已核对 '+x.org+' 的创办关系。以下为公开资料中的业务描述。','Founding relationship checked. Business description from the public record.'):x.leader?t('机构和人物资料都列出了这项职务。','Both the institution and the biographical entry list this role.'):
   ctx.route==='creator'?t('项目文档与作者记录分别核对，以下是公开的功能依据。','The project documentation and creator attribution were checked separately.'):
   x.builder&&ctx.dimensions.length===1?t('作品署名与开发者的公开资料相符。','The creator credit matches the public developer profile.'):
   x.paperContact?t('论文列为通讯作者，已核对两处公开署名、机构和邮箱。','Matched the corresponding author, affiliation and email in two public records.'):
   x.paperEvidence?t('核对到 '+x.paperCount+' 篇相关论文。下方论文署名排第 '+x.position+'，机构以发表时为准。','Checked '+x.paperCount+' matching publications. Author #'+x.position+' on the paper below. Affiliation as published.'):
   x.builder?t('两项作品的署名均指向此人。','The same author is credited on both works.'):
   x.history||x.venture?t('核对了创办关系。多个词条可能引用相同材料，当前职务需另外确认。','Founding relationship only. Records may share sources. Check current roles separately.'):
   x.attribution?.verified&&x.via==='paper'?x.proof.title:
   x.attribution?t('按作品和时间核对了作者。','Credit checked against the work and date.'):
   x.deal?(x.deal.direct?t('文档协作场景最贴近，建议先聊团队采用。','A close match for team adoption in shared workspaces.'):t('可以从 '+x.deal.company+' 的客户工作流程切入。','Start with the customer workflow at '+x.deal.company+'.')):
   x.kind==='x'?t('公开资料明确列出该账号。未核实控制权和私信权限。','Publicly listed handle. Ownership and messaging access remain unverified.'):
   x.kind==='fund'?(x.personalFocus?.length===ctx.dimensions.length?
    t('公开资料同时提到你的融资阶段和业务方向。','Both stage and focus appear in the record.'):
    t('基金覆盖这个阶段，还需确认本人是否负责。','The fund covers this stage. Verify the individual remit.')):
   x.kind==='paper'?t('两份书目记录的论文、作者及署名顺序一致。单位以发表时为准。','Two catalogs agree on the publication and byline. Affiliation is at publication.'):
   x.kind==='wiki'?t('机构词条与所列资料一致，来源可能重合。','The company entry and referenced record agree. They may share sources.'):
   x.pair?'Both merged changes have the same author and matching code.':x.kind==='github'?x.contribution?t('有本人相关提交，可以从下方改动问起。','Ask about the linked contribution.'):t('参与过相关项目，具体功能分工还需确认。','Project contributor. Specific feature ownership unconfirmed.'):
   ctx.business&&x.catalog?scopeLine:
   x.catalog&&ctx.technical?(x.strongRole===2?t('创始团队中负责技术，适合优先讨论架构和接入。','A founder with technical leadership responsibilities.'):t('参与创办相关产品，技术分工还需确认。','Relevant founder. Verify their technical responsibilities.')):
   x.headline&&x.headline!==work(x)&&x.relevant.length?x.headline:'')
  return `<article class="net-person fit-card" id="match-${i}">
   <div class="net-id">${known?ScoutShowcase.portrait(known):`<span class="net-mark">${esc(x.name.split(' ').slice(0,2).map(v=>v[0]).join('').toUpperCase())}</span>`}<div><h3>${esc(x.name)}</h3><small>${esc(work(x))}</small></div><b class="order">${String(i+1).padStart(2,'0')}</b></div>
   <div class="traits">${[...new Set(matched.concat(x.pref,x.operator?.fit?[x.operator.fit]:[]))].map(v=>`<span>${esc(v)}</span>`).join('')}${where?`<small>${esc(where)}</small>`:''}</div>
   ${typeof ScoutLearning!=='undefined'?ScoutLearning.scorecard(x,ctx,i,matched.concat(x.pref||[],x.operator?.fit?[x.operator.fit]:[])):''}
   ${emphasis&&!ctx.branchSummary?.includes(emphasis)?`<p class="quote">${esc(emphasis)}</p>`:''}
   ${x.company?.archived?'<small>Archived founding team · Current roles may have changed</small>':''}
   ${x.recentPost&&ctx.requireOriginalPost?`<p class="quote">${esc(x.recentPost.excerpt)}</p><div class="operator-source">${link(x.recentPost.url,'Original post on X')}<span> · ${esc(x.recentPost.date||'')}</span></div>`:''}
   ${x.track&&!x.operator?`<small>${esc(x.track.limit)}</small><div class="operator-source">${link(x.proof.url,x.proof.title)}<span> · ${esc(x.track.date)}</span></div>`:''}
   ${x.sourceDate?`<small>${x.changes?t('实时命中合并记录。详情接口受限，文件和个人资料的存档日期为','Live merge found. File and profile details use a dated snapshot due to API limits.'):t('实时检索到此项目。GitHub 读取受限，以下项目资料和个人署名取自公开记录快照。','Live project result. GitHub is limited. Project details and author credits use public records captured on')} ${esc(x.sourceDate)}</small>`:''}
   ${x.operator?`<div class="operator-source">${x.operator.record?link(x.proof.url,(x.operator.record.year?x.operator.record.year+' · ':'')+t('交易记录出处','Deal record')):x.operator.hit?.speaker?link(x.proof.url,t('本人访谈 · 核对原话','Speaker transcript')):x.operator.hit?.author?link(x.proof.url,t('本人署名文章','Bylined source')):x.operator.refs.length?link(x.operator.refs[0].url,x.operator.refs[0].title):link(x.proof.url,t('查看来源','Source record'))}<span>${t(' · ',' · ')}${x.operator.asOf?t('历史资料 · 核对于 ','Archive · ')+esc(x.operator.asOf):x.operator.refs.length&&!x.operator.hit?.speaker&&!x.operator.hit?.author?t('已整理','Previously reviewed'):t('本轮检索','This search')}</span></div>`:''}
   ${x.operator?.post?`<div class="operator-source">${link(x.operator.post.url,x.operator.post.title)}<span> · ${t('交易所原帖','Marketplace post')}</span></div>`:''}
   ${angle(x)?`<p class="first-question"><b>${t('建议先问','Ask first')}</b>${esc(angle(x))}</p>`:''}
   ${market?.annualFunding&&!market.requireAnnual?'<small>Eligibility for annual subscription contracts is unconfirmed.</small>':''}
   ${x.operator?.counterparty?counterparty(x.operator.counterparty):''}
   ${x.attribution?.verified&&x.via==='paper'?`<div class="operator-source">${link(x.proof.url,'Original publication')}</div>`:''}
   ${social?.source&&social.handle&&(ctx.requireX||ctx.preferences?.some(k=>['X','Personal X'].includes(k)))?`<div class="operator-source">${link(social.url,'@'+social.handle)}<span> · ${link(social.source,'Account source')}</span></div>`:''}
   ${x.pair?`<div class="operator-source">${x.pair.pulls.map(p=>link(p.url,p.title)).join(' · ')}</div>`:''}
   <details class="fit-more"><summary>${t('为什么匹配','Why this match')} · ${referenceCount} ${t('条依据',referenceCount===1?'reference':'references')}</summary>
   <div class="fit-proof"><div>${x.catalog?.asOf?'':link(proof.url,new URL(proof.url).hostname.replace(/^www\./,''))}<small>${label}</small></div>
   ${x.operator?.hit?.speaker&&x.operator.hit.quote?`<small>${esc(x.operator.hit.speaker)} · ${t('访谈节选','Interview excerpt')}</small>`:''}
   ${x.catalog?.joint?.length?x.catalog.joint.map(e=>`<p>${esc(e.excerpt)} ${link(e.url,e.title)}</p>`).join(''):`<p>${x.kind==='paper'||x.attribution?esc(proof.title)+'<br>':''}${esc(x.operator?.hit?.quote||proof.excerpt)}</p>`}${!x.catalog?.joint&&x.catalog?.website&&x.catalog.website!==proof.url?link(x.catalog.website,t('查看官网的落地记录','Deployment on company site')):x.catalog?.news?link(x.catalog.news.url,t('查看相关报道','Coverage')):''}${x.deal?`<small>${esc(x.deal.date)} · ${x.deal.live?t('已复查团队页','Roster checked'):t('官网快照','Directory snapshot')} · ${t('官网列为项目合伙人，未确认领投或个人出资。','Listed partner. Lead status and personal funding unconfirmed.')}</small>`:''}${x.catalog?`<small>${x.catalog.historical?t('公司已被收购，仅核对了创办经历。','Acquired company. Founding role only.'):x.kind==='fund'?t('个人投资案例需另核。','Individual deals need verification.'):t('项目方向来自团队资料，个人贡献需另核。','This describes the product. Confirm the founder’s individual contribution.')}</small>`:''}</div>
   ${x.catalog?.asOf?link(x.catalog.source,'Founding role'):''}
   ${x.track?x.evidence.slice(1).map(e=>`<p>${link(e.url,e.title)}<br>${esc(e.excerpt)}</p>`).join(''):''}
   ${x.financing&&!x.track?`<p>${esc(x.financing.product)}</p><small>${t('报道写明本人负责交易，另一次采访列出姓名、职位和 LinkedIn。','The report names the deal lead. A separate interview links the partner to a LinkedIn profile.')}${x.financing.samePublisher?t('两篇出自同一媒体，尚无独立来源复核。',' Both are from the same publisher. Independent confirmation is pending.'):''}</small>`:''}
   ${x.landscape?`<p class="fit-commit">${link(x.landscape.records[0].url,x.org)} · ${esc(x.landscape.records[0].excerpt)}</p>`:''}
   ${x.demoPost&&x.demoPost.url!==proof.url?`<p class="fit-commit">${x.operator?t('X 原帖摘录','Original post'):link(x.demoPost.url,x.demoPost.title)} · ${esc(x.demoPost.excerpt)}</p>`:''}
   ${x.contribution?`<p class="fit-commit"><b>${x.changes?t('实现文件','Source file'):t('本人提交','Personal contribution')}</b> ${link(x.contribution.url,x.contribution.excerpt)}</p>`:''}
   ${(x.specs||[]).map(r=>`<p class="fit-commit">${link(r.url,r.title)} · ${esc(r.excerpt)}</p>`).join('')}
   ${x.proposal?`<p class="fit-commit">${link(x.proposal.url,t('查看原帖','Original proposal'))} ${esc(x.proposal.excerpt)} ${x.proposal.archive?link(x.proposal.archive,t('存档','Archive')):''}</p>`:''}
   ${x.examples&&x.demo?link(x.demo.url,t('打开互动作品','Try the interactive demo')):''}
   ${x.company?.demo?`<p class="fit-commit">${link(x.company.demo.url,x.company.demo.title)} ${esc(x.company.demo.excerpt)}</p>`:''}
   ${x.store?.partial?`<p class="fit-commit">${link(x.store.url,x.store.name)} · ${esc(x.store.excerpt.split(' … ')[0])}</p>`:''}
   ${x.catalog?.corroboration?`<small>${link(x.catalog.corroboration.url,x.catalog.corroboration.kind==='post'?t('另见发布记录','See launch post'):t('官网也提到这项业务','Also listed on the company site'))}</small>`:''}
   ${x.company?.shared?`<small>${t('百科和关联资料可能同源，仍需另行核实。','These records may share sources. Independent confirmation pending.')}</small>`:''}
   ${x.company?.originalRequested&&!x.company.original?`<small>${t('未查到最初产品的可靠记录，下方只列已核实的业务。','The original product is unverified. Only documented work is shown.')}</small>`:''}
    ${x.operator?`<p>${esc(x.operator.scope)}</p>${x.li&&!x.operator.asOf&&!x.operator.refs.length?`<small>${t('LinkedIn 入口来自本次访谈中的公开链接。','The LinkedIn profile comes from the linked interviews.')}</small>`:''}${(x.operator.archived||x.operator.live).slice(1).map(r=>link(r.url,r.title)).join('')}${x.operator.refs.length?`<small>${t('补充资料 · 事先核对的公开来源','Additional sources · previously checked')}</small>${x.operator.refs.map(r=>link(r.url,r.title)).join('')}`:''}`:`${info.contribution?`<div class="fit-breakdown">${[[t('个人贡献','Contribution'),info.contribution],[t('证据范围','Scope'),info.evidence],[t('符合偏好','Preferences'),info.preference],[t('还需确认','Check first'),info.caveat]].filter(([,v])=>v).map(([k,v])=>`<div><span>${k}</span>${esc(v)}</div>`).join('')}</div>`:''}
    <p>${t('工作方向','Work')}　${esc(strengths(x))}</p>
    <p>${t('职责','Role')}　${esc(work(x))}</p>
    ${x.catalog?.corroboration?`<p>${t('第二条产品记录','Product cross-check')}　${esc(x.catalog.corroboration.excerpt)}</p>`:''}
    ${x.company?.product?`<p>${t('业务记录','Business record')}　${esc(x.company.product)}</p>`:''}
    ${x.company?.original?`<p>${t('早期产品','Original product')}　${esc(x.company.original)}</p>`:''}
    ${x.publicNameOnly?`<p>${t('公开署名与关联账号一致，未核实名字的法律身份。','Public byline and linked accounts agree. Legal identity unverified.')}</p>`:''}
    ${x.websiteProof?link(x.websiteProof,t('本人网站列出的 X 账号','X listed on the personal site')):''}
    ${x.developerProof?link(x.developerProof,t('开发者资料中的账号记录','Developer account reference')):''}
    ${x.missing.length?`<p>${esc(gap(x))}</p>`:''}
   ${x.capital?x.capital.evidence.slice(1,-1).map(e=>`<p class="quote">${link(e.url,e.title)} · ${esc(e.excerpt)}</p>`).join(''):''}
    ${x.evidence.filter(e=>!x.track&&!x.catalog?.asOf).filter(e=>!x.capital||e===proof||e===x.evidence.at(-1)).map(e=>link(e.url,e.title)).join('')}
    `}${x.homepage?link(x.homepage.source,t('主页出处','Homepage record')):''}
    ${(x.operator?.socialProof||[]).filter(a=>a.url!==social?.source).map(r=>link(r.url,t('交叉核对 X · ','Additional X reference · ')+r.title)).join('')}
    ${social?(x.catalog?.asOf&&ctx.requireX?'':link(social.source,t('X 账号出处，未验证本人身份','Public X account source'))):`<p>${t('未核实 X 账号。','No corroborated X account.')}</p>`}
   </details>
   ${market?.preferPost&&social&&!x.operator?.post?`<small>${t('已找到个人 X，尚未核实相关原帖。','Personal X found. No matching original post verified.')}</small>`:''}
   ${x.accountConflict?`<small>${t('公开账号记录有冲突，暂不推荐 X。','Conflicting account references. No X recommendation.')}</small>`:''}
   ${x.assistive?.teamContact?`<small>${t('团队支持渠道，可请求转交。','Team support, ask for a referral.')}</small>`:x.landscape?.teamContact?`<small>${t('由团队接收，请在表单里写明希望转交给谁。','This form goes to the team. Ask them to forward your note.')}</small>`:!x.operator?.team&&!x.operator?.email&&!x.paperContact&&!x.li&&!x.social&&!x.homepage&&!x.github&&x.kind!=='github'?`<small>${t('尚未核实个人联系渠道，草稿仅供准备。','No verified contact route yet.')}</small>`:''}
   ${pathHint?`<p class="intro-path">${esc(pathHint)}</p>`:''}
   <div class="net-links">${x.paperContact?`<a class="li-open" title="${esc(x.paperContact.affiliation)}" href="mailto:${esc(x.paperContact.email)}">${t('论文通讯邮箱','Correspondence email')} · ${esc(x.paperContact.email)}</a>`:''}${x.operator?.email?link(x.proof.url,t('公开工作邮箱','Public work email')):''}${x.operator?.team&&!x.operator.personalPage?link(x.operator.team,t('请团队转交','Ask the team')):''}${x.assistive?.teamContact?link(x.assistive.teamContact,t('团队联系出处','Team contact source')):''}${x.landscape?.teamContact?link(x.landscape.teamContact,x.landscape.business?t('团队合作表单','Team partnerships'):t('联系团队','Contact team')):x.landscape?.teamSite?link(x.landscape.teamSite,t('团队官网','Team website')):''}${(x.discussions||x.maintenance)?link((x.discussions||x.maintenance).issues,t('公开提问','Public issues')):''}${x.capital?.orgRoute?link(x.capital.orgRoute,t('向基金提交项目','Submit to the fund')):''}${x.demoPost&&(!x.operator?.post||proof.url===x.demoPost.url)?link(x.demoPost.url,t('查看原帖','Original post')):''}<button class="net-action" data-intro="${i}" aria-controls="intro${i}" aria-expanded="false">Message</button></div>
   <div class="li-note" id="intro${i}"></div>${typeof ScoutLearning!=='undefined'?ScoutLearning.feedback(x,matched.concat(x.pref||[],x.operator?.fit?[x.operator.fit]:[])):''}</article>`
 }).join('')
 const evidenceText=(text,i)=>{
  const excerpt=productExcerpt(text,ctx)
  if(excerpt===text)return '<p>'+esc(text)+'</p>'
  return `<p><span id="excerpt${i}">${esc(excerpt)}</span> <button class="show-context" type="button" data-context="${i}" aria-expanded="false" aria-controls="excerpt${i}">Read more</button></p>`
 }
 const sourcesFor=x=>{
  const social=x.social?' '+link(x.social.url,'@'+x.social.handle):''
  if(x.storeProof)return '<p>'+esc(x.storeProof.quote)+'</p>'+link(x.proof.url,'Product listing')+' '+link(x.storeProof.source,'Founding record')
  if(x.similar?.website)return link(x.catalog.source,'Founding team')+' '+link(x.similar.website,'Product evidence')+social
  if(!x.encyclopedia)return link(x.proof.url,'Founding team')+' '+link(x.catalog.site,'Product')+social
  const {identity,reference}=x.encyclopedia
  const extra=identity||reference
  return [link(x.proof.url,'Wikipedia'),extra?link(extra,identity?'Wikidata · Founder':'Source article'):'',
   x.catalog.site?link(x.catalog.site,'Product'):'',social].filter(Boolean).join(' ')
 }
 const taskClues=({hits,gaps})=>hits?.length?`<div class="task-clues"><span><b>In the source</b> ${esc(hits.join(' · '))}</span>${gaps?.length?`<span><b>Check next</b> ${esc(gaps.join(' · '))}</span>`:''}</div>`:''
 const profileList=profiles.length?`<section class="profile-leads">
  ${ctx.similarCount?`${confirmed.length?'<h3>Related founders</h3>':''}<p>Ranked by what their products do. ${ctx.semantic?.markets?.length?'A local team is a clue. Check whether the product serves this market.':'The profiles below show related work, with some requirements still to verify.'}</p>`:
   `<h3>Profile matches <small>${profiles.length}</small></h3><p>These details come from one public profile each. I couldn’t confirm them independently.</p>`}
  ${profiles.map((x,i)=>`<article>
   <div class="profile-lead-info"><b>${esc(x.name)}</b><span>${esc(work(x))}</span>${x.place?`<small>${esc(x.place)}</small>`:''}</div>
   ${x.similar?`<div class="lead-evidence">${taskClues(x.similar)}${evidenceText(x.proof.excerpt,i)}
    ${sourcesFor(x)}</div>`:''}
   <button class="net-action" type="button" data-profile-lead="${i}" aria-controls="profileLead${i}" aria-expanded="false">Message</button>
   <div class="li-note" id="profileLead${i}"></div></article>`).join('')}</section>`:''
 if(profiles.length&&!confirmed.length)note[reason]=''
 const leads=rest.length?`<details class="unconfirmed" ${!confirmed.length&&!profiles.length?'open':''}><summary>${t('待核实线索','Unconfirmed leads')} · ${rest.length}</summary>${rest.map(x=>`<div><b>${esc(x.name)}</b>　${esc(work(x))}<small>${esc(gap(x))}</small>${(x.specs||[]).map(e=>link(e.url,e.title)).join(" ")}</div>`).join('')}</details>`:''
 const projectClues=ctx.semantic?.focus?.length&&typeof ScoutTask!=='undefined'?ScoutTask.analyze(ctx.semantic.focus.join(' ')):null
 const projects=[...(ctx.softwareLeads||[]),...(ctx.storeRecords||[]),...(ctx.appLeads||[]),...(ctx.productRecords||[]),...(ctx.projectLeads||[])]
  .filter(p=>!projectClues||ScoutTask.aligned(ctx.core||'',p.excerpt)&&
   (projectClues.groups.length<2||ScoutTask.measure(projectClues,p.excerpt).hits.length>=2)).slice(0,2)
 const related=!confirmed.length&&!ctx.similarCount&&projects.length?`<section class="project-trail"><h3>${t('查到相关项目，暂未确认合适的人','Related work · no confirmed match')}</h3>
  ${projects.map(p=>`<article>${link(p.url,p.name)}<p>${esc(p.excerpt)}</p>${/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/commit\/[a-f0-9]{40}$/.test(p.change)?link(p.change,t('查看对应提交','Check the commit')):''}<small>${t('这条记录还缺','Still missing')} · ${p.missing?esc(p.missing.join(' · ')):t('个人职责与本人渠道','Personal role and contact')}</small></article>`).join('')}</section>`:''
 const trails=!confirmed.length&&ctx.indexLeads?.length?`<details class="unconfirmed"><summary>${t('相关网页，尚未核实个人贡献','Related pages · individual contribution unverified')} · ${ctx.indexLeads.length}</summary>${ctx.indexLeads.map(r=>`<div>${link(r.url,r.name)}<p>${esc(r.excerpt)}</p></div>`).join('')}</details>`:''
 const funding=ctx.dealLeads?.length?`<details class="unconfirmed" ${confirmed.length?'':'open'}><summary>${t('相关融资报道，未计入人选','Related deals, excluded from matches')} · ${ctx.dealLeads.length}</summary>${ctx.dealLeads.map(r=>`<div><b>${esc(r.name||r.org)}</b>　${esc(r.date)}<small>${r.missingRevenue?t('投资时的收入情况待核实','Revenue at the time of investment unverified'):r.name?t('个人身份或投资条件待核实','Identity or investment criteria unconfirmed'):t('未核实具体负责的投资人','Individual responsible for the deal unconfirmed')}</small>${link(r.url,r.title)}</div>`).join('')}</details>`:''
 const branchNote=ctx.branchSummary|| (ctx.branchMissing?.length?t('尚缺一组可核实的人选 · ','No verified candidate for ')+ctx.branchMissing.join(' / '):'')
 const alias=ctx.publicNote
 const hint=!confirmed.length&&alias?`<div class="net-empty"><b>${t('账号线索，姓名待核实','Account lead · name unconfirmed')}</b>
  <p>${link(alias.url,'DEV · @'+alias.handle)}　${t('该作者在主页列出了这个 X 账号。以下是作者自述，尚不能确认真实姓名。','This author lists that X account. The bio below does not confirm a full name.')}</p><p>${esc(alias.text)}</p></div>`:''
 const limited=log.filter(a=>['limited','unavailable'].includes(a.status))
 const deferred=log.filter(a=>a.status==='deferred')
 const coverage=deferred.length&&!limited.length?'<p class="fit-ranking">'+t('本轮网页查询已达上限。未核验的线索不计入推荐。','Web query budget reached. Unverified leads are excluded.')+'</p>':''
 const shortage=ctx.minimum>confirmed.length&&ctx.similarCount?
  '<p class="fit-shortage">'+t('达到全部要求的人数尚未核实，以下是相关人选。','I couldn’t verify every requirement for the requested number of people.')+'</p>':
  ctx.minimum>confirmed.length?'<p class="fit-shortage">'+t('目标 '+ctx.minimum+' 人，符合条件 '+confirmed.length+' 人。还缺 '+(ctx.minimum-confirmed.length)+' 人，保留原条件。','Requested '+ctx.minimum+'. Found '+confirmed.length+'. Short by '+(ctx.minimum-confirmed.length)+'. Requirements unchanged.')+'</p>':''
 const marketLimited=market&&limited.some(x=>['Exa · web','Exa · pages'].includes(x.name))
 const warning=limited.length&&(!confirmed.length||limited.some(a=>a.lane!=='plan'))?`<div class="net-limit">${marketLimited&&confirmed.some(x=>x.operator?.asOf)?t('实时检索受限。带日期的历史资料只能证明过去的经历，现职和联系方式待复核。','Search is limited. Dated records show past work only. Current roles and contact details need checking.'):marketLimited&&!market.web&&confirmed.length?t('本轮网页检索受限，人选依据公开访谈和已整理资料，可能有遗漏。','Web search is limited. Matches rely on interviews and previously reviewed material.'):limited.some(a=>a.lane!=='plan')?limited.some(a=>a.name==='Exa · web')?t('部分网页暂时查不到，可能遗漏人选。','Some web results are unavailable. Matches may be incomplete.'):t('部分公开来源暂时不可用，可能遗漏人选。','Some sources are unavailable. Coverage is incomplete.'):''}${limited.every(a=>a.lane==='plan')?t('本次用本地规则理解需求。','Local intent rules applied.'):''}<button onclick="document.querySelector('#brief').requestSubmit()">${t('重试','Retry')}</button></div>`:''
 const unconfirmed=d.missingRoutes?.length?`<details class="fit-compare route-gaps"><summary>${t('暂未推荐 · 联系渠道待核实','Unverified contact channels')} (${d.missingRoutes.length})</summary>
  ${d.missingRoutes.map(x=>`<p>${link(x.url,x.name)} · ${esc(x.topic)}<small>${t('还缺','Missing ')}${esc(x.missing.map(k=>k==='X post'?t('本人 X 原帖','original X post'):k).join(cn?'、':', ')||t('公开联系方式','public contact details'))}</small></p>`).join('')}</details>`:''
 const redirect=market&&!market.implicit&&!market.need&&!market.venue?`<div class="exchange-redirect"><span>${t('换个方向','Other markets')}</span>${Object.entries(ScoutExchange.markets).filter(([k])=>k!==market.market).map(([k,v])=>`<button type="button" data-market="${k}">${esc(v.label[cn?0:1])} ↗</button>`).join('')}</div>`:''
 const focus=(ctx.similarCount||ctx.semantic?.focus?.length)&&!confirmed.length?
  selectionFocus({...ctx,role:'founder',practitioner:false,dimensions:[...ctx.semantic?.markets||[],...ctx.semantic?.focus||[]],fallbackTerms:false,inferred:true},d.suggested):selectionFocus(ctx,d.suggested)
 box.innerHTML=`<section class="net-done">${header}${focus}${redirect}${shortage}${marketLimited&&confirmed.length?warning:''}${ranking?`<p class="fit-ranking">${esc(ranking)}</p>`:''}${shortcuts}${comparison}
 ${typeof ScoutLearning!=='undefined'?ScoutLearning.banner():''}<div class="net-layout"><div class="net-list">${note[reason]?`<div class="net-empty"><p>${esc(note[reason])}</p></div>`:''}${branchNote?`<p class="fit-ranking">${esc(branchNote)}</p>`:''}${hint}${cards}${profileList}<div class="more-people"></div>${unconfirmed}${related}${funding}${leads}${trails}</div>
 </div>${marketLimited&&confirmed.length?'':warning}${coverage}
 <details class="search-context"><summary>${t('查看检索过程','How I searched')}</summary><aside>${overview(ctx,t)}${limited.some(a=>a.lane==='plan')?'<p class="market-scope">'+t('本次用本地规则理解需求。','Local intent rules applied.')+'</p>':''}
 <div class="li-stats">${[[stats.profiles,t('位候选','Found')],[stats.reviewed,t('位复核','Reviewed')],[stats.confirmed,t('位推荐','Matches')]].map(([n,k])=>`<div><b>${n}</b>${k}</div>`).join('')}</div>
 ${confirmed.length>1?`<div class="jump">${confirmed.map((x,i)=>`<a href="#match-${i}"><strong>${i+1}　${esc(x.name)}</strong><small>${esc(x.deal?.company||x.occupation)}</small></a>`).join('')}</div>`:''}
 ${market?.interpreted?`<p class="market-scope">${t('本机模型根据「','Local interpretation of “')}${esc(market.interpreted)}${t('」判断任务为','” led to ')}${esc(market.requested.join(cn?'、':', '))}</p>`:''}
 ${market?.followup?`<p class="market-scope">${t('从','Started with ')}${link(market.followup.url,market.followup.org+t(' 的数据核验说明',' verification notes'))}${t('追查当时的负责人、访谈和个人账号。',', then searched for the operator, interview and personal account.')}</p>`:''}
 ${market&&stats.historical?`<p class="market-scope">${t('其中 '+stats.historical+' 人来自过往核对的资料。历史资料单独计数，不计入本轮读取量。',stats.historical+' matches use historical sources, excluded from the live record count.')}</p>`:''}
 ${market&&!stats.unsupported?`<p class="market-scope">${t('匹配经历 '+stats.qualified+' 人，其中 '+stats.withRoute+' 人有符合要求的公开联系入口。','Matched '+stats.qualified+' by experience, '+stats.withRoute+' with available contact routes. ')}${t('按业务检索并去重后，读到 '+market.read+' 条公开记录，其中 '+market.web+' 条来自网页索引。在公开资料中核对人名和职责。先看你关心的环节，再按交易资产的相似度、业务证据和不同访谈排序。'+market.annotated+' 人另有事先整理的公开资料。平台成交额不等于个人贡献。','Reviewed '+market.read+' distinct records including '+market.web+' web results. Matched names, teams and roles to trading evidence. '+market.annotated+' matches also have previously reviewed references. Platform volume is not a personal track record.')}</p>`:''}
 ${ctx.financingScan?`<p class="market-scope">${t('检索到 '+ctx.financingScan.articles+' 篇报道，提取到 '+ctx.financingScan.records+' 条相关融资线索。核实个人职责和联系入口后才推荐。','Found '+ctx.financingScan.articles+' articles and '+ctx.financingScan.records+' potential deals. I check who took part in each round and whether they led it.')}</p>`:''}
 ${ctx.paperScan?`<p class="market-scope">${t('复查 '+ctx.paperScan.matched+' 篇候选论文，'+ctx.paperScan.checked+' 篇的标题、标识和作者顺序相符。署名顺序不能证明个人贡献大小。','Reviewed '+ctx.paperScan.matched+' papers. '+ctx.paperScan.checked+' matched on title, DOI and byline. Author order alone does not determine contribution.')}</p>`:''}
 ${ctx.guideScan?`<p class="market-scope">${t('查阅 '+ctx.guideScan.read+' 篇技术文章，'+ctx.guideScan.match+' 篇与主题和账号要求相关。复核了 '+ctx.guideScan.reviewed+' 位作者的正文与公开资料。','Read '+ctx.guideScan.read+' articles. '+ctx.guideScan.match+' matched the topic and profile requirements. Reviewed '+ctx.guideScan.reviewed+' authors against the full text.')}</p>`:''}
 ${ctx.answerScan?`<p class="market-scope">${t('查阅 '+ctx.answerScan.questions+' 个公开问题，'+ctx.answerScan.matched+' 个符合全部主题，核对到 '+ctx.answerScan.accepted+' 条获他人采纳的回答，'+ctx.answerScan.verified+' 位作者。问题与账号来自同一个社区。','Read '+ctx.answerScan.questions+' public questions, matched '+ctx.answerScan.matched+' and checked '+ctx.answerScan.accepted+' accepted answers by '+ctx.answerScan.verified+' authors. The records share one community source.')}</p>`:''}
 ${ctx.staff?'<p class="market-scope">'+t('仅列有公开任职记录的人。创始记录不足以说明现在仍在职。无法据此列全员工。','Only roles on public record are shown. Founding a company does not establish current employment. Coverage is partial.')+'</p>':''}
 ${(ctx.creditScan?.read||ctx.creditScan?.interviewCredits)?'<p class="market-scope">'+t('个人分工核查 · 读到 '+ctx.creditScan.read+' 篇原文、'+ctx.creditScan.interviewCredits+' 条具名访谈记录，找到 '+ctx.creditScan.credited+' 位有明确分工的人，'+ctx.creditScan.verified+' 位的职务有第二处资料印证。','Individual work · '+ctx.creditScan.read+' pages, '+ctx.creditScan.interviewCredits+' attributed interviews, '+ctx.creditScan.credited+' people credited, '+ctx.creditScan.verified+' roles corroborated separately.')+'</p>':''}
 ${ctx.methodScan?'<p class="market-scope">'+t('查看 '+ctx.methodScan.read+' 条论文记录，'+ctx.methodScan.matched+' 条摘要与所需方法相关，'+ctx.methodScan.checked+' 条核对到一致的论文标识、题名与署名。','Read '+ctx.methodScan.read+' records. '+ctx.methodScan.matched+' had method evidence, and '+ctx.methodScan.checked+' had matching DOI, title and author records.')+'</p>':''}
 ${ctx.guestScan?'<p class="market-scope">'+t('创始人身份核查 · 查到 '+ctx.guestScan.episodes+' 期访谈，找到 '+ctx.guestScan.found+' 组相关人物与公司，'+ctx.guestScan.verified+' 组得到不同节目印证。','Founder identity · Screened '+ctx.guestScan.episodes+' episodes. '+ctx.guestScan.verified+' of '+ctx.guestScan.found+' founder–company pairs were credited by distinct shows.')+'</p>':''}
 ${ctx.cliScan?'<p class="market-scope">'+t('读取 '+ctx.cliScan.read+' 个仓库，核对 '+ctx.cliScan.checked+' 份项目文档与 '+ctx.cliScan.commits+' 条提交。资料来自同一平台。','Reviewed '+ctx.cliScan.read+' repositories, '+ctx.cliScan.checked+' project documents and '+ctx.cliScan.commits+' commits on GitHub.')+'</p>':''}
 ${ctx.encyclopediaScan?'<p class="market-scope">'+t('查到 '+ctx.encyclopediaScan.read+' 个相关条目，'+ctx.encyclopediaScan.matched+' 个符合产品要求，'+ctx.encyclopediaScan.verified+' 位创始人身份有记录。','Screened '+ctx.encyclopediaScan.read+' articles. '+ctx.encyclopediaScan.matched+' fit the product description. '+ctx.encyclopediaScan.verified+' founders had linked records.')+'</p>':''}
 ${ctx.discussionScan?'<p class="market-scope">'+t('查阅了 '+ctx.discussionScan.read+' 个项目和 '+ctx.discussionScan.commits+' 条提交，核对实现与作者。','Reviewed '+ctx.discussionScan.read+' projects and '+ctx.discussionScan.commits+' commits for implementation and authorship.')+'</p>':''}
 ${ctx.maintenanceScan?'<p class="market-scope">'+t('检索了 '+ctx.maintenanceScan.read+' 个项目，核对了 '+ctx.maintenanceScan.checked+' 个项目的文档和 '+ctx.maintenanceScan.commits+' 条提交。资料来自同一平台。','Screened '+ctx.maintenanceScan.read+' repositories. Checked '+ctx.maintenanceScan.checked+' README files and '+ctx.maintenanceScan.commits+' commit records, all on GitHub.')+'</p>':''}
 ${ctx.preferOriginal&&ctx.preferredSince?`<p class="market-scope">${t('“最近发布”按近 30 天核对，只有读到符合条件的原帖才会标注。','Recent activity covers the last 30 days. Only verified original posts are labeled.')}</p>`:''}
 ${ctx.originalScan?`<p class="market-scope">${t(`找到 ${ctx.originalScan.links} 条原帖链接，读到 ${ctx.originalScan.read} 条原文。${ctx.originalScan.matched} 条符合内容要求，${ctx.originalScan.linked} 位作者有独立页面可核对账号。`,`Found ${ctx.originalScan.links} post links and read ${ctx.originalScan.read} originals. ${ctx.originalScan.matched} matched the request. ${ctx.originalScan.linked} authors had an independent profile link.`)}</p>`:''}
 ${ctx.route==='fixes'&&ctx.changeScan?`<p class="market-scope">${t(`查阅 ${ctx.changeScan.read} 条已合并的修改，${ctx.changeScan.matched} 条标题或说明符合。复查 ${ctx.changeScan.checked} 位提交者，${ctx.changeScan.files} 位核对到本人署名与实现文件。${ctx.changeScan.commits?'另查 '+ctx.changeScan.commits+' 条提交，'+ctx.changeScan.bylines+' 条署名与合并记录一致。':''}`,`Read ${ctx.changeScan.read} merged changes. ${ctx.changeScan.matched} matched by title or description. Checked ${ctx.changeScan.checked} contributors and corroborated ${ctx.changeScan.files} with changed files and author profiles.`)}</p>`:''}
 ${['engineering','maintainer'].includes(ctx.route)&&ctx.changeScan?`<p class="market-scope">${t(`检索到 ${ctx.changeScan.read} 条公开提交，核对了 ${ctx.changeScan.checked} 条相关改动，其中 ${ctx.changeScan.files} 条通过实现核验。署名、文件和说明均来自 GitHub，无法据此认定由一人独立完成。`,`Read ${ctx.changeScan.read} public commits, checked ${ctx.changeScan.checked} changes, and verified ${ctx.changeScan.files} implementations. GitHub records do not establish sole authorship.`)}</p>`:ctx.route!=='fixes'&&ctx.changeScan?`<p class="market-scope">${t(`检索 ${ctx.changeScan.read} 条合并记录，${ctx.changeScan.matched} 条标题符合。抽查 ${ctx.changeScan.checked} 位提交者，${ctx.changeScan.files} 份改动含相关实现。`,`Read ${ctx.changeScan.read} merges. ${ctx.changeScan.matched} titles matched. Checked ${ctx.changeScan.checked} submitters and found ${ctx.changeScan.files} relevant implementations.`)}</p>`:''}
 ${ctx.storeScan?`<p class="market-scope">${t('查阅 '+ctx.storeScan.read+' 条应用介绍，'+ctx.storeScan.matched+' 条同时符合功能和发布方要求。','Read '+ctx.storeScan.read+' app listings. '+ctx.storeScan.matched+' matched both the features and publisher checks.')}</p>`:''}
 ${ctx.translations?.length?`<p class="market-scope">${t('研究主题','Research topic')} · ${ctx.translations.map(x=>link(x.url,x.term+' / '+x.en)).join(' · ')}</p>`:''}
 ${ctx.capitalScan?`<p class="market-scope">${esc(ctx.capitalScan.org)} · ${t('查阅 '+ctx.capitalScan.count+' 条项目记录。机构的投资阶段与个人分工分别核实。',ctx.capitalScan.count+' portfolio records. Mandate and personal responsibility checked separately.')}</p>`:''}
 ${ctx.workScan?.projects?`<p class="market-scope">${t('另查到 '+ctx.workScan.projects+' 个开源项目，细读 '+ctx.workScan.checked+' 份说明，其中 '+ctx.workScan.matched+' 份符合全部功能要求。',ctx.workScan.projects+' open-source leads. '+ctx.workScan.checked+' project documents checked, '+ctx.workScan.matched+' cover all required features.')}</p>`:''}
 ${ctx.indexSize?`<p class="market-scope">${t('在 '+ctx.indexSize.toLocaleString()+' 个项目中检索，在线核对了 '+ctx.rechecked+' 个项目的资料。','Searched '+ctx.indexSize.toLocaleString()+' projects and checked '+ctx.rechecked+' live records.')}<br>${t('项目索引日期','Index date')} · ${esc(ctx.asOf)}${ctx.postsRead?`<br>${t('另查到 '+ctx.postsRead+' 条相关发布，逐一比对域名。',ctx.postsRead+' matching launches checked by domain.')}`:''}</p>`:''}
 <details class="net-log"><summary>${t('筛选依据与记录','Criteria and log')} · ${(d.ms/1000).toFixed(1)} s</summary><p>${t('先核对职责、地区和任务要求，再比较相关经历和独立证据。粉丝数不影响排序。仅覆盖可检索的公开资料，信息可能滞后。','Role, location and task requirements are checked first. Relevant work and corroboration determine order. Follower counts are ignored. Indexed profiles can be outdated.')}</p>
 ${ctx.interviews?`<p>${t('检索了 '+ctx.interviews.episodes+' 条访谈，找到 '+ctx.interviews.found+' 位有具体工作记录的嘉宾。只有不同节目都提到本人及其团队才推荐。','Checked '+ctx.interviews.episodes+' interviews. '+ctx.interviews.found+' guests had work examples. Recommending only guests linked to their team across shows.')}</p>`:''}
 ${stats.phases?`<p>${Object.entries(stats.phases).map(([k,v])=>({limits:t('检查证据要求','Evidence requirements'),interpret:t('理解','Brief'),discover:t('检索','Discovery'),discoverAndVerify:t('检索与复核','Search and verify'),verify:t('复核','Checks'),rank:t('排序','Ranking'),contact:t('渠道','Contacts')})[k]+' '+(v<100?v+' ms':(v/1000).toFixed(1)+' s')).join(' · ')}</p>`:''}
 ${log.map(x=>`<div><span>${netNames[x.lane][cn?0:1]} · ${esc(x.name)}</span><small>${esc(cn?({ok:'完成',empty:'无结果',limited:'限流',deferred:'本轮未查询',unavailable:'不可用'})[x.status]:x.status)} · ${(x.ms/1000).toFixed(1)} s</small></div>`).join('')}</details>
 </aside></details></section>`
 const ignore=box.querySelector('[data-without-profile]')
 if(ignore)ignore.onclick=()=>{scoutState.ignoreProfile=true;$('#brief').requestSubmit()}
 if(!ctx.profession&&!ctx.similarCount)ScoutShowcase.related(box.querySelector('.more-people'),d)
 box.querySelectorAll('[data-context]').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.context),text=profiles[i].proof.excerpt
  const open=btn.getAttribute('aria-expanded')!=='true'
  box.querySelector('#excerpt'+i).textContent=open?text:productExcerpt(text,ctx)
  btn.setAttribute('aria-expanded',String(open))
  btn.textContent=open?'Show less':'Read more'
 })
 // Without a professional URL or email, never reuse a generic subject across namesakes.
 const recipientContext=x=>x.catalog?.source||x.social?.url||x.org||x.url
 box.querySelectorAll('[data-profile-lead]').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.profileLead),x=profiles[i],dest=box.querySelector('#profileLead'+i)
  if(dest.firstChild){dest.hidden=!dest.hidden;btn.setAttribute('aria-expanded',String(!dest.hidden));return}
  btn.setAttribute('aria-expanded','true')
  const topic=ctx.profession?.title
  const field=ScoutSend.mount(dest,{name:x.name,learningKey:ScoutLearning.key(x),linkedin:x.li,company:recipientContext(x),organization:x.org||work(x),subject:'A question about your work',
   text:x.similar?.gaps?.length&&x.similar.hits?.length?'Hi '+x.name.split(' ')[0]+', I came across '+x.org+' while researching '+x.similar.hits[0]+'. Did your team also work on '+x.similar.gaps[0]+'? I’d love to hear what worked and what you would do differently.':x.similar&&ctx.semantic?.focus?.length?'Hi '+x.name.split(' ')[0]+', I came across '+x.org+' while looking into '+ctx.semantic.focus[0]+'. How did your team approach this, and how did you measure results?':x.similar?'Hi '+x.name.split(' ')[0]+', I came across '+x.org+' and would love to learn how your team approached this problem. Which use case did you solve first, and what proved it worked?':
    'Hi '+x.name.split(' ')[0]+', I came across your profile while researching '+topic+' roles. Is this still your area of work? I’d love to ask you a quick question.'})
  field.focus({preventScroll:true});dest.scrollIntoView({block:'center',behavior:'instant'})
 })
 ScoutShowcase.photos(box,window.ScoutRoster.flatMap(l=>l.people))
 box.querySelectorAll('[data-market]').forEach(btn=>btn.onclick=()=>{
  const field=$('#brief textarea'),marketName=ScoutExchange.markets[btn.dataset.market].label
  const name=b.inputCN?marketName[0]:marketName[1].toLowerCase().replace(/s$/,'')
  field.value=b.topic.replace(/(?:(?:现金流|加密(?:货币)?|数字资产|数字货币|虚拟币|证券|股票)?交易所|现金流交易平台|(?:(?:cash[- ]flow|recurring revenue|crypto|stock|securities|digital asset|royalty) )?(?:exchanges?|marketplaces?))/i,name)
  $('#brief').requestSubmit()
 })
 box.querySelectorAll('[data-intro]').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.intro),x=confirmed[i],dest=$('#intro'+i)
  if(dest.firstChild){dest.hidden=!dest.hidden;btn.setAttribute('aria-expanded',String(!dest.hidden));return}
  btn.setAttribute('aria-expanded','true')
  let text
  const subject=x.relevant.join(cn?'、':', ')||ctx.preferences.join(', ')||ctx.must||x.org||ctx.topic
  text=cn?`${x.name} 您好，我关注到您在 ${x.org||work(x)} 的${x.kind==='github'?'开源贡献':'工作经历'}。关于${subject}，我想请教您当时如何判断最值得优先解决的问题。方便交流一下吗？`:`Hi ${x.name.split(' ')[0]}, I saw your work at ${x.org||work(x)}. I’m exploring ${subject}. What did you decide to tackle first, and why? Would you be open to a brief conversation?`
  if(angle(x)&&x.kind!=='fund'&&x.kind!=='paper')text=cn?`${x.name} 您好，我最近在了解 ${x.org||subject} 的工作，想请教您一个问题。${angle(x)}方便简短聊聊吗？`:`Hi ${x.name}, I’ve been looking into ${x.org||subject}. ${angle(x)} Would you be open to a short conversation?`
  if(x.changes)text=cn?`${x.name} 您好，我读到您提交的 ${x.proof.title}。${angle(x)}方便交流一下吗？`:`Hi ${x.name}, I saw your contribution to ${x.proof.title}. ${angle(x)} Are you open to a quick chat?`
  if(x.deal)text=cn?`${x.name} 您好，看到 ${x.org} 在 ${x.deal.company} 的早期合作记录，我想请教一个问题。${angle(x)||'团队在早期最应验证哪个业务假设？'}方便聊聊吗？`:`Hi ${x.name}, I saw your work with ${x.deal.company} at ${x.org}. ${angle(x)||'Which assumption would you test first?'} Would you be open to a short conversation?`
  if(x.kind==='x'&&!ctx.dimensions.length)text=cn?`${x.name} 您好，我读了您公开分享的工作经历，想与您交流一个相关问题。您方便在这里聊几句吗？`:`Hi ${x.name}, I have a question about your work. Would you be open to a brief exchange here?`
  if(x.attribution)text=cn?`${x.name} 您好，我最近在了解《${x.proof.title}》。${angle(x)}感谢您的建议。`:`Hi ${x.name}, I’m looking into “${x.proof.title}”. ${angle(x)} Thanks for any guidance.`
  if(x.kind==='paper')text=cn?`${x.name} 您好，读到您参与的论文《${x.proof.title}》，我想进一步了解${subject}的研究，您建议先从哪项工作看起？`:`Hi ${x.name}, I came across your paper “${x.proof.title}”. Which follow-up work would you recommend to someone exploring ${subject}?`
  if(x.kind==='fund')text=cn?`${x.name} 您好，看到您在 ${x.org} 关注的投资方向。我们正在做${x.relevant.filter(k=>k!=='种子轮').join('、')||'新产品'}，准备融资。方便聊聊您在这个阶段最关注哪些产品或客户信号吗？`:`Hi ${x.name}, I came across your investment focus at ${x.org}. Would you be open to discussing what signals you look for in ${subject}?`
  if(x.capital)text=cn?`${x.name} 您好，我看到了 ${x.org} 对 ${x.capital.example} 的项目介绍，想向您请教。${angle(x)}方便简短聊聊吗？`:`Hi ${x.name}, I read about ${x.capital.example} in the ${x.org} portfolio. ${angle(x)} Would you be open to a quick conversation?`
  if(x.demoPost)text=cn?`${x.name} 您好，我看到您在 X 上分享了关于 ${subject} 的经历。回头看，最值得提前验证的是什么？方便交流一下吗？`:`Hi ${x.name.split(' ')[0]}, I saw your post about ${subject}. Looking back, what would you test first? Would you be open to a quick chat?`
  if(x.financing)text=cn?`${x.name} 您好，我读到了您在 ${x.org} 负责 ${x.financing.company} 融资的报道。${angle(x)}方便聊几句吗？`:`Hi ${x.name.split(' ')[0]}, I read about your work on ${x.org}’s investment in ${x.financing.company}. ${angle(x)} Would you be open to a short chat?`
  if(x.track&&!x.operator)text=`Hi ${x.name.split(' ')[0]}, I read about your ${x.track.action==='sold to hospitals'?'first hospital pilot at':'work on the investment in'} ${x.track.company}. ${angle(x)}`
  if(x.operator?.record)text=cn?`${x.name} 您好，我在了解线上企业交易，读到了您在 ${x.org} 的经纪经历。想请教您，${angle(x)}`:`Hi ${x.name.split(' ')[0]}, I read about your work brokering online business sales at ${x.org}. ${angle(x)}`
  else if(x.operator)text=cn?`${x.name} 您好，我在研究${ScoutExchange.markets[market.market].label[0]}，读到了您在 ${x.org} 的经历。想请教您，${angle(x)}`:`Hi ${x.name.split(' ')[0]}, I read about your work at ${x.org}. ${angle(x)}`
  const field=ScoutSend.mount(dest,{name:x.name,learningKey:ScoutLearning.key(x),company:recipientContext(x),organization:x.org||work(x),text,subject:'A question about '+(x.org||work(x)||'your work'),
   email:x.paperContact?.email||x.operator?.email,emailSource:x.paperContact?.source||x.proof?.url,
   linkedin:!x.linkedinConflict?x.li:''})
  field.focus({preventScroll:true});dest.scrollIntoView({block:'nearest'})
 })
}
