// Only workflow.html loads this report. The interactive search cannot consume ratings.
;(async()=>{
 const panel=document.querySelector('#field15')
 try{
  const response=await fetch('scout-service/field15.json?v=people15')
  if(!response.ok)throw Error()
  const {rows,summary}=await response.json()
  const fraction=pair=>pair.join(' / ')
  const stage=(label,count,detail)=>count[1]?`<div><strong>${esc(label)}</strong><b>${fraction(count)}</b><span>${esc(detail)}</span></div>`:''
  const trace=r=>{
   const d=r.last
   return `<details><summary><b>${r.pass?r.clarify?'有效追问':'通过':d.confirmed?'证据不全':'未完成'}</b>${esc(r.q)}</summary>
   <ul>${r.conditions.map(v=>'<li>'+esc(v)+'</li>').join('')}</ul>
   <p>${esc(r.review)}</p>${d.prompt?'<p>'+esc(d.prompt)+'</p>':''}
   ${d.people.map(p=>`<p><b>${esc(p.name)}</b> · ${esc(p.role)}<br>${link(p.proof,p.title)}　${refs(p.sources.filter(u=>u!==p.proof),'出处')}　${p.personalX?link(p.personalX,'X')+' · '+link(p.attribution,'账号依据'):''}${p.email?' · 论文通讯邮箱已核对':''}
   ${refs(p.routes.filter(u=>u!==p.personalX),'渠道')}</p>`).join('')}
   <small>${r.baseline?'上一版列出 '+r.baseline.confirmed+' 人 · ':''}${r.initial?'首次列出 '+r.initial.confirmed+' 人 · 复测 ':''}发现 ${d.profiles} 人 · 核对 ${d.reviewed} 人 · 列出 ${d.confirmed} 人 · ${time(d.ms)}${d.limited.length?' · 部分来源受限':''}</small>
   ${r.retest?retry(r.retest):''}
   </details>`
  }
  const retry=r=>{
   const d=r.last
   const names=d.people.map(p=>link(p.proof,p.name)+(p.personalX?' · '+link(p.personalX,'X')+' '+link(p.attribution,'账号依据'):'')+' '+refs(p.sources.filter(v=>v!==p.proof),'出处')).join(' · ')
   return `<p><b>修订后复测 · ${r.pass?'通过':'未完成'}</b>　${esc(r.review)}</p>
    ${d.prompt?'<p>'+esc(d.prompt)+'</p>':''}${names?'<p>'+names+'</p>':''}
    ${r.clarify?'':`<small>发现 ${d.profiles} 人 · 核对 ${d.reviewed} 人 · 列出 ${d.confirmed} 人 · ${time(d.ms)}${d.limited.length?' · 部分来源受限':''}</small>`}`
  }
  const group=(id,title,desc)=>{
   const m=summary[id]
   return `<h3>${title}</h3><p>${desc}</p>
    <section class="measures">
    ${stage('理解需求',m.intent,'关键角色、目标或缺失的背景识别正确')}
    ${stage('澄清',m.clarify,'只统计确实需要补充信息的题')}
    ${stage('发现人选',m.found,'进入候选池，尚未核实')}
    ${stage('逐人复核',m.reviewed,'至少一人进入证据核对')}
    ${stage('给出名单',m.returned,'实际页面列出至少一人')}
    ${stage('首位相关',m.first,'所有检索题为分母，空结果也计入')}
    ${stage('首位相关率',m.firstPrecision,'只统计给出了名单的题，样本很小')}
    ${stage('工作证据',m.support,'所需人数、经历和工作出处同时满足')}
    ${stage('联系渠道',m.route,'只计要求提供渠道或账号的题，区分团队与个人')}
    ${stage('个人 X',m.x,'需核对账号归属，要求原帖时还要核实原文')}
    ${stage('检索题通过',m.complete,'同时满足该题全部条件，不含澄清题')}
    </section>
    <p class="note">检索耗时中位数 ${time(m.medianMs)}，包含空结果。${m.available[1]-m.available[0]} 道题至少有一处来源受限。单个来源不可用不代表其余来源无法完成任务。</p>
    <section class="casebook">${rows.filter(r=>r.group===id).map(trace).join('')}</section>`
  }
  panel.innerHTML=`<h2>从一件具体的事，找到可以请教的人</h2>
  <p>2026 年 12 月 20 日 · 只在输入框里给出需求。系统自行找项目、论文、访谈或代码，再按个人贡献、需求吻合程度和渠道依据筛选。两个方向需要比较时，分别找人、查证，再判断谁值得先聊。</p>
  <div class="trials">${[['distribution','从零售经历找到合作表单'],['trace','从手绘作品找到作者和 X'],['comparework','减少餐厅浪费，应该先找谁']].map(([id,n])=>link('scout.html?lang=zh&try='+id+'&v=people15',n+' ↗')).join('')}</div>
  <div class="metrics">
   <div class="metric"><b>${fraction(summary.unseen.all)}</b><p>新题首次通过<br>先冻结代码，再开题</p></div>
   <div class="metric"><b>${fraction(summary.fresh.all)}</b><p>问题修复后复测<br>首次通过 ${fraction(summary.fresh.initial)}</p></div>
   <div class="metric"><b>${fraction(summary.prior.all)}</b><p>上一轮题目复测<br>前版通过 ${fraction(summary.prior.base)}</p></div>
  </div>
  <p class="note">按需求逐题验收。每道题点开可见判定标准、来源与缺口。已看过的题只检验修复效果，不能用来估算陌生需求成功率。来源会变化，未核实的账号、公司主页或名片不作个人联系证明。没有发信、投递表单或测试私信权限。</p>
  ${group('unseen','新题 · 首测与修订','以下环节统计来自冻结代码以后的首次测试。针对首测暴露的缺口做了修改。在内置浏览器逐条输入，按页面显示记录，同题复测通过 '+fraction(summary.retest.all)+'，其中检索题通过 '+fraction(summary.retest.complete)+'。展开每题对照两次结果。')}
  ${group('fresh','本轮修复 · 相同需求前后对照','上一版完整通过 '+fraction(summary.fresh.base)+'，初次测试通过 '+fraction(summary.fresh.initial)+'，修订后通过 '+fraction(summary.fresh.all)+'。限流与网络条件会变化，不能将全部差异都归因于代码。')}
  ${group('prior','回归 · 上一轮的 8 个需求','沿用前版逐题标准。即使找到相关人选，缺了要求的渠道也算未完成。')}
  <p class="note">${link('scout-service/field15.json','打开脱敏记录')} · ${link('scout-service/benchmark15.cjs','核对计数方法')}</p>`
 }catch{panel.textContent='未能读取实测记录，请刷新后重试。'}
})()
