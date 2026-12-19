// Recorded evaluations stay on this page. Running a trial always starts a new search.
;(async()=>{
 const panel=document.querySelector('#field13')
 try{
  const response=await fetch('scout-service/field13.json?v=people13')
  if(!response.ok)throw Error()
  const {rows,summary:m}=await response.json()
  const stage=(name,n,d,text)=>`<div><strong>${name}</strong><b>${n} / ${d}</b><span>${text}</span></div>`
  const trace=group=>`<section class="casebook">${rows.filter(row=>row.group===group).map(r=>`<details>
   <summary><b>${r.prompt?'先追问':r.pass?'通过':r.fit?'缺联系渠道':'未通过'}</b>${esc(r.q)}</summary>
   <p>${esc(r.prompt||[r.role,...r.dimensions||[]].filter(Boolean).join(' · '))}</p>
   <p>${esc(r.review)}</p>
   ${r.conditions?'<ul>'+r.conditions.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>':''}
   ${r.results.map(p=>'<p>'+link(p.profile,p.name)+' · '+esc(p.work)+'<br>'+link(p.proof,p.title)+'　'+refs(p.evidence.filter(u=>u!==p.proof&&u!==p.profile),'记录')+(p.email?' · 论文邮箱已核对':'')+(p.x?'　'+link(p.x,'X')+'　'+link(p.xSource,'账号出处'):'')+(p.issues?'　'+link(p.issues,'公开提问'):'')+'</p>').join('')}
   <small>${r.first?'首次返回 '+r.first.returned+' 人，修正后复测 · ':''}发现 ${r.profiles} 人 · 进入复核 ${r.checked} 人 · 列出 ${r.returned} 人 · ${time(r.ms)}${r.limited.length?' · 部分来源受限':''}</small>
  </details>`).join('')}</section>`
  const trials=[['overlap','找开源工具维护者'],['reconnect','找处理过故障的人'],['guide','从教程确认作者的 X'],['advice','按采纳记录找答疑者'],['correspondence','按论文找通讯邮箱']]
  panel.innerHTML=`<h2>只讲遇到的问题，能找到做过的人吗？</h2>
   <p>2026 年 12 月 20 日 · 在未登录的浏览器中输入完整需求。没有提供候选人名单、机构或个人主页。下面保留了首次运行和修改后重测的区别。</p>
   <div class="metrics">
   <div class="metric"><b>${m.blind} / 7</b><p>首次陌生需求盲测<br>只通过一次追问，六道找人题均未通过</p></div>
   <div class="metric"><b>${m.replayPeople} / 6</b><p>修改后原题找到合适的人<br>另有一道模糊需求正确追问</p></div>
   <div class="metric"><b>${m.pass} / ${m.known}</b><p>已知专题满足全部条件<br>这组题用于调试，不能代表陌生需求</p></div>
   </div>
   <div class="trials">${trials.map(([k,name])=>link('scout.html?lang=zh&try='+k+'&v=people13',name+' ↗')).join('')}</div>
   <h3>先看没找对的案例</h3>
   <p>台北维修活动和街景三维重建两题，首次共误推 ${m.wrongBefore} 人。用新增的地点、工作和职责条件回放这十条旧记录，全部被拦下。限定公开来源复测时两题误推 ${m.wrongAfter} 人。复测遇到来源限流，不能据此证明召回改善。没有找到人依然算失败。</p>
   ${trace('replay')}
   <h3>专题测试的每一步</h3>
   <section class="measures">
   ${stage('发现具名人选',m.recalled,m.known,'至少找到一名有公开署名或主页的人。')}
   ${stage('进入复核',m.checked,m.known,'至少有一名候选进入最终证据复核。部分渠道在发现阶段已经做过初筛。')}
   ${stage('列入推荐',m.returned,m.known,'页面当时至少展示了一人。投融资题仅有机构记录，被人工判为误推。')}
   ${stage('首位符合任务',m.fit,m.known,'人工核对第一位的作品和职责。未返回、只有机构参与证据都记零分。')}
   ${stage('教程作者的 X',m.xPass,m.xRequests,'按题核对要求的人数。共 '+m.accounts+' 个不同账号，依据作者在 DEV 的公开资料，不代表近期发帖或可以私信。')}
   ${stage('完整交付',m.pass,m.known,'满足工作、人数及指定的联系条件。要求直接联系时，仅有学术资料页不算通过。')}
   </section>
   <p class="note">专题包含失败在内，中位耗时 ${time(m.median)}。核到 ${m.emails} 条论文邮箱记录，未试投。多条记录可能来自同一平台。本次部分公共搜索服务受到限流，无法证明全网覆盖或全球最优。</p>
   ${trace('known')}
   <p class="note">${link('scout-service/field13.json','查看评审和原始出处')} · ${link('scout-service/benchmark13.cjs','查看复算脚本')}</p><h2>前期版本记录</h2>`
 }catch{panel.textContent='本轮记录暂时无法读取，请刷新重试。'}
})()
