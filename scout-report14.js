// The search code never reads this file or uses these recordings as results.
;(async()=>{
 const panel=document.querySelector('#field14')
 try{
  const response=await fetch('scout-service/field14.json?v=people14')
  if(!response.ok)throw Error()
  const {rows,summary:m,rerun}=await response.json()
  const stage=(name,n,d,text)=>`<div><strong>${name}</strong><b>${n} / ${d}</b><span>${text}</span></div>`
  const trace=group=>`<section class="casebook">${rows.filter(r=>r.group===group).map(r=>`<details>
   <summary><b>${r.pass?r.prompt?'有效追问':'通过':r.returned?'证据不全':'未找到'}</b>${esc(r.q)}</summary>
   ${r.ids?'<small>'+esc(r.ids.join(' · '))+'</small>':''}
   ${r.conditions?'<ul>'+r.conditions.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>':''}
   <p>${esc(r.review)}</p>
   ${r.prompt?'<p>'+esc(r.prompt)+'</p>':''}
   ${r.people.map(p=>'<p>'+link(p.profile,p.name)+' · '+esc(p.work)+'<br>'+link(p.proof,p.title)+'　'+refs(p.evidence.filter(u=>u!==p.proof&&u!==p.profile),'依据')+(p.x?'　'+link(p.x,'X')+' · '+link(p.source,'账号出处'):'')+(p.issues?'　'+link(p.issues,'公开提问'):'')+'</p>').join('')}
   <small>${r.before?'前版列出 '+r.before.returned+' 人 · ':''}${r.first&&(rerun||r.ids)?'首次列出 '+r.first.returned+' 人 · 复测 ':''}发现 ${r.discovered} 人 · 复核 ${r.checked} 人 · 列出 ${r.returned} 人 · ${time(r.ms)}${r.limited.length?' · 部分来源不可用':''}</small>
  </details>`).join('')}</section>`
  const trials=[['interview','从不同访谈找创始人和 X'],['founders','对比两位碳移除创始人'],['methods','按实验方法找作者'],['guide','从教程找个人 X'],['correspondence','核对论文通讯邮箱']]
  panel.innerHTML=`<h2>不指定人名和网站，能找到做过这件事的人吗？</h2>
  <p>2026 年 12 月 20 日 · 从找人页面输入需求。检索时未提供机构名单、研究者主页或标准答案。每道题都保留了失败条件和可检查的出处。</p>
  <div class="trials">${trials.map(([id,title])=>link('scout.html?lang=zh&try='+id+'&v=people14',title+' ↗')).join('')}</div>
  <div class="metrics">
   <div class="metric"><b>${m.initial} / 8</b><p>陌生题首次完整通过<br>7 道找人，1 道应先追问</p></div>
   <div class="metric"><b>${m.practice} / 16</b><p>已见题完整通过<br>其中 1 道是澄清问题</p></div>
   <div class="metric"><b>${m.externalHits} / 6</b><p>公开题中找到部分人选<br>没有证明名单完整</p></div>
  </div>
  <h3>八道独立出题的需求</h3>
  <p>首测前固定了题目、条件与代码清单。前版和这版首测均未完整通过。${rerun?'分批修正后，同题复测通过 '+m.retest+' 道，其中 '+m.complete+' 道找到符合要求的人，另有 '+m.clarify+' 道先追问。不能当作新题成绩。'+(rerun==='api'?'复测只读调用开放数据接口，没有接入通用网页搜索和模型。':''):'下表保留首次浏览器记录，修改后的本地规则测试不计入成绩。'}</p>
  <section class="measures">
   ${stage('需求澄清',m.clarify,1,'遇到模糊合作意图，应先问用途或分工。')}
   ${stage('发现人选',m.discover,7,'有具名线索的需求数，不代表已符合条件。')}
   ${stage('逐人核实',m.verify,7,'有候选人进入复核的需求数。')}
   ${stage('给出名单',m.shortlist,7,'至少列出一个人。没有证据的联系方式不补猜。')}
   ${stage('完整符合',m.complete,7,'所有硬条件均满足。有排序、渠道或人数要求时一并核查。')}
  </section>
  <p class="note">找人题耗时中位数 ${time(m.medianMs)}，包含空结果。${m.restricted} 道有来源不可用，空结果不能说明不存在合适的人。以上是逐题覆盖数，无法据此估计全网召回率。</p>
  ${trace('exam')}
  <h3>公开题抽查</h3>
  <p>从 ${link('https://github.com/LessieAI/people-search-bench/blob/f1afbb928e7eb6104e8255d5a882fc1820682cb7/data/queries/deterministic.jsonl','People Search Bench')} 第 3 题开始每隔 4 题抽取，共 7 条。第 19、27 题相同，合并后 6 个需求。使用本页口径人工复核，未运行官方评分器。</p>
  ${trace('external')}
  <h3>十六道已见题</h3>
  <p>15 道找人需求里有 ${m.practiceHits} 道给出人选。明确要求 X 的 ${m.xRequests} 道里，${m.xEvidence} 道附有个人账号和出处。账号归属、近期活跃与能否私信分开判断。录制时没有发信。</p>
  ${trace('practice')}
  <p class="note">${link('scout-service/field14.json','查看脱敏记录')} · ${link('scout-service/benchmark14.cjs','查看计数方法')}</p>`
 }catch{panel.textContent='本轮测试记录加载失败。可刷新后重试。'}
})()
