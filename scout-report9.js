// Render only on the scorecard. The finder never loads test cases or labels.
;(async()=>{
 const panel=document.querySelector('#field9')
 try{
  const res=await fetch('scout-service/field9.json?v=people9')
  if(!res.ok)throw Error()
  const {rows,summary:m}=await res.json()
  const n=rows.filter(r=>r.kind!=='ambiguous').length
  const stage=(key,a,b,explain)=>`<div><strong>${key}</strong><b>${a} / ${b}</b><span>${explain}</span></div>`
  const cases=rows.map((r,i)=>{
   const v=r.review
   const links=r.results.map(p=>`<p>${link(p.profile,p.name)} · ${esc(p.role)}<br>${refs(p.sources,'依据')}　${p.direct.length?refs(p.direct,'本人渠道'):'未核实直接联系渠道'}</p>`).join('')
   return `<details><summary><b>${r.pass?'通过':v.hits.length?'部分通过':'未通过'}</b>${i+1}. ${esc(r.q)}</summary>
    <p>首次盲测　${esc(v.initialNote)} ${refs(r.initial.references,'当时的出处')}</p>
    <p>调整后复测　${esc(v.reason)}</p>${links}
    ${r.clarification?'<p>追问　'+esc(r.clarification)+'</p>':''}
    ${r.leads.map(l=>'<p>'+link(l.url,l.name)+'　还缺 '+esc(l.missing.join('、'))+'</p>').join('')}
    <ul>${r.conditions.map((c,k)=>'<li>'+(v.conditions[k]?'满足':'未满足')+' · '+esc(c)+'</li>').join('')}</ul>
    <small>${r.ms} ms · 发现 ${r.screened} 人，核对 ${r.checked} 人，展示 ${r.results.length} 人。${r.limited?'部分公开来源限流。':''}</small>
    </details>`
  }).join('')
  panel.innerHTML=`<h2>第一次遇到这些问题，Twin 能答对几道？</h2>
   <p>先封存 6 道题和评分条件，在未登录的 Chrome 中输入原始需求。只算整题完成。找到公司、缺少指定的个人渠道或漏掉一个人，均不算通过。</p>
   <div class="metrics"><div class="metric"><b>${m.blind} / ${rows.length}</b><p>首次盲测通过<br>旧版同题通过 ${m.previous} 道</p></div>
   <div class="metric"><b>${m.full} / ${rows.length}</b><p>调整后同题复测通过<br>含正确追问</p></div><div class="metric"><b>${time(m.median)}</b><p>复测检索耗时中位数<br>不含追问</p></div></div>
   <p class="note">复测衡量已知问题的改进。5 道检索中有 ${m.limited} 道遇到来源限流。每题至多展示一位已核实人选，不能据此判断多人排序能力。个人账号均取自公开资料，未发送消息。</p>
   <section class="measures">
    ${stage('理解任务',m.intent,rows.length,'保留关键动作、对象和交付要求，或先提出能消除歧义的问题。')}
    ${stage('发现人选',m.found,n,'有姓名进入候选池。只有项目的题目不计入。')}
    ${stage('核实经历',m.hit,m.shown,'逐人复核所展示的职责和工作依据。此处只统计展示的人。')}
    ${stage('首位匹配',m.first,n,'首位的工作与意图相符。没有人选的题目计失败。')}
    ${stage('联系渠道',m.channels,m.hit,'有明确指向本人的社交账号或个人联系方式。学术档案和节目页面单列。')}
   </section><section class="casebook">${cases}</section>
   <p class="note">${link('scout-service/field9.json','逐题记录与分段耗时')} · ${link('scout-service/benchmark9.cjs','评分代码')}</p>`
 }catch{panel.textContent='本轮记录加载失败，请刷新重试。'}
})()
