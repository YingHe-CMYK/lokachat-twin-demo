// Reverse lookup from product capabilities. Wikipedia and Wikidata can share
// sources. A product feature never implies its founders personally built it.
const ScoutVentures=(()=>{
 const qid=s=>/^Q[1-9]\d*$/.test(s)
 const article=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const compact=s=>s.replace(/\s+/g,' ').trim()
 const bare=s=>s.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/'{2,}/g,'')
 const podcast=s=>/播客|podcast/i.test(s)
 const keys=ctx=>ctx.dimensionKeys||ctx.dimensions||[]
 const field=ctx=>keys(ctx).includes('field deployment')
 const destinations=ctx=>typeof ScoutMarket==='undefined'?[]:ScoutMarket.identify(ctx.topic||'')
  .filter(r=>keys(ctx).includes(r[1])&&r[4]?.test&&!(r[4] instanceof RegExp)).map(r=>r[1])
 const delivery=ctx=>keys(ctx).includes('drones')&&keys(ctx).includes('medical supplies')
 function queries(ctx){
  // Send topic words only, not messages, social handles or contact details.
  const topic=(ctx.dimensions||[]).join(' ')+' '+ctx.query
  if(keys(ctx).includes('video dubbing'))return ['dubbing "voice cloning" founded','video dubbing "voice" company']
  if(keys(ctx).includes('food sharing'))return ['"food sharing" app founded','"food" "neighbours" app founder']
  if(keys(ctx).includes('global employment'))return ['"global" payroll founded','employment payroll hire platform']
  if(delivery(ctx))return ['drone delivery medical supplies company','drones medical deliveries '+(destinations(ctx)[0]||'hospitals')]
  if(podcast(topic)&&/剪辑|音频|后期|响度|降噪|audio|editing/i.test(topic))
   return ['podcast audio editing software founded','"podcast" "audio" "editing" "founded"']
  const omit=/^(?:founders?|entrepreneurs?|who|company|startups?|software|platform|building|based|please|would|from|with|their|that|projects?|product|find|help|want|have|shipped|at|the|what|looking|for|firms?|how|can|and|this|are|build|technical|partnership|least|three|people)$/i
  const tokens=(ctx.query||'').replace(/\S*(?:@|:\/\/)\S*/g,'').match(/[a-z][a-z0-9-]{1,25}/ig)||[]
  const terms=[...new Set(tokens.filter(v=>!omit.test(v)))].slice(0,4)
  if(!terms.length)return []
  if(ctx.business&&keys(ctx).length>=2){
   const primary=keys(ctx).map(k=>k.split(' ').at(-1)).filter(Boolean)
   return [primary.join(' ')+' app',terms.join(' ')+' company']
  }
  const subject=terms.join(' ')
  return [subject+' founded',subject+' company founders']
 }
 function founders(source){
  // Read only the founder field in the first infobox. Do not harvest names
  // from captions, citations, the leadership list, or an acquirer's history.
  const box=source.match(/\{\{\s*infobox[ _]+(?:company|business|organization|software|website)\b/i)
  if(!box)return []
  const lines=source.slice(box.index,box.index+6500).split('\n')
  const rows=[]
  for(const line of lines){
   if(/^\s*}}/.test(line)&&rows.length)break
   if(/^\s*\|\s*founders?\s*=/i.test(line))rows.push(line.replace(/^[^=]+=/,''))
   else if(rows.length){
    if(/^\s*\|\s*[\w -]+\s*=/.test(line))break
    rows.push(line)
   }
  }
  return [...new Set(bare(rows.join('\n'))
   .replace(/\{\{\s*(?:plainlist|flatlist|unbulleted list|ubl|hlist|bulleted list|nowrap)\s*\|/gi,'')
   .replace(/\{\{(?:,|·|•)\}\}/g,'\n').replace(/}}/g,'')
   .replace(/<br\s*\/?>|\s+(?:and|&)\s+|[,;*|•]/gi,'\n')
   .split('\n').map(compact).filter(s=>/^\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(s)
    &&!/\b(?:Inc|Corp|PLC|Ltd|LLC|Foundation|Media|Productions|Software|Technology|Group|Partners|Studios|Company|Records|Systems|University|Technologies)\b/i.test(s)
    &&ScoutSocial.full(s)))].slice(0,8)
 }
 // A full name must appear literally in a founding sentence about this
 // product. Never reconstruct a missing surname from a sibling's name.
 function narrative(lines,org,norm){
  for(const line of lines){
   const event=line.match(/^(.{2,75}?) (?:was|is) (?:co[- ]?)?founded(?: in \d{4})? by (?:brothers |sisters |siblings )?(.{3,150}?)(?:[,;.]|$)/i)
   if(!event||norm(event[1])!==norm(org))continue
   return event[2].split(/ and | & /).filter(name=>/^\p{Lu}[\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+){1,3}$/u.test(name)&&ScoutSocial.full(name)&&!/\b(?:Inc|LLC|Media|Records|Foundation|Software|Systems|Technologies|Studios|Ltd|Institute|University)\b/i.test(name))
  }
  return []
 }
 // Keep the action, delivered item and destination in the same sentence.
 // An address elsewhere, a planned contract or a simulation is not a delivery.
 function implementation(lines,org,brief,o){
  const {ctx,taskOK}=brief
  const transit=delivery(ctx),markets=destinations(ctx)
  const excluded=/\b(?:simulat\w*|mock|dummy|hypothetical|plans?|planned|planning|propos\w*|future|targets?|intend\w*|aims?|hopes?|could|might|would|will|expects?|expected|seeks?|failed|never|not|no longer|denied|cancelled|headquarters?|headquartered|based in|offices? in|founded in)\b/i
  const completed=/\b(?:delivered|transported|flew|shipped|distributed|carried|deliver(?:s|ing)|carrying|transporting|completed|made (?:[\w,.]+ ){0,5}deliveries|began (?:deliveries|operations)|launched operations)\b/i
  const items=/\b(?:blood(?: products?)?|plasma|platelets?|vaccines?|doses?|medication|medicines?|drugs?|antibiotics?|medical (?:supplies|products|equipment)|test (?:kits?|samples?))\b/i
  const place=/\b(?:in|to|across|throughout|into)\s+(?:[\w-]+\s+){0,4}[A-Z][\p{L}’-]+\b/u
  const name=' '+o.norm(org)+' '
  const belongs=s=>(' '+o.norm(s)+' ').includes(name)||/^(?:In [^,]{2,28}, )?(?:[Tt]he company|[Ii]t|[Ii]ts (?:drones|aircraft))\b/.test(s)
  const list=[]
  for(const s of lines){
   if(!taskOK(s)||excluded.test(s)||!belongs(s)||s.length>330)continue
   if(transit){
    const verb=s.search(completed)
    if(verb<0||!items.test(s))continue
    const outcome=s.slice(verb)
    if(!place.test(outcome))continue
    if(markets.some(region=>!brief.features(outcome).includes(ctx.dimensions[keys(ctx).indexOf(region)])))continue
   }
   if(transit&&/\b(?:agreement|contract|deal|permission|approval) to (?:provide|deliver|ship|supply)/i.test(s)&&!/\b(?:delivered|transported|shipped)\b/i.test(s))continue
   const match=typeof ScoutMarket!=='undefined'&&ctx.business?ScoutMarket.passage(brief,s):{v:s}
   if(!match?.v||!taskOK(match.v))continue
   const score=8*Number(/\b(?:delivered|shipped|transported|distributed|deployed)\b/i.test(s))+
    4*Number(/\b(?:blood|plasma|vaccines?|medicines?|medical supplies)\b/i.test(s))+
    2*Number(/\b(?:19|20)\d\d\b/.test(s))+2*Number(/\b(?:thousand|million|\d+,\d+)\b/i.test(s))+
    Number((' '+o.norm(s)+' ').includes(name))
   list.push({text:match.v,score})
  }
  return list.sort((a,b)=>b.score-a.score||a.text.length-b.text.length)[0]?.text
 }
 function product(p,brief,o){
  const {ctx,features,taskOK}=brief
  const id=p.pageprops?.wikibase_item
  if(!qid(id)||p.ns!==0||!p.title||p.pageprops?.disambiguation!=null)return
  const org=p.title.replace(/\s+\((?:(?:[\w-]+ ){0,5}company|app|software|website|platform|service)\)$/i,'')
  const raw=p.revisions?.[0]?.slots?.main?.content||''
  if(!raw||raw.length>180000)return
  const source=raw.replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,'')
  const body=bare(source.split(/^==\s*(?:References|See also|External links|Notes)\s*==/im)[0])
   .replace(/\{\{[^{}]*}}/g,' ').replace(/\{\{[^{}]*}}/g,' ')
   .replace(/^\s*(?:[|=*#!]|}}).*$/gm,'').replace(/<[^>]+>/g,' ')
  const lines=body.split(/\n+|(?<=[.?!]) +/).map(compact).filter(s=>s.length>18&&s.length<=680&&!/https?:|[{}|<>]/i.test(s))
  const boxNames=founders(source.split(/^==/m)[0])
  const names=(boxNames.length?boxNames:narrative(lines,org,o.norm)).filter(n=>!ctx.name||o.norm(ctx.name)===o.norm(n))
  if(!names.length)return
  if(field(ctx)){
   const summary=implementation(lines,org,brief,o)
   if(summary)return {id,title:p.title,org,names,summary,operational:true}
   if(delivery(ctx))return
  }
  const audio=podcast((ctx.dimensions||[]).join(' '))&&/audio|音频|后期|剪辑/i.test(ctx.query+' '+ctx.topic)
  const relevant=lines.filter(s=>features(s).length||audio&&/transcri|audio|edit(?:ing|or)|speech|loudness|background noise/i.test(s))
  if(!relevant.length)return
  const text=relevant.join(' ')
  if(audio&&!/(?:audio|podcast|recording|music|speech).{0,45}(?:tool|platform|software|workstation|editor|editing|post.production|studio)|(?:software|platform|studio|create|edit|record).{0,34}(?:audio|podcasts?|multi.track)/i.test(body))return
  if(audio&&(!podcast(text)||!/transcri|edit(?:ing|or)|enhanc|noise|loudness|mastering/i.test(text)))return
  if(!audio&&!taskOK(text))return
  if(ctx.business&&!field(ctx)){
   // Require evidence of an offering. An article mentioning the problem in
   // a supplier, legal dispute, or acquisition is not product evidence.
   const offering=/\b(?:app|software|platform|tool|service|mobile application|product|users?|designed to|enables?|lets?|helps?|allows?|offers?|provides?|manufactures?|developed|launched|created)\b/i
   const connected=lines.some((line,i)=>{
    const passage=lines.slice(i,i+3).join(' ')
    return passage.length<=710&&offering.test(passage)&&taskOK(passage)
   })
   if(!connected)return
  }
  // Using a piece of equipment on a farm does not make a producer its developer.
  if(/设备|自动化硬件|机器人|equipment|robotics/i.test(ctx.topic)&&!lines.some(line=>
    /develop(?:ed|s|ing)|manufactur|design(?:s|ed)|built|produces?|makes?|sells?/i.test(line)&&
    /equipment|robot(?:ics|s)?|machin(?:ery|es?)|hardware|weeder/i.test(line)&&features(line).length))return
  if(/真正带到|实际落地|已交付|已部署|field-tested|deployed (?:at|in|on)/i.test(ctx.topic)&&!/operational|in the field|used by|acres|delivered|commercially|deployed/i.test(text))return
  // Prefer concrete implementation sentences to general descriptions.
  const weight=s=>features(s).length+(audio&&/automat.{0,50}(?:transcri|edit|speech|noise)|edit (?:a |the )?transcript|noise reduction|loudness/i.test(s)?5:0)
  const selected=[]
  const seen=new Set()
  for(const s of relevant.sort((a,b)=>weight(b)-weight(a))){
   const facets=features(s)
   if(!facets.some(v=>!seen.has(v))&&!(audio&&/transcri|edit(?:ing|or)|noise|loudness/i.test(s)&&!selected.some(t=>/transcri|edit(?:ing|or)|noise|loudness/i.test(t))))continue
   facets.forEach(v=>seen.add(v))
   selected.push(s)
   if(selected.length>=3)break
  }
  if(!selected.length)return
  return {id,title:p.title,org,names,summary:selected.join(' … ')}
 }
 async function search(o,brief){
  const {ctx}=brief,{get,tool,norm}=o
  if(ctx.role!=='founder'||ctx.org||ctx.region||!ctx.dimensions?.length)return []
  const deadline=Date.now()+(field(ctx)?18500:11000)
  async function read(domain,params){
   const time=deadline-Date.now()
   if(time<=0)throw Error('timeout')
   const url='https://'+domain+'/w/api.php?'+new URLSearchParams({...params,origin:'*',format:'json',formatversion:2})
   const data=await (await get(url,{},Math.min(6500,time))).json()
   if(data.error)throw Error(data.error.code)
   return data
  }
  const groups=await Promise.all(queries(ctx).map(gsrsearch=>tool('work','Wikipedia · product search',async()=>{
   const data=await read('en.wikipedia.org',{action:'query',generator:'search',gsrsearch,gsrnamespace:0,gsrlimit:gsrsearch.startsWith('"')?10:5,
    prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})
   return (data.query?.pages||[]).sort((a,b)=>a.index-b.index).map(p=>product(p,brief,o)).filter(Boolean)
  },[])))
  const products=[...new Map(groups.flat().map(p=>[p.id,p])).values()]
  if(!products.length)return []
  const entities=async(ids,label)=>ids.length?tool('work',label,async()=>{
   const data=await read('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|aliases',languages:'en'})
   if(!data.entities)throw Error('missing entities')
   return data.entities
  },{}):{}
  const ids=(entity,field)=>(entity?.claims?.[field]||[]).filter(c=>c.rank!=='deprecated')
   .map(c=>c.mainsnak?.datavalue?.value?.id).filter(qid)
  const companies=await entities(products.map(p=>p.id),'Wikidata · founder claims')
  const founders=[...new Set(products.flatMap(p=>ids(companies[p.id],'P112')))].slice(0,30)
  const people=await entities(founders,'Wikidata · people')
  const results=products.map(p=>{
   const names=ids(companies[p.id],'P112').map(id=>people[id]).filter(v=>ids(v,'P31').includes('Q5'))
   return p.names.map(name=>{
    const companyURL=article(p.title)
    const matches=names.filter(v=>[v.labels?.en,...(v.aliases?.en||[])].some(label=>norm(label?.value||'')===norm(name)))
    const confirmed=matches.length===1
    const record={title:'Wikidata · '+p.org+(confirmed?' · P112':''),
     url:'https://www.wikidata.org/wiki/'+p.id+(confirmed?'#P112':'')}
    const headline='Founder - '+p.org
    const summary=!p.operational&&p.summary.length>310?p.summary.slice(0,307).replace(/ \S*$/,'')+'…':p.summary
    const proof={title:p.title+' · Wikipedia',url:companyURL,excerpt:headline+' · '+name+' · '+summary}
    const verified=confirmed&&brief.taskOK(p.summary)&&!ctx.technical&&
     !/亲自|本人(?:开发|实现)|亲手|现任|实际负责|personally|have shipped|\bcurrent\b/i.test(ctx.topic)
    const url=confirmed?'https://www.wikidata.org/wiki/'+matches[0].id:companyURL
    return {name,org:p.org,via:'venture',personId:confirmed?matches[0].id:'',headline,jobs:[headline],place:'',text:headline+' · '+p.summary,
     about:p.operational?p.summary:'',url,venture:{proof,record,verified}}
   })
  })
  // Interleave projects so a single large founding team cannot fill the list.
  const out=[]
  for(let i=0;i<8;i++)for(const rows of results)if(rows[i])out.push(rows[i])
  return out.sort((a,b)=>Number(b.venture.verified)-Number(a.venture.verified)).slice(0,16)
 }
 return {search}
})()
