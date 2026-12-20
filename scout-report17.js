// Render the two recorded browser runs in the workflow report only.
;(async()=>{
 const host=document.querySelector('#field17')
 try{
  const res=await fetch('scout-service/field17.json?v=people17')
  if(!res.ok)throw Error()
  const {summary:{prior,extra,all},rows}=await res.json()
  const ratio=a=>a.join(' / ')
  const measure=(title,key,desc)=>`<div><strong>${title}</strong><b>${ratio(all[key])}</b><span>上轮 ${ratio(all.preliminary[key])}。 ${desc}</span></div>`
  const person=p=>{
   const profile=p.links.filter(u=>/^https:\/\/(orcid\.org|openalex\.org)\//.test(u))
   const other=p.links.filter(u=>u!==p.x&&!profile.includes(u))
   return `<p><b>${esc(p.name)}</b> · ${esc(p.work)}<br>${link(p.proof,p.title||'主要依据')}　${refs(p.refs.filter(u=>u!==p.proof),'佐证')}<br>
   ${p.x?link(p.x,'X 主页')+' '+link(p.ref,'账号出处'):''} ${refs(other,'公开入口')} ${refs(profile,'学术档案')} ${p.mail?'资料列有邮箱':''}${!other.length&&!p.x&&!p.mail?'没有核实到可用的联系入口':''}</p>`
  }
  const status=r=>r.pass?'通过':'未通过'
  const issues=d=>`<small>限流或冷却 ${d.limited} 次 · 读取失败 ${d.failed} 次 · 额度用尽跳过 ${d.deferred} 次</small>`
  const trace=r=>{
   const d=r.observation,earlier=r.preliminary,old=earlier.observation
   const phase=['interpret','discover','verify','rank','contact'].flatMap((k,i)=>d.phases[k]!=null?[['理解','发现','核对','排序','渠道'][i]+' '+time(d.phases[k])]:[])
   const priorLinks=old.people.map(p=>link(p.proof,p.name)+' '+refs(p.refs.filter(u=>u!==p.proof),'依据')).join('　')
   return `<details><summary><b>${status(r)}</b>${esc(r.q)}<small>${r.clarify?'澄清需求':d.profiles+' 位候选 · '+d.reviewed+' 位复核 · '+d.people.length+' 位推荐'} · ${time(d.ms)}</small></summary>
    <p>验收条件　${esc(r.conditions.join(' '))}</p>
    <p>上轮${status(earlier)} · ${time(old.ms)} · ${old.people.length} 位推荐${old.prompt?'。追问为“'+esc(old.prompt)+'”':''}${priorLinks?'<br>'+priorLinks:''}</p>
    ${r.clarify?'':issues(old)}
    <p><strong>本次复测${status(r)}</strong>　${esc(r.review)}</p>
    ${d.prompt?'<p>追问　'+esc(d.prompt)+'</p>':''}
    ${d.rationale?'<p>'+esc(d.rationale)+'</p>':''}
    ${d.people.map(person).join('')}
    ${d.originals?'<p>原帖链接 '+d.originals.links+' 条 · 读取 '+d.originals.read+' 条 · 核到作者 '+d.originals.linked+' 人</p>':''}
    ${d.registry?'<p>ORCID 姓名相符 '+d.registry.matched+' 条 · 新增账号 '+d.registry.linked+' 人</p>':''}
    ${phase.length?'<small>'+phase.join(' · ')+'</small>':''}
    ${r.clarify?'':issues(d)}</details>`
  }
  host.innerHTML=`<h2>第 17 轮实测 · 入口简化前的两次记录</h2>
  <p>两次都在未登录的 Chrome 中逐条输入相同的 25 个问题。上轮通过 ${ratio(all.preliminary.total)}，本次复测通过 ${ratio(all.total)}。两次都发生在搜索入口简化前，未测试改版后的入口。</p>
  <div class="metrics">
   <div class="metric"><b>${ratio(prior.total)}</b><p>原题通过<br>上轮 ${ratio(prior.preliminary.total)}</p></div>
   <div class="metric"><b>${ratio(extra.total)}</b><p>新增题通过<br>上轮 ${ratio(extra.preliminary.total)}</p></div>
   <div class="metric"><b>${ratio(all.success)}</b><p>找人任务通过<br>上轮 ${ratio(all.preliminary.success)}</p></div>
   <div class="metric"><b>${time(all.median)}</b><p>找人耗时中位数<br>上轮 ${time(all.preliminary.median)}</p></div>
  </div>
  <p class="note">少通过的两题分别是开源分析数据库开发者和 PDF 表格提取库维护者。本次两题涉及的 12 份 README 均未能读取，无法复核代码贡献。新增题只通过了老照片整理的追问，其余 5 题没有推荐。</p>
  <section class="measures">
   ${measure('先澄清需求','clarified','给出名单前先询问会影响人选的关键条件。')}
   ${measure('提取必要条件','focus','按问题核对检索计划保留的身份、经历和限制。')}
   ${measure('发现候选人','found','至少发现一位具名线索，是否合格尚待核对。')}
   ${measure('逐人核实','reviewed','至少一位进入证据核对。')}
   ${measure('返回推荐','results','至少列出一位推荐对象。找人任务的分母包含空结果。')}
   ${measure('首位符合要求','top','仅统计有推荐的任务，不能据此推断所有问题的命中率。')}
   ${measure('多条依据','evidence','按人计，至少两条不同链接。多个页面可能来自同一机构。')}
   ${measure('联系入口','contact','按人计，包括公开账号、团队联系页、邮箱或项目讨论入口。单独的学术档案不计入。')}
   ${measure('明确要求 X','requiredX','人选与账号出处都需符合要求。')}
   ${measure('本人原帖','original','需要本人原帖或近期创作过程证据。仅有账号主页不足以通过。')}
   ${measure('限流或冷却','limited','至少一个请求触发服务限流或处于冷却期。')}
   ${measure('读取失败','failed','至少一个来源不可用。记录未逐次区分超时、连接异常和其他读取错误。')}
   ${measure('查询额度用尽','deferred','本轮额度用尽后，系统跳过了部分网页查询。')}
  </section>
  <p class="note">除追问外，耗时和检索指标包含空结果。不同来源问题可能出现在同一题，不能相加。未读到资料也可能让检索提前结束，耗时下降不能证明效率提升。部分题目曾用于调试，结果不能代表未见过的问题。未发送消息或测试送达率。</p>
  ${['prior','extra'].map((group,i)=>'<h3>'+(i?'新增的 6 个任务':'复测原有 19 个任务')+'</h3><section class="casebook">'+rows.filter(r=>r.group===group).map(trace).join('')+'</section>').join('')}
  <p><a href="scout-service/field17.json">查看两次逐题记录与指标</a></p>`
 }catch{host.innerHTML='<p>本轮记录加载失败。<a href="scout-service/field17.json">查看测试数据</a></p>'}
})()
