// Product-first discovery. The publisher must document a route from
// the user's image to spoken output. Video assistance is a different task.
const ScoutAssistive=(()=>{
 const blind=/盲人|视障|视力障碍|\b(?:blind|visual(?:ly)?[- ]impair\w*|low vision)\b/i
 const photo=/拍照|拍张照|拍摄|照片|相机|\b(?:camera|images?|photos?|photographs?|pictures?)\b/i
 const voice=/听到|语音|朗读|播报|\b(?:hear|listen|spoken|speaks?|voice|aloud|read out|audio|speech)\b/i
 const scene=/周围|四周|场景|物品|物体|环境|描述|\b(?:visual world|surroundings|scenes?|objects?|describ\w*|descriptions?|identif\w*)\b/i
 const negative=/\b(?:unavailable|unofficial|not yet|coming soon|no longer|will soon|plans? to|can't|cannot|does not|doesn.t|do not|not supported|compared to|unlike|third.party client)\b/i
 const key=s=>String(s||'').toLowerCase().replace(/[^\p{L}\d]/gu,'')
 function adapt(brief,input){
  const c=brief.ctx
  if(c.route||c.name||c.org||c.region||c.investment||c.handle||c.foundedYear||c.excluded?.length||!blind.test(input)||!photo.test(input)||!voice.test(input)||!scene.test(input)||
   !/创始人|创办人|创业者|\bfounders?\b/i.test(input)||/色盲|盲文|志愿者|视频通话|固定电话|亲自|最近|现任|\b(?:volunteers?|video calls?|braille|color blind|personally|currently|only|since)\b/i.test(input))return brief
  const cn=/[\u3400-\u9fff]/.test(input)
  const dimensions=cn?['盲人及低视力用户','手机拍照','场景描述','语音播报']:['Blind or low vision','Phone photos','Scene description','Spoken output']
  const features=s=>dimensions.filter((_,i)=>[blind,photo,scene,voice][i].test(s))
  const ctx={...c,role:'founder',dimensions,dimensionKeys:['visual impairment','phone camera','scene description','spoken output'],requirements:dimensions,
   assistive:{cn,personal:/本人|个人渠道|personal (?:contact|profile|account)/i.test(input)},guestPlan:undefined,practitioner:false}
  const taskOK=s=>features(s).length===dimensions.length
  return {...brief,ctx,features,taskOK,scopeOK:taskOK,roleOK:s=>/创始人|创办人|\b(?:co[- ]?)?founder\b/i.test(s)}
 }
 function listing(row){
  if(row?.kind!=='software'||!Number.isSafeInteger(row.trackId)||!/^https:\/\/apps\.apple\.com\/[a-z]{2}\/app\/[^?]+\/id\d+(?:\?|$)/i.test(row.trackViewUrl)||!/^https?:\/\//i.test(row.sellerUrl)||!row.trackName)return
  const url=row.trackViewUrl.split('?')[0]
  if(!url.endsWith('/id'+row.trackId))return
  let host
  try{host=new URL(row.sellerUrl).hostname.replace(/^www\./,'').toLowerCase()}catch{return}
  const name=row.trackName.split(/:| - | – | — /)[0].trim(),brand=name.replace(/\s+AI$/i,'')
  if(!/^[\p{L}0-9 .-]{3,44}$/u.test(name)||key(brand).length<4||!key(row.artistName).startsWith(key(brand))||key(row.artistName)!==key(row.sellerName)||!key(host.split('.')[0]).endsWith(key(brand)))return
  const body=String(row.description||'').slice(0,8400)
  if(negative.test(body.slice(0,320)))return
  const lines=body.split(/\n+|(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.length>8&&s.length<380&&!negative.test(s)&&!/volunteer|video call|sighted assistant|live agent|coming soon/i.test(s))
  const audience=lines.find(s=>blind.test(s)&&!/color blind|blind date|blind spot/i.test(s))
  const direct=lines.find(s=>/\b(?:snap|take|capture|photograph)\b/i.test(s)&&photo.test(s)&&scene.test(s)&&voice.test(s))
  const camera=lines.find(s=>/\bcamera\b/i.test(s)&&/\b(?:scan|point|aim|capture)\w*/i.test(s)&&scene.test(s)&&voice.test(s))
  const share=lines.find(s=>/share (?:your )?(?:images?|photos?|pictures?)/i.test(s)&&/share sheet/i.test(s))
  const describe=lines.find(s=>/read and describe (?:those|the|your) (?:images?|photos?|pictures?)/i.test(s))
  if(!audience||!direct&&!(camera&&share&&describe))return
  const email=lines.map(s=>s.match(/\b(?:email us at|contact us at|reach us at|contact:)\s+((?:hello|info|support|contact|team|partnerships|feedback)@([a-z0-9.-]+\.[a-z]{2,16}))\b/i)).find(m=>m&&m[2].toLowerCase()===host)
  const excerpt=[...new Set([audience,direct||camera,!direct&&share,!direct&&describe,email?.[0]].filter(Boolean))].join(' … ')
  return {name,brand,url,excerpt,teamEmail:email?.[1]||'',direct}
 }
 async function search(o,brief){
  const c=brief.ctx
  if(!c.assistive)return []
  const {cn,personal}=c.assistive,stats=c.assistiveScan={listings:0,matched:0,founders:0}
  const read=(term,entity)=>o.tool(entity==='software'?'work':'identity',(entity==='software'?'App Store':'Interviews')+' · '+term,async()=>{
   const params=new URLSearchParams({term,entity,country:'us',limit:70})
   const result=await (await o.get('https://itunes.apple.com/search?'+params,{},6900)).json()
   if(!Array.isArray(result?.results))throw Error('invalid')
   return result.results
  },[])
  const records=(await Promise.all(['blind vision','blind camera','blind describe photo'].map(q=>read(q,'software')))).flat()
  const listings=[...new Map(records.map(r=>[r.trackId,r])).values()]
  stats.listings=listings.length
  const eligible=listings.map(listing).filter(Boolean)
  const apps=eligible.slice(0,4)
  stats.matched=eligible.length
  const results=await Promise.all(apps.map(async app=>{
   const rows=(await Promise.all([...new Set([app.name+' blind founder',app.brand+' visually impaired'])].map(q=>read(q,'podcastEpisode')))).flat()
    .map(ScoutInterviews.episode).filter(Boolean)
   const owners=rows.flatMap(ScoutGuests.owners).filter(v=>(key(v.org)===key(app.name)||key(v.org)===key(app.brand))&&!negative.test(v.excerpt))
   for(const a of owners){
    if(!/\b(?:app|mobile|smartphone)\b/i.test(a.excerpt)||!(/visual information|visually.impaired|blind|photographs/i.test(a.excerpt)))continue
    const second=owners.find(v=>v.name===a.name&&v.r.id!==a.r.id&&v.r.guest!==a.r.guest&&key(v.excerpt).slice(0,100)!==key(a.excerpt).slice(0,100)&&blind.test(v.excerpt))
    if(!second)continue
    const links=[a,second].map(v=>ScoutInterviews.routes(v.r,a.name))
    const profiles=[...new Set(links.flatMap(l=>[...l.li]))]
    const handles=[...new Set(links.flatMap(l=>[...l.x]))].filter(h=>key(h)!==key(app.brand)&&key(h)!==key(app.name))
    const handle=handles.length===1?handles[0]:''
    const xAccount=handle?{handle,url:'https://x.com/'+handle,method:'guest',source:links[0].x.has(handle)?a.r.url:second.r.url}:null
    const li=profiles.length===1?profiles[0]:''
    if(!li&&!xAccount&&(!app.teamEmail||personal))continue
    const cite=v=>({url:v.r.url,title:v.r.title,excerpt:v.excerpt})
    const proof={url:app.url,title:app.name+' · App Store',excerpt:app.excerpt}
    const job=a.title+' · '+app.name
    const steps=app.direct|| (cn?'用手机拍照，在照片的分享菜单选 '+app.name+'，听取画面描述。也可以直接用应用里的相机扫描周围，听取播报。':'Take a photo, select '+app.name+' in the share sheet and listen to the image description. Its camera can also scan and read out your surroundings.')
    const team=app.teamEmail&&!personal?app.teamEmail:''
    const branchReason=steps+(team?(cn?' 团队支持邮箱为 '+team+'，可请团队转达邀约。':' Team support at '+team+' can receive a request to forward your invitation.'):'')
    return {name:a.name,org:app.name,occupation:job,headline:job,jobs:[job],via:'interview',text:app.excerpt+' '+a.excerpt,about:app.excerpt,
     url:li||xAccount?.url||a.r.url,xAccount,branchReason,assistive:{verified:true,proof,records:[cite(a),cite(second)],teamContact:team?app.url:'',teamEmail:team}}
   }
  }))
  const hits=results.filter(Boolean)
  stats.founders=hits.length
  if(!hits.length)c.assistiveMissing=!apps.length?(cn?'未核实从照片到语音描述的完整步骤':'Photo-to-audio workflow not documented'):(cn?'创始人身份或公开联系渠道待核实':'Founder or contact route unconfirmed')
  return hits
 }
 return {adapt,listing,search}
})()
