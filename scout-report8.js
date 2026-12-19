// Evaluation records live exclusively on the report page.
;(async()=>{
 const panel=document.querySelector('#field8')
 try{
  const res=await fetch('scout-service/field8.json?v=people8b')
  if(!res.ok)throw Error()
  const {rows,summary:m}=await res.json()
  const fraction=(a,b)=>b?a+' / '+b:'无样本'
  const metric=(name,count,n,definition)=>`<div><strong>${name}</strong><b>${fraction(count,n)}</b><span>${definition}</span></div>`
  const labels=['理解需求','并行检索','候选核对','排序','补充渠道']
  const n=rows.filter(r=>r.kind!=='clarify').length
  const log=rows.map((r,i)=>{
   const v=r.review
   const profiles=r.results.map(p=>`<p>${link(p.profile,p.name)} · ${esc(p.role)}<br>${refs(p.sources,'出处')}　${p.direct.length?refs(p.direct,'个人渠道'):'未核实个人渠道'}</p>`).join('')
   const timing=r.phases?labels.map((label,i)=>label+' '+Object.values(r.phases)[i]+' ms').join('　'):''
   return `<details><summary><b>${r.pass?'通过':v.hits.includes(1)?'部分通过':'未通过'}</b>${i+1}. ${esc(r.q)}</summary>
    <p>${esc(v.reason)}</p>${profiles}${r.clarification?'<p>追问　'+esc(r.clarification)+'</p>':''}
    <ul>${r.conditions.map((text,j)=>'<li>'+(v.conditions[j]?'符合':'未满足')+' · '+esc(text)+'</li>').join('')}</ul>
    <p class="note">${r.ms} ms · 发现 ${r.screened} 人，复核 ${r.checked} 人，展示 ${r.results.length} 人。${r.limited?'有来源限流。':''}<br>${timing}</p></details>`
  }).join('')
  panel.innerHTML=`<h2>不指定网站，Twin 能找到谁？</h2>
   <p>5 道找人题和 1 道身份消歧题。先封存问题与验收条件，再在未登录的浏览器中测试。旧版把牙科预约当成日历自助预约，仅凭姓氏选定一个人，另 4 题未找到匹配者。</p>
   <div class="metrics"><div class="metric"><b>0 / 6</b><p>线上旧版通过<br>初版盲测也为 0 / 6</p></div><div class="metric"><b>${fraction(m.full,rows.length)}</b><p>本地同题复测通过<br>含个人渠道或正确追问</p></div><div class="metric"><b>${time(m.median)}</b><p>检索中位用时<br>包括空结果，排除追问</p></div></div>
   <p class="note">同题复测只说明这些问题有改善，不能预测陌生问题的命中率。${m.limited} / ${n} 道检索遇到限流。并行检索也包括部分核对工作，未测试联系送达。首轮线上复测通过 5 / 6，GitHub 匿名读取受限导致一题缺少署名证据。现仅在实时命中同一项目且读取受限时，补查 30 天内的公开记录并标注日期。</p>
   <section class="measures">
   ${metric('理解需求',m.intent,rows.length,'识别核心条件或知道应先追问。')}
   ${metric('发现候选',m.found,n,'检索到至少一个有姓名的人。仅有产品不计分。')}
   ${metric('逐人核对',m.checked,n,'至少有一位候选人进入职责和作品核对。')}
   ${metric('首位匹配',m.first,n,'首位有证据满足核心任务。漏检和空结果计为未通过。')}
   ${metric('推荐准确性',m.hit,m.shown,'在所有展示的人选中，人工核对职责和实际工作相符的人数。')}
   ${metric('本人渠道',m.channels,m.hit,'匹配者中有来源可核对的个人主页或社交账号。机构主页不计入。')}
   </section><section class="casebook">${log}</section>
   <p class="note">${link('scout-service/field8.json','逐题记录与评分')} · ${link('scout-service/benchmark8.cjs','计分方法')}</p>`
 }catch{panel.textContent='找人实测记录暂时无法加载，请刷新重试。'}
})()
