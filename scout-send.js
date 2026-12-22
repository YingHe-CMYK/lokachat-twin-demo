// A send is always a deliberate click on the displayed recipient and text.
// Demo delivery and authenticated Gmail are separate. Never retry via a second channel.
const ScoutSend=(()=>{
 const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content||''
 const demo=location.hostname==='127.0.0.1'&&meta('scout-demo-inbox')==='/api/scout/demo-message'
 const clientId=meta('twin-gmail-client-id')
 const receipts=new Map(),pending=new Map()
 let identity
 function loadIdentity(){
  if(window.google?.accounts?.oauth2)return Promise.resolve(window.google.accounts.oauth2)
  return identity??=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.referrerPolicy='no-referrer'
   script.onload=()=>resolve(window.google?.accounts?.oauth2)
   script.onerror=()=>{identity=null;script.remove();reject(Error())}
   document.head.append(script)
  })
 }
 const gmail=window.TwinGmailOutreach.create({clientId,loadIdentity})
 const emailOf=value=>typeof value==='string'&&/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(value)?value:''
 const strategy=text=>/\b(?:introduction|introduce|referral|forward this)\b|介绍|引荐|转交/i.test(text)?'Warm introduction':/\b(?:I saw|I read|I noticed|I came across|I have followed)\b|(?:读到|看到|关注到)/i.test(text)?'Specific work reference':/\?|？|方便|是否愿意|would you be open/i.test(text)?'Short question':'Direct note'
 function address(p){
  const li=PeopleScout.profileURL(p.linkedin)
  const investor=li&&Object.values(window.TwinInvestorContacts||{}).find(x=>x.person?.name===p.name&&PeopleScout.profileURL(x.person.linkedin)===li)
  if(investor?.email?.kind==='direct')return {to:emailOf(investor.email.address),source:investor.email.source}
  return {to:emailOf(p.email),source:p.emailSource}
 }
 async function deliverDemo(payload){
  const res=await fetch('/api/scout/demo-message',{method:'POST',redirect:'error',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)})
  if(!res.ok)throw Error()
  const receipt=await res.json()
  if(receipt.mode!=='demo'||receipt.id!==payload.id||receipt.received!==true)throw Error()
  return receipt
 }
 function mount(root,p){
  const {to,source}=address(p)
  const live=!!(gmail.configured&&to)
  if(ScoutInbox.live&&!live)return ScoutInbox.compose(root,p,to)
  const route=to||PeopleScout.profileURL(p.linkedin)||''
  const subject=(p.subject||'A quick question about your work').replace(/[\r\n]+/g,' ').slice(0,175)
  const key=JSON.stringify([live?'gmail':'demo',route||p.name,route?'':p.company||subject])
  root.innerHTML=`<div class="scout-compose">
   <div class="compose-to"><b>To ${esc(p.name)}</b>${to?`<small>${esc(to)} ${source?link(source,'Source'):''}</small>`:''}</div>
   ${live?`<small>${esc(subject)}</small>`:''}
   <small data-optimization class="compose-optimization" aria-live="polite"></small>
   <textarea rows="4" maxlength="4000" aria-label="Message to ${esc(p.name)}"></textarea>
   <div class="compose-bar"><small data-delivery></small><button type="button" data-send></button></div>
   <div class="compose-status" role="status"></div></div>`
  const field=root.querySelector('textarea'),send=root.querySelector('[data-send]'),status=root.querySelector('[role=status]'),label=root.querySelector('[data-delivery]')
  let sender=live?gmail.account():'',id='',lastText='',busy=false
  const previous=receipts.get(key)||pending.get(key)
  const optimized=!previous&&typeof ScoutLearning!=='undefined'?ScoutLearning.optimizeDraft(p.text,p.organization||p.company):null
  field.value=previous?.text||optimized?.text||p.text
  if(optimized?.applied)root.querySelector('[data-optimization]').textContent=optimized.applied
  const update=()=>{
   if(!root.contains(field))return
   const receipt=receipts.get(key),waiting=pending.has(key)
   label.textContent=live?sender?'From '+sender:'Gmail · Connect to send':demo?'Demo inbox · No external delivery':'Connect a sending service to continue.'
   const sent=!!receipt&&!receipt.uncertain
   send.disabled=busy||waiting||!!receipt||!field.value.trim()||(!live&&!demo)
   field.readOnly=busy||waiting||!!receipt
   const title=receipt?sent?'Sent':'Check Sent':waiting?'Sending…':busy?'Connecting…':live&&!sender?'Connect Gmail':'Send'
   send.innerHTML=title+(!send.disabled&&title==='Send'?icon('send'):'')
   if(receipt){
    field.value=receipt.text
    status.textContent=receipt.uncertain?'Delivery unknown. Check Gmail’s Sent folder before trying again.':live?'Gmail accepted your message to '+p.name+'.':'Received in the local demo inbox. No one was contacted.'
   }
   if(!demo&&!live)status.textContent=to?'Gmail is not configured for this preview.':'No connected messaging service for this profile.'
  }
  function fit(){
   if(!field.isConnected||!field.getClientRects().length)return
   field.style.height='auto'
   field.style.height=Math.min(field.scrollHeight+2,200)+'px'
  }
  requestAnimationFrame(fit)
  field.oninput=()=>{status.textContent='';fit();update()}
  send.onclick=async()=>{
   if(send.disabled||busy||pending.has(key)||receipts.has(key))return update()
   status.textContent=''
   busy=true
   if(live&&(!sender||sender!==gmail.account())){
    update()
    try{sender=await gmail.connect()}
    catch(error){status.textContent=error.message}
    finally{busy=false;update()}
    return
   }
   const text=field.value.trim()
   if(!text||(!demo&&!live)){busy=false;return update()}
   if(text!==lastText){id=crypto.randomUUID();lastText=text}
   const job={text}
   pending.set(key,job)
   update()
   try{
    const result=live?await gmail.send({to,from:sender,subject,text}):await deliverDemo({id,name:p.name,route,subject,text})
    receipts.set(key,{text,id:result.id})
   }catch(error){
    if(live&&error.code==='delivery_uncertain')receipts.set(key,{text,uncertain:true})
    if(live)sender=gmail.account()
    status.textContent=live?error.message:'The demo inbox did not confirm receipt. Try again.'
   }finally{
    busy=false
    pending.delete(key)
    update()
    document.dispatchEvent(new CustomEvent('scout-delivery',{detail:{learningKey:p.learningKey||'',name:p.name,channel:live?'Email':demo?'Demo inbox':'Profile contact',strategy:strategy(text),delivered:!!receipts.get(key)&&!receipts.get(key).uncertain,simulated:!live}}))
   }
  }
  // A reopened card also catches a receipt that arrived after the first dialog closed.
  if(pending.has(key)){
   const refresh=()=>{update();if(!pending.has(key)||!field.isConnected)document.removeEventListener('scout-delivery',refresh)}
   document.addEventListener('scout-delivery',refresh)
  }
  update()
  return field
 }
 return {mount}
})()
