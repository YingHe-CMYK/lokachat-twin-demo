// Search by capability. Only short product terms leave the page for the
// software directory. A publisher or seller is never treated as a person.
const ScoutAppProducts=(()=>{
 const key=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
 const stop=new Set(('founder founders user users software app apps service solution mobile business system platform application '+
  'product people person startup company create build made tool tools help want need looking built use using team good find who '+
  'industry from this that into the and with which when have for you your are what their how can would could should contact '+
  'also new best search first real public already phone email twitter linkedin account personal online access').split(' '))
 const words=text=>[...new Set((String(text||'').toLowerCase().match(/[a-z]{3,23}/g)||[]).filter(w=>!stop.has(w)))]
 // Action and object must both occur. These are categories, never company,
 // founder or account suggestions. Unknown categories use the user's terms.
 const categories=[
  ['expense splitting',/\b(?:split\w*|divid\w*|shar(?:e|ing|ed)|settle\w*)\b|分摊|平摊|AA制|均摊/i,/\b(?:bills?|costs?|expenses?|payments?|debts?|paid|owes?|spending|money)\b|账单|开销|费用|花销|记账|算账|花了|欠款/i],
  ['luggage storage',/luggage|baggage|suitcases?|行李|旅行箱/i,/drop off|stor(?:e|age|ing)|leav\w*|lockers?|寄存|存放|暂存/i],
  ['screen recording',/screen|屏幕|录屏/i,/record|captur|video|录制|录屏|录下/i],
  ['meeting scheduling',/meetings?|calendar|appointments?|会议|见面|日历|日程/i,/schedul|book|availability|appoint|预约|空闲|安排|排期/i],
  ['receipt scanner',/receipts?|invoices?|票据|小票|发票/i,/scan|photo|ocr|recogni|extract|拍照|识别|提取|扫描/i],
  ['mileage tracker',/mileage|miles|里程|公里/i,/log|track|record|记录|追踪|跟踪/i],
  ['voice transcription',/audio|recording|speech|voice|录音|语音|音频/i,/transcri|to text|字幕|转写|转成文字|转文字/i],
  ['medication reminder',/medication|medicines?|pills?|用药|吃药|服药/i,/remind|forget|schedul|提醒|忘记|按时/i],
  ['sleep tracker',/sleep|睡眠/i,/track|monitor|record|监测|记录|追踪/i],
  ['language learning',/languages?|vocabulary|外语|语言|口语|单词/i,/learn|practice|tutor|memorize|学习|练习|对练|背单词/i],
  ['password manager',/password|passkey|密码/i,/stor(?:e|age)|share|manag|vault|管理|共享|保存|保管/i],
  ['flight tracker',/flights?|airlines?|航班/i,/track|alert|delay|status|追踪|提醒|延误|动态/i],
  ['photo editing',/photos?|images?|图片|照片/i,/edit|retouch|filters?|编辑|美化|修图/i],
  ['shared calendar',/calendar|日历|日程/i,/shar\w*|family|friends|couples|家庭|共享|家人|朋友/i],
  ['food delivery',/food|meals?|groceries|食品|菜品|饭菜|外卖/i,/deliver|courier|送餐|配送|送到/i]
 ]
 function recognized(query){
  return categories.some(([name])=>name===query)
 }
 function covers(query,text){
  const category=categories.find(([name])=>name===query)
  if(!category)return true
  const [,a,b]=category
  return text.split(/(?<=[.!?])\s+| … /).some(s=>a.test(s)&&b.test(s))
 }
 function interpret(input,c){
  const match=categories.find(([,a,b])=>a.test(input)&&b.test(input))
  if(match)return match[0]
  if(!/\b(?:apps?|mobile|ios|android|smartphone|iphone|on my phone|application)\b|手机|应用程序|移动端|小程序|应用软件/i.test(input))return ''
  // Restrict free-form queries to known, non-proper product vocabulary.
  const tokens=(c.searchHints||[]).flatMap(h=>words(h.label).filter(w=>h.words?.includes(w)))
  const terms=[...new Set(tokens)].slice(0,3)
  return terms.length>=2?terms.join(' '):''
 }
 function outline(topic,c,query){
  const focus=(c.searchHints||[]).map(h=>words(h.label)[0]).filter(Boolean)
  const labels=[...new Set([query,...focus].filter(Boolean))].slice(0,query?3:4)
  if(!query&&labels.length<2)return
  // Keep the original for multilingual ranking. Hints are retrieval signals
  // only, never newly imposed requirements or claims of a full match.
  const plan=ScoutOpenProducts.details(topic,{task:topic.slice(0,180),checks:labels,products:[]})
  if(plan)return {...plan,local:true,goal:topic,labels:query?[query]:[]}
 }
 function stems(word){
  const w=word.replace(/ies$/,'y').replace(/([a-z]{3,})s$/,'$1').replace(/([a-z]{4,})ing$/,'$1').replace(/(.)\1$/,'$1')
  return w.replace(/([a-z]{4,})e$/,'$1')
 }
 function listing(row,query){
  if(row?.wrapperType!=='software'||!/^https:\/\//.test(row.sellerUrl))return
  const terms=words(query).map(stems)
  if(terms.length<2)return
  const covered=text=>{
   const tokens=new Set(words(text).map(stems))
   return terms.filter(t=>tokens.has(t))
  }
  const app=ScoutStore.listing(row,{ctx:{dimensions:terms},taskOK:s=>s.length<=400,features:covered})
  if(!app||!app.excerpt||app.excerpt.length>400)return
  const passage=app.excerpt.replace(/^[-•*] +/,'')
  return {...app,excerpt:passage,passage}
 }
 // A public listing and an encyclopedia entry must identify the same brand
 // AND domain. A title by itself can collide with a person or another app.
 function organization(app,entities){
  const matches=Object.values(entities).filter(e=>{
   if(!/^Q[1-9]\d{0,9}$/.test(e.id)||key(e.labels?.en?.value)!==key(app.brand))return false
   const claims=k=>(e.claims?.[k]||[]).filter(v=>v.rank!=='deprecated'&&!v.qualifiers?.P582).map(v=>v.mainsnak?.datavalue?.value)
   if(claims('P570').length||claims('P576').length||claims('P31').some(v=>v?.id==='Q5'))return false
   const sites=[...new Set(claims('P856'))]
   if(sites.length!==1||typeof sites[0]!=='string')return false
   try{
    const site=new URL(sites[0])
    return site.protocol==='https:'&&!site.username&&!site.password&&!site.port&&site.hostname.replace(/^www\./,'')===app.host
   }catch{return false}
  })
  return matches.length===1?matches[0].id:''
 }
 function tie(app,person,context,o){
  if(!person||context.requireX||context.contactNeed||context.requireGitHub||!/^Q[1-9]\d{0,9}$/.test(app.entityId)||person.entityId!==app.entityId||
    person.role!=='Founder'||!ScoutSocial.full(person.name)||key(person.org)!==key(app.brand)||
    typeof person.quote!=='string'||person.quote.length>175||!person.quote.includes(person.name)||
    !/\b(?:co)?found(?:er|ed)\b/i.test(person.quote)||!key(person.quote).includes(key(person.org)))return
  const source=o.valid(person.source),site=o.valid(person.site)
  if(!source||!site||new URL(source).origin!==new URL(site).origin||
    new URL(site).hostname.replace(/^www\./,'')!==app.host||new URL(source).protocol!=='https:')return
  return {published:app,credit:{...person,source,site},passage:app.passage,org:person.org}
 }
 function adapt(row){
  const {published:app,credit,org,passage,fit,relevance}=row
  const {name,source,site,quote}=credit,occupation='Founder - '+org
  const proof={url:app.url,title:app.name+' · App Store',excerpt:passage}
  return {name,org,occupation,headline:occupation,jobs:[occupation],kind:'company',via:'company',url:source,
   proof,catalog:{source,site},storeProof:{source,quote},profileOnly:true,confirmed:false,supported:false,
   missing:[],evidence:[proof,{title:'Founding record',url:source,excerpt:quote}],relevant:[],pref:[],similar:{fit,relevance}}
 }
 async function search(o,c,query,plan){
  if(!query||!plan||!o.api||c.requireX||c.contactNeed||c.requireGitHub)return []
  const args=new URLSearchParams({country:'us',media:'software',entity:'software',limit:8,term:query})
  const {results}=await(await o.get('https://itunes.apple.com/search?'+args,{},4700)).json()
  if(!Array.isArray(results))throw Error('Invalid software listing')
  const apps=results.slice(0,8).map(r=>listing(r,query)).filter(Boolean)
  const top=[...new Map(apps.map(a=>[a.host,a])).values()].slice(0,2)
  if(!top.length)return []
  const params=new URLSearchParams({action:'wbgetentities',format:'json',origin:'*',languages:'en',
   props:'labels|claims',sites:'enwiki',titles:ScoutOpenProducts.lookupNames(top.map(a=>a.brand)).join('|')})
  const entities=await o.tool('identity','Product and company websites',async()=>{
   const response=await o.get('https://www.wikidata.org/w/api.php?'+params,{},4800)
   return (await response.json()).entities||{}
  },{})
  for(const app of top)app.entityId=organization(app,entities)
  const checked=await Promise.all(top.map(app=>!app.entityId?null:o.tool('identity','Founding record · '+app.brand,async()=>{
   const response=await o.get(o.api+'/vendor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({entityId:app.entityId})},12000)
    .catch(err=>{if(err.message!=='404')throw err})
   return response?tie(app,await response.json(),c,o)||null:null
  },null)))
  c.appLeads=top.map((app,i)=>({...app,missing:[checked[i]?'Fit to the full request':'A named founder in a first-party source']}))
  return checked.filter(Boolean)
 }
 return {interpret,outline,listing,organization,tie,adapt,covers,recognized,search}
})()
