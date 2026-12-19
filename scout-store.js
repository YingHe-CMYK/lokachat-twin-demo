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
  return hits.sort((a,b)=>a.length-b.length)[0]||''
 }
 function listing(row,brief){
  if(row?.kind!=='software'||!Number.isSafeInteger(row.trackId)||row.trackId<=0||!/^https:\/\/apps\.apple\.com\/[a-z]{2}\/app\/[^?]*\/id[0-9]+(?:\?|$)/.test(row.trackViewUrl))return
  const link=new URL(row.trackViewUrl)
  if(!link.pathname.endsWith('/id'+row.trackId)||reject.test(row.description?.slice(0,400)))return
  const host=domain(row.sellerUrl),seller=strip(row.sellerName),brand=strip(row.artistName),name=clean(row.trackName)
  if(!host||!brand||!seller||!name||!/^[-. '&\p{L}\d]{3,55}$/u.test(brand))return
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
  const founders=await ScoutCompanies.search(o,brief,records.map(p=>p.brand))
  return join(records,founders,brief)
 }
 return {search,listing,excerpt,join}
})()
