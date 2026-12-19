// Historical, unmodified browser outputs are archived separately from live search.
;(async()=>{
 const panel=document.querySelector('#field12')
 try{
  const res=await fetch('scout-service/field12.json?v=people12')
  if(!res.ok)throw Error()
  const {rows,summary:m}=await res.json()
  const stage=(label,n,d,txt)=>`<div><strong>${label}</strong><b>${n} / ${d}</b><span>${txt}</span></div>`
  const set=(group,title,desc)=>`<h3>${title}</h3><p>${desc}</p><section class="casebook">${rows.filter(r=>r.group===group).map(r=>`<details>
   <summary><b>${esc(r.verdict)}</b>${esc(r.q)}</summary>
   <p>${esc(r.prompt||[r.intent.role,r.intent.region,...r.intent.dimensions||[]].filter(Boolean).join(' · '))}</p>
   <p>${esc(r.review)}</p>
   ${r.conditions?'<ul>'+r.conditions.map((c,i)=>'<li>'+(r.checks[i]?'满足':'未满足')+' · '+esc(c)+'</li>').join('')+'</ul>':''}
   ${r.results.map(p=>'<p>'+link(p.profile,p.name)+' · '+esc(p.work)+'<br>'+link(p.proof,p.title)+'　'+refs(p.evidence.filter(u=>u!==p.proof&&u!==p.profile),'依据')+(p.email?' · 公开通讯邮箱已核对':'')+(p.links?'　'+link(p.links.url,'X @'+p.links.handle):'')+'</p>').join('')}
   ${r.changes?'<p>查阅 '+r.changes.read+' 条合并记录，标题或描述匹配 '+r.changes.matched+' 条，通过文件和作者双重核查 '+r.changes.files+' 条。</p>':''}
   <small>${r.first?'首次盲测 '+(r.first.prompt?'追问':'返回 '+r.first.n+' 人')+' · ':''}${r.previous?'旧版 '+r.previous.n+' 人 · ':''}新版发现 ${r.screened} 人 · 核对 ${r.checked} 人 · 返回 ${r.n} 人 · ${time(r.ms)}</small>
   ${r.phases?'<p><small>'+Object.entries(r.phases).map(([k,v])=>({interpret:'理解',discover:'检索',verify:'核查',rank:'排序',contact:'渠道'})[k]+' '+v+' ms').join(' · ')+'</small></p>':''}
   ${r.unavailable.length?'<p><small>受限或不可用的来源　'+esc(r.unavailable.join('、'))+'</small></p>':''}
  </details>`).join('')}</section>`
  panel.innerHTML=`<h2>不指定人名或机构，能找到谁？</h2>
  <p>用没有登录过的浏览器测试了三组问题。三组的验收标准不同，分别展示陌生需求、按论文找作者和按具体项目找投资人的结果。</p>
  <div class="metrics">
    <div class="metric"><b>${m.blind} / 5</b><p>新问题盲测通过<br>1 次正确追问，4 次找人未通过</p></div>
    <div class="metric"><b>${m.research} / 6</b><p>研究专题找到作者<br>有个人资料，不一定能直联</p></div>
    <div class="metric"><b>${m.capital} / 4</b><p>融资专题返回方向相关人选<br>另 1 题缺个人领投证据</p></div>
  </div>
  <div class="trials">${[['fields','按交叉研究方向找人'],['correspondence','找论文通讯邮箱'],['capital','看投资案例和 X'],['climate','从融资需求推断人选']].map(([k,l])=>link('scout.html?lang=zh&try='+k+'&v=people12',l+' ↗')).join('')}</div>
  <h3>从检索到联系，每一步还差多少？</h3>
  <section class="measures">
    ${stage('关键追问',1,1,'增长目标不清时，追问一次，检索前不猜人选。')}
    ${stage('发现具名候选',m.seen,m.queries,'不计澄清题。只查到项目或代码记录不算找到人。')}
    ${stage('逐人核实',m.checked,m.queries,'至少一人进入复核。角色、工作和联系方式分开检验。')}
    ${stage('展示有依据的人选',m.returned,m.queries,'至少返回一人。只代表有相关记录，不能证明全网最优。')}
    ${stage('比较和排序',0,1,'盲测中要求对比两位主理人。缺少同口径证据，未强行排名。')}
    ${stage('个人联系入口',m.personal,m.people,'按展示人次计算，含重复。核到 '+m.emails+' 个通讯邮箱，'+m.x+' 次返回 X。仅有论文主页或机构表单不计入。')}
  </section>
  <p class="note">${m.queries} 道检索题的中位耗时 ${time(m.median)}，包括失败和缓存命中。${m.limited} 道有来源受限。各模块并行，部分复核在检索阶段完成。账号关联不代表能私信，邮件未试投。</p>
  ${set('blind','先封题，再检索','5 道新题和 15 个条件在首次运行前封存。调整后原题通过 '+m.repeat+' 道，满足 '+m.conditions+' 项条件。下方保留所有未通过项。')}
  ${set('research','研究者与论文','同样的 5 道研究需求，旧版有 '+m.previousResearch+' 道找到作者，本版有 '+m.pairedResearch+' 道。第 6 道额外测试未解析出全部术语。专题回归不能代替盲测。')}
  ${set('capital','投资方向与个人职责','旧版同题有 '+m.previousCapital+' 道返回人选。新版补查两个基金的公开资料，区分个人署名、基金投资方向和同一笔交易。同一机构的多份材料可能同源。')}
  <p class="note">${link('scout-service/field12.json','查看题目、记录与评审')} · ${link('scout-service/benchmark12.cjs','复算各阶段数据')}</p>`
 }catch{panel.textContent='本轮记录加载失败，请刷新重试。'}
})()
