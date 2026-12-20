// Convert an outcome into a checkable action. A person's role, their
// company's sector and the action they personally carried out are distinct.
const ScoutPurpose=(()=>{
 const groups=[
  ['hospitals',/\b(?:hospitals?|hospital systems?|health systems?|hospital networks?)\b|医院|医疗集团/i],
  ['clinics',/\b(?:clinics?|medical practices?)\b|诊所/i],
  ['banks',/\bbanks?\b|银行/i],
  ['schools',/\b(?:schools?|school districts?)\b|中小学|学校/i],
  ['universities',/\b(?:universities|university|colleges?)\b|大学|高校/i],
  ['insurers',/\b(?:insurers?|insurance (?:companies|carriers?))\b|保险公司/i],
  ['retailers',/\bretailers?\b|零售商/i],
  ['enterprise customers',/\b(?:enterprises?|enterprise (?:customers?|accounts?|clients?))\b|企业客户/i]
 ]
 const verb=/\b(?:sell(?:ing|s)?|sold)(?: (?:[\w-]+ ){0,5}(?:to|into))\b|\b(?:land(?:ed|ing)?|clos(?:ed|ing|e)|signed|won|acquir(?:ed|ing))\b.{0,42}\b(?:deals?|customers?|contracts?|accounts?|clients?)\b|(?:卖给|销售给|签下|卖进|卖入|打进|签约)|(?:向|给).{1,14}(?:销售|卖出|卖过)/i
 const sales=s=>{
  // "Our first hospital customer" is a sales problem even if the user
  // never names the job title. Keep it distinct from building a product.
  const early=s.match(/\b(?:win|land|find|sign|close|get|acquire|secure)(?:ning|ing)? (?:us |me )?(?:our |my |the |a )?first (hospital|clinic|bank|school|university|insurer|retailer) (?:customer|client|account|contract|sale|deal)s?\b/i)
  if(early&&!/\b(?:avoid|not|never|don.t)\b[^.?!]{0,34}\bfirst\b/i.test(s))return groups.filter(([,test])=>test.test(early[1])).map(([label])=>label)
  if(/(?:拿下|找到|签下|谈下|争取|获得|拓展|开拓)(?:我们的|我的)?(?:第一家|首家|第一批|首批|第一个|首个)医院(?:客户|订单|合同)/.test(s)&&!/(?:不想|不要|无需|没有).{0,22}医院/.test(s))return ['hospitals']
  if(!verb.test(s))return null
  const targets=groups.filter(([,test])=>test.test(s))
  if(!targets.length||/^(?:we|our (?:company|team|startup)|I) (?:sell|sold|are selling)\b/i.test(s.trim())&&!/\b(?:who|someone|people|operator|sales lead)\b.{0,70}(?:sold|sell|closed|landed|won)/i.test(s))return null
  const ask=s.split(/(?<=[.!?。！？])\s*/).filter(c=>verb.test(c)&&!/^(?:we |our |I |我们|我司)/i.test(c))
  const buyers=targets.filter(([,test])=>ask.some(c=>test.test(c)))
  if(!buyers.length||/(?:not|never|didn.t|don.t|不需要|不要|不用|没有)\s*(?:have to |need to )?(?:sell|sold|selling|销售|卖给|签约)/i.test(s))return null
  return buyers.map(g=>g[0])
 }
 function adapt(brief,targets){
  const goal='Selling to '+targets.join(' and ')
  const topic=brief.ctx.dimensionKeys||[]
  const query=['sales',...topic,'sold to',...targets,brief.ctx.org,brief.ctx.region].filter(Boolean).join(' ')
  return {...brief,query,ctx:{...brief.ctx,query,salesTargets:targets,requirements:[...brief.ctx.requirements||[],goal]}}
 }
 function salesProof(x,ctx){
  const targets=ctx.salesTargets.map(t=>groups.find(([label])=>label===t)?.[1])
  if(!targets.length||!x.name||targets.some(t=>!t))return ''
  const name=x.name.toLowerCase()
  for(const e of [x.proof,...x.evidence||[]]){
   if(!e?.url||e.stale||e.titleOK===false)continue
   for(const c of [e.near,e.excerpt].filter(Boolean).join('\n').split(/[\n。！？;；]|[.!?]\s+|,?\s+(?:but|whereas|while|and)\s+(?=[A-Z][a-z])/)){
    const at=c.toLowerCase().indexOf(name)
    if(at<0||!/^(?:\s*|(?:founder|ceo|sales lead|co-founder) )$/i.test(c.slice(0,at).trimStart()))continue
    const action=c.slice(at+x.name.length).trim()
    if(!/^(?:(?:has|personally|directly|also|successfully) )*(?:sold|closed|signed|landed|won|acquired|sells)\b|^(?:亲自|曾经|成功|曾)*(?:卖给|销售给|签下|卖进|签约|向)/i.test(action))continue
    if(!verb.test(action)||/\b(?:not|never|plans?|aims?|hopes?|without|rather than|instead of|except|former|unrelated|who|helping others)\b|没有|并非|计划|意向/i.test(action))continue
    const client=action.split(/\b(?:to|into|with|from|for)\s+(?!sell\b)|(?:卖给|销售给|卖进|签约|向)/i)[1]||action
    const object=client.split(/\b(?:who|where|before|after|working|helping|when|supporting|using|then|by|through|via|despite|which|that|as)\b|[,;]|(?:然后|后来|之后|帮助)/i)[0]
    if(!targets.every(t=>t.test(object.slice(0,90))))continue
    if(ctx.dimensionKeys?.includes('AI')&&!/\bAI\b|artificial intelligence|人工智能/i.test(action))continue
    if((ctx.dimensionKeys||[]).some(k=>/voice|speech/i.test(k))&&!/\b(?:voice|speech|phone|conversational)\b|语音/i.test(action))continue
    return c.trim()
   }
  }
  return ''
 }
 function leadProof(x,brief){
  const name=x.name?.toLowerCase()
  if(!name)return ''
  for(const e of [x.proof,...x.evidence||[]]){
   if(!e?.url||e.stale||e.titleOK===false)continue
   for(const line of [e.near,e.excerpt].filter(Boolean).join('\n').split(/[\n。！？;；]|[.!?]\s+|,?\s+(?:but|whereas|while)\s+/i)){
    const c=line.trim()
    if(!c.toLowerCase().startsWith(name))continue
    const action=c.slice(name.length).trim()
    if(!/^(?:(?:has|personally|also) )*(?:co[- ]?)?led\b|^(?:亲自|曾经|曾)*(?:联合)?领投/i.test(action)||/\b(?:not|never|instead|except|plans?|hopes?)\b|没有|并非/i.test(action))continue
    if(!/\b(?:investments?|financings?|rounds?|funding|seed)\b|轮|融资/i.test(action))continue
    if(brief.stageOK&&!brief.stageOK(action)||brief.sectorOK&&!brief.sectorOK(action))continue
    return c
   }
  }
  return ''
 }
 // Only the user's explicitly saved choices can supply missing context.
 // Avoid concatenating profile text onto an already specific query.
 const unspecified=input=>/^(?:who (?:should|could|can) (?:i|we) (?:talk to|meet|reach out to|speak to|contact)(?: next| first)?|(?:find|recommend|suggest)(?: me)? (?:someone|people|the right person)(?: to (?:talk to|meet))?|(?:我|我们)?(?:该|应该|可以)?(?:先)?(?:找谁|联系谁|跟谁聊|和谁聊|认识谁|找谁聊聊)|给我推荐(?:一些|几个)?人)[?!。.？ ]*$/i.test(input.trim())
 function personalize(input,pref={}){
  if(!unspecified(input))return
  const field=({marketplace:'marketplace',voice:'voice AI',developer:'developer tools',sales:'sales technology',health:'healthcare',finance:'fintech',education:'education'})[pref.field]
  if(!field)return
  const goal=pref.goal||({investor:'source'})[pref.role]
  if(goal==='fundraise')return {q:'Find investors who backed '+field+' companies.',label:field+' investors'}
  if(goal==='source')return {q:'Find founders of '+field+' companies.',label:field+' founders'}
  if(goal==='build')return {q:'Find founders who built '+field+' products.',label:field+' product builders'}
  if(goal==='peers'&&pref.role==='founder')return {q:'Find founders of '+field+' companies.',label:field+' founders'}
 }
 return {sales,adapt,salesProof,leadProof,unspecified,personalize}
})()
