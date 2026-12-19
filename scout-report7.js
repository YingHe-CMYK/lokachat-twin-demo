// Report-only browser module. It is deliberately absent from the search page.
;(async()=>{
 const panel=document.querySelector('#field7')
 try{
  const response=await fetch('scout-service/field7.json?v=people8')
  if(!response.ok)throw Error()
  const {rows,summary}=await response.json()
  const last=summary.at(-1),tasks=rows.filter(r=>r.kind!=='clarify'),d=tasks.length
  const names=['对照版','首次盲测','修正后同题复测']
  const stages=['理解需求','并行检索','复核','排序','补充个人渠道']
  const clock=v=>v===0?'低于 1 ms':v<1000?v+' ms':time(v)
  const ratio=(a,b)=>a+' / '+b
  const line=(key,value,explain)=>`<div><strong>${key}</strong><b>${value}</b><span>${explain}</span></div>`
  const metrics=summary.map((m,i)=>`<div class="metric"><b>${ratio(m.full,rows.length)}</b><p>${names[i]}完整通过<br>首位相符 ${ratio(m.first,d)} · 检索中位 ${time(m.ms)}</p></div>`).join('')
  const status=a=>a.full?'通过':a.first?'部分符合':'未通过'
  const details=rows.map((r,i)=>{
   const a=r.attempts.at(-1)
   const audit=r.attempts.map((v,k)=>`<p><b>${names[k]} · ${status(v)}</b>　${clock(v.ms)}${v.limited?' · 有来源限流':''}<br>${esc(v.reason)}</p>`).join('')
   const records=a.results.map(p=>`<p>${link(p.profile,p.name)} · ${esc(p.role)}<br>${refs(p.proof,'来源')}　${p.direct.length?refs(p.direct,'个人渠道'):'未核实个人渠道'}</p>`).join('')
   const breakdown=a.phases?`<p>${Object.values(a.phases).map((v,j)=>stages[j]+' '+clock(v)).join('　')}<br>发现 ${a.screened} 人，复核 ${a.checked} 人，推荐 ${a.results.length} 人。</p>`:''
   return `<details><summary><b>${String(i+1).padStart(2,'0')}　${status(a)}</b>　${esc(r.q)}</summary>
    <p>${r.conditions.map(esc).join(' ')}</p><p>${refs(r.sources,'验收参考')}</p>${audit}${a.clarification?`<p>系统追问　${esc(a.clarification)}</p>`:''}${records}${breakdown}</details>`
  }).join('')
  const group=kind=>rows.filter(r=>r.kind===kind),passed=kind=>group(kind).filter(r=>r.attempts.at(-1).full).length
  panel.innerHTML=`<h2>上一轮 · 从业务目标找人</h2>
   <p>6 个新问题中，5 个需要找人，1 个应该先追问。先封存问题和判定标准，再用未登录的 Chrome 分别测试。修正后重复做了这组题，不能用复测分数推断其他需求的成功率。</p>
   <div class="metrics">${metrics}</div>
   <h3>同题复测的各环节</h3><section class="measures">
    ${line('需求理解',ratio(last.intent,rows.length),'正确提取任务要求或识别出需要澄清的歧义。')}
    ${line('找到候选',ratio(last.found,d),'至少找到一位有姓名的候选人。只找到产品不计入。')}
    ${line('进入复核',ratio(last.verified,d),'至少对一位候选人核对职责和实际经历。')}
    ${line('第一位合适',ratio(last.first,d),'第一位符合预先确定的任务标准。空结果按未通过计。')}
    ${line('人选准确性',ratio(last.hit,last.shown),'只计算实际推荐的人。样本很少，请结合漏检一起看。')}
    ${line('个人渠道',ratio(last.channels,last.hit),'核对到本人公开渠道的人数。论文署名和公司主页不算联系方式。')}
    ${line('业务场景',ratio(passed('business'),group('business').length),'操作指南、按单印制和拍照解题在该轮缺少直接证明个人职责的证据。')}
    ${line('同名消歧',ratio(passed('clarify'),group('clarify').length),'不发起外部查询，先追问能区分嘉宾身份的线索。')}
   </section>
   <p class="note">复测中 ${last.limited} / ${d} 道检索题遇到限流。中位耗时包括空结果，不含消歧题。阶段用时按浏览器实际执行顺序统计，部分交叉核对在并行检索阶段完成。未测试私信送达，也没有发信。</p>
   <section class="casebook">${details}</section>
   <p class="note">${link('scout-service/field7.json','下载评分标准、耗时和逐题来源')} · ${link('scout-service/benchmark7.cjs','查看指标计算代码')}</p>`
 }catch{panel.textContent='本轮实测记录加载失败，请刷新页面。'}
})()
