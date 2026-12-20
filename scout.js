// Preview reuses the directory, profile and simulated handoff. For online queries, extract the search brief before calling external providers.
const scoutState={job:0,pool:[],skip:new Set(),last:null,runs:0,stats:{shortlists:0,chats:0,corrections:0}}
const directoryMode=new URLSearchParams(location.search).get('mode')==='web'
const localCN=(new URLSearchParams(location.search).get('lang')||navigator.language).startsWith('zh')
const trials=[
 ['Find an operator','I’d like to talk to the COO at Pingo about distribution.'],
 ['Search by problem','Who builds a voice receptionist that books appointments for home services?'],
 ['Find a researcher','Find the corresponding authors researching retinal vasculature and optic nerve endothelial stem cells.']
]
const scIcon=path=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
function startWorkTrial(kind='work'){
 const byProblem={
  purchaser:['我想知道真正买过订阅应收款的机构为什么下单，谁是买方？','Who purchased subscription receivables and why?'],
  adChecks:['有人来我们这儿卖网站，给的广告进账全是截图。我想请教一个做过网站交易、能讲清怎么对到账户原始数字的人。','Who can verify a website seller’s ad revenue against source records?'],
  exchangePost:['做交易所最牛的，人选要有 X，最好贴出他发过的关于交易所的原帖','Find top exchange operators with X accounts, ideally with an original post about the exchange.'],
  closing:['我想找做过上百笔线上生意买卖的经纪人，想请教最后一步怎么把单子谈成','Find an online business broker with at least 100 closed transactions. How did they close a deal?'],
  earnings:['找交易所做过卖方收入审核的，得有公开 X 账号','Find an acquisition marketplace operator who can verify seller earnings, with a personal X account.'],
  qualified:['平台上架的生意很多，但联系后才发现买家根本买不起','Our listings attract buyers who cannot afford the deal.'],
  exchange:['我要找到做交易所最牛的人','Find the best exchange operators'],
  seed:['我做 AI 基础设施，准备融种子轮，该先和谁聊？','We build AI infrastructure and are raising a seed round. Who should we meet?'],
  partner:['想和做大模型 API 网关、模型路由产品的创始人聊技术合作。','Find founders building LLM API gateways and model routing products for a technical partnership.'],
  code:['找做过开源大模型网关的开发者，想请教接入经验。','Find developers building open source LLM gateways.'],
  deals:['我在做面向企业团队的协作和效率软件，准备融种子轮。找至少三位亲自投过这类早期产品的基金合伙人，分别说明他们投过什么，以及适合从哪个业务问题聊起。','Find three venture partners who backed enterprise productivity software at seed. Which deals would you discuss?'],
  creator:['想请教 Python 接口和命令行工具的设计，帮我找同时创建 FastAPI 和 Typer 的开发者，附上他自己公开的 X 账号与依据。','Find the creator of FastAPI and Typer, with sources for their X account.'],
  byline:['想请教稀疏射电观测的图像重建，帮我找在 2016 年 CVPR 上提出 CHIRP 方法的 VLBI 成像论文第一作者。','Find the first author of the 2016 CVPR paper that introduced the CHIRP method for VLBI.'],
  scenario:['餐厅高峰期总漏接电话，想请教做过类似产品的人。帮我找三位，比较一下各自的产品。','Our restaurants keep missing phone calls. Who has built a solution? Find three people and compare their products.'],
  compare:['想了解独立创作者怎样获得支持。Kickstarter、Patreon 和 Substack 各找一位创始人，比较支持者分别为什么付费，我想为一个一次性项目筹款。','Find one founder each from Kickstarter, Patreon and Substack. Compare what supporters pay for on each platform. I need funding for a one-off project.'],
  identity:['想请教独立创业的经验。@levelsio 公开使用的姓名是什么？请用本人的网站核对。','Who uses @levelsio on X? Check the public name against their own website.'],
  trace:['我想关注一位把自己每周的生活数据手绘成明信片、寄给另一位设计师的创作者，给我作品和她个人的 X 账号。','Find a designer who exchanged weekly hand-drawn postcards about everyday data with another designer. Show the work and her personal X account.'],
  distribution:['我们想在美国用室内垂直农场种高端草莓，找一位已经把草莓卖进当地超市的业务负责人，给我能谈合作的入口。','Find the founder of an indoor vertical farming company in the United States that sold strawberries to supermarkets. Include a contact route for partnerships.'],
  comparework:['我们想减少餐厅食物浪费。找两位创始人对比，一位做剩餐销售平台，一位做厨房垃圾称重工具。我们想在开餐前减少备餐过量，应该先找谁？','We want to cut food waste in restaurants. Compare two founders, one who built a marketplace for selling surplus meals and one who built tools to weigh kitchen waste. We need to prevent overproduction before service. Who should I speak to first?'],
  interview:['找一位做开发者工具的创始人，附上公开访谈和本人的 X 账号。','Find one founder building developer tools. Include public podcast interviews and X.'],
  founders:['帮我找两位做碳移除的创始人，附上公开访谈。','Find two carbon removal founders with public podcast interviews.'],
  methods:['想用手机拍摄物体下落，分析重力加速度。找一位做过这种实验的论文作者，给我原文和作者资料。','Who published an experiment on falling motion and gravitational acceleration using smartphone video? Show the paper and author profile.'],
  storage:['我想在浏览器里跑 SQL 数据库，找亲自参与过 WebAssembly 文件系统和本地存储实现的人，想请教跨标签页加锁。','Find a developer who worked on a browser SQL database using a WebAssembly filesystem with durable local storage. Where can I ask about cross-tab locking?'],
  overlap:['我们做的自动字幕在两个人同时讲话时经常把句子分错人。帮我找一位亲自维护过开源 Python 说话人分离工具、能讨论重叠语音处理的人，给我一个可以公开提问的入口。','Find a maintainer of an open source Python speaker diarization tool who can discuss overlapping speech. Where can I ask a public question?'],
  reconnect:['谁修复过 Android 上 WebSocket 重连的问题？','Who fixed WebSocket reconnect on Android?'],
  guide:['帮我找一位写过 React Hooks 教程的作者，要有代码示例，给我他的 X 账号。','Find a person who wrote a React Hooks tutorial with code examples. Include their X profile.'],
  advice:['想请教一位解答过 Python pandas 时区转换问题的人，要有采纳记录。','Who answered Python pandas timezone conversion questions with accepted answers?'],
  fields:['想请教两位研究脑机接口和语音解码的学者，给我相关研究和公开渠道。','Find two researchers studying brain-computer interfaces and speech decoding. Include publications and public profiles.'],
  correspondence:['找研究睡眠呼吸暂停与心房颤动的论文通讯作者，给出公开邮箱。','Find a corresponding author studying sleep apnea and atrial fibrillation. Include a published email.'],
  capital:['我们做开源数据库，准备在美国融第一笔 pre-seed。想找一位关注这个领域的投资人，附上投资案例和本人的 X 账号。','Find a US pre-seed investor focused on open source databases. Show their portfolio and personal X account.'],
  climate:['我们刚完成一套从空气中捕集二氧化碳的设备样机，准备融种子轮。本周只能安排一次介绍电话，应该先约谁？','We built a direct air capture prototype and are raising a seed round. Which investor should we meet first?'],
  keyboard:['我想请两位做过无障碍组件的开发者给团队讲弹窗的焦点管理和键盘交互。比较他们的实际代码，推荐先联系谁。','Compare two developers who built accessible dialog components with focus management and keyboard controls. Who should I invite first?'],
  interaction:['想找一个独立创作者，通过可以动手操作的互动演示讲清 CSS 布局。给我作品和他本人的 X 账号。','Find an independent creator with interactive CSS layout demonstrations and a verified personal X account.'],
  editions:['想请教一位做过电子刊软件的人。要能同时发布到网站和邮箱，让大家先试读，付费读者才能看后半篇。怎么操作？','Who built newsletter software to publish on the web and by email with a paywall preview? How do I do both?'],
  cutout:['我想找一位做过开源图片去背景工具的开发者，图片要在浏览器里处理。给我个人主页和具体贡献。','Find a developer of open source image background removal with client-side processing, and link their work.']
 }
 if(Object.hasOwn(byProblem,kind)){
  $('#brief textarea').value=byProblem[kind][localCN?0:1]
  $('#brief').requestSubmit()
  return
 }
 if(!['practice','growth','research','work'].includes(kind))return
 const practice=localCN?'我们的应用调用 Anthropic 成本很高，想请教两位亲自实现过提示词缓存的开发者。给出具体代码和个人主页。':'Find two developers who implemented prompt caching for Anthropic. Show the changes and their public profiles.'
 const growth=localCN?'我们的订阅产品试用人数很多，付费的人却很少，想请教真正做过订阅增长的人。':'Our subscription product gets many trials but few users convert. Find someone who has improved trial-to-paid conversion.'
 const researcher=localCN?'我在做研究，想找研究视网膜血管和视神经内皮干细胞的论文通讯作者和公开邮箱。':'Find corresponding authors researching retinal vasculature and optic nerve endothelial stem cells. Include published email addresses.'
 $('#brief textarea').value=kind==='practice'?practice:kind==='growth'?growth:kind==='research'?researcher:localCN?'新人总问后台怎么操作，每次界面一改，我们就要重新截图、写步骤。我想和做过这类产品的人聊聊，有谁真的实现了边操作网页、边自动生成带截图的分步指南？给我一个能核实的例子和对方的公开主页。':'I have to redo our user tutorials after every UI update. Who has implemented a tool that automatically generates step-by-step guides with screenshots as I use a website? Show their work and their public profile.'
 $('#brief').requestSubmit()
}
function startScout(){
 const state=scoutState
 if(!directoryMode){
  peopleHome()
  if(new URLSearchParams(location.search).get('from')==='twin'){
   let incoming
   try{
    incoming=JSON.parse(sessionStorage.getItem('loka.people.once'))
    sessionStorage.removeItem('loka.people.once')
   }catch{}
   if(typeof incoming?.brief==='string'&&Date.now()-incoming.time<60000){
    $('#brief textarea').value=incoming.brief
    $('#brief').requestSubmit()
   }
   return
  }
  const quick=new URLSearchParams(location.search).get('try')
  if(quick)startWorkTrial(quick)
  return
 }
 $('.foot').hidden=false
 state.index=Research.index(teams)
 for(const lane of Research.lanes){
  try{state.pool.push(new Worker('research-engine.js'))}catch{state.pool.push(null)}
 }
 const mode=new URLSearchParams(location.search).get('try')
 const example=['operator','voice','verify'].indexOf(mode)
 scoutHome()
 if(example>=0)sample(example)
}
function scoutHome(q=''){
 if(!directoryMode)return peopleHome(q)
 document.body.classList.remove('detail')
 document.body.classList.add('scouting')
 view.innerHTML=`<div class="finder">
 <h1>Who do you need to reach?</h1>
 <p>Describe the work, name a project or paste an invitation to check.</p>
 <form id="brief">
 <textarea aria-label="Your goal or invitation" rows="3" spellcheck="false" autocomplete="off" required maxlength="10000" placeholder="I’m looking for someone who…"></textarea>
 <div><small>${scIcon('M6 10V7a6 6 0 0 1 12 0v3 M4 10h16v12H4z M12 15v3')} Search terms go online · No mail is sent</small><button class="primary">Find people ${icon('send')}</button></div>
 </form>
 <div id="analysis" aria-live="polite"></div><a class="study" href="comparison.html" target="_blank" rel="noopener">See the earlier directory benchmark ↗</a>
 </div>`
 $('#brief textarea').value=q
 $('#brief').onsubmit=e=>{e.preventDefault();runScout($('#brief textarea').value.trim())}
 $('#brief textarea').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('#brief').requestSubmit()}}
 $('#brief textarea').oninput=()=>{if(scoutState.last||$('.finder.compact')){cancelWeb();scoutState.job++;scoutState.last=null;$('#analysis').innerHTML='<small>Press Enter to check your updated request.</small>'}}
 $('#analysis').innerHTML=`<h2>Try a search</h2><div class="trials">${trials.map(([title,text],i)=>{
 return `<button onclick="sample(${i})"><div>${scIcon('M12 2 3 6v6c0 4 4 8 9 10 5-2 9-6 9-10V6z M8 12l3 3 5-6')}<b>${title}</b>${icon('right')}</div><span>${esc(text)}</span></button>`
 }).join('')}</div><p class="introNote">Twin checks the public web, publications and professional profiles. Leave out confidential details.</p>`
}
function sample(i){$('#brief textarea').value=trials[i][1];runScout(trials[i][1])}
function checkLane(i,b,id){
 const state=scoutState,w=state.pool[i],lane=Research.lanes[i]
 return new Promise(resolve=>{
  const fallback=()=>resolve(Research.scan(lane,state.index,b))
  if(!w)return fallback()
  const finish=e=>{if(e.data.id===id){clearTimeout(timer);w.removeEventListener('message',finish);resolve(e.data.result)}}
  const timer=setTimeout(()=>{w.removeEventListener('message',finish);fallback()},3000)
  w.addEventListener('message',finish)
  w.postMessage({id,lane,index:w.ready?null:state.index,brief:b});w.ready=true
 })
}
async function runScout(q,keep=false){
 if(!q)return
 cancelWeb()
 const state=scoutState,id=++state.job
 if(!directoryMode){
  state.last={q};state.runs++
  $('.finder').classList.add('compact')
  $('#analysis').replaceChildren()
  return startWeb(q,id,false)
 }
 const b=Research.brief(q)
 if(!keep)state.skip.clear()
 $('.finder').classList.add('compact')
 $('#analysis').innerHTML='<p>Checking names, project fit and roles…</p>'
 const t=performance.now()
 const checks=await Promise.all(Research.lanes.map((_,i)=>checkLane(i,b,id)))
 if(id!==state.job)return
 const result=Research.combine(state.index,b,checks,[...state.skip])
 const ms=Math.round(performance.now()-t)
 const previous=find(q)
 state.last={q,b,result,ms,previous}
 const flags=OpenScout.signals(q)
 const directoryHit=result.picks.length&&!b.verify&&!flags.academic&&!flags.letter&&!b.conflict&&(result.anchored||result.picks[0].hits?.length>=2||keep)
 if(!directoryHit)return startWeb(q,id,false)
 state.runs++;if(!result.blocked&&result.picks.length)state.stats.shortlists++
 drawScout()
 if(!keep)startWeb(q,id,true)
}
function sourceFor(x){return link(x.founder_source,'Founder record')+' '+link(project(x),'Exchange')}
function evidence(p,b){
 const x=teams[p.i]
 if(x.team)return 'The Exchange lists the project but no founder. Use the team route without guessing a name.'
 if(p.hit==='responsibility')return 'The founder’s public biography lists growth, partnerships or distribution responsibilities. Confirm the scope directly.'
 if(p.hit==='title')return 'The listed title matches the '+esc(b.needs)+' role. The record does not confirm decision authority.'
 if(p.hit==='bio')return 'The biography explicitly lists this person as '+esc(b.needs)+'. The directory title alone only says '+esc(x.role)+'.'
 if(p.named)return 'The name matches the directory. Confirm the company before relying on the match.'
 if(p.hits.length)return 'Project evidence for '+esc(p.hits.join(', '))+'. Individual ownership still needs confirmation.'
 return 'Listed founder. Confirm who owns '+esc(b.goal==='introduction'?'your request':b.goal)+' before making an introduction.'
}
function drawScout(){
 const {last,skip}=scoutState,{b,result:r,ms,previous}=last
 const lead=r.picks[0],x=lead&&teams[lead.i],verify=b.verify||b.conflict||r.conflicted
 const next=verify?'Verify before you reach out':r.hardGap?'Role not confirmed':!x?'No supported match':x.team?'Start with the project team':'Start with '+x.name
 const claim=scoutState.last.q
 const handle=claim.match(/(?:名为|化名为|别名为|代号为|alias is|known as)\s*[“"‘']?([a-zA-Z][a-zA-Z0-9_-]{1,28})/i)?.[1]
 const organization=claim.match(/自称\s*([A-Za-z][A-Za-z0-9_-]{1,40})/i)?.[1]||b.domains[0]
 const alias=b.alias?'An alias and similar experience cannot link two identities.':'The message alone cannot confirm who sent it or their affiliation.'
 const focus=b.conflict?'The stated fields differ ('+esc(b.labels.join(' / '))+'). Ask for a relevant paper or project. Different fields alone cannot establish who someone is.':/conflict|but the profile|不同|不一致|不符/.test(b.q)?'The invitation and the profile suggest different fields. Ask for work directly related to the proposed topic.':'Request one relevant publication or project. General experience does not establish a topic match.'
 const oldCount=previous.length
 $('#analysis').innerHTML=`<div class="resultHead"><h2>${esc(next)}</h2><button onclick="resetScout()">New search</button></div>
 <div class="report"><div>
 ${verify?`<article class="lead verify"><small>Identity unresolved · No introduction</small><h3>Check the invitation independently</h3><p><b>Sender and organization${organization?' · '+esc(organization):''}</b><br> A claimed title or matching email domain alone does not confirm authority to invite you.</p><p><b>Identity${handle?' · '+esc(handle):''}</b><br>${alias} ${r.conflicted?'The name and organization point to different records.':''}</p><p><b>Does the work fit?</b> ${focus}</p><div class="reason"><b>Next step</b> Use an independently published institutional address. Confirm the affiliation first and ask for a topic-specific reference separately.</div>
 <button class="primary" onclick="verificationDraft()">Prepare a verification note</button><div id="note"></div></article>`:
 !x?`<article class="lead"><h3>${skip.size?'No further supported candidates':'Try one more clue'}</h3><p>Add a company domain, a full name or a specific task. I won’t substitute an unrelated founder.</p><button onclick="editBrief()">Refine request</button></article>`:
 `<article class="lead"><div class="who">${photo(x)}<span><b>${esc(x.name)}</b><small>${esc(x.role)} · ${esc(x.nameOrg)}</small></span><button class="saveRow" aria-label="Save candidate" aria-pressed="${saved.includes(x.key)}" onclick="saveRow(${x.i},this)">${bookmark}</button></div>
 <p>${esc(x.description||x.category)}</p>
 <div class="reason"><b>${r.hardGap?'Evidence missing':'Why this match'}</b> ${r.hardGap?'The requested '+esc(b.role)+' role is not established. This record is only a lead.':evidence(lead,b)}</div>
 ${['bio','responsibility'].includes(lead.hit)?`<p class="bio">${esc(x.founder_bio)}</p>`:''}
 <div class="sources">${sourceFor(x)}</div>
 <nav>${r.hardGap?'<button class="primary" onclick="verificationDraft()">Prepare a role check</button>':`<button class="primary" onclick="openScout(${x.i})">Chat with ${esc(twinName(x))}</button>`}
 <button onclick="rejectScout(${x.i})">Not a fit</button><button onclick="editBrief()">Refine</button></nav><div id="note"></div>
 </article>
 ${r.picks.slice(1).length?`<h2>Other leads</h2>${r.picks.slice(1).map(p=>{const y=teams[p.i];return `<button class="founder" onclick="openScout(${p.i},${r.hardGap})">${photo(y)}<span><b>${esc(y.name)}</b><small>${esc(y.role)} · ${esc(y.nameOrg)}</small></span>${icon('right')}</button>`}).join('')}`:''}`}
 ${skip.size?'<button class="undo" onclick="runScout(scoutState.last.q)">Undo exclusions</button>':''}</div>
 <aside><h3>Search review</h3>
 <div><b>01　Identity</b><small>${verify?'Not established by a message':r.anchored?'Name or project located':'Searching by use case'}</small></div>
 <div><b>02　Project fit</b><small>${verify?'Independent evidence needed':esc(lead?.hits.join(' · ')||b.labels.join(' · ')||b.goal)}</small></div>
 <div><b>03　Role</b><small>${verify?'Unverified affiliation':r.hardGap?esc(b.role)+' not verified':!x?'No evidence':x.team?'Team route only':lead.hit==='responsibility'?'Growth remit in bio':lead.hit?esc(b.needs)+' in '+lead.hit:'Responsibility unconfirmed'}</small></div>
 <details open><summary>Compare with previous search</summary>
 <dl><dt>Keyword results</dt><dd>${oldCount.toLocaleString()}</dd><dt>New shortlist</dt><dd>${verify||r.hardGap?0:r.picks.length}</dd><dt>Local checks</dt><dd>${ms} ms</dd></dl>
 <small>${oldCount?'Previously first · '+esc(previous[0].name):'The old search returned no results.'} Time excludes data loading. Results are leads, not verified deals.</small></details>
 <details><summary>This session</summary><dl><dt>Search runs</dt><dd>${scoutState.runs}</dd><dt>Shortlists</dt><dd>${scoutState.stats.shortlists}</dd><dt>Twin chats opened</dt><dd>${scoutState.stats.chats}</dd><dt>Exclusions</dt><dd>${scoutState.stats.corrections}</dd></dl><small>Local activity only. No real introductions or costs recorded.</small></details>
 </aside></div>`
}
function editBrief(){const box=$('#brief textarea');box.focus();box.setSelectionRange(box.value.length,box.value.length)}
function resetScout(){cancelWeb();scoutState.job++;scoutState.last=null;scoutHome();scrollTo(0,0)}
function rejectScout(i){scoutState.stats.corrections++;scoutState.skip.add(i);runScout(scoutState.last.q,true)}
function openScout(i,readOnly=false){
 const state=scoutState,oldY=scrollY
 document.body.classList.remove('scouting')
 pick(i)
 if(!readOnly)state.stats.chats++
 const s=stateFor(selected);if(!s.topic&&state.last.b.goal!=='introduction')s.topic=state.last.b.goal==='technical integration'?'a product integration':state.last.b.goal
 if(readOnly)profile()
 returnTo=()=>{scoutHome(state.last.q);$('.finder').classList.add('compact');drawScout();if(state.online)renderWeb(state.online,true);scrollTo(0,oldY)}
}
function verificationDraft(){
 const {b,result}=scoutState.last
 const role=result.hardGap&&!b.verify&&!b.conflict&&!result.conflicted
 const cn=/[\u4e00-\u9fff]/.test(b.q)
 const topic=b.labels.filter(t=>['model routing','trusted execution'].includes(t)).join(' and ')
 const alias=(scoutState.last.q.match(/(?:名为|化名为|别名为|alias is|known as)\s*[“"‘']?([a-zA-Z][a-zA-Z0-9_-]{1,28})/i)||[])[1]
 const org=scoutState.last.q.match(/自称\s*([A-Za-z][A-Za-z0-9_-]{1,40})/i)?.[1]
 const sender=scoutState.last.q.match(/(?:联合创始人|创始人|发件人)的?\s*([A-Za-z][A-Za-z0-9_-]{1,30})/i)?.[1]
 const invite=org&&sender?sender+' 自称来自 '+org+'，邀请我交流。':'我收到一份交流邀请，'
 const aliasLine=alias?'公开资料中使用“'+alias+'”这个名字的是您本人吗？':''
 const draft=role?`Hello, could you confirm who handles ${b.role} responsibilities at ${teams[result.picks[0].i].nameOrg}? I’d appreciate an introduction to the appropriate person.`:cn?
 '您好，'+invite+'想在回复前核实一下。'+aliasLine+'请问您是否了解这次邀请以及发件人与该机构的关系？如方便，能否提供一份与'+(topic?b.labels.filter(t=>t==='trusted execution'||t==='model routing').map(t=>t==='trusted execution'?'TEE':'LLM API Router').join(' 与 '):'邀请主题')+'直接相关的公开项目或论文链接？如不便确认，告知官方核实渠道即可。谢谢！':
 'Hello, I received an invitation and would like to verify it before replying. Can you confirm the sender’s affiliation and whether the invitation is recognized? Could you share a public reference related to '+(topic||'the proposed topic')+' or direct me to the appropriate office? Thank you.'
 $('#note').innerHTML='<textarea aria-label="Verification note"></textarea><nav><button id="copyNote">Copy note</button><small>Draft only · Nothing sent</small></nav>'
 $('#note textarea').value=draft
 $('#copyNote').onclick=async e=>{try{await navigator.clipboard.writeText($('#note textarea').value);e.target.textContent='Copied'}catch{$('#note textarea').select()}}
 $('#note').scrollIntoView({block:'nearest'})
}
