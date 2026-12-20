// Separate evidence of an investment mandate from attribution on a past deal.
// Sector evidence must be tied to an individual and to a single portfolio company.
const ScoutCapital=(()=>{
 const climate=/carbon|solar|emission|battery|storage|energy|climate|air capture|heat pump|agricultur|recycling|hydrogen|grid|fusion|electric|power|water|geothermal|industrial|steel|cement|mineral|transport|materials/
 const strict=/(?:投过|投资过|领投过|出资过)[^，。？！,;]{1,32}(?:的(?:人|有谁)|的是谁)|(?:谁|哪些人)(?:曾经)?(?:投资过|投过|领投过)|\bwho (?:has |personally )?(?:invested in|backed)\b|(?:投过|投资过|出资过)[^，。！？,;]{0,42}的(?:早期|个人|种子轮|天使)?(?:投资人|投资者|合伙人|决策人)|(?:投资人|投资者|合伙人)[^。！？]{0,20}(?:投过|投资过)|(?:investors?|partners?) who (?:ha(?:s|ve) )?(?:invested in|backed)|本人投|个人投|亲自|领投|主导|天使投资|直接出资|本人负责的投资|个人实绩|personally|angel investor|deal lead|led the|led a|individual investment|lead investor|wrote the check/i
 const sameRound=/(?:投过|参与|投资了|投资过|参与过|跟投|融资记录).{0,16}(?:种子|pre[- ]?seed|\bseed\b|[AB]\s*轮)|(?:种子|pre[- ]?seed|\bseed\b|[AB]\s*轮).{0,8}(?:投资案例|投资记录|投资实绩|同一笔)|(?:backed|invested|participated|funded|closed|investment in).{0,60}\b(?:seed|series [ab])\b|\b(?:seed|series [ab]) (?:deal|investment|track record)/i
 const orgs={software:'Heavybit',climate:'Lowercarbon Capital'}
 function terms(sectors){
  const result=sectors.map(s=>s.toLowerCase().trim()).filter(t=>/^[a-z][a-z0-9 -]{1,32}$/.test(t))
  if(result.includes('databases'))result.push('database','postgres','graph')
  if(result.includes('open source'))result.push('open-source')
  if(result.includes('carbon capture'))result.push('carbon removal')
  return [...new Set(result)].slice(0,7)
 }
 function allowed(url,domain){
  try{const p=new URL(url);return p.origin==='https://'+domain&&!p.username&&!p.password&&!p.search&&!p.hash&&/^\/[a-z0-9/-]+$/.test(p.pathname)}catch{return false}
 }
 function join(data,feed,brief,o){
  const ctx=brief.ctx,{stage,sectors}=ctx.investment
  const host=feed==='software'?'www.heavybit.com':'lowercarbon.com'
  const official=s=>allowed(s,host)
  const cn=o.b.cn||typeof localCN!=='undefined'&&localCN,t=(z,e)=>cn?z:e
  const hasAll=s=>brief.sectorOK(s)
  if(!data||data.org!==orgs[feed]||!official(data.team)||!Array.isArray(data.rows))return []
  const phase=cn?({'seed':'种子轮','pre-seed':'种子前轮','Series A':'A 轮','Series B':'B 轮','early stage':'早期阶段'})[stage]||stage:stage
  const org=data.org,topic=ctx.core||ctx.topic||'',rows=[]
  for(const p of data.rows){
   if(!official(p.url)||!p.url.includes('/team/')||!brief.roleOK(p.role)||!p.name||ctx.name&&o.norm(ctx.name)!==o.norm(p.name))continue
   const us=/\b(?:Oregon|California|Texas|Massachusetts|New York|Washington State|Colorado|North Carolina|Illinois|Boston|San Francisco|Seattle|United States)\b/i.test(p.area||'')
   const place=(p.area||'')+(us?', United States':'')
   if(!brief.placeOK(place))continue
   const li=/^https:\/\/www\.linkedin\.com\/in\/[\w-]+$/.test(p.li)?p.li:''
   const handle=/^[a-z0-9_]{1,15}$/i.test(p.x)?p.x:''
   if(ctx.handle&&ctx.handle.toLowerCase()!==handle.toLowerCase())continue
   const xAccount=handle?{handle,url:'https://x.com/'+handle,source:p.url,method:'firm'}:null
   const headline=p.role+' - '+org
   const records=[],record=(title,url,excerpt)=>({title,url,excerpt})
   let proof,why,example,stageText,personal,matchedRound=false,track=false
   if(feed==='software'){
    if(!official(data.policyURL)||!brief.stageOK(data.policy))continue
    const entries=(p.examples||[]).filter(e=>official(e.post)&&official(e.page)&&e.title===e.company&&e.company&&e.post!==e.page)
    const relevant=entries.filter(e=>[e.topic,e.product,e.focus].some(s=>s&&hasAll(s)))
    const hit=relevant.find(e=>e.round&&brief.stageOK(e.round))||relevant[0]
    if(!hit)continue
    matchedRound=!!hit.round&&brief.stageOK(hit.round)
    example=hit.company
    const cited=entries.find(e=>e.round&&[e.topic,e.product,e.focus].some(s=>brief.sectorOK(s,true)))
    track=!!cited
    proof=record(org+' · '+example,hit.post,hit.topic||hit.product)
    personal=t(p.name+' 署名发布了 '+example+' 的项目公告。',p.name+' signed the announcement for '+example+'.')
    records.push(record(t('合伙人主页','Partner profile'),p.url,p.name+' · '+p.role),record(t('投资组合','Portfolio'),hit.page,example+' · '+hit.product))
    stageText=matchedRound?hit.round:data.policy
    records.push(record(t('投资阶段','Investment stage'),data.policyURL,data.policy))
    if(cited&&cited!==hit)records.push(record(cited.company,cited.post,t('同一位作者另有投资公告。','A separate round by the same author. ')+cited.round))
    why=matchedRound?t('机构披露了该项目的融资轮次，未确认本人领投。','The firm names this round. Personal deal leadership is unconfirmed.'):t('基金接受 '+stage+' 项目，未证明 '+example+' 是该轮次的投资，也未确认本人负责交易。','The firm considers '+stage+' companies. Neither the round for '+example+' nor personal investment responsibility is established.')
   }else{
    const focus=(data.entries||[]).find(e=>official(e.page)&&e.company&&e.product&&e.product.toLowerCase().includes(e.company.toLowerCase())&&hasAll(e.product))
    const past=(data.stage||[]).find(e=>official(e.url)&&brief.stageOK(e.round))
    if(!past||!focus||!p.remit?.startsWith(p.name+' is a')||!hasAll(p.topic)||!brief.features(p.remit+' '+p.topic).length)continue
    example=focus.company
    proof=record(example,focus.page,focus.product.replace(/^How it Works /,''))
    personal=cn&&/leads the firm.s work in carbon removal/i.test(p.remit)?p.name+' 是 '+org+' 的合伙人，负责碳移除方向。':p.remit
    stageText=past.round
    records.push(record(t('本人负责的方向','Partner remit'),p.url,p.remit),record(t('机构的其他投资','Separate investment'),past.url,past.round))
    why=t('该基金参与过其他项目的'+phase+'融资。尚未证实 '+example+' 的投资轮次或这位合伙人的个人交易记录。','The firm participated at '+stage+' in a different company. The round for '+example+' and the personal investment record remain unconfirmed.')
   }
   const needDeal=/(?:投过|投资过|实投|投资案例|investment case|has invested|have invested|backed)/i.test(topic)
   const missing=strict.test(topic)?t('缺少本人投资或领投记录','Personal investment responsibility unconfirmed'):
    !matchedRound&&sameRound.test(topic)?t('缺少同一项目、同一轮次的交易记录','No evidence for this round on the same project'):
    needDeal&&!track?t('缺少对应的投资公告','No matching investment announcement'):''
   const evidence=[proof,...records,record(t('当前团队','Current team'),data.team,org)]
   rows.push({name:p.name,url:li||p.url,org,via:'portfolio',headline,jobs:[headline],place,text:personal+' '+proof.excerpt,about:personal,
    xAccount,capital:{personal,why,phase,orgRoute:feed==='climate'?'https://lowercarbon.com/building/':'',example,proof,stageText,evidence,missing,matchedRound,track},verifiedFocus:matchedRound?3:track?2:1})
  }
  return rows
 }
 async function search(o,brief){
  const c=brief.ctx,i=c.investment
  if(!i?.stage||!i.sectors.length||i.unresolved||c.route||c.excluded?.length||!o.api||!brief.stageOK||c.foundedYear)return []
  const words=terms(i.sectors)
  if(!words.length)return []
  const feeds=Object.keys(orgs).filter(k=>c.org?o.norm(c.org)===o.norm(orgs[k]):(k==='climate')===climate.test(words.join(' ')))
  return (await Promise.all(feeds.map(feed=>o.tool('work',orgs[feed]+' · portfolio + team',async()=>{
   const r=await o.get(o.api+'/capital',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({feed,terms:words})},17000)
   const data=await r.json()
   if(data.org===orgs[feed]&&Number.isInteger(data.count))c.capitalScan={org:data.org,count:data.count}
   return join(data,feed,brief,o)
  },[])))).flat()
 }
 function check(x,brief,profileURL){
  const a=x.capital,supported=!a.missing&&x.eligible&&a.evidence.length>=3&&a.proof.url!==x.url
  const relevant=supported?brief.ctx.dimensions:brief.features(x.text)
  return {...x,proof:a.proof,evidence:a.evidence,productOk:true,supported,outcomeOk:supported,confirmed:supported,kind:'fund',li:profileURL(x.url),social:x.xAccount,
   relevant,missing:a.missing?[a.missing]:[],pref:brief.preference(x.text),corroborated:false,score:[relevant.length,x.verifiedFocus,0,0,0,0,0],all:[]}
 }
 return {search,check,join,terms,strict:s=>strict.test(s),lead:s=>/领投|主导|个人出资|本人出资|独立出资|lead investor|led (?:the |a )?(?:deal|round|investment)|wrote the check/i.test(s)}
})()
