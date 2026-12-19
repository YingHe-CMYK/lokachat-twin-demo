// Only the scorecard loads the sealed questions and recorded reviews.
;(async()=>{
 const panel=document.querySelector('#field11')
 try{
  const res=await fetch('scout-service/field11.json?v=people11')
  if(!res.ok)throw Error()
  const {rows,summary:m}=await res.json()
  const stage=(label,num,total,desc)=>`<div><strong>${label}</strong><b>${num} / ${total}</b><span>${desc}</span></div>`
  const cases=rows.map((r,i)=>`<details><summary><b>${r.pass?(r.prompt?'正确追问':'通过'):'未通过'}</b>${i+1}. ${esc(r.q)}</summary>
   <p>首次盲测未给出合格结果。${r.intent.dimensions?.length?'复测条件　'+esc([...(r.intent.dimensions||[]),r.intent.region].filter(Boolean).join(' · ')):''}</p>
   <p>${esc(r.review)}</p>
   ${r.ranking?'<p>'+esc(r.ranking)+'</p>':''}
   ${r.prompt?'<p>'+esc(r.prompt)+'</p>':''}
   ${r.results.map(p=>'<p>'+link(p.profile,p.name)+' · '+esc(p.work)+'<br>'+link(p.proof,p.workSample)+'<br>'+refs(p.evidence.filter(s=>s!==p.profile&&s!==p.proof),'核对资料')+(p.links?'　'+link(p.links.url,'X @'+p.links.handle):'')+'</p>').join('')}
   <ul>${r.conditions.map((s,j)=>'<li>'+(r.checks[j]?'满足':'未满足')+' · '+esc(s)+'</li>').join('')}</ul>
   <small>进入候选池 ${r.screened} 人，复核 ${r.checked} 人，展示 ${r.results.length} 人 · ${r.ms} ms ${r.limited?' · 来源限流':''}</small>
   </details>`).join('')
  panel.innerHTML=`<h2>从一个问题出发，能找到真正做过的人吗？</h2>
   <p>本轮用 6 个无需预选机构或主页的需求测试。最后一题只给了名字 Alex 和大致时间，需要先问清是哪场发布。先封存题目和验收条件，再用未登录的 Chrome 运行。点击每一题可查看人物、原始作品和评分依据。</p>
   <div class="metrics"><div class="metric"><b>${m.blind} / 6</b><p>首次盲测通过<br>上一版同题通过 ${m.previous} 道</p></div>
   <div class="metric"><b>${m.full} / 6</b><p>调整后原题复测<br>找人 ${m.matched} 道，正确追问 1 道</p></div>
   <div class="metric"><b>${time(m.median)}</b><p>5 道检索的耗时中位数<br>含无结果的请求</p></div></div>
   <p class="note">复测衡量已知问题的改进，不能推算陌生需求的成功率。代码题对照提交、文件与项目说明，这些资料可能来自同一平台。X 题结合已有作者资料与在线核验。美国早期投资人一题遇到网页检索限流，未通过。</p>
   <div class="trials">${[['keyboard','按代码比较两位讲师'],['interaction','从作品核对作者和 X'],['editions','从试读功能找产品创办人'],['cutout','从本地抠图找开发者']].map(([k,l])=>link('scout.html?lang=zh&try='+k+'&v=people11',l+' ↗')).join('')}</div>
   <h3>逐步核对</h3><section class="measures">
    ${stage('澄清歧义',1,1,'只给模糊名字和时间时先问关键问题，不猜测身份。')}
    ${stage('发现候选',m.screened,5,'至少一人进入候选池。只找到公司或没有结果计失败。')}
    ${stage('逐人核查',m.checked,5,'至少一人进入资料核查。部分原始作品已在发现阶段并行核对。')}
    ${stage('满足全部找人条件',m.matched,5,'人数、相关经历、个人链接与要求的作品均需匹配。')}
    ${stage('解释先后顺序',1,1,'仅一题要求两人比较。使用具体代码差异解释排序，无法证明全网最优。')}
    ${stage('公开个人账号',m.accounts,m.shown,'仅对已展示的人统计。指定 X 的 1 题找到对应账号。未测试私信或邮件送达。')}
   </section><section class="casebook">${cases}</section>
   <p class="note">共满足 ${m.met} / ${m.criteria} 个验收条件。${link('scout-service/field11.json','题目、评审及各阶段耗时')} · ${link('scout-service/benchmark11.cjs','复算脚本')}</p>`
 }catch{panel.textContent='本轮记录加载失败，请刷新重试。'}
})()
