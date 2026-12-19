// Public software listings are live, product-first discovery. The publisher
// can change after a sale, so the app and founder must independently agree
// on the brand AND the developer site. Never infer an author from a publisher.
const ScoutStore=(()=>{
 const clean=t=>String(t||'').replace(/\S+@\S+\.\S+|https?:\/\/\S+|[\x00-\x1f<>]/g,' ').replace(/\s+/g,' ').trim()
 const strip=t=>clean(t).replace(/(?:,?\s+(?:incorporated|inc|limited|ltd|llc|corp|company|gmbh|plc|pvt|pty|co)\.?)+$/i,'').trim()
 const id=t=>strip(t).replace(/[^\p{L}\d]/gu,'').toLowerCase()
 function domain(t){
  try{
   const u=new URL(t)
   if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(u.hostname)||/(^|\.)(apple|google|linktr|facebook|github|github\.io|notion|medium|twitter|x|youtube|wixsite|linkedin|wordpress)\.[a-z]+$/.test(u.hostname))return ''
   return u.hostname.replace(/^www\./,'')
  }catch{return ''}
 }
 const reject=/\b(?:upcoming|coming soon|we plan|not yet|unavailable|doesn.t|does not|no longer|instead of|unlike|will be able|can't|cannot|isn.t|unofficial|third.party client|companion app for|not affiliated|not supported)\b/i
 function excerpt(raw,brief){
  const parts=String(raw||'').slice(0,7400).split(/\n+|(?<=[.!?])\s+/).map(clean).filter(t=>t.length>4)
  const hits=[]
  for(let i=0;i<parts.length;i++){
   let text=''
   for(let j=i;j<Math.min(parts.length,i+6);j++){
    text=(text+' '+parts[j]).trim()
    if(text.length>540||reject.test(text))break
    if(text.length<38||!brief.taskOK(text)||brief.features(text).length!==brief.ctx.dimensions.length)continue
    hits.push(text)
    break
   }
  }
  if(!hits.length){
   // A feature list may span several paragraphs. Quote only complete
   // sentences from this listing. Do not join different products or plans.
   const facts=parts.filter(x=>x.length<320&&!reject.test(x)&&brief.features(x).length)
   for(const first of facts){
    const second=facts.find(x=>x!==first&&brief.features(first+' … '+x).length===brief.ctx.dimensions.length)
    if(second&&brief.taskOK(first+' … '+second))hits.push(first+' … '+second)
   }
  }
  return hits.sort((a,b)=>a.length-b.length)[0]||''
 }
 function listing(row,brief){
  if(row?.kind!=='software'||!Number.isSafeInteger(row.trackId)||row.trackId<=0||!/^https:\/\/apps\.apple\.com\/[a-z]{2}\/app\/[^?]*\/id[0-9]+(?:\?|$)/.test(row.trackViewUrl))return
  const link=new URL(row.trackViewUrl)
  if(!link.pathname.endsWith('/id'+row.trackId)||reject.test(row.description?.slice(0,400)))return
  const host=domain(row.sellerUrl),seller=strip(row.sellerName),brand=strip(row.artistName),name=clean(row.trackName)
  if(!host||!brand||!seller||!name||!/^[-. '&\p{L}\d]{3,55}$/u.test(brand))return
  // Marketing titles can be shorter than a registered seller's legal
  // name. A suffix is safe to drop only with an exact first-party domain.
  const short=name.split(/:| - | – | — /)[0].trim()
  const root=host.replace(/^(?:app|about|www)\./,'')
  const shortened=id(short).length>=5&&id(brand)===id(seller)&&id(root.split('.')[0])===id(short)&&
   id(brand).startsWith(id(short))&&/^(?:food|app|software|technologies|tech|labs|solutions|digital)(?:co)?$/.test(id(brand).slice(id(short).length))
  if(shortened){
   const sample=excerpt(row.description,brief)
   if(sample)return {host:root,brand:short,name,excerpt:sample,url:link.origin+link.pathname}
  }
  const starter=id(brand)
  if(!starter||starter.length<3||!id(name).startsWith(starter)||id(seller)!==starter||id(host.split('.')[0])!==starter)return
  const sample=excerpt(row.description,brief)
  if(!sample)return
  return {host,brand,name,excerpt:sample,url:link.origin+link.pathname}
 }
 function join(records,rows,brief){
  return rows.flatMap(x=>{
   if(!x.company?.verified||!brief.roleOK(x.occupation)||!brief.placeOK(x.place||''))return []
   const same=records.filter(p=>id(p.brand)===id(x.org)&&x.orgSites?.some(u=>domain(u)===p.host))
   if(same.length!==1||!brief.taskOK(same[0].excerpt))return []
   const app=same[0]
   const proof={title:app.name+' · App Store',excerpt:app.excerpt,url:app.url}
   return [{...x,store:app,text:x.text+' '+app.excerpt,company:{...x.company,proof,product:app.name,records:[x.company.proof,...x.company.records]}}]
  })
 }
 // A seller name can suggest a search, never a founder. Two programmes
 // must explicitly credit the same person, and one must describe the task.
 function guests(app,rows,brief){
  const credits=[]
  for(const row of rows){
   const r=ScoutInterviews.episode(row)
   if(!r||!r.title||!r.intro||!r.guest)continue
   for(const name of ScoutInterviews.names(r)){
    const who=ScoutInterviews.identity(r,name)
    if(!who||id(who.org)!==id(app.brand)||!/\b(?:co[- ]?)?founder\b/i.test(who.title)||/former|not |advisor|assistant/i.test(who.title))continue
    if(!r.title.includes(name)||!r.title.toLowerCase().includes(app.brand.toLowerCase()))continue
    credits.push({r,name,who})
   }
  }
  for(const {name,who,r} of credits){
   const quote=r.intro.split(/(?<=[.!?])\s+/).slice(0,2).join(' ').slice(0,460)
   if(!quote.includes(name)||!brief.taskOK(quote)||brief.features(quote).length!==brief.ctx.dimensions.length)continue
   const second=credits.find(c=>c.name===name&&c.r.id!==r.id&&c.r.guest!==r.guest&&c.r.intro.slice(0,90)!==quote.slice(0,90))
   if(!second)continue
   const channels=[r,second.r].map(e=>ScoutInterviews.routes(e,name))
   const unique=k=>{const values=new Set(channels.flatMap(v=>[...v[k]]));return values.size===1?[...values][0]:''}
   const li=unique('li'),handle=unique('x')
   const xAccount=handle&&id(handle)!==id(app.brand)?{handle,url:'https://x.com/'+handle,method:'guest',source:channels[0].x.has(handle)?r.url:second.r.url}:null
   const job=who.title+' · '+app.brand
   const proof={title:r.title,url:r.url,excerpt:quote}
   const records=[{title:app.name+' · App Store',url:app.url,excerpt:app.excerpt},{title:second.r.title,url:second.r.url}]
   return [{name,org:app.brand,url:li||xAccount?.url||second.r.url,via:'interview',store:app,headline:job,jobs:[job],text:quote,about:quote,
    interview:{verified:true,proof,records,year:r.year,role:who.title},xAccount}]
  }
  return []
 }
 async function search(o,brief){
  const c=brief.ctx
  if(!c.business||c.role!=='founder'||c.technical||c.foundedYear||c.name||c.org||c.handle||c.route||c.region||c.excluded?.length||c.dimensionKeys.length<2||/亲自|现任|本人写|personally|currently/i.test(o.b.topic))return []
  const terms=c.dimensionKeys.filter(t=>/^[a-z][a-z -]{2,40}$/i.test(t)&&!/^mobile app$|^open source$|^AI$/i.test(t))
  if(!terms.length)return []
  const focus=terms.find(t=>/\bscheduling\b|\brecognition$|\brefunds?\b|\btranslation\b|\bmonitoring$|(?:\bvoice|\bflight|\bbooking) [a-z]+s?\b/i.test(t)&&!/ link$/.test(t))||terms[0]
  const query=terms.includes('compensation claims')&&terms.some(t=>/^flight /.test(t))?'flight compensation':focus.includes(' ')?focus:terms.slice(0,2).join(' ')
  const records=await o.tool('work','App Store · '+query,async()=>{
   const url='https://itunes.apple.com/search?'+new URLSearchParams({entity:'software',country:'us',term:query,limit:'24'})
   const {results}=await (await o.get(url,{},5300)).json()
   if(!Array.isArray(results))throw Error('invalid store response')
   const hits=results.slice(0,24).map(row=>listing(row,brief)).filter(Boolean)
   c.storeScan={read:results.length,matched:hits.length}
   return [...new Map(hits.map(h=>[h.host,h])).values()].slice(0,5)
  },[])
  if(!records.length||o.signal?.aborted)return []
  c.storeRecords=records.map(p=>({name:p.name,url:p.url,excerpt:p.excerpt}))
  const [founders,...discussions]=await Promise.all([
   ScoutCompanies.search(o,brief,records.map(p=>p.brand)),
   ...(typeof ScoutInterviews==='undefined'?[]:records.slice(0,2).map(p=>o.tool('identity','Founder interviews · '+p.brand,async()=>{
    const params=new URLSearchParams({entity:'podcastEpisode',country:'us',term:p.brand+' founder',limit:40})
    const rows=await (await o.get('https://itunes.apple.com/search?'+params,{},5300)).json()
    return guests(p,rows.results||[],brief)
   },[])))
  ])
  return [...join(records,founders,brief),...discussions.flat()]
 }
 return {search,listing,excerpt,join,guests}
})()
