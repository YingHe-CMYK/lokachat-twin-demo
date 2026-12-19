// Reverse lookup from product capabilities. Wikipedia and Wikidata can share
// sources. A product feature never implies its founders personally built it.
const ScoutVentures=(()=>{
 const qid=s=>/^Q[1-9]\d*$/.test(s)
 const article=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const compact=s=>s.replace(/\s+/g,' ').trim()
 const bare=s=>s.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/'{2,}/g,'')
 const podcast=s=>/播客|podcast/i.test(s)
 function queries(ctx){
  // Send topic words only, not messages, social handles or contact details.
  const topic=(ctx.dimensions||[]).join(' ')+' '+ctx.query
  if(podcast(topic)&&/剪辑|音频|后期|响度|降噪|audio|editing/i.test(topic))
   return ['podcast audio editing software founded','"podcast" "audio" "editing" "founded"']
  const omit=/^(?:founders?|entrepreneurs?|who|company|startups?|software|platform|building|based|please|would|from|with|their|that|projects?|product|find|help|want|have|shipped|at|the|what|looking|for|firms?|how|can|and|this|are|build|technical|partnership|least|three|people)$/i
  const tokens=(ctx.query||'').replace(/\S*(?:@|:\/\/)\S*/g,'').match(/[a-z][a-z0-9-]{1,25}/ig)||[]
  const terms=[...new Set(tokens.filter(v=>!omit.test(v)))].slice(0,4)
  if(!terms.length)return []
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
 function product(p,brief,o){
  const {ctx,features,taskOK}=brief
  const id=p.pageprops?.wikibase_item
  if(!qid(id)||p.ns!==0||!p.title||p.pageprops?.disambiguation!=null)return
  const org=p.title.replace(/\s+\((?:company|app|software|website|platform|service)\)$/i,'')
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
  const audio=podcast((ctx.dimensions||[]).join(' '))&&/audio|音频|后期|剪辑/i.test(ctx.query+' '+ctx.topic)
  const relevant=lines.filter(s=>features(s).length||audio&&/transcri|audio|edit(?:ing|or)|speech|loudness|background noise/i.test(s))
  if(!relevant.length)return
  const text=relevant.join(' ')
  if(audio&&!/(?:audio|podcast|recording|music|speech).{0,45}(?:tool|platform|software|workstation|editor|editing|post.production|studio)|(?:software|platform|studio|create|edit|record).{0,34}(?:audio|podcasts?|multi.track)/i.test(body))return
  if(audio&&(!podcast(text)||!/transcri|edit(?:ing|or)|enhanc|noise|loudness|mastering/i.test(text)))return
  if(!audio&&!taskOK(text))return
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
  const deadline=Date.now()+11000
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
   const data=await read('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels',languages:'en'})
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
    const matches=names.filter(v=>norm(v.labels?.en?.value||'')===norm(name))
    const confirmed=matches.length===1
    const record={title:'Wikidata · '+p.org+(confirmed?' · P112':''),
     url:'https://www.wikidata.org/wiki/'+p.id+(confirmed?'#P112':'')}
    const headline='Founder - '+p.org
    const summary=p.summary.length>310?p.summary.slice(0,307).replace(/ \S*$/,'')+'…':p.summary
    const proof={title:p.title+' · Wikipedia',url:companyURL,excerpt:headline+' · '+name+' · '+summary}
    const verified=confirmed&&brief.taskOK(p.summary)&&!ctx.technical&&
     !/亲自|本人(?:开发|实现)|亲手|现任|实际负责|personally|have shipped|\bcurrent\b/i.test(ctx.topic)
    const url=confirmed?'https://www.wikidata.org/wiki/'+matches[0].id:companyURL
    return {name,org:p.org,via:'venture',headline,jobs:[headline],place:'',text:headline+' · '+p.summary,
     about:'',url,venture:{proof,record,verified}}
   })
  })
  // Interleave projects so a single large founding team cannot fill the list.
  const out=[]
  for(let i=0;i<8;i++)for(const rows of results)if(rows[i])out.push(rows[i])
  return out.sort((a,b)=>Number(b.venture.verified)-Number(a.venture.verified)).slice(0,16)
 }
 return {search}
})()
