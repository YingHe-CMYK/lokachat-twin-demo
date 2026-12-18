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
const link=(u,label)=>safe(u)?`<a target="_blank" rel="noopener noreferrer" href="${safe(u)}">${esc(label)} ↗</a>`:''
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
 return ids.length?`<div class="matches"><h2>${new Set(ids.map(x=>x.domain)).size.toLocaleString()} projects · ${ids.filter(x=>!x.team).length.toLocaleString()} founder listings</h2><div id="people">${batch(0)}</div></div>`:'<section>No matches. Try a company name, founder or domain.<nav><button onclick="home()">Browse all</button></nav></section>'
}
function batch(start){
 return listing.slice(start,start+24).map(x=>`<button class="founder" onclick="pick(${x.i})">${photo(x)}<span><b>${esc(x.name)}</b><small>${esc(x.role)} · ${esc(x.nameOrg)}</small></span>${icon('right')}</button>`).join('')+(listing.length>start+24?`<button onclick="this.outerHTML=batch(${start+24})">Show more</button>`:'')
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
   for(let start=24;start<count&&$('#people button:not(.founder)');start+=24)$('#people button:not(.founder)').outerHTML=batch(start)
   scrollTo(0,y)}
 }
 selected=teams[i];document.body.classList.add('detail');profile()
 if(ask)answer(['','What does the team build?','Who founded this project?','How can I reach the team?','What revenue is reported?'][ask])
}
function shell(content){
 view.innerHTML=`<div class="profile"><div class="switch">${action('Back','left','back()')}<button aria-pressed="${!content}" onclick="profile()">Profile</button><button aria-pressed="${!!content}" onclick="chat()">Chat</button></div><div id="content"></div><form id="ask"><input aria-label="Ask Twin" placeholder="Ask Twin about ${esc(selected.name)}">${action('Voice search','mic','voice()')}<button aria-label="Send question">${icon('send')}</button></form><small id="status" role="status"></small></div>`
 $('#ask').onsubmit=e=>{e.preventDefault();answer($('#ask input').value.trim())}
}
const project=x=>exchange+'/#company/'+encodeURIComponent(x.domain)
function identity(x){return `<div class="identity">${photo(x)}<span><b>${esc(x.name)}</b><small>${esc(x.role)} · ${esc(x.nameOrg)}</small></span></div>`}
function profile(){
 const x=selected;shell(false)
 const prompts=[x.founder_bio?'What is their background?':'What does the team build?', 'How can I reach the team?']
 if(x.founder)prompts.push('Who founded this project?')
 if(x.mrr!=null)prompts.push('What revenue is reported?')
 if(x.founder_bio)prompts.push('What does the team build?')
 const peers=teams.filter(y=>y.domain===x.domain&&x!==y)
 $('#content').innerHTML=`<div class="hero">${identity(x)}<p>${esc(x.founder_bio||x.description||x.category)}</p>
 <nav><button class="primary" onclick="draftIntro()">Contact team</button><button onclick="star(this)">${saved.includes(x.key)?'♥ Saved':'♡ Save'}</button><button onclick="share(this)">Share</button>${link(x.linkedin_url,'LinkedIn')}${link(x.twitter_url,'X')}</nav></div>
 <h2><span>Ask Twin about…</span>${action('Previous','left','move(-1)')+action('Next','right','move(1)')}</h2>
 <div class="rail">${prompts.map(q=>`<button class="row" onclick="answer(this.firstChild.textContent)"><strong>${q}</strong><small>${esc(x.nameOrg)}　↗</small></button>`).join('')}</div>
 <h2>Public record</h2><section><b>${esc(x.nameOrg)}</b><p>${esc(x.description)}</p><small id="route">Checking public contact details…</small><nav>${link(project(x),'Exchange profile')} ${link(x.founder_source,'Founder source')} ${link(x.photoSource,'Photo source')}</nav></section>
 ${peers.length?'<h2>Also on this team</h2>'+peers.map(y=>`<button class="founder" onclick="pick(${y.i})">${identity(y)}${icon('right')}</button>`).join(''):''}`
 const target=$('#route');channel(x).then(c=>target.innerHTML=c);scrollTo(0,0)
}
async function channel(x){
 if(!channels.has(x.domain))channels.set(x.domain,(async()=>{
 try{
 const r=await fetch(exchange+'/api/twin-contact/'+encodeURIComponent(x.domain),{signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error()
 const record=await r.json(),p=ExchangeTwinContacts.contactFor(x.domain,record)
 if(p?.email)return 'Project inbox · '+esc(p.email)+' '+link(record.contact.sourceUrl,'Source')
 if(p?.profile)return link(p.profile,'Public project contact')
 }catch{}
 return link(x.linkedin_url,'LinkedIn')||link(x.twitter_url,'X')||link(x.url,'Check the project website')||'No public contact available.'
 })())
 return channels.get(x.domain)
}
function historyFor(x){if(!messages.has(x.key))messages.set(x.key,[]);return messages.get(x.key)}
async function answer(q){
 if(!q)return
 const x=selected,h=historyFor(x),item={q,a:'Looking up the Exchange record…'}
 h.push(item);chat()
 if(/reach|contact|email|联系/i.test(q))item.a=await channel(x)
 else if(/linkedin|twitter|social/i.test(q))item.a=[link(x.linkedin_url,'LinkedIn'),link(x.twitter_url,'X')].filter(Boolean).join(' · ')||'No personal social profile is listed.'
 else if(/where|location|based|地区/i.test(q))item.a=esc(x.location_label||x.country_code||'The directory does not list a location.')
 else if(/revenue|mrr|收入/i.test(q))item.a=x.mrr!=null?'Reported MRR · $'+Number(x.mrr).toLocaleString()+' '+esc(x.metric_date)+' '+link(x.metric_source,'Source'):'No monthly revenue figure is listed.'
 else if(/found|team members|创始/i.test(q))item.a=esc(decode(x.founder)||'No founder is listed.')+' '+link(x.founder_source,'Source')
 else if(/bio|background|experience|经历/i.test(q))item.a=esc(x.founder_bio||'No public biography is listed.')+' '+link(x.founder_source,'Source')
 else if(/build|product|what|项目|做什么/i.test(q))item.a=esc(x.description||x.category)+' '+link(project(x),'Exchange')
 else item.a='I can look up the product, founders, revenue or contact route. For other questions, draft a message to the team.'
 if(selected===x&&$('#thread')&&!$('#simulate'))chat()
}
function chat(){
 const x=selected;shell(true)
 const welcome=historyFor(x).length?'':`<div class="welcome"><b>Start a conversation</b><p>Ask Twin about ${esc(x.nameOrg)} or prepare an introduction for the team.</p><nav><button onclick="answer(this.textContent)">What do they build?</button><button onclick="answer(this.textContent)">Who founded it?</button><button onclick="answer(this.textContent)">How can I reach them?</button></nav></div>`
 $('#content').innerHTML='<div class="chatHead">'+identity(x)+'</div><small>Twin uses public records. You’re not messaging the founder.</small>'+welcome+'<div id="thread">'+historyFor(x).map(m=>`<p class="query">${esc(m.q)}</p><section>${m.a}</section>`).join('')+'</div><button class="primary" onclick="draftIntro()">Draft introduction</button>'
 scrollTo(0,document.body.scrollHeight)
}
function draftIntro(){
 const x=selected;chat()
 $('#content>.primary').remove();$('.welcome')?.remove()
 $('#thread').insertAdjacentHTML('beforeend','<section><b>Introduction · '+esc(x.nameOrg)+'</b><p id="contact">Checking contact…</p><textarea aria-label="Edit introduction"></textarea><small>Demo only. No real message will be sent.</small><nav><button class="primary" id="simulate">Simulate sending</button><button onclick="chat()">Cancel</button></nav></section>')
 const route=$('#contact'),box=$('#thread textarea'),send=$('#simulate')
 channel(x).then(c=>route.innerHTML=c)
 box.value=drafts.get(x.key)??'Hello '+x.nameOrg+' team, I found your project on Cash Flow Exchange. '+(x.team?'Could you connect me with the founder?':'Could you put me in touch with '+x.name+'?')+' I’d like to explore a possible partnership. Would you be open to a short call?'
 box.oninput=()=>{drafts.set(x.key,box.value);send.disabled=!box.value.trim()}
 send.disabled=!box.value.trim()
 send.onclick=()=>{if(!box.value.trim())return;drafts.delete(x.key);historyFor(x).push({q:box.value,a:'Simulated reply · Thanks for your interest. Could we set up a short call next week?'});chat();$('#thread').insertAdjacentHTML('beforeend','<button id="accept">Simulate accepting</button>');$('#accept').onclick=()=>{historyFor(x).push({q:'Please suggest two meeting times.',a:'Demo · Waiting for meeting times.'});chat()}}
 scrollTo(0,document.body.scrollHeight)
}
async function load(){
 let live=true
 const get=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error();return r.json()}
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
 else home()
}
view.innerHTML='<p>Loading Exchange projects and founder profiles…</p>'
load().catch(e=>{console.error(e);view.innerHTML='<button onclick="location.reload()">Retry loading projects</button>'})
