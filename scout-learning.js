// Transparent evidence scoring and opt-in outreach learning for Twin people search.
window.ScoutLearning=(()=>{
 const storageKey='loka-twin-people-learning-v1'
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(storageKey)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}}
 const save=v=>{try{localStorage.setItem(storageKey,JSON.stringify(v))}catch{}}
 const key=x=>[x?.name||'',x?.org||x?.company||''].join('|').toLowerCase().replace(/\s+/g,' ').trim().slice(0,180)
 const clamp=n=>Math.max(0,Math.min(100,Math.round(n)))
 const route=x=>x?.paperContact?.email||x?.operator?.email?'Email':x?.social?'X':x?.home||x?.homepage?'Public website':x?.li?'Profile message':x?.github?'GitHub':'LokaChat'
 function scores(x){
  if(x?.twinEvidenceScores)return x.twinEvidenceScores
  const hits=x?.similar?.hits||[],gaps=x?.similar?.gaps||[]
  const fit=hits.length+gaps.length?clamp(100*hits.length/(hits.length+gaps.length)):null
  const role=x?.confirmed?96:x?.corroborated?88:x?.supported?74:x?.profileOnly?38:x?.eligible===false?15:50
  const work=x?.outcomeOk?94:x?.contribution?86:x?.catalog?.corroboration?84:x?.track?.verified?83:x?.workFirst?76:x?.proof?.excerpt?62:x?.proof?.url?53:35
  const proof=new Set((x?.evidence||[]).map(e=>{try{return new URL(e.url).hostname.replace(/^www\./,'')}catch{return ''}}).filter(Boolean))
  const sources=proof.size>=3?94:proof.size===2?78:proof.size===1?54:30
  const contact=x?.paperContact?.email||x?.operator?.email?95:x?.social?88:x?.li?78:x?.homepage||x?.home||x?.github?65:30
  return {fit,role:clamp(role),work:clamp(work),sources:clamp(sources),contact:clamp(contact),channel:route(x)}
 }
 function insight(v){
  const channels=Object.entries(v.channels||{}).filter(([,x])=>x.sent>=5)
  const styles=Object.entries(v.strategies||{}).filter(([,x])=>x.sent>=5).map(([name,x])=>({name,sent:x.sent,reply:x.reply,rate:(x.reply+1)/(x.sent+2)})).sort((a,b)=>b.rate-a.rate)
  const rates=channels.map(([name,x])=>({name,sent:x.sent,reply:x.reply,rate:(x.reply+1)/(x.sent+2)})).sort((a,b)=>b.rate-a.rate)
  if(!rates.length&&!styles.length)return 'Outreach learning starts after you send a message and mark whether a reply arrived.'
  const lines=[]
  if(rates.length===1){const only=rates[0];lines.push(`${only.name} has ${only.reply} replies from ${only.sent} messages marked sent. There is not enough cross-channel data to compare routes yet.`)}
  else if(rates.length>1){const best=rates[0],delta=Math.round((best.rate-rates[1].rate)*100);lines.push(`${best.name} leads recorded outreach at ${Math.round(best.rate*100)}% (${best.reply}/${best.sent} marked sent). ${delta<=10?'The observed difference is small, so Twin keeps both routes available.':`Twin recommends ${best.name} for similar people when that route is connected.`}`)}
  if(styles.length===1){const only=styles[0];lines.push(`${only.name} has ${only.reply} replies from ${only.sent} messages marked sent. Twin needs another pattern to compare.`)}
  else if(styles.length>1){const best=styles[0],delta=Math.round((best.rate-styles[1].rate)*100);lines.push(delta>10?`${best.name} has the strongest measured response (${best.reply}/${best.sent}); Twin will use this pattern for similar editable drafts.`:`Message-pattern results are close; Twin keeps the current draft style.`)}
  return lines.join(' ')
 }
 function winningStrategy(v){
  const ranked=Object.entries(v.strategies||{}).filter(([,x])=>x.sent>=5).map(([name,x])=>({name,rate:(x.reply+1)/(x.sent+2)})).sort((a,b)=>b.rate-a.rate)
  if(ranked.length<2||ranked[0].rate-ranked[1].rate<.10)return ''
  return ranked[0].name
 }
 function optimizeDraft(text,company){
  let draft=String(text||''),applied=''
  const winner=winningStrategy(read())
  if(winner==='Short question'&&(draft.match(/[?？]/g)||[]).length>1){
   const end=draft.search(/[?？]/)
   draft=draft.slice(0,end+1).trim();applied='Twin shortened this draft to one question based on your reply history.'
  }else if(winner==='Specific work reference'&&!/\b(?:I saw|I read|I noticed|I came across|I have followed)\b|(?:读到|看到|关注到)/i.test(draft)&&company){
   draft=`I came across your work at ${company}. ${draft}`;applied='Twin added a work-specific opening based on your reply history.'
  }
  return {text:draft,applied,winner}
 }
 function preferenceAdjustment(tags=[]){
  const prior=read().preferences||{},learned=[...new Set(tags.map(String).filter(Boolean))].map(tag=>prior[tag]).filter(p=>p&&p.good+p.bad>=2)
  return learned.length?Math.max(-12,Math.min(12,Math.round(learned.reduce((a,p)=>a+12*(p.good-p.bad)/(p.good+p.bad),0)/learned.length))):0
 }
 function strategy(text=''){
  const content=String(text),questions=(content.match(/[?？]/g)||[]).length
  if(/\b(?:I saw|I read|I noticed|I came across|I have followed)\b|(?:读到|看到|关注到)/i.test(content))return 'Specific work reference'
  if(content.trim().length<=320&&questions<=1)return 'Short question'
  return 'Standard introduction'
 }
 function scorecard(x,ctx,i,matchTags=[]){
  const s=scores(x),tags=[...matchTags,...(ctx.dimensions||[]),...(ctx.requirements||[])].map(String).filter(Boolean)
  const delta=preferenceAdjustment(tags),learned=tags.filter(tag=>read().preferences?.[tag]?.good+read().preferences?.[tag]?.bad>=2)
  if(s.fit!==null)s.fit=clamp(s.fit+delta)
  const fmt=n=>n===null?'—':n+'%'
  return `<section class="twin-scorecard" aria-label="Evidence scorecard" data-scorecard="${i}"><div class="twin-scorehead"><b>Twin evidence scores</b><span>${learned.length?'Adjusted using your past feedback':'Scores reflect published evidence'}</span></div><div class="twin-scores"><div><b>${fmt(s.fit)}</b><span>Request fit</span></div><div><b>${s.role}%</b><span>Role proof</span></div><div><b>${s.work}%</b><span>Work proof</span></div><div><b>${s.sources}%</b><span>Source breadth</span></div><div><b>${s.contact}%</b><span>Contact route</span></div></div><details><summary>How these scores work</summary><p>Request fit counts requested work criteria supported by the result. Role and work scores reflect attribution and contribution evidence. Source breadth counts distinct linked domains. Contact route shows whether a public route is available. A dash means no criterion score could be calculated. These are evidence signals, not a probability of success.</p></details></section>`
 }
 const escapeHtml=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
 function feedback(x,matchTags=[]){
  const k=key(x),v=read(),f=v.feedback?.[k]||''
  const reply=v.sent?.[k]?.reply
  const tags=JSON.stringify([...new Set(matchTags.map(String).filter(Boolean))])
  return `<div class="twin-learning-actions" data-learning-key="${escapeHtml(k)}" data-learning-tags="${escapeHtml(tags)}"><span>Useful match?</span><button type="button" data-fit="good" aria-pressed="${f==='good'}">Yes</button><button type="button" data-fit="bad" aria-pressed="${f==='bad'}">No</button><span class="twin-learning-status" role="status"></span><button type="button" data-reply ${v.sent?.[k]?'':'hidden'} ${reply?'disabled':''}>${reply?'Reply recorded':'Reply received'}</button></div>`
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-fit],[data-reply],[data-agent-preview]');if(!b)return
  const box=b.closest('[data-learning-key]'),k=box?.dataset.learningKey;if(!k)return
  const v=read()
  if(b.hasAttribute('data-fit')){
   const previous=v.feedback?.[k],next=b.dataset.fit;v.feedback={...(v.feedback||{}),[k]:next};v.preferences=v.preferences||{}
   if(previous===next){box.querySelector('.twin-learning-status').textContent='Your preference is already saved.';return}
   let tags=[];try{tags=JSON.parse(box.dataset.learningTags||'[]')}catch{}
   if(!tags.length)tags=[...(box.closest('.net-person')?.querySelectorAll('.traits span')||[])].map(tag=>tag.textContent)
   for(const label of tags){if(!label)continue
    const p=v.preferences[label]||(v.preferences[label]={good:0,bad:0})
    if(previous&&previous!==next)p[previous==='good'?'good':'bad']=Math.max(0,p[previous==='good'?'good':'bad']-1)
    p[next==='good'?'good':'bad']++
   }
   save(v);box.querySelectorAll('[data-fit]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   box.querySelector('.twin-learning-status').textContent=next==='good'?'Twin will use this preference in future searches.':'Twin will reduce similar matches in future searches.'
  }else if(b.hasAttribute('data-agent-preview')){
   b.parentElement.querySelector('[role="status"]').innerHTML='<ol><li>Your Twin confirms why you want to connect.</li><li>A research agent would check the recipient’s published, authorized Personal Agent route.</li><li>No live agent-directory lookup is connected. No phone number was found and no call was placed.</li></ol>'
   b.disabled=true;b.textContent='Preview shown'
  }else{
   const item=v.sent?.[k];if(!item||item.reply)return
   const stat=v.channels?.[item.channel];if(!stat)return
   stat.reply++;if(item.strategy&&v.strategies?.[item.strategy])v.strategies[item.strategy].reply++;item.reply=true;save(v);b.textContent='Reply recorded';b.disabled=true
   document.querySelector('.net-done [data-response-insight]')?.replaceChildren(document.createTextNode(insight(v)))
  }
 })
 document.addEventListener('scout-delivery',e=>{
  const d=e.detail||{};if(!d.delivered||!d.learningKey||d.simulated)return
  const v=read(),channel=d.channel||'Message',strategy=d.strategy||'Unclassified';v.sent=v.sent||{}
  if(!v.sent[d.learningKey]){v.sent[d.learningKey]={channel,strategy,reply:false,at:Date.now()};v.channels=v.channels||{};const stat=v.channels[channel]||(v.channels[channel]={sent:0,reply:0});stat.sent++;v.strategies=v.strategies||{};const pattern=v.strategies[strategy]||(v.strategies[strategy]={sent:0,reply:0});pattern.sent++}
  save(v)
  const box=[...document.querySelectorAll('[data-learning-key]')].find(el=>el.dataset.learningKey===d.learningKey)
  const button=box?.querySelector('[data-reply]');if(button)button.hidden=false
  const spot=document.querySelector('.net-done [data-response-insight]');if(spot)spot.textContent=insight(v)
  const status=box?.querySelector('.twin-learning-status');if(status)status.textContent='Message delivered. Mark a reply when you receive one.'
 })
 document.addEventListener('scout-incoming',e=>{
  const d=e.detail||{},v=read(),item=v.sent?.[d.learningKey];if(!item||item.reply)return
  const stat=v.channels?.[item.channel];if(!stat)return
  stat.reply++;if(item.strategy&&v.strategies?.[item.strategy])v.strategies[item.strategy].reply++;item.reply=true;item.replySource='LokaChat';item.repliedAt=Date.now();save(v)
  const box=[...document.querySelectorAll('[data-learning-key]')].find(el=>el.dataset.learningKey===d.learningKey),button=box?.querySelector('[data-reply]')
  if(button){button.hidden=false;button.disabled=true;button.textContent='Reply received'}
  const spot=document.querySelector('.net-done [data-response-insight]');if(spot)spot.textContent=insight(v)
 })
 const banner=()=>`<div class="twin-learning-summary"><b>Twin outreach learning</b><span data-response-insight>${escapeHtml(insight(read()))}</span></div>`
 return {key,scores,scorecard,feedback,insight,banner,optimizeDraft,preferenceAdjustment,strategy}
})()
