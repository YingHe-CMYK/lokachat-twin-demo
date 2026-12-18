const $=s=>document.querySelector(s)
const icons={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',edit:'M13 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7 M10 14l1-4 8-8 3 3-8 8z',send:'M12 21V3m-7 7 7-7 7 7'}
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const topics=['All','Language learning','Sales automation','Voice AI','Financing','Partnerships','Subscriptions','Lead generation','Customer service','Education']
const groups=[[0,1,2],[0],[1],[2],[0,1,2],[0,1,2],[0],[1],[2],[0]]
const cards=[
 ['Financing a language app',[0]],['Automating sales outreach',[1]],['Handling calls with voice AI',[2]],['Exploring AI partnerships',[1,2,0]],['Finding subscription founders',[0]],['Reaching B2B teams',[2,1]]]
const ideas=[
 ['Who can I ask about <mark>AI for sales and support</mark>?',[1,2]],
 ['Which founders could discuss <mark>revenue-based financing</mark>?',[0,1,2]],
 ['Who builds tools for <mark>speaking practice</mark>?',[0]],
 ['Who can automate <mark>incoming calls</mark> for a service business?',[2]]]
const reasons=['Pingo builds a language app around speaking practice. Michael is a starting point for questions about subscriptions and product partnerships.','Gojiberry AI focuses on sales prospecting. Pierre-Eliott is a relevant contact for outbound workflows and lead generation.','Rezora IO builds voice agents for service businesses. Aidan is a fit for questions about handling customer calls.']
const tags=['pingo education language learning speaking subscriptions consumer tutoring 语言 教育 订阅','gojiberry sales prospecting outbound leads marketing automation b2b 销售 获客','rezora voice agents customer support calls local services b2b phone 语音 客服']
const initials=x=>x.name.split(' ').map(w=>w[0]).join('')
let saved=JSON.parse(localStorage.getItem('exchange-stars')||'[]'),topic=0,search='',current,rec
function action(label,key,fn){return `<button type="button" class="icon" title="${label}" aria-label="${label}" onclick="${fn}">${icon(key)}</button>`}
function home(q=''){
 current=null;search=q;topic=0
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
function find(q){
 const text=q.toLowerCase().split(/#company\/|company=/).pop().split(/[?&]/)[0]
 if(/#company\/|company=|https?:/.test(q))return teams.map((x,i)=>x.domain===text.replace(/\/$/,'')||q.toLowerCase().split('/')[2]===x.domain?i:-1).filter(n=>n>=0)
 const scores=teams.map((x,i)=>({i,n:(tags[i]+' '+x.name.toLowerCase()).split(' ').filter(w=>text.includes(w)).length}))
 const hits=scores.filter(x=>x.n).sort((a,b)=>b.n-a.n).map(x=>x.i)
 return hits.length?hits:/financ|founder|partner|capital|funding|融资|创始人|合作|\bai\b/.test(text)?[0,1,2]:[]
}
function filterBy(i){topic=i;search='';$('textarea').value='';results()}
function reorder(list){const i=list.findIndex(([title,people])=>relevant(title)&&people.some(n=>groups[topic].includes(n)));if(i>=0)list.push(...list.splice(i,1));results()}
function move(d){const rail=$('.rail');rail.scrollBy({left:d*($('.row').offsetWidth+12),behavior:'smooth'})}
function dots(){
 const rail=$('.rail')
 document.querySelectorAll('#dots button').forEach((b,i)=>b.classList.toggle('current',i===Math.round(rail.scrollLeft/($('.row').offsetWidth+12))))
}
function relevant(title){
 if(topic===4)return /financ/i.test(title)
 if(topic===5)return /partner|B2B|sales and support|speaking practice/i.test(title)
 return !topic||!/partnerships|revenue-based|B2B/i.test(title)
}
function results(){
 document.querySelectorAll('#topics button').forEach((b,i)=>b.setAttribute('aria-pressed',i===topic))
 const ids=search.trim()?find(search.trim()):groups[topic]
 const quick=cards.map(([title,people],i)=>({title,i,people:people.filter(n=>ids.includes(n))})).filter(x=>x.people.length&&relevant(x.title))
 if(search.trim()){$('#rows').innerHTML=list(ids);return}
 $('#rows').innerHTML=`<h2><span>Quick start</span>${quick.length>1?action('Shuffle topics','shuffle','reorder(cards)')+action('Previous topics','left','move(-1)')+action('More topics','right','move(1)'):''}</h2>
 <div class="rail" onscroll="dots()">${quick.map(({title,i,people})=>{const x=teams[people[0]];return `<button class="row" onclick="openItem(cards,${i})"><strong>${title}</strong><small>Founder match</small><div class="person"><i>${initials(x)}</i><span>${x.name.split(' ')[0]} · ${x.organization}</span>${people.length>1?' +'+(people.length-1):''}<b>${icon('edit')}</b></div></button>`}).join('')}</div>
 <div id="dots">${quick.map((x,i)=>`<button aria-label="Topic ${i+1}" onclick="document.querySelectorAll('.row')[${i}].scrollIntoView({block:'nearest',inline:'start'})"></button>`).join('')}</div>
 <h2><span>Dive deeper</span>${ideas.filter(([title,people])=>relevant(title)&&people.some(n=>ids.includes(n))).length>1?action('Shuffle questions','shuffle','reorder(ideas)'):''}</h2><div class="grid">${ideas.map(([title,people],i)=>{let a=people.filter(n=>ids.includes(n));return a.length&&relevant(title)?`<button class="idea" onclick="openItem(ideas,${i})"><span>${title}</span><small>${a.map(n=>initials(teams[n])).join(' · ')}　${a.length} founder${a.length>1?'s':''}<b>${icon('edit')}</b></small></button>`:''}).join('')}</div>`
 dots()
}
function openItem(set,i){matches(set[i][0].replace(/<[^>]+>/g,''),set[i][1].filter(n=>groups[topic].includes(n)))}
function list(ids){
 return ids.length?'<div class="matches"><h2>Top founder matches</h2>'+ids.map(i=>{const x=teams[i];return `<section><div class="line"><i>${initials(x)}</i><span><b>${x.name}</b><small>${x.role} · ${x.organization}</small></span></div><p>${reasons[i]}</p><nav><button aria-label="Save ${x.name}" aria-pressed="${saved.includes(i)}" onclick="star(${i},this)">${saved.includes(i)?'♥':'♡'}</button><button onclick="shareLink(${i},this)">Share</button><a href="${x.source}" target="_blank" rel="noopener">Source ↗</a><button class="primary" onclick="pick(${i})">Contact</button></nav></section>`}).join('')+'</div>':'<section>No matches here yet. This demo covers Pingo, Gojiberry AI and Rezora IO.<nav><button onclick="home()">Explore all founders</button></nav></section>'
}
function matches(title,ids){
 current=[title,ids]
 view.innerHTML=`<div class="matches"><nav>${action('Back to discovery','left','home()')}<form><input aria-label="Search founders">${action('Voice search','mic','voice()')}<button aria-label="Search">${icon('send')}</button></form></nav><div id="status" role="status"></div>${list(ids)}</div>`
 bind(title);scrollTo(0,0)
}
function star(i,b){saved=saved.includes(i)?saved.filter(n=>n!==i):[...saved,i];localStorage.setItem('exchange-stars',JSON.stringify(saved));b.textContent=saved.includes(i)?'♥':'♡';b.setAttribute('aria-pressed',saved.includes(i));if(current?.[0]==='Saved founders'&&!$('#rows'))matches('Saved founders',saved)}
async function shareLink(i,b){const url=new URL(location.href);url.search='?company='+teams[i].domain;try{await navigator.clipboard.writeText(url.href);b.textContent='Copied'}catch{prompt('Copy founder link',url.href)}}
