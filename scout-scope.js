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
  const local=event||/\blocally\b|\bin person\b|线下|本地(?:团队|门店)|当地|local (?:stores?|shops?|venues?)|pop.up store/i.test(input)
  const build=/(?:开源|开发者|实现过|维护过|\b(?:open.source|developer|built|implement\w*|personally worked)\b)/i.test(input)
  if(local){
   const city=localCities.find(([c,e])=>input.includes(c)||input.includes(c.replace('台','臺'))||new RegExp('\\b'+e+'\\b','i').test(input))
   const detected=city||input.match(/\b(?:in|near|around) ([A-Z][a-z]{2,}(?: [A-Z][a-z]{2,}){0,2})(?=[,.?! ]|$)/)?.[1]
   if(city)add(cn?city[0]:city[1],city[1],new RegExp(city[0]+'|'+city[0].replace('台','臺')+'|\\b'+city[1]+'\\b','i'))
   else if(detected)add(detected,detected,new RegExp('\\b'+detected+'\\b','i'))
  }
  if(local||build)for(const [zh,en,match,test] of fields)if(match.test(input))add(cn?zh:en,en,test)
  if(/盲人|视障|blind people|visually impaired/i.test(input)){
   add(cn?'视障用户':'Blind users','visual impairment',/盲人|视障|视力障碍|\bblind\b|low vision|visually impaired/i)
   if(/志愿|volunteer/i.test(input))add(cn?'志愿者':'Volunteers','volunteers',/志愿|volunteer/i)
   if(/视频|video/i.test(input))add(cn?'实时视频':'Live video','live video',/视频(?:通话|连线)|(?:live |real.time )?video (?:calls?|chat|connection|link|conferencing)|live video/i)
  }
  if(/超市|零售商|supermarkets?|grocery stores?/i.test(input)&&/卖进|销售|sold|sell|distribution/i.test(input)){
   if(/室内|indoor/i.test(input))add(cn?'室内种植':'Indoor growing','indoor farming',/室内|indoor|controlled.environment/i)
   if(/垂直农|vertical farm/i.test(input))add(cn?'垂直农业':'Vertical farming','vertical farming',/垂直农|vertical(?:ly)? (?:farm|grow|agriculture)/i)
   if(/草莓|strawberr/i.test(input))add(cn?'草莓':'Strawberries','strawberries',/草莓|strawberr/i)
   add(cn?'零售上架记录':'Retail distribution','retail distribution',/卖进|已上架|进驻.{0,15}超市|\b(?:sold|launched|distributed|stocked|available|carried|selling|supplied)\b[^.]{0,90}\b(?:grocers?|grocery|stores?|retailers?|supermarkets?)/i)
  }
  if(/mobile money|移动支付/.test(input)&&/cash|存取款/.test(input)){
   add('Mobile money','mobile money',/mobile (?:money|payments?|banking)|移动支付/i)
   add('Cash deposits and withdrawals','cash deposits and withdrawals',/(?=.*(?:deposit|cash.in|存款))(?=.*(?:withdraw|cash.out|取款))/i)
   add('Agent network','agent network',/agents?|retail outlets?|代理网点/i)
  }
  if(/(?:(?:paper|book|map|art|document|print|parchment)s?.{0,130}(?:repair|conserv|restor)|(?:repair|conserv|restor).{0,100}(?:paper|book|map|document|print|parchment)s?)\b|纸本修复|纸张修复|文物修复|地图修复/i.test(input)){
   if(/地图|\bmaps?\b/i.test(input))add(cn?'地图或历史纸张':'Maps or historical paper','historical paper',/地图|古籍|古代纸张|\b(?:maps?|cartograph\w*|atlases|historic(?:al)? (?:documents?|papers?)|antique (?:documents?|prints?))\b/i)
   if(/线下|当面|\bin person\b/i.test(input))add(cn?'线下评估':'In-person assessment','in-person assessment',/到店|面谈|线下|当面|\b(?:in[- ]person|on[- ]site|by appointment|visit (?:our|my) studio|book (?:a |an )?(?:visit|appointment)|studio visits?)\b/i)
  }
  if(/从一.{0,8}多.{0,2}店|从单店.{0,9}多店|from (?:a |one |1 )?(?:single )?(?:store|shop|location) to (?:many|multiple|\d+)/i.test(input)){
   add(cn?'本人负责单店扩张':'Led multi-store expansion','store expansion',/(?:负责|主导|带领).{0,32}(?:从|由)(?:一|1|单).{0,8}(?:至|到|扩).{0,8}店|\b(?:led|oversaw|grew|scaled|expanded)\b[^.!?]{0,70}\bfrom (?:a single|one|1) (?:stores?|shops?|bakeries|bakery|locations?)?[^.!?]{0,28}\bto (?:[2-9]|\d{2,}|two|three|four|five|six|seven|eight|nine|ten|multiple|many)\b/i)
  }
  if(/(?:who|that|has|have|already) (?:actually |already )?launched (?:a |an |the )?|实际(?:上线|推出)|上线过|已经上线/i.test(input)&&!event){
   add(cn?'已对外推出':'Already launched','launched',/(?:已(?:经)?上线|正式上线|对外提供|正式发布)|\b(?:launched|rolled out|went live|now serves?|available (?:now|since|in)|has been operating)\b(?![^.!?]{0,36}\b(?:pilot|trial|prototype|beta|test)\b)/i)
  }
  if(/(?:vintage|antique|old).{0,35}(?:dress|gown|garment)|(?:礼服|婚纱).{0,16}(?:改|修复)/i.test(input)){
   add(cn?'衣物改制':'Garment alterations','alterations',/\b(?:alterations?|alter(?:ed|ing)?|tailor(?:ing)?|restor(?:e|ation))\b|改制|修改|修复/i)
   add(cn?'复古服装':'Vintage garments','vintage garments',/\b(?:vintage|antique|heirloom|historic|period)\b|复古|古董|传家/i)
   if(/bridal|wedding|婚纱/i.test(input))add(cn?'婚纱':'Bridal wear','bridal',/婚纱|\b(?:bridal|wedding (?:dresses|dress|gowns?))\b/i)
   if(/original lace|原有蕾丝/i.test(input))add(cn?'保留蕾丝':'Preserve original lace','preserve lace',/(?:preserv|retain|keep|kept|reus|sav(?:e|ing))[^.!?]{0,35}\blace\b|保留.{0,10}蕾丝/i)
  }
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
 function comparison(input){
  const match=input.match(/\bone (?:who|that) (.{4,120}?),? (?:and |vs\.? )(?:another |one )(?:who|that) (.{4,120}?)(?:[.?!]|$)/i)||
   input.match(/(?:一位|一个)(.{3,65}?)[、，,；]\s*另一(?:位|个)(.{3,65}?)(?:[。！？]|$)/)
  return match?.slice(1)
 }
 function pair(parts,rows){
  const groups=parts.map(part=>{
   const words=part.toLowerCase().match(/[a-z]{3,}|[\u3400-\u9fff]{2,}/g)||[]
   const stop=/^(?:who|built|made|helped|founded|for|and|the|with|that|from|tools?|services?|products?)$/
   const aliases={meals:/\b(?:meals?|food)\b/,surplus:/\b(?:surplus|leftover|excess|unsold)\b/,weigh:/\b(?:weigh(?:ing|s|ed)?|scales?)\b/,selling:/\b(?:sell\w*|sold|selling|resale|purchase|buy\w*)\b/}
   const keys=words.filter(k=>!stop.test(k))
   return rows.filter(x=>{
    const text=[x.occupation,x.about,...x.evidence.flatMap(e=>[e.title,e.excerpt,e.near])].join(' ').toLowerCase()
    return keys.length&&keys.every(k=>aliases[k]?aliases[k].test(text):/[a-z]/.test(k)?new RegExp('\\b'+k.replace(/s$/,'')+'s?\\b').test(text):text.includes(k))
   })
  })
  for(const a of groups[0])for(const b of groups[1]){
   if(a!==b&&a.name!==b.name&&a.org&&b.org&&a.org.toLowerCase()!==b.org.toLowerCase())return [a,b]
  }
  return []
 }
 function adapt(brief,input){
  const parts=comparison(input)
  if(parts)brief={...brief,ctx:{...brief.ctx,compareParts:parts,minimum:2}}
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
 return {adapt,rules,comparison,pair}
})()
