// Preserve the work the user actually asked for even when an industry,
// software license or broad occupational category was easier to classify.
const ScoutScope=(()=>{
 const localCities=[
  ['台北','Taipei'],['台中','Taichung'],['高雄','Kaohsiung'],['香港','Hong Kong'],['墨尔本','Melbourne'],
  ['多伦多','Toronto'],['悉尼','Sydney'],['柏林','Berlin'],['巴黎','Paris'],['纽约','New York'],['首尔','Seoul'],
  ['北京','Beijing'],['上海','Shanghai'],['深圳','Shenzhen'],['杭州','Hangzhou'],['成都','Chengdu'],['东京','Tokyo']
 ]
 const fields=[
  ['家庭电器','home appliances',/家电|家用电器|小电器|household appliances?|home appliances?/i,/家[用]?[電电]|小[電电]器|appliances?|household electronics/i],
  ['社区维修','community repair',/维修|修理|带坏掉|一起修|repair caf[eé]|repair workshop/i,/维修|修理|共修|維修|修復|修繕|\brepair(?:s|ing)?\b/i],
  ['循环借还','borrow and return',/借还|借還|归还|borrow[- ]and[- ]return/i,/借还|借還|归还|借用|\b(?:borrow(?:ing)?|return(?:able|ing)?|deposit)\b/i],
  ['咖啡杯','cups',/咖啡杯|外带杯|外賣杯|\b(?:takeaway |coffee |reusable )?cups?\b/i,/咖啡杯|外带杯|外賣杯|\bcups?\b/i],
  ['持久化存储','persistent storage',/持久化|\b(?:durable (?:local )?storage|persistent storage|persistence)\b/i,/持久化|persist(?:ent|ence)?|durable storage|\b(?:opfs|indexeddb)\b/i],
  ['文件系统','filesystem',/文件系统|\bfile[ -]?systems?\b|\bvfs\b/i,/文件系统|\b(?:file[ -]?systems?|vfs|opfs)\b/i],
  ['WebAssembly','WebAssembly',/\b(?:webassembly|wasm)\b/i,/\b(?:webassembly|wasm)\b/i],
  ['街景照片','street photography',/街景|street[- ](?:view|photos?|images?|level)/i,/街景|\bstreet[- ](?:view|photos?|images?|level|scenes?)\b/i],
  ['三维高斯重建','3D Gaussian splatting',/高斯(?:泼溅|溅射|重建)|\b(?:gaussian splat\w*|3dgs)\b/i,/\bgaussian splat\w*|\b3dgs\b|高斯(?:泼溅|溅射|重建)/i]
 ]
 const word=s=>s.toLowerCase().replace(/(?:ing|ed|s)$/,'')
 function rules(input){
  const rows=[]
  const add=(label,en,re)=>{if(!rows.some(v=>v.en===en))rows.push({label,en,test:s=>re.test(s)})}
  const cn=/[\u3400-\u9fff]/.test(input)
  const event=/召集人|主办人|组织者|本地.{0,12}活动|(?:community|local) (?:organi[sz]ers?|events?)|run (?:a |the )?local|led a local/i.test(input)
  const local=event||/线下|本地(?:团队|门店)|当地|local (?:stores?|shops?|venues?)|pop.up store/i.test(input)
  const build=/(?:开源|开发者|实现过|维护过|\b(?:open.source|developer|built|implement\w*|personally worked)\b)/i.test(input)
  if(local){
   const city=localCities.find(([c,e])=>input.includes(c)||input.includes(c.replace('台','臺'))||new RegExp('\\b'+e+'\\b','i').test(input))
   const detected=city||input.match(/\b(?:in|near|around) ([A-Z][a-z]{2,}(?: [A-Z][a-z]{2,}){0,2})(?=[,.?! ]|$)/)?.[1]
   if(city)add(cn?city[0]:city[1],city[1],new RegExp(city[0]+'|'+city[0].replace('台','臺')+'|\\b'+city[1]+'\\b','i'))
   else if(detected)add(detected,detected,new RegExp('\\b'+detected+'\\b','i'))
  }
  if(local||build)for(const [zh,en,match,test] of fields)if(match.test(input))add(cn?zh:en,en,test)
  if(event)add(cn?'组织或主办':'Organized the activity','organizer',/组织者|主办|策划|召集人|籌辦|主辦|organis(?:ed|er)|organiz(?:ed|er)|hosted|project lead|\bled\b|coordinator/i)
  // For "turn A into B" both sides matter. Don't let an unrelated open-source
  // product pass on the strength of its license. Keep novel phrases as typed.
  const convert=build&&input.match(/\b(?:turn|convert|transform)s?\s+([a-z0-9][a-z0-9 -]{2,42}?)\s+(?:in)?to\s+([a-z0-9][a-z0-9 -]{2,45})(?=[.!,?;]|$)/i)
  if(convert)for(const side of convert.slice(1)){
   const phrase=side.replace(/\s+(?:with|for|using|and|or|without)\s+.*/i,'').trim()
   if(rows.some(v=>v.test(phrase)))continue
   const tokens=phrase.toLowerCase().split(/[- ]+/).filter(w=>w.length>=2&&!/^(?:my|an|the|some|their|your|our)$/.test(w))
   if(!tokens.length)continue
   rows.push({label:phrase,en:phrase,test:s=>{const keys=new Set((s.match(/[a-z0-9]+/ig)||[]).map(word));return tokens.every(k=>keys.has(word(k)))}})
  }
  return {rows,event,build}
 }
 function adapt(brief,input){
  const c=brief.ctx
  if(c.route||c.name||c.org||c.investment||c.role==='researcher')return brief
  const {rows,event,build}=rules(input)
  if(!rows.length)return brief
  const extra=rows.filter(r=>!c.dimensionKeys?.includes(r.en))
  const ctx={...c,role:event?'organizer':build?'developer':c.role,requirements:[...new Set([...(c.requirements||[]),...rows.map(r=>r.label)])],
   dimensions:[...c.dimensions,...extra.map(r=>r.label)],dimensionKeys:[...c.dimensionKeys,...extra.map(r=>r.en)],scope:true}
  const features=s=>[...new Set([...brief.features(s),...extra.filter(r=>r.test(s)).map(r=>r.label)])]
  const roleOK=s=>event?/organizer|organiser|coordinat|lead|director|manager|founder|召集|主办|组织/i.test(s):build?/developer|maintainer|engineer|contributor|programmer|software author|开发|维护/i.test(s):brief.roleOK(s)
  const query=[ctx.role,...rows.map(r=>r.en),...c.dimensionKeys,ctx.region].filter(Boolean).join(' ')
  ctx.query=query
  return {...brief,ctx,query,roleOK,features,taskOK:s=>brief.taskOK(s)&&rows.every(r=>r.test(s)),scopeOK:s=>rows.every(r=>r.test(s))}
 }
 return {adapt,rules}
})()
