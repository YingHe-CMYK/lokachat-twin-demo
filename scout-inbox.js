// Private two-party conversations. Public profiles are never login identities.
// Only the invite holder can join. Display names are device-local labels.
const ScoutInbox=(()=>{
 const api='https://lokachat-scout-messages.yinghe-vela-live.workers.dev'
 const live=location.origin==='https://yinghe-cmyk.github.io'||(location.origin==='http://127.0.0.1:8998'&&new URLSearchParams(location.search).get('messages')==='live')
 const uuid=/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i
 const prefix='lokachat.thread.v1.'
 const rooms=new Map(),historyByRoom=new Map(),inFlight=new Set(),drafts=new Map()
 let dialog,button,active='',page='list',cursor=0
 const item=k=>[...rooms.values()].find(r=>r.key===k&&r.side==='owner')
 const ordered=()=>[...rooms.values()].sort((a,b)=>b.time-a.time)
 const say=(el,s)=>{if(el)el.textContent=s}
 function storageOK(){
  try{localStorage.setItem(prefix+'check','1');localStorage.removeItem(prefix+'check');return true}catch{return false}
 }
 function load(){
  try{
   for(const key of Object.keys(localStorage)){
    if(!key.startsWith(prefix))continue
    const r=JSON.parse(localStorage.getItem(key))
    if(r&&uuid.test(r.room)&&uuid.test(r.token)&&key===prefix+r.room&&['owner','guest'].includes(r.side))rooms.set(r.room,r)
   }
  }catch{}
 }
 function store(r){
  rooms.set(r.room,r)
  // Text and invite credentials are fetched from the service, never saved here.
  const {room,key,token,side,name,time,seen,joined,latest,learningKey,learningChannel,learningStrategy}=r
  try{localStorage.setItem(prefix+room,JSON.stringify({room,key,token,side,name,time,seen,joined,latest,learningKey,learningChannel,learningStrategy}))}catch{}
  badge()
 }
 function forget(r){
  rooms.delete(r.room);historyByRoom.delete(r.room);drafts.delete(r.room)
  try{localStorage.removeItem(prefix+r.room)}catch{}
  badge()
 }
 function badge(){
  if(!button)return
  const n=ordered().filter(r=>r.latest>r.seen).length
  button.querySelector('i').textContent=n||''
  button.setAttribute('aria-label',n?'Messages, '+n+' unread conversations':'Messages')
 }
 function failure(e){
  return ({403:'Access denied. Check the invitation.',404:'This chat has expired or was removed.',409:'This invitation or message has already been used.',413:'Shorten the message and try again.',429:'This chat has reached a limit. Please wait before retrying.'})[e.code]||'Could not confirm with Messages. Check your connection and try again.'
 }
 async function request(action,payload){
  const response=await fetch(api+'/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(14000)})
  if(!response.ok)throw Object.assign(Error(),{code:response.status})
  return response.json()
 }
 const auth=r=>({room:r.room,token:r.token})
 function apply(r,data){
  const old=historyByRoom.get(r.room)||[],oldSeqs=new Set(old.map(m=>m.seq)),merged=new Map(old.map(m=>[m.seq,m]))
  for(const m of data.messages||[])merged.set(m.seq,m)
  const list=Array.from(merged.values()).sort((a,b)=>a.seq-b.seq).slice(-100)
  historyByRoom.set(r.room,list)
  const oldKey=[r.time,r.latest,r.seen,r.joined].join('/')
  const was=r.joined
  r.joined=!!(was||data.joined)
  r.invite=r.joined?'':uuid.test(data.invite)?data.invite:r.invite
  const latest=list.at(-1)
  if(latest){
   r.time=Number(latest.time)||r.time
   r.latest=latest.seq
   if(latest.side===r.side||active===r.room&&dialog?.open&&!document.hidden)r.seen=r.latest
  }
  if(r.side==='owner'&&r.joined&&r.learningKey){
   if(!was&&list.some(m=>m.side===r.side))document.dispatchEvent(new CustomEvent('scout-delivery',{detail:{learningKey:r.learningKey,name:r.name,channel:r.learningChannel||'LokaChat',strategy:r.learningStrategy||'Unclassified',delivered:true,simulated:false}}))
   for(const message of list)if(message.side!==r.side&&!oldSeqs.has(message.seq))document.dispatchEvent(new CustomEvent('scout-incoming',{detail:{learningKey:r.learningKey,room:r.room,sequence:message.seq}}))
  }
  if(!rooms.has(r.room)||oldKey!==[r.time,r.latest,r.seen,r.joined].join('/'))store(r)
 }
 function mount(){
  if(!live)return
  load()
  button=document.createElement('button')
  button.className='scout-inbox-button'
  button.innerHTML=`${scIcon('M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5')}<span>Messages</span><i></i>`
  const head=document.querySelector('header')
  head.insertBefore(button,head.querySelector('.configure-people'))
  button.onclick=listView
  badge()
  const join=()=>{
   if(!location.hash.startsWith('#join='))return
   const [room,invite]=location.hash.slice(6).split('.')
   history.replaceState(null,'',location.pathname+location.search)
   if(rooms.has(room))thread(rooms.get(room))
   else if(uuid.test(room)&&uuid.test(invite))invitation(room,invite)
  }
  join()
  window.addEventListener('hashchange',join)
  window.addEventListener('storage',e=>{
   if(!e.key?.startsWith(prefix)||e.key.endsWith('check'))return
   if(!e.newValue)rooms.delete(e.key.slice(prefix.length))
   else load()
   badge()
   if(dialog?.open&&(page==='list'||active&&!rooms.has(active)))listView()
  })
  setInterval(()=>{
   if(document.hidden||!rooms.size)return
   if(dialog?.open&&active)refresh(rooms.get(active))
   else if(page!=='invite'&&cursor++%4===0)refresh(ordered()[Math.floor((cursor-1)/4)%rooms.size])
  },6000)
 }
 function show(title){
  if(!dialog){
   dialog=document.createElement('dialog')
   dialog.className='chat-panel'
   document.body.append(dialog)
   dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
   dialog.onclose=()=>{active='';page='list';dialog.replaceChildren()}
  }
  dialog.setAttribute('aria-label',title)
  dialog.innerHTML=`<div class="chat-inner"><div class="chat-heading"><button data-back aria-label="All messages">${icon('left')}</button><h2>${esc(title)}</h2><button data-close aria-label="Close">${scIcon('M6 6l12 12M6 18 18 6')}</button></div><div class="chat-body"></div></div>`
  dialog.querySelector('[data-close]').onclick=()=>dialog.close()
  const back=dialog.querySelector('[data-back]')
  back.hidden=page!=='chat'
  back.onclick=listView
  if(!dialog.open)dialog.showModal()
  return dialog.querySelector('.chat-body')
 }
 function listView(){
  active='';page='list'
  show('Messages')
  drawList()
  ordered().slice(0,6).forEach(refresh)
 }
 function drawList(){
  const body=dialog.querySelector('.chat-body')
  if(!rooms.size){
   body.innerHTML=`<div class="chat-empty"><h3>Start with a person</h3><p>Open a profile and send a message. Invite them once to chat here.</p><button>Find people</button></div>`
   body.querySelector('button').onclick=()=>{dialog.close();document.querySelector('#brief textarea')?.focus()}
   return
  }
  const rows=ordered()
  body.innerHTML=`<div class="chat-list">${rows.map((r,i)=>{
   const last=historyByRoom.get(r.room)?.at(-1)
   return `<button data-chat="${i}"><span class="chat-avatar">${esc(r.name.slice(0,1))}</span><span><b>${esc(r.name)}</b><small>${esc(r.error||(!r.joined?'Waiting for guest':last?(last.side===r.side?'You · ':r.side==='guest'?'Host · ':'Guest · ')+last.text:'Open conversation'))}</small></span>${r.seen<r.latest?'<i aria-label="Unread"></i>':''}${icon('right')}</button>`
  }).join('')}</div><small class="chat-foot">On this device · Conversations expire after 7 days of inactivity.</small>`
  body.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>thread(rows[b.dataset.chat]))
 }
 async function refresh(r){
  if(!r||inFlight.has(r.room))return
  inFlight.add(r.room)
  const old=r.latest,was=r.joined,hadError=r.error,had=historyByRoom.has(r.room)
  try{
   const data=await request('read',{...auth(r),after:historyByRoom.get(r.room)?.at(-1)?.seq||0})
   if(!rooms.has(r.room))return
   r.error=''
   apply(r,data)
   if(!dialog?.open)return
   if(active===r.room){
    if(!had||hadError||was!==r.joined||old!==r.latest)drawChat(r)
   }else if(page==='list'&&(!had||hadError||was!==r.joined||old!==r.latest))drawList()
  }catch(e){
   r.error=failure(e)
   if(e.code===404||e.code===403){
    forget(r)
    if(active===r.room||dialog?.open&&page==='list')listView()
    return
   }
   if(dialog?.open&&active===r.room)say(dialog.querySelector('.chat-error'),r.error)
   if(dialog?.open&&page==='list')drawList()
  }finally{inFlight.delete(r.room)}
 }
 function inviteLink(r){
  const u=new URL(location.pathname,location.origin)
  if(location.hostname==='127.0.0.1')u.searchParams.set('messages','live')
  u.hash='join='+r.room+'.'+r.invite
  return u.href
 }
 function drawChat(r){
  if(!dialog?.open||active!==r.room)return
  const list=historyByRoom.get(r.room)||[]
  const log=dialog.querySelector('.chat-log'),notice=dialog.querySelector('.chat-notice')
  const stick=log.scrollHeight-log.clientHeight-log.scrollTop<72||!log.childElementCount
  log.innerHTML=list.map(m=>`<div class="chat-line ${m.side===r.side?'mine':'theirs'}"><p>${esc(m.text)}</p><small>${m.side===r.side?'You':r.side==='guest'?'Host':'Guest'} · ${esc(new Date(m.time).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'}))}</small></div>`).join('')
  if(stick)log.scrollTop=log.scrollHeight
  if(!document.hidden&&r.seen!==r.latest){r.seen=r.latest;store(r)}
  if(r.joined)notice.textContent=r.side==='guest'?'You joined as a guest · Host identity unverified':'Guest joined by invitation · Identity unverified'
  else if(r.invite){
   notice.innerHTML=`<b>Waiting for guest</b><p>Share this private invitation with ${esc(r.name)}. The first person to accept can read and reply.</p><div><a data-invite>Invite by email</a>${navigator.share?'<button data-share>Share invite</button>':''}</div>`
   const url=inviteLink(r)
   notice.querySelector('a').href='mailto:'+encodeURIComponent(r.mail||'')+'?subject='+encodeURIComponent('Join me on LokaChat')+'&body='+encodeURIComponent('I started a private conversation with you. Use this link to read and reply.\n'+url)
   const share=notice.querySelector('[data-share]')
   if(share)share.onclick=async()=>{try{await navigator.share({title:'LokaChat',text:'Join my private conversation',url})}catch(e){if(e.name!=='AbortError')say(dialog.querySelector('.chat-error'),'Sharing unavailable. Try the email invitation.')}}
  }else notice.textContent='Checking invitation…'
  say(dialog.querySelector('.chat-error'),r.error||'')
 }
 function thread(r){
  active=r.room;page='chat'
  const body=show(r.name)
  body.innerHTML=`<div class="chat-notice"></div><div class="chat-log" role="log" aria-live="polite"></div>
    <div class="chat-error" role="status"></div>
    <div class="chat-composer"><textarea rows="2" maxlength="4000" aria-label="Reply" placeholder="Write a message…"></textarea><button data-reply>Send ${icon('send')}</button></div>
    <div class="chat-foot"><small>Expires after 7 days of inactivity</small><button data-remove>${r.side==='owner'?'Delete chat':'Forget on this device'}</button></div>`
  const field=body.querySelector('textarea'),send=body.querySelector('[data-reply]'),status=body.querySelector('.chat-error')
  field.value=drafts.get(active)||''
  send.disabled=!field.value.trim()
  field.oninput=()=>{drafts.set(r.room,field.value);send.disabled=!field.value.trim()}
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();send.click()}}
  let id='',last=''
  send.onclick=async()=>{
   const text=field.value.trim()
   if(!text||send.disabled)return
   send.disabled=true;field.readOnly=true
   if(last!==text){id=crypto.randomUUID();last=text}
   try{
    const data=await request('send',{...auth(r),id,text})
    if(!rooms.has(r.room))return
    apply(r,data)
    const strategy=/\b(?:introduction|introduce|referral)\b|介绍|引荐/i.test(text)?'Warm introduction':/\b(?:I saw|I read|I noticed|I came across)\b|(?:读到|看到)/i.test(text)?'Specific work reference':/\?|？|方便|would you be open/i.test(text)?'Short question':'Direct note'
    if(r.joined&&r.learningKey)document.dispatchEvent(new CustomEvent('scout-delivery',{detail:{learningKey:r.learningKey,name:r.name,channel:'LokaChat',strategy,delivered:true,simulated:false}}))
    drafts.delete(r.room);field.value='';last=''
    drawChat(r)
    if(field.isConnected){field.focus();body.querySelector('.chat-log').scrollTop=body.querySelector('.chat-log').scrollHeight}
   }catch(e){say(status,failure(e))}
   finally{field.readOnly=false;send.disabled=!field.value.trim()}
  }
  body.querySelector('[data-remove]').onclick=async e=>{
   if(!confirm(r.side==='owner'?'Delete this conversation for both participants?':'Forget this chat on this device? You won’t be able to rejoin.'))return
   e.currentTarget.disabled=true
   try{
    if(r.side==='owner')await request('delete',auth(r))
   }catch(error){
    if(error.code!==404){say(status,failure(error));body.querySelector('[data-remove]').disabled=false;return}
   }
   forget(r)
   if(active===r.room)listView()
  }
  drawChat(r)
  refresh(r)
 }
 function invitation(room,invite){
  page='invite';active=''
  const body=show('Private invitation')
  body.innerHTML=`<div class="chat-empty"><h3>Join a conversation</h3><p>Only join if you recognize the invitation. You’ll appear as a guest. This link works once, and access stays on this device.</p><button data-join>Join conversation</button><small role="status"></small></div>`
  const token=crypto.randomUUID()
  body.querySelector('button').onclick=async e=>{
   const btn=e.currentTarget
   if(!storageOK())return say(body.querySelector('small'),'Allow site storage to join.')
   btn.disabled=true
   try{
    const data=await request('join',{room,invite,token})
    const r={room,token,side:'guest',name:'Private conversation',time:Date.now(),seen:0}
    apply(r,data)
    if(btn.isConnected)thread(r)
   }catch(err){say(body.querySelector('small'),failure(err));btn.disabled=false}
  }
 }
 const creating=new Set()
 function compose(root,p,to){
  const key=PeopleScout.profileURL(p.linkedin)||to||p.name+'|'+(p.company||p.subject||'')
  const existing=item(key)
  root.innerHTML=`<div class="scout-compose"><div class="compose-to"><b>To ${esc(p.name)}</b></div>
   <textarea rows="4" maxlength="4000" aria-label="Message to ${esc(p.name)}" placeholder="Write a message…"></textarea>
   <div class="compose-bar"><small data-delivery></small><button data-send type="button">Send ${icon('send')}</button></div><div role="status"></div></div>`
  const field=root.querySelector('textarea'),label=root.querySelector('[data-delivery]'),send=root.querySelector('[data-send]'),status=root.querySelector('[role=status]')

  if(existing){
   const open=document.createElement('button')
   open.type='button';open.className='chat-open';open.textContent='Open chat'
   label.replaceChildren(open,document.createTextNode(existing.joined?' · Guest identity unverified':' · Invitation pending'))
   open.onclick=()=>{root.closest('dialog')?.close();thread(existing)}
  }else label.textContent='Private chat · Invite them to receive it'
  field.value=existing?'':p.text
  const fit=()=>{
   if(!field.isConnected||!field.getClientRects().length)return
   field.style.height='auto'
   field.style.height=Math.min(200,field.scrollHeight+2)+'px'
  }
  requestAnimationFrame(fit)
  send.disabled=!field.value.trim()
  field.oninput=()=>{fit();send.disabled=!field.value.trim();status.textContent=''}
  let id='',last=''
  send.onclick=async()=>{
   if(send.disabled||creating.has(key))return
   if(!storageOK())return say(status,'Allow site storage to keep access to your chat.')
   const text=field.value.trim()
   if(!text)return
   if(text!==last){id=crypto.randomUUID();last=text}
   creating.add(key);send.disabled=true;field.readOnly=true
   const row=item(key)
   try{
    const data=row?await request('send',{...auth(row),id,text}):await request('create',{id,text})
    const strategy=/\b(?:introduction|introduce|referral)\b|介绍|引荐/i.test(text)?'Warm introduction':/\b(?:I saw|I read|I noticed|I came across)\b|(?:读到|看到)/i.test(text)?'Specific work reference':/\?|？|方便|would you be open/i.test(text)?'Short question':'Direct note'
    const r=row||{key,name:p.name,mail:to,room:data.room,token:data.token,side:'owner',seen:0,time:Date.now(),learningKey:p.learningKey||'',learningChannel:'LokaChat',learningStrategy:strategy}
    r.learningKey=p.learningKey||r.learningKey||''
    if(p.learningKey)r.learningStrategy=strategy
    if(!uuid.test(r.room)||!uuid.test(r.token)||!data.messages?.some(m=>m.id===id))throw Error()
    apply(r,data)
    if(r.joined)document.dispatchEvent(new CustomEvent('scout-delivery',{detail:{learningKey:p.learningKey||'',name:p.name,channel:'LokaChat',strategy,delivered:true,simulated:false}}))
    field.value='';last=''
    if(field.isConnected){root.closest('dialog')?.close();thread(r)}
   }catch(e){say(status,failure(e))}
   finally{creating.delete(key);send.disabled=!field.value.trim();field.readOnly=false}
  }
  return field
 }
 return {live,mount,compose}
})()
