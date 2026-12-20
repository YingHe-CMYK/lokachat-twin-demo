const $=s=>document.querySelector(s)
const icons={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',edit:'M13 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7 M10 14l1-4 8-8 3 3-8 8z',send:'M12 21V3m-7 7 7-7 7 7'}
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
function action(label,key,fn){return `<button type="button" class="icon" title="${label}" aria-label="${label}" onclick="${fn}">${icon(key)}</button>`}
function home(q=''){
 document.body.classList.remove("detail");current=null;search=q;topic=rotation=offset=0
 view.innerHTML=`<h1>Find founders on<br><em>Cash Flow Exchange</em></h1>
 <form><textarea aria-label="Search founders" placeholder="Ask about a project, person or opportunity…"></textarea>${action('Voice search','mic','voice()')}<button aria-label="Find people">${icon('send')}</button></form>
 <div id="status" role="status"></div><nav id="topics">${topics.map((x,i)=>`<button onclick="filterBy(${i})">${x}</button>`).join('')}</nav><div id="rows"></div><button class="primary" id="compose" aria-label="Ask a question" onclick="focusSearch()">${icon('edit')}</button>`
 bind(q);results()
}
function focusSearch(){scrollTo(0,0);$('textarea').focus()}
function bind(q){
 const input=$('form textarea,form input')
 input.value=q
 input.oninput=()=>{if($('#rows')){topic=0;search=input.value;results()}}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();input.form.requestSubmit()}}
 input.form.onsubmit=e=>{e.preventDefault();search=input.value.trim();if(search)matches(search,find(search));else home()}
}
function voice(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const msg=$('#status'),input=$('form textarea,form input')
 if(!Speech){msg.textContent='Voice search is unavailable here. Type your question instead.';return}
 if(rec){rec.stop();return}
 rec=new Speech();rec.lang='en-US';msg.textContent='Listening…'
 rec.onresult=e=>{input.value=e.results[0][0].transcript;msg.textContent='';if(input.isConnected)input.form.requestSubmit()}
 rec.onerror=()=>msg.textContent='Could not hear you. Check microphone access or type your question.'
 rec.onend=()=>{rec=null;if(msg.textContent==='Listening…')msg.textContent=''}
 rec.start()
}
const view=$('#view'),exchange='https://exchange.loka.cash',topics=['All','AI agents','AI products','Sales','Voice AI','Language learning','Healthcare','Developer tools','Finance','Education','Infrastructure']
const patterns=[/./,/ai agents/i,/ai products/i,/\bsales\b|outbound|prospecting/i,/voice|phone calls/i,/language learning|learn a language|speaking practice/i,/health|medical|clinical/i,/developer|coding|code review/i,/finance|financ|accounting/i,/education|tutor|learning/i,/infrastructure/i]
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const decode=x=>String(x||'').replaceAll('&#x27;',"'").replaceAll('&amp;','&')
const safe=u=>/^https:\/\//i.test(u||'')?esc(u):''
// Keep profile evidence readable in Scout. Work samples and original posts
// still link out, and the directory page retains its own navigation.
const scoutProfileLink=u=>{
 try{
  const url=new URL(u),host=url.hostname.replace(/\.$/,'')
  if(/^(?:www\.)?linkedin\.com$/.test(host)&&/^\/pulse\/[a-z0-9-]+\/?$/i.test(url.pathname))return false
  if(/(?:^|\.)(?:linkedin\.com|lnkd\.in)$/.test(host))return true
  if(/(?:^|\.)(?:twitter\.com|x\.com)$/.test(host))return !/\/status(?:es)?\/\d+/.test(url.pathname)
  return /^(?:www\.)?github\.com$/.test(host)&&/^\/[\w-]+\/?$/.test(url.pathname)
 }catch{return true}
}
const link=(u,label)=>{
 const href=safe(u)
 if(!href)return ''
 if(typeof document!=='undefined'&&document.body?.classList?.contains('scouting')&&scoutProfileLink(u))return `<span>${esc(label)}</span>`
 return `<a target="_blank" rel="noopener noreferrer" href="${href}">${esc(label)} ↗</a>`
}
const normalize=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let teams=[],topic=0,search='',current,rec,selected,returnTo,rotation=0,offset=0,saved=JSON.parse(localStorage.getItem('exchange-saved-v2')||'[]')
const messages=new Map(),channels=new Map(),drafts=new Map()
function photo(x){
 const fallback=`<i aria-hidden="true">${esc(x.name.split(/\s+/).slice(0,2).map(w=>w[0]).join(''))}</i>`
 return x.photo?`<img class="face" loading="lazy" alt="${esc(x.name)}" src="portraits/${x.photo}.jpg" onerror="this.remove()">`+fallback:fallback
}
function find(q){
 let text=normalize(q.trim())
 if(/#company\/|company=|https?:/.test(text)){
  const d=text.split(/#company\/|company=/).pop().replace(/^https?:\/\/(www\.)?/,'').split(/[?&#/]/)[0]
  return teams.filter(x=>x.domain===d)
 }
 const direct=teams.filter(x=>[x.domain,normalize(x.name),normalize(x.nameOrg)].includes(text))
 if(direct.length)return direct
 const words=text.replace(/创始人|负责人|项目|找人/g,' ').replace(/医疗/g,'health').replace(/销售/g,'sales').replace(/语音/g,'voice').replace(/教育/g,'education').split(/\s+/).filter(w=>w&&!/^(a|find|for|who|the|can|i|me|founders?|projects?|in|on|is|companies|to|of|and|are|behind|building|teams?|a|an)$/.test(w))
 return teams.filter(x=>words.every(w=>x.text.includes(w))).sort((a,b)=>Number(b.label.includes(text))-Number(a.label.includes(text)))
}
function filterBy(i){topic=i;search='';$('textarea').value='';rotation=offset=0;results()}
function move(d){const rail=$('.rail');rail.scrollBy({left:d*($('.row').offsetWidth+12),behavior:'smooth'})}
function dots(){document.querySelectorAll('#dots button').forEach((b,i)=>b.classList.toggle('current',i===Math.round($('.rail').scrollLeft/($('.row').offsetWidth+12))))}
let listing=[]
function results(){
 document.querySelectorAll('#topics button').forEach((b,i)=>b.setAttribute('aria-pressed',i===topic))
 const rows=$('#rows')
 if(search.trim()){rows.innerHTML=list(find(search));return}
 const group=teams.filter(x=>patterns[topic].test(x.text))
 const seen=new Set()
 const unique=group.filter(x=>x.photo&&!seen.has(x.domain)&&seen.add(x.domain))
 const cards=unique.concat(unique).slice(rotation,rotation+Math.min(6,unique.length))
 const prompts=['What does the team build at','Who founded','How can I reach','What revenue is reported for']
 rows.innerHTML=`<h2><span>Quick start</span>${action('Shuffle topics','shuffle','rotation=(rotation+5)%'+(unique.length||1)+';results()')+action('Previous topics','left','move(-1)')+action('More topics','right','move(1)')}</h2>
 <div class="rail" onscroll="dots()">${cards.map(x=>`<button class="row" onclick="pick(${x.i})"><strong>${esc(x.nameOrg)}</strong><small class="summary">${esc(x.description||x.category)}</small><div class="person">${photo(x)}<span>${esc(x.name)} · ${esc(x.role)}</span><b>${icon('edit')}</b></div></button>`).join('')}</div>
 <div id="dots">${cards.map((x,i)=>`<button aria-label="Topic ${i+1}" onclick="document.querySelectorAll('.row')[${i}].scrollIntoView({block:'nearest',inline:'start'})"></button>`).join('')}</div>
 <h2><span>Dive deeper</span>${action('Shuffle questions','shuffle','offset+=4;results()')}</h2><div class="grid">${prompts.map((q,i)=>{let x=unique[(offset+i+6)%unique.length]||group[i%group.length];return x?`<button class="idea" onclick="pick(${x.i},${i+1})"><span>${q} <mark>${esc(x.nameOrg)}</mark>?</span><div class="person">${photo(x)}${esc(x.name)}<b>${icon('edit')}</b></div></button>`:''}).join('')}</div>${list(group)}`
 if(cards.length)dots()
}
function list(ids){
 listing=ids
 const projects=new Set(ids.map(x=>x.domain)).size,people=ids.filter(x=>!x.team).length
 const title=current?.[0]==='Saved founders'?'Saved':search||current?'Search results':'People & teams'
 return ids.length?`<div class="directory"><div class="dir-title"><h2>${title}</h2><small>${projects.toLocaleString()} project${projects===1?'':'s'} · ${people.toLocaleString()} founder${people===1?'':'s'}</small></div><div id="people">${batch(0)}</div></div>`:`<section>${title==='Saved'?'Save a founder to come back to them here.':'No matches. Try another company, founder or domain.'}<nav><button onclick="home()">Browse all</button></nav></section>`
}
const bookmark='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z"/></svg>'
function saveRow(i,b){
 const x=teams[i],on=!saved.includes(x.key)
 saved=on?[...saved,x.key]:saved.filter(k=>k!==x.key)
 localStorage.setItem('exchange-saved-v2',JSON.stringify(saved))
 if(current?.[0]==='Saved founders')return favorites()
 b.setAttribute('aria-pressed',on);b.title=on?'Remove from saved':'Save'
}
function batch(start){
 return listing.slice(start,start+24).map(x=>`<article class="listing">
 <button class="founder" onclick="pick(${x.i})">
 <div class="who">${photo(x)}<span><b>${esc(x.name)}</b><small>${x.team?'Founder not listed':esc(x.role)+' at <strong>'+esc(x.nameOrg)+'</strong>'}</small></span></div>
 <div class="about">${esc(decode(x.description||x.founder_bio||x.category))}</div>
 <div class="meta"><small>${esc(x.category)}</small><div class="talk"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4Z"/></svg>Chat with Twin</div></div></button>
 <button class="saveRow" aria-pressed="${saved.includes(x.key)}" aria-label="Save ${esc(x.name)}" title="${saved.includes(x.key)?'Remove from saved':'Save'}" onclick="saveRow(${x.i},this)">${bookmark}</button></article>`).join('')+(listing.length>start+24?`<button class="morePeople" onclick="this.outerHTML=batch(${start+24})">Show more</button>`:'')
}
function matches(title,ids){
 document.body.classList.remove('detail')
 current=[title,ids]
 view.innerHTML=`<div class="matches"><nav>${action('Back to discovery','left','home()')}<form><input aria-label="Search founders">${action('Voice search','mic','voice()')}<button aria-label="Search">${icon('send')}</button></form></nav><div id="status"></div>${list(ids)}</div>`
 bind(title);scrollTo(0,0)
}
function favorites(){matches('Saved founders',teams.filter(x=>saved.includes(x.key)))}
function star(b){
 const k=selected.key
 saved=saved.includes(k)?saved.filter(v=>v!==k):[...saved,k]
 localStorage.setItem('exchange-saved-v2',JSON.stringify(saved));b.textContent=saved.includes(k)?'♥ Saved':'♡ Save'
}
async function share(b){
 const url=new URL(location.href);url.search=new URLSearchParams({company:selected.domain,person:selected.name})
 try{await navigator.clipboard.writeText(url.href);b.textContent='Copied'}catch{prompt('Copy profile link',url.href)}
}
function back(){document.body.classList.remove('detail');if(returnTo)returnTo();else home()}
function pick(i,ask=0){
 if(!document.body.classList.contains('detail')){
  const old=current,y=scrollY,q=search,f=topic,rot=rotation,off=offset,pos=$('.rail')?.scrollLeft,count=document.querySelectorAll('#people .founder').length
  returnTo=()=>{if(old?.[0]==='Saved founders')favorites();else if(old)matches(...old);else{home(q);topic=f;rotation=rot;offset=off;results();if(pos&&$(".rail"))$(".rail").scrollLeft=pos}
   for(let start=24;start<count&&$('#people .morePeople');start+=24)$('#people .morePeople').outerHTML=batch(start)
   scrollTo(0,y)}
 }
 selected=teams[i];document.body.classList.add('detail');chat()
 if(ask)answer(['','What do you build?','Who founded this project?','How can I reach the team?','What revenue is reported?'][ask])
}
function shell(content){
 view.innerHTML=`<div class="profile"><div class="switch">${action('Back','left','back()')}<button aria-pressed="${!content}" onclick="profile()">Profile</button><button aria-pressed="${!!content}" onclick="chat()">Chat</button></div><div id="content"></div><form id="ask"><input aria-label="Message digital twin" placeholder="Message ${esc(twinName(selected))}">${action('Voice search','mic','voice()')}<button aria-label="Send question">${icon('send')}</button></form><small id="status" role="status"></small></div>`
 $('#ask').onsubmit=e=>{e.preventDefault();answer($('#ask input').value.trim())}
}
const project=x=>exchange+'/#company/'+encodeURIComponent(x.domain)
function identity(x){return `<div class="identity">${photo(x)}<span><b>${esc(x.name)}</b><small>${esc(x.role)} · ${esc(x.nameOrg)}</small></span></div>`}
function profile(){
 const x=selected;shell(false)
 const prompts=[x.founder_bio?'Tell me about yourself':'What do you build?', 'How could we work together?']
 if(x.founder)prompts.push('Who founded this project?')
 if(x.mrr!=null)prompts.push('What revenue is reported?')
 if(x.founder_bio)prompts.push('What do you build?')
 const peers=teams.filter(y=>y.domain===x.domain&&x!==y)
 $('#content').innerHTML=`<div class="hero">${identity(x)}<p>${esc(x.founder_bio||x.description||x.category)}</p>
 <nav><button class="primary" onclick="chat()">Chat with ${esc(twinName(x))}</button><button onclick="star(this)">${saved.includes(x.key)?'♥ Saved':'♡ Save'}</button><button onclick="share(this)">Share</button>${link(x.linkedin_url,'LinkedIn')}${link(x.twitter_url,'X')}</nav></div>
 <h2><span>Ask me about…</span>${action('Previous','left','move(-1)')+action('Next','right','move(1)')}</h2>
 <div class="rail">${prompts.map(q=>`<button class="row" onclick="answer(this.firstChild.textContent)"><strong>${q}</strong><small>${esc(x.nameOrg)}　↗</small></button>`).join('')}</div>
 <h2>Public record</h2><section><b>${esc(x.nameOrg)}</b><p>${esc(x.description)}</p><nav>${link(project(x),'Exchange profile')} ${link(x.founder_source,'Founder source')} ${link(x.photoSource,'Photo source')}</nav></section>
 ${peers.length?'<h2>Also on this team</h2>'+peers.map(y=>`<button class="founder" onclick="pick(${y.i})">${identity(y)}${icon('right')}</button>`).join(''):''}`
 scrollTo(0,0)
}
async function channel(x){
 if(!channels.has(x.key))channels.set(x.key,(async()=>{
 try{
 const r=await fetch(exchange+'/api/twin-contact/'+encodeURIComponent(x.domain),{signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error()
 const record=await r.json(),p=ExchangeTwinContacts.contactFor(x.domain,record)
 if(p?.email)return 'Project inbox · '+esc(p.email)+' '+link(record.contact.sourceUrl,'Source')
 if(p?.profile)return link(p.profile,'Public project contact')
 }catch{}
 return link(x.linkedin_url,'LinkedIn')||link(x.twitter_url,'X')||link(x.url,'Check the project website')||'No public contact available.'
 })())
 return channels.get(x.key)
}
function historyFor(x){if(!messages.has(x.key))messages.set(x.key,[]);return messages.get(x.key)}
const handoffs=new Map()
const twinName=x=>x.team?x.nameOrg+' team Twin':x.name.split(' ')[0]+'’s Twin'
function stateFor(x){
 if(!handoffs.has(x.key))handoffs.set(x.key,{stage:'talk',topic:'',intent:''})
 return handoffs.get(x.key)
}
function answer(q){
 if(!q)return
 const x=selected,h=historyFor(x),s=stateFor(x)
 const no=/\b(no|not|don’t|don't|cancel|stop|never|decline|do not)\b|没有合作意向|没兴趣|不想|不要|不考虑|暂不|先不|取消|拒绝|不用|不合作/i.test(q)
 const yes=!no&&(/\b(i[’']d (?:like|love) to (?:work|partner|collaborate|connect|meet|invest)|i[’']m interested in working together|introduce me|connect me|put me in touch|make an introduction|let[’']s (work together|partner|collaborate|talk|meet)|i (would like|want|hope|[’']?d like) to (work|partner|collaborate|connect|meet|invest|discuss|explore a partnership)|interested in (working|partnering|collaborating|a partnership)|ask my twin to introduce us)\b/i.test(q)||/我想合作|我想.{0,6}合作|想和.{0,12}合作|想跟.{0,12}合作|想.{0,8}对接|帮我.{0,6}(联系|引荐|介绍|撮合)|有合作意向|希望合作|约个时间|想投资/.test(q))
 const topic=[[/distribution|channel|audience|分发|渠道|推广/i,'distribution'],[/integrat|api|集成|接入/i,'a product integration'],[/invest|financ|funding|投资|融资/i,'financing'],[/pilot|trial|试点|试用/i,'a pilot'],[/sales|销售/i,'sales']].find(([pattern])=>pattern.test(q))
 if(topic&&!no&&s.stage==='talk')s.topic=topic[1]
 let a
 if(no&&/intro|connect|partner|contact|meet|stop|cancel|合作|联系|引荐|取消|对接|不用/i.test(q)){
  if(s.stage!=='sent'&&s.stage!=='accepted'){s.stage='talk';s.intent='';drafts.delete(x.key)}
  a='We can keep talking here. I won’t request an introduction.'
 }else if(yes){
  if(s.stage==='talk'){s.stage='ready';s.intent=q;drafts.delete(x.key)}
  a='Your Twin can prepare a private introduction about '+esc(s.topic||'working together')+'. Only the team can confirm interest or availability.'
 }else if(/revenue|mrr|收入|营收/i.test(q)){
  a=x.mrr!=null?'For '+esc(x.nameOrg)+', the reported monthly recurring revenue was $'+Number(x.mrr).toLocaleString()+' '+esc(x.metric_date)+'. This is a historical figure. '+link(x.metric_source,'Source'):'I don’t have a public revenue figure for '+esc(x.nameOrg)+'.'
 }else if(/founder|co-founder|founded|创始|谁负责/i.test(q))a=x.founder?'The listed founders are '+esc(decode(x.founder))+'. '+link(x.founder_source,'Source'):'I don’t have a confirmed founder name for this project.'
 else if(/background|yourself|experience|经历|介绍你/i.test(q))a=x.founder_bio?esc(x.founder_bio)+' '+link(x.founder_source,'Source'):'I can share the project profile, but I don’t have a verified personal biography.'
 else if(/reach|email|contact|联系/i.test(q))a='If you’d like to speak with '+esc(x.name)+', your Twin can check the public contact route. What would you like to discuss?'
 else if(topic||/work together|partnership|collaborat|合作|一起做/i.test(q)){
  a='For '+esc(x.nameOrg)+', I’d start with '+esc(s.topic||'one small pilot')+'. '+(s.topic==='distribution'?'Who can you reach, and how would you measure signups?':s.topic==='financing'?'What investment range and timeline do you have in mind?':s.topic==='a product integration'?'Which workflow would you connect first?':'Who would try it, and what result would make it worthwhile?')
 }else if(/build|product|what do|产品|做什么|项目/i.test(q))a=esc(x.description||x.category)+' '+link(project(x),'Exchange')
 else if(s.topic)a='For '+esc(s.topic)+' with '+esc(x.nameOrg)+', that could be a starting point. What would you like the team to confirm before you move forward?'
 else a='I can share what’s public about '+esc(x.nameOrg)+' and explore a possible collaboration. Are you thinking about distribution, an integration or a pilot?'
 h.push({q,a});chat()
}
function offer(){
 const x=selected,s=stateFor(x)
 if(!historyFor(x).length||s.stage!=='talk')return
 s.stage='ready';chat()
}
function chat(){
 const x=selected,h=historyFor(x),s=stateFor(x)
 shell(true)
 const who=esc(twinName(x))
 const welcome=`<div class="welcome"><b>Start a conversation</b><p>Hi, I’m ${who}. Ask me about ${esc(x.nameOrg)} or tell me what you’d like to build together.</p><nav>${[x.founder_bio?'Tell me about yourself':'What do you build?','How could we work together?',x.mrr!=null?'What revenue is reported?':'Who founded the project?'].map(q=>`<button onclick="answer(this.textContent)">${q}</button>`).join('')}</nav></div>`
 $('#content').innerHTML=`<div class="chatHead">${identity(x)}</div><small>${who} · Simulated from public data. Not operated or endorsed by the founder.</small>${h.length?'':welcome}
 <div id="thread">${h.map(m=>`<p class="query">${esc(m.q)}</p><section><small>${who}</small>${m.a}</section>`).join('')}</div><div id="handoff"></div>`
 const panel=$('#handoff')
 if(h.length&&s.stage==='talk')panel.innerHTML='<button onclick="offer()">I’m interested in working together</button>'
 if(s.stage==='ready')panel.innerHTML=`<section class="mine"><small>My Twin · Private</small><b>Introduce you to ${esc(x.name)}?</b><p>I’ll check the contact route and prepare a short note about ${esc(s.topic||'a possible partnership')}. Your chat stays private.</p><nav><button class="primary" onclick="draftIntro()">Prepare introduction</button><button onclick="dismiss()">Keep chatting</button></nav></section>`
 if(s.stage==='draft')compose(x,s,panel)
 if(['sent','accepted'].includes(s.stage))panel.innerHTML=`<section class="mine"><small>My Twin · Simulation only</small><details><summary>View introduction</summary>${esc(s.note)}</details>${s.stage==='sent'?'<p>Sample team reply · Could we schedule a short call next week?</p><button onclick="stateFor(selected).stage=\'accepted\';chat()">Simulate accepting</button>':'<p>Simulated follow-up · Waiting for two meeting times.</p>'}</section>`
 scrollTo(0,h.length?document.body.scrollHeight:0)
}
function dismiss(){stateFor(selected).stage='talk';chat()}
function draftIntro(){
 const s=stateFor(selected)
 if(s.stage!=='ready')return
 s.stage='draft';chat()
}
function compose(x,s,panel){
 panel.innerHTML=`<section class="mine"><small>My Twin · Private draft for ${esc(x.name)}</small><p id="contact">Checking public route…</p><textarea aria-label="Edit introduction"></textarea><small>Demo only. Nothing will be sent.</small><nav><button class="primary" id="simulate">Simulate sending</button><button onclick="dismiss()">Keep chatting</button></nav></section>`
 const route=$('#contact'),box=$('.mine textarea'),send=$('#simulate')
 channel(x).then(c=>{route.innerHTML=c})
 box.value=drafts.get(x.key)??('Hello '+x.nameOrg+' team,\n\nI found '+x.nameOrg+' on Cash Flow Exchange and would like to explore '+(s.topic||'a partnership')+'. '+(x.team?'Could you connect me with the founder?':'Could you introduce me to '+x.name+' for a short conversation?')+' I’d like to discuss '+({distribution:'audience fit and a small acquisition test',financing:'the funding timeline and investment range','a product integration':'a first shared workflow','a pilot':'a pilot and how to measure it',sales:'a potential sales partnership'}[s.topic]||'a practical first step')+'.')
 box.oninput=()=>{drafts.set(x.key,box.value);send.disabled=!box.value.trim()}
 send.disabled=!box.value.trim()
 send.onclick=()=>{if(!box.value.trim()||s.stage!=='draft')return;s.note=box.value;s.stage='sent';drafts.delete(x.key);chat()}
}
async function load(){
 let live=true
 const get=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(typeof startScout==='function'?(url.startsWith('https://')?7200:22000):60000)});if(!r.ok)throw Error();return r.json()}
 const [{projects},profiles]=await Promise.all([get(exchange+'/api/discovery').then(d=>{if(!d.projects?.length)throw Error();return d}).catch(()=>{live=false;return get('directory.json')}),get('profiles.json').catch(()=>({}))])
 for(const x of projects){
 const names=[...new Set(decode(x.founder).split(',').map(n=>n.trim()).filter(Boolean))]
 for(const name of names.length?names:[x.name+' team']){
 const key=x.domain+'|'+name,meta=profiles[key]||{},role=meta.title?.replace(/^Founder\//,'Founder & ')||(names.length?'Founder':'Founder not listed')
 const label=normalize([x.domain,x.name,name].join(' '))
 teams.push({...x,...meta,key,nameOrg:decode(x.name),name,role,team:!names.length,label,text:label+' '+normalize([x.category,x.description,role].join(' '))})
 }}
 const rank=x=>(x.photo?8:0)+(/\bCEO\b/i.test(x.role)?4:0)+(x.founder_bio?2:0)+(x.team?0:1)
 teams.sort((a,b)=>rank(b)-rank(a))
 if(!localStorage.getItem('exchange-saved-v2')){
 const old=JSON.parse(localStorage.getItem('exchange-stars')||'[]')
 saved=old.map(i=>['pingo.ai|Michael Xing','gojiberry.ai|Pierre-Eliott Lallemant','rezora.io|Aidan Richards'][i]).filter(Boolean)
 localStorage.setItem('exchange-saved-v2',JSON.stringify(saved))
 }
 teams.forEach((x,i)=>x.i=i)
 $('#coverage').textContent=(live?'Live Exchange':'Exchange snapshot · Dec 18, 2026')+' · '+projects.length.toLocaleString()+' projects'
 const params=new URLSearchParams(location.search),domain=params.get('company')?.toLowerCase(),person=params.get('person')
 if(domain){const found=teams.filter(x=>x.domain===domain);const match=found.find(x=>x.name===person)||(!person&&found[0]);if(match)pick(match.i);else matches(domain,found)}
 else if(typeof startScout==='function')startScout()
 else home()
}
if(typeof startScout==='function'&&!directoryMode){
 startScout()
}else{
view.innerHTML='<p>Loading Exchange projects and founder profiles…</p>'
load().catch(e=>{console.error(e);view.innerHTML='<button onclick="location.reload()">Retry loading projects</button>'})

}
// Keep the floating search shortcut clear of directory actions on narrow screens.
function syncShortcut(){
 const shortcut=$('#compose'),directory=$('.directory')
 if(shortcut)shortcut.style.display=innerWidth<1260&&directory&&directory.getBoundingClientRect().top<innerHeight?'none':''
}
addEventListener('scroll',syncShortcut,{passive:true})
addEventListener('resize',syncShortcut)
new MutationObserver(syncShortcut).observe(view,{childList:true,subtree:true})
