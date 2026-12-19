// This report page is isolated from the search app. The search never consumes
// the benchmark's questions, reference names or assessed answers.
;(async()=>{
 const panel=document.getElementById('field6')
 try{
  const file=await fetch('scout-service/field6.json?v=people6')
  const {metrics,rows,ambiguous}=await file.json()
  const [baseline,cold,warm]=metrics
  const ratio=(n,m)=>n+' / '+m
  const tag=a=>a.full?'完整通过':a.first?'首位符合':'未通过'
  const stage=(label,value,desc)=>'<div><strong>'+label+'</strong><b>'+value+'</b><span>'+desc+'</span></div>'
  const n=rows.length
  const group=key=>rows.filter(r=>r.kind===key)
  const complete=rr=>ratio(rr.filter(r=>r.attempts[2].full).length,rr.length)
  const lane=(label,key)=>stage(label,complete(group(key)),'按任务计，包含个人渠道要求。')
  const series=metrics.map((m,i)=>'<div class="metric"><b>'+ratio(m.full,m.n)+'</b><p>'+['旧版对照','新版首次检索','修复后同题复测'][i]+'完整通过<br>首位相符 '+ratio(m.first,m.n)+'<br>中位用时 '+time(m.medianMs)+'</p></div>').join('')
  const detail=rows.map((row,i)=>{
   const last=row.attempts[2]
   const trials=row.attempts.map((a,j)=>'<p><b>'+['旧版','新版首测','同题复测'][j]+' · '+tag(a)+'</b>　'+time(a.ms)+(a.limited?' · 有来源限流':'')+'<br>'+esc(a.reason)+'</p>').join('')
   const list=last.people.map(p=>'<p>'+link(p.profile,p.name)+' · '+esc(p.role)+'<br>'+refs(p.sources,'依据')+' '+refs(p.channel,'个人渠道')+'</p>').join('')
   return '<details><summary><b>'+String(i+1).padStart(2,'0')+'　'+tag(last)+'</b>　'+esc(row.q)+'</summary><p>验收条件　'+esc(row.rubric)+'</p><p>'+refs(row.evidence,'对照来源')+'</p>'+trials+list+'</details>'
  }).join('')
  const clarifications=ambiguous.map(a=>'<p>'+esc(a.q)+'<br><b>Twin</b>　'+esc(a.prompt)+'</p>').join('')
  const clear=ambiguous.filter(a=>a.clarified&&!a.requests&&!a.suggestions).length
  panel.innerHTML='<h2>只说需求，能找到合适的人吗？</h2>'+
   '<p>用 10 道提前定好标准的中英文问题，在未登录的 Chrome 中实测。每题只输入一段话，不填资料表。完整通过要求人数足够、工作和身份有依据、每人有公开个人渠道，且没有来源限流。计时包含空结果和网络等待。</p>'+
   '<div class="metrics">'+series+'</div>'+
   '<p class="note">首测完成后才查看题目和参考答案。复测用来检查修复效果，无法代表新问题的成功率。旧版、首测、复测分别有 '+[baseline,cold,warm].map(m=>m.limited).join('、')+' 题遇到来源限流，覆盖范围受影响。</p>'+
   '<h3>同题复测，逐步检查</h3><section class="measures">'+
   stage('先追问再检索',ratio(clear,ambiguous.length),'另测 3 道消歧题，均先追问。按每题具体要求，2 题通过，另 1 题未指出有两位可能人选。')+
   stage('发现线索',ratio(warm.found,n),'至少找到一位待核对人选的需求。')+
   stage('逐人核对',ratio(warm.reviewed,n),'至少有一位人选进入证据核对的需求。')+
   stage('第一位相符',ratio(warm.first,n),'首位人选与用户任务符合。漏答仍计入分母。')+
   stage('推荐准确性',ratio(warm.matched,warm.recommended),'符合参考要求的人次 / 页面推荐的总人次。空结果不计入此项。')+
   stage('找到个人渠道',ratio(warm.routed,warm.recommended),'公开个人主页、LinkedIn、GitHub 或 X。其中 '+warm.x+' 人次有公开 X。未验证私信可用性。')+
   lane('开放业务需求','open')+stage('个人网站核对 X',ratio(group('x').filter(r=>r.attempts[2].people.some(p=>p.channel.some(u=>u.startsWith('https://x.com/'))&&p.sources.some(u=>p.channel.includes(u)&&!u.startsWith('https://x.com/')))).length,group('x').length),'两题均核对了本人网站上的姓名和公开 X 外链。由于综合索引限流，未计入完整通过。')+
   stage('完整完成',ratio(warm.full,n),'方向、证据、人数和渠道符合要求，且没有限流。未发私信或邮件。')+
   '</section><h3>哪些题还没解决？</h3><p>开放业务需求仍然最难。单凭公司报道提到一个行业或业务词，无法证明创始人提供过你要的产品。展开问题可以查看各轮判断。</p>'+
   '<div class="casebook">'+detail+'</div><section><h3>同名或信息不足时，Twin 会怎么问？</h3>'+clarifications+'</section>'+
   '<p class="note">'+link('scout-service/field6.json','查看 10 道题、3 道消歧题和逐次记录')+' · '+link('scout-language.NOTICE.md','中英检索词表来源及许可')+'</p>'
 }catch{
  panel.textContent='暂时无法读取本轮实测。'
 }
})()
