const ScoutShowcase=(()=>{
 const R=ScoutRecommend
 const inMark='<b class="in-mark" aria-hidden="true">in</b>'
 const settings=()=>scIcon('M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z')
 const close=()=>scIcon('M6 6l12 12M18 6 6 18')
 const arrow=()=>scIcon('M5 12h14m-6-6 6 6-6 6')
 function portrait(p){
  const initials=p.name.split(/\s+/).slice(0,2).map(n=>n[0]).join('')
  return `<span aria-hidden="true" class="person-photo">${esc(initials)}<img src="${esc(p.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`
 }
 function photos(root,people){
  const byUrl=new Map(people.map(p=>[p.photo,p]))
  for(const img of root.querySelectorAll('.person-photo img')){
   const crop=byUrl.get(img.getAttribute('src'))?.crop
   if(crop)img.style.objectViewBox=crop
   img.onerror=()=>img.remove()
   if(img.complete&&!img.naturalWidth)img.remove()
  }
 }
 const pathNote=(linkedin,company,name)=>{
  const route=ScoutConnections.match(linkedin,company,name)
  if(route.direct)return 'Already in your LinkedIn export'
  if(route.via)return `Your export lists ${route.via} at ${company}.`
  return ''
 }
 function popup(label){
  const d=document.createElement('dialog')
  d.className='people-dialog'
  d.setAttribute('aria-label',label)
  d.innerHTML=`<button class="close-dialog" aria-label="Close">${close()}</button><div class="dialog-body"></div>`
  d.querySelector('.close-dialog').onclick=()=>d.close()
  d.onclick=e=>{if(e.target===d)d.close()}
  d.onclose=()=>d.remove()
  document.body.append(d)
  return d
 }
 function personCard(p,i,related=false){
  return `<article class="roster-person">
   <button type="button" ${related?'data-related-person':'data-person'}="${i}" aria-label="View and message ${esc(p.name)}">
    <span class="profile-byline">${portrait(p)}<span><strong>${esc(p.name)}</strong><small>${esc(p.role)} · ${esc(p.company)}</small></span></span>
    <span class="message-icon" aria-hidden="true">${scIcon('M20.5 11.5c0 4.45-3.8 8-8.5 8a9 9 0 0 1-3.7-.8L3.5 20l1.35-4.4a7.6 7.6 0 0 1-1.35-4.1c0-4.45 3.8-8 8.5-8s8.5 3.55 8.5 8ZM8.5 10h7m-7 3.5h4.5')}</span>
    <span class="roster-note">${esc(p.description)}</span>
    <span class="roster-foot">${esc(pathNote(p.linkedin,p.company,p.name)||'View & message')} ${arrow()}</span>
   </button></article>`
 }
 function ask(p){
  if(p.ask)return p.ask
  if(p.investor)return `What do you look for in a team before its first institutional round at ${p.company}?`
  if(p.field==='research')return 'Which research result changed what you decided to build, and how did you test it with users?'
  if(p.prior){
   if(/trading|exchange|coinbase|auction/i.test(p.prior))return 'In your experience with trading platforms, what makes participants trust a new market enough to trade?'
   const where=p.prior==='commercial insurance marketplace'?'your insurance marketplace':p.prior
   return `At ${where}, what helped buyers and sellers trust each other early on?`
  }
  const prompt={
   voice:'Which real conversations were hardest to get right when you first shipped?',
   developer:'What helped developers move from a first test to using your product in production?',
   sales:'How did you identify the buyers most likely to respond to your first outreach?'
  }
  return `Thinking back to your early work at ${p.company}, ${(prompt[p.field]||'Which customer problem did you decide to solve first, and why?').replace(/^./,s=>s.toLowerCase())}`
 }
 function person(p){
  const dialog=popup(p.name),body=dialog.querySelector('.dialog-body')
  const path=pathNote(p.linkedin,p.company,p.name)
  const {via}=R.network(p)
  const question=ask(p)
  const fromYC=p.source?.startsWith('https://www.ycombinator.com/')
  body.innerHTML=`<div class="profile-byline">${portrait(p)}<div><h2>${esc(p.name)}</h2><small>${esc(p.role)} · ${esc(p.company)}</small></div></div>
  ${p.why?`<h3>Why this match</h3><p>${esc(p.why)}</p>`:''}
  <h3>${p.investor?'Investment focus':p.field==='research'?'Research experience':p.prior?'Marketplace experience':'What they’re building'}</h3>
  <p>${esc(p.description)}</p>
  <div class="source-line">${link(p.source,fromYC?'YC company record':'Public record')} ${p.source!==p.website?link(p.website,'Company website'):''}</div>
  <small class="record-note">${p.prior?'Experience and any figures are self-reported in the founder’s bio.':'Based on public records. Roles may have changed.'}</small>
  ${path?`<div class="intro-path">${esc(path)}${via?` <button data-bridge>Ask for an introduction</button>`:''}</div>`:''}
  <div data-editor></div>`
  photos(body,[p])
  const editor=body.querySelector('[data-editor]'),bridge=body.querySelector('[data-bridge]')
  let intro=false
  const compose=()=>{
   if(bridge)bridge.textContent=intro?'Message '+p.name:'Ask for an introduction'
   return ScoutSend.mount(editor,intro?{
    name:via,subject:'An introduction to '+p.name,
    text:`Hi ${via.split(' ')[0]}, do you know ${p.name} at ${p.company}? I’m curious about ${p.prior||p.company}. If you know them and feel comfortable, would you introduce us?`
   }:{...p,subject:'A question about '+(p.prior||p.company),
    text:`Hi ${p.name.split(' ')[0]}, ${question.replace(/^./,s=>s.toLowerCase())} I’d love to learn from your experience.`})
  }
  const field=compose()
  if(bridge)bridge.onclick=()=>{intro=!intro;compose().focus()}
  dialog.showModal()
  field.focus({preventScroll:true})
 }
 function personalize(onchange){
  const dlg=popup('Personalize recommendations'),body=dlg.querySelector('.dialog-body')
  const controller=new AbortController()
  let revision=0
  dlg.addEventListener('close',()=>controller.abort())
  body.innerHTML=`<h2>Who should you meet?</h2>
   <p>Choose your role for a first shortlist, or describe what you’re working on.</p>
   <div class="role-choices">${Object.entries(R.roles).map(([k,v])=>`<button data-role="${k}" aria-pressed="${R.profile.role===k}">${v}</button>`).join('')}</div>
   <div class="brief-entry"><input aria-label="Headline or goal" maxlength="320" placeholder="LinkedIn headline or goal"><button aria-label="Match people" disabled>${arrow()}</button></div>
   <div class="import-zone"><h3>${inMark} Use LinkedIn data</h3>
   <p>Choose a Profile.csv to match your work, or Connections.csv to spot people you know at the same company.</p>
   <input type="file" accept=".csv,text/csv" hidden multiple><button data-file>Choose LinkedIn export</button>
   <small>${ScoutConnections.count()?ScoutConnections.count()+' connections in this tab. ':''}Files stay in this tab. Only role, goal and topic settings are saved on this device.</small></div>
   <div role="status"></div><button class="forget-choice" data-forget>Clear preferences and connections</button>`
  const field=body.querySelector('[aria-label="Headline or goal"]'),go=field.nextElementSibling,status=body.querySelector('[role=status]')
  const picker=body.querySelector('input[type=file]')
  const apply=profile=>{
   revision++
   R.save(profile)
   dlg.close()
   onchange()
  }
  const analyze=async text=>{
   const ticket=++revision
   status.textContent='Matching your role and goal…'
   go.disabled=true
   const pref=await R.interpret(text,controller.signal).catch(()=>null)
   if(!dlg.open||ticket!==revision)return
   if(pref&&Object.keys(pref).length){apply(pref);return}
   status.textContent='I couldn’t identify a role or goal. Pick a role above to get started.'
   go.disabled=!field.value.trim()
  }
  body.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>apply({role:b.dataset.role}))
  field.oninput=()=>{revision++;go.disabled=!field.value.trim();status.textContent=''}
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go.click()}
  go.onclick=()=>analyze(field.value.trim())
  body.querySelector('[data-file]').onclick=()=>picker.click()
  picker.onchange=async()=>{
   const ticket=++revision
   let headline=''
   try{
    const files=Array.from(picker.files)
    if(!files.length)return
    for(const file of files){
     if(file.size>12*1024*1024)throw Error('Choose an export smaller than 12 MB.')
     const text=await file.text()
     if(ticket!==revision||!dlg.open)return
     const packet=ScoutConnections.load(text)
     if(packet.type==='profile')headline=packet.headline
    }
    if(headline)await analyze(headline)
    else{dlg.close();onchange()}
   }catch(error){status.textContent=error.message}
   finally{picker.value=''}
  }
  const reset=body.querySelector('[data-forget]')
  reset.hidden=!ScoutConnections.count()&&!Object.keys(R.profile).length&&!Object.keys(R.recent).length
  reset.onclick=()=>{ScoutConnections.clear();apply({})}
  dlg.showModal()
 }
 function head(label,key){
  return `<div class="discovery-head"><h2>${label}</h2><div class="rail-controls"><button data-prev="${key}" aria-label="Previous ${key}">${icon('left')}</button><button data-next="${key}" aria-label="Next ${key}">${icon('right')}</button></div></div>`
 }
 function mount(root){
  const lists=R.collections()
  let chosen=null,extra=[],revision=0,showing=[],page=0,total=0
  const size=9
  const header=document.querySelector('header')
  header.querySelector('.configure-people')?.remove()
  const tune=document.createElement('button')
  tune.className='configure-people'
  header.append(tune)
  root.innerHTML=`<div class="featured-people">${head('People to meet','people')}<div class="match-reason"></div><div class="people-strip" id="people-rail"></div></div>
  ${head('Curated lists','lists')}<div class="people-strip" id="lists-rail">${lists.map((l,i)=>`<button class="roster-group" data-list="${i}" aria-pressed="false"><strong>${esc(l.title)}</strong><span><span class="roster-stack">${l.people.slice(0,3).map(portrait).join('')}</span>${l.people.length} people ${arrow()}</span></button>`).join('')}</div>`
  const q=s=>root.querySelector(s),cards=q('#people-rail'),shelf=q('#lists-rail')
  const count=document.createElement('small')
  count.className='people-count'
  q('.featured-people .rail-controls').prepend(count)
  const update=key=>{
   if(key==='people'){
    count.textContent=`${page+1}–${page+showing.length} of ${total}`
    q('[data-prev="people"]').disabled=!page
    q('[data-next="people"]').disabled=page+size>=total
    return
   }
   const rail=q('#'+key+'-rail')
   q('[data-prev="'+key+'"]').disabled=rail.scrollLeft<2
   q('[data-next="'+key+'"]').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2
  }
  for(const [key,node] of [['people',cards],['lists',shelf]]){
   node.onscroll=()=>update(key)
   const step=dir=>{
    if(key==='people'){
     page+=size*dir
     render()
     q('.featured-people').scrollIntoView({block:'start'})
     return
    }
    const advance=node.children[1]?.offsetLeft-node.firstElementChild.offsetLeft
    if(advance)node.scrollBy({left:dir*advance,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
   q('[data-prev="'+key+'"]').onclick=()=>step(-1)
   q('[data-next="'+key+'"]').onclick=()=>step(1)
  }
  const observer=new ResizeObserver(()=>{
   if(!root.isConnected)return observer.disconnect()
   update('people');update('lists')
  })
  observer.observe(root)
  photos(shelf,lists.flatMap(l=>l.people))
  function render(){
   const list=lists.find(l=>l.key===chosen)
   const pref={...R.profile,...R.recent}
   const active=[R.roles[pref.role],R.fields[pref.field],R.goals[pref.goal]].filter(Boolean)
   tune.innerHTML=`${settings()} ${Object.keys(R.profile).length||ScoutConnections.count()?'My profile':'Personalize'}`
   const heading=q('.featured-people h2')
   heading.innerHTML=`${esc(list?.title||(active.length?'Recommended for you':'People to meet'))}${list?`<button data-reset>All picks ${close()}</button>`:''}`
   const reason=q('.match-reason')
   const network=ScoutConnections.count()
   reason.innerHTML=list?'':`${active.length?`<button data-tune>${Object.keys(R.recent).length?'Recent search':'Your profile'} · ${esc(active.join(' · '))}</button>`:''}${network?`<button data-tune>${network} LinkedIn connection${network===1?'':'s'} in this tab</button>`:''}`
   shelf.querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(lists[i].key===chosen)))
   const all=list?list.people:R.rank(lists,extra)
   total=all.length
   showing=all.slice(page,page+size)
   cards.innerHTML=showing.map((p,i)=>personCard(p,i)).join('')
   photos(cards,showing)
   cards.scrollLeft=0
   update('people');update('lists')
  }
  function refresh(){
   const ticket=++revision
   chosen=null;extra=[];page=0
   render()
   if(R.profile.field||R.recent.field)R.professionals().then(pool=>{
    if(!root.isConnected||ticket!==revision)return
    extra=pool
    if(!chosen&&!page&&!cards.contains(document.activeElement))render()
   })
  }
  tune.onclick=()=>personalize(refresh)
  root.onclick=e=>{
   const control=e.target.closest('button')
   if(!control)return
   const {person:i,list:group,reset,tune:adjust}=control.dataset
   if(i!=null)person(showing[i])
   if(adjust!=null)tune.click()
   if(group!=null||reset!=null){
    page=0
    const next=lists[group]?.key
    chosen=next===chosen?null:next
    render()
    q('.featured-people').scrollIntoView({block:'start'})
    if(reset!=null)tune.focus({preventScroll:true})
   }
  }
  refresh()
  return refresh
 }
 // Never identify a face by name alone. Require the same personal URL too.
 function knownPerson(x){
  const url=!x.linkedinConflict&&PeopleScout.profileURL(x.li)
  if(!url)return
  return window.ScoutRoster.flatMap(l=>l.people).find(p=>p.name===x.name&&PeopleScout.profileURL(p.linkedin)===url)
 }
 async function related(root,d){
  const {people,note}=await ScoutRelated.suggest(d)
  if(!root.isConnected||!people.length)return
  const confirmed=d.candidates.filter(x=>x.confirmed).length
  const label=root.closest('.net-done').querySelector('.net-heading h2 small')
  if(!confirmed){
   const heading=root.closest('.net-done').querySelector('.net-heading h2')
   heading.textContent=people.length+' related '+(people.length===1?'person':'people')
   const info=document.createElement('small')
   info.textContent='No exact match confirmed'
   heading.append(info)
  }else if(label)label.textContent=`${confirmed+people.length} people · ${confirmed} best ${confirmed===1?'match':'matches'} · ${people.length} related`
  root.innerHTML=`<h3>Related people <small>${people.length}</small></h3><p>${esc(note)}</p>
   <div class="related-grid">${people.map((p,i)=>personCard(p,i,true)).join('')}</div>`
  photos(root,people)
  root.onclick=e=>{
   const b=e.target.closest('[data-related-person]')
   if(b)person(people[b.dataset.relatedPerson])
  }
 }
 return {mount,pathNote,knownPerson,portrait,photos,related}
})()
