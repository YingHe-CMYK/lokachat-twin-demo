// Join separate public interviews on an explicitly named guest. One episode
// can mention several books, founders and social accounts, including the host.
const ScoutBook=(()=>{
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const escape=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
 function intent(input){
  const s=tidy(input)
  if(!/(?:\b(?:twitter|X)\b|推特|X账号|X账户|X个人)/i.test(s)||!/(?:co[- ]?found|联合创|共同创)/i.test(s))return null
  const author=s.match(/\b(?:author of|who wrote|wrote (?:the )?book)\s+(.{2,96}?)\s*,?\s*(?:who\s+)?(?:also\s+)?(?:co[- ]?founded|(?:is|was)\s+(?:also\s+)?(?:(?:an?|the)\s+)?co[- ]?founder (?:at|of))\s+([^?!.;，。？！]{2,75})/i)
  const title=s.match(/["“《「]([^"”》」]{2,96})["”》」]/)?.[1]
  const role=s.match(/(?:共同|联合)创(?:办|立|建)(?:了)?\s*([a-zA-Z0-9& -]{2,60})/)||
   s.match(/([a-zA-Z0-9& -]{2,60}?)\s*(?:的)?(?:联合|共同)创(?:始|办)人/)||
   s.match(/\bco[- ]?founder\s+(?:of|at)\s+([a-zA-Z0-9& -]{2,60}?)(?=\s+(?:who|and|also|wrote)\b|[,?.!;])/i)
  const book=tidy(title||author?.[1]).replace(/[,，]$/,'')
  const org=tidy(author?.[2]||role?.[1]).split(/,|\s+(?:and|what|please|on X|in \d{4})\b/i)[0].trim()
  if(!/作者|写了|著作|\b(?:author|wrote)\b/i.test(s)||!book||!org||book===org||
    !/^[\p{L}\d][\p{L}\p{M}\d ',.:’&!?–-]{1,95}$/u.test(book)||!/^[\p{L}\d][\p{L}\d& -]{1,58}$/u.test(org)||org.split(' ').length>5)return null
  return {route:'book',role:'founder',book,org,dimensions:[book,org],requireX:true}
 }
 function linked(rows,norm){
  const links=[]
  for(const row of rows){
   const label=/(?:^|\n)\s*(?:Follow |Connect with )?(\p{Lu}[\p{L}’.'-]+(?: \p{Lu}[\p{L}.’'-]+){1,3})(?:['’]s| on)? (?:Twitter|X)\s*[:：]\s*/gu
   for(const m of row.body.matchAll(label)){
    const name=m[1].replace(/['’]s$/,'')
    if(!ScoutSocial.full(name)||!(' '+norm(row.title)+' ').includes(' '+norm(name)+' '))continue
    // Some feeds remove line breaks between fields. Recover only an
    // explicitly labelled next field belonging to the same named guest.
    const next=new RegExp(escape(name.split(' ')[0])+"['’]s (?:Book|Website|Podcast|Blog|Newsletter|LinkedIn)(?=[:,])")
    const value=row.body.slice(m.index+m[0].length).split(next,1)[0]
    const token=value.match(/^(?:https?:\/\/(?:www\.)?(?:x|twitter)\.com\/|@)([a-zA-Z0-9_]{1,15})\/?(?=$|\s|\?|#)/i)
    if(!token)continue
    const handle=ScoutSocial.xAccount('https://x.com/'+token[1])
    if(handle)links.push({name,handle,row,label:tidy(m[0]+token[0])})
   }
  }
  return links
 }
 function facts(row,name,book,org,norm){
  const parts=row.body.split(/[\n.!?]+/).map(tidy).filter(Boolean)
  const full=norm(name),first=full.split(' ')[0]
  const role=new RegExp('^(?:is |was )?(?:(?:a|the) )?co ?found(?:ed |er (?:of |at ))'+escape(norm(org))+'(?: |$)')
  const title=escape(norm(book))
  const author=new RegExp('^(?:(?:is |was )?(?:(?:the|an) )?author of |(?:wrote|authored) )(?:(?:several |multiple |many |the |a |his |her |their |\\d+ )?books? (?:including |such as )?(?:[a-z0-9]+ ){0,15})?'+title+'(?:$| and | by )')
  const result={}
  for(const [i,line] of parts.entries()){
   if(line.length>500||/\b(?:never|did not|denied|mistakenly|not|rumou?red|unrelated|fictional|allegedly)\b/i.test(line))continue
   const text=norm(line),prev=norm(parts[i-1]||'')
   const personal=text.startsWith(full+' ')
   const previous=prev.startsWith(full+' ')||prev.endsWith(' with '+full)||prev.endsWith(' by '+full)
   if(!personal&&!previous)continue
   const subject=personal?full:[first,'he','she','they'].find(v=>text.startsWith(v+' '))
   if(!subject)continue
   const statement=text.slice(subject.length+1)
   const excerpt=personal?line:parts[i-1]+'. '+line
   if(role.test(statement))result.role=excerpt
   if(author.test(statement))result.book=excerpt
  }
  return result
 }
 async function search(o,brief){
  const request=intent(o.b?.topic||brief.ctx.topic)
  if(!request)return []
  const {norm}=o,{book,org}=request
  const lists=await Promise.all([org+' author',book].map(term=>o.tool('work','Apple Podcasts · guest credits',async()=>{
   const url='https://itunes.apple.com/search?'+new URLSearchParams({entity:'podcastEpisode',country:'us',term,limit:'25'})
   const data=await (await o.get(url,{},5500)).json()
   return (data.results||[]).slice(0,25)
  },[])))
  const unique=new Map()
  for(const episode of lists.flat()){
   const url=o.valid(episode.trackViewUrl),title=tidy(episode.trackName),show=norm(episode.collectionName)
   if(!show||!title||!episode.collectionId||!/^https:\/\/podcasts\.apple\.com\/[^?#]+\?i=\d+/.test(url))continue
   const body=String(episode.description||'').slice(0,14000).replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&')
   unique.set(new URL(url).searchParams.get('i'),{title,url,show,id:episode.collectionId,body})
  }
  const rows=[...unique.values()],links=linked(rows,norm),people=new Map()
  for(const {name,handle,row,label} of links){
   if(norm(handle).replace(/ /g,'')===norm(org).replace(/ /g,''))continue
   if(links.some(v=>(norm(v.name)===norm(name))!==(v.handle.toLowerCase()===handle.toLowerCase())))continue
   const matches=rows.filter(v=>(' '+norm(v.title)+' ').includes(' '+norm(name)+' ')).map(v=>({v,...facts(v,name,book,org,norm)}))
   const writing=matches.find(m=>m.book&&m.v===row)||matches.find(m=>m.book)
   if(!writing)continue
   const founder=matches.find(m=>m.role&&m.v.id!==writing.v.id&&m.v.show!==writing.v.show)
   if(!founder)continue
   const record=(v,excerpt)=>({title:v.title,url:v.url,excerpt})
   const xEvidence=record(writing.v,writing.book+(writing.v===row?' · '+label:''))
   const xRecord=record(founder.v,founder.role+(founder.v===row?' · '+label:''))
   const xRecords=[writing.v,founder.v].includes(row)?[]:[record(row,label)]
   const url='https://x.com/'+handle,headline='Co-founder - '+org
   const text=[name,headline,book,writing.book,founder.role,label].join(' · ')
   people.set(norm(name),{book:true,via:'book',name,org,headline,occupation:headline,jobs:[headline],place:'',url,text,about:writing.book,
    xEvidence,xRecord,xRecords,xAccount:{url,handle,source:row.url,method:'guest'}})
  }
  return people.size===1?[...people.values()]:[]
 }
 return {intent,search}
})()
