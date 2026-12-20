// Ratings and source snapshots are isolated from discovery and ranking.
;(async()=>{
 const host=document.querySelector('#field16')
 try{
  const response=await fetch('scout-service/field16.json?v=people16')
  if(!response.ok)throw Error()
  const {summary,rows}=await response.json()
  const count=a=>a.join(' / ')
  const metrics=(s,title,note)=>'<div class="metric"><b>'+count(s.total)+'</b><p>'+title+'<br>'+note+' '+count(s.initial)+'</p></div>'
  const line=(name,a,desc)=>a[1]?'<div><strong>'+esc(name)+'</strong><b>'+count(a)+'</b><span>'+esc(desc)+'</span></div>':''
  const person=p=>`<p><b>${esc(p.name)}</b> · ${esc(p.work)}<br>${link(p.proof,escLabel(p.title))}　${refs(p.refs.filter(u=>u!==p.proof),'出处')}
  ${p.x?link(p.x,'个人 X')+' '+link(p.ref,'账号依据'):''} ${refs(p.links.filter(u=>u!==p.x),'公开入口')} ${p.mail?'论文列有通讯邮箱':''}</p>`
  const escLabel=v=>String(v||'原始记录').slice(0,150)
  const trace=r=>{
   const d=r.observation
   const phase=['interpret','discover','verify','rank','contact'].map((k,i)=>d.phases[k]!=null?['理解','发现','核对','排序','渠道'][i]+' '+time(d.phases[k]):'').filter(Boolean)
   return `<details><summary><b>${r.pass?r.clarify?'有效追问':'通过':'未完成'}</b>　${esc(r.q)}</summary>
    <p>${r.conditions.map(esc).join(' · ')}</p>
    <small>首次${r.before?'通过':'未完成'} · ${r.initial.people.length} 人 · ${time(r.initial.ms)}</small>
    <p>${esc(r.review)}</p>${d.prompt?'<p>'+esc(d.prompt)+'</p>':''}${d.people.map(person).join('')}
    <small>复测 · 发现 ${d.profiles} 人 · 核对 ${d.reviewed} 人 · 列出 ${d.people.length} 人 · ${time(d.ms)}${d.incomplete?' · 部分来源受限':''}</small>
    ${phase.length?'<small>'+phase.join('　')+'</small>':''}</details>`
  }
  const group=(key,title)=>{
   const s=summary[key]
   return `<h3>${title}</h3><section class="measures">
    ${line('先问关键问题',s.clarify,'目标不清时，先澄清需求，不列人名')}
    ${line('理解条件',s.target,'人工检查检索条件是否包含任务核心要求')}
    ${line('发现线索',s.found,'至少提取一个人名，尚未判断是否合适')}
    ${line('进入核验',s.reviewed,'至少一人进入核对环节')}
    ${line('有两条出处',s.sourced,'按人统计。不同链接可能引用同一份原始材料')}
    ${line('首位匹配',s.first,'仅统计实际列出人选的题。空结果计入下方未完成')}
    ${line('可尝试联系',s.contact,'按人统计。公开职业主页、X、项目问题区、通讯邮箱或官方表单。学术档案单列')}
    ${line('个人 X',s.x,'只计提到 X 的任务。要求原帖时，账号主页不足以通过')}
    ${line('检索完整通过',s.completed,'满足该题全部要求，包含空结果，不含澄清题')}
   </section><p class="note">检索耗时中位数 ${time(s.median)}，含未命中。${s.limits[0]} 题有来源受限。新增的实绩检索分支在 ${s.added[0]} 题中取得第二处职务证据。</p>
   <section class="casebook">${rows.filter(r=>r.group===key).map(trace).join('')}</section>`
  }
  host.innerHTML=`<h2>从目标到人选，逐步看结果</h2>
  <p>在普通搜索框输入问题，不提供机构、主页或候选名单。以下是 19 条需求的浏览器记录。两次检索间改过规则，网络和可用来源也会变化。</p>
  <div class="metrics">${metrics(summary.new,'新问题修订后','首次')}${metrics(summary.examples,'页面示例复测','首次')}${metrics(summary.regression,'其他回归题复测','首次')}</div>
  <p class="note">首次测试后调整了研究场景、实绩和账号检查。下列分项均为已知题复测，不能据此推算任意需求的命中率。点击问题可查看判定依据和遗漏。没有发消息或验证对方是否会回复。</p>
  ${group('new','新问题 · 先冻结逻辑，再出题')}
  ${group('examples','可复现的页面示例')}
  ${group('regression','其他回归需求')}
  <h2>上一轮实测</h2>`
 }catch{host.textContent='未能读取实测记录，请刷新后重试。'}
})()
