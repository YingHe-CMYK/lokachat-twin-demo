// Publication bylines and the origin of a concept require different evidence.
// Select facts from the user's question, never from a predetermined author list.
const ScoutAttribution=(()=>{
 const tidy=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
 const unique=a=>[...new Set(a)]
 const contains=(s,term,norm)=>!!term&&(' '+norm(s)+' ').includes(' '+norm(term)+' ')
 const doi=s=>{
  const id=String(s||'').toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'')
  return /^10\.\d{4,9}\/[-._;()/:a-z0-9]{1,165}$/.test(id)&&!id.includes('..')?id:''
 }
 // Preserve case for project and method names. Venue identification is contextual:
 // the same pattern of capitals and digits can also occur in a model's name.
 function paperRequest(s,year,quote){
  if(/共同(?:第一作者|一作)|通讯作者|通信作者|corresponding author|co[- ]first author|joint first author/i.test(s))return null
  const ord=s.match(/第\s*([一二三四五六七八九十]|\d{1,2})\s*(?:位|名|个)?\s*(?:署名的?|列名的?)?\s*作者|(?:\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last)|(\d+)(?:st|nd|rd|th))[- ](?:listed[- ]|named[- ])?author\b|([一二三四五六七八九十])作(?!品|者)/i)
  if(!ord&&!/一作|末位作者|最后一位作者|论文.{0,8}作者|(?:paper|publication).{0,12}author|(?:listed|credited) (?:first|last) (?:on|in)/i.test(s))return null
  const order=ord?.[1]||ord?.[2]?.toLowerCase()||ord?.[3]||ord?.[4]
  const last=/末位作者|最后一位作者|last[- ](?:listed[- ])?author|(?:listed|credited) last/i.test(s)
  const position=last?-1:!ord?1:Number(order)||'一二三四五六七八九十'.indexOf(order)+1||
    ['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'].indexOf(order)+1
  const named=s.match(/(?:\b(?:19|20)\d{2}\s*年?\s*|\b(?:at|in)\s+(?:the\s+)?|在\s*)([A-Z][A-Za-z0-9-]{1,20})(?=\s*(?:上|会议|大会|(?:19|20)\d{2}\b|\bconference\b))/)?.[1]||
    s.match(/\b([A-Z][A-Za-z0-9-]{1,20})\s+(?:(?:in|of)\s+)?(?:19|20)\d{2}\b/)?.[1]||
    s.match(/\b(?:at|presented at|published in)\s+(?:the\s+)?(?:\d{4}\s+)?([A-Z][A-Za-z0-9-]{1,20})\b/)?.[1]||
    s.match(/\b(?:19|20)\d{2}\s*年?\s*([A-Z][A-Z0-9-]{1,15})(?=\s+paper\b|的|论文|发表)/)?.[1]||''
  const venue=/[A-Z].*[A-Z]/.test(named)?named:''
  const tokens=unique(s.match(/\b[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*\b/g)||[]).filter(v=>
   v!==venue&&v.length<=32&&!/^(?:DOI|PDF|URL|ORCID|IEEE|ACM|CV|AI|ML|PhD|[0-9]+(?:st|nd|rd|th))$/.test(v)&&
   (/[A-Z].*[A-Z]/.test(v)||/[a-z][A-Z]|[a-zA-Z]\d+[a-zA-Z]/.test(v)))
  const method=s.match(/(?:提出|引入|发明|首创)(?:了)?\s*([A-Za-z][A-Za-z0-9-]+)\s*(?:方法|算法|技术|框架|模型)/)?.[1]||
   s.match(/(?:proposed|introduc(?:ed|ing)|presented)\s+(?:the\s+)?([A-Za-z][A-Za-z0-9-]+)\s+(?:method|algorithm|framework)/i)?.[1]||''
  const hints=unique([...tokens,method,quote].filter(Boolean)).slice(0,6)
  if(!hints.length||!position)return null
  return {kind:'paper',year,venue,hints,method,position}
 }
 function intent(input){
  const s=tidy(input)
  const year=Number(s.match(/\b(?:19|20)\d{2}\b/)?.[0])||0
  const quote=s.match(/["“《「]([^"”》」]{2,100})["”》」]/)?.[1]
  const paper=paperRequest(s,year,quote)
  if(paper)return paper
  const created=s.match(/\b(?:created|coined|introduced|invented|devised|originated|first proposed|developed)\s+(?:the\s+)?(?:original\s+)?(.+?)(?:\s+(?:in|around|during|back in)\s+(?:19|20)\d{2}|[?.!]|$)/i)
  const chinese=s.match(/(?:提出|发明|创造|首创|设计)(?:了)?\s*(?:原创的?)?[“"《]?([A-Za-z][A-Za-z -]{2,72})/)
  const phrase=tidy(quote||created?.[1]||chinese?.[1])
  if(!year&&!/scientist|researcher|professor|科学家|研究者|学者|教授/i.test(s))return null
  if(!(created||chinese)||!phrase||phrase.length>80||/[|<>{}@:\/]/.test(phrase))return null
  return {kind:'concept',year,phrase}
 }
 function publication(item,work,intent,brief,o){
  const {norm}=o,{hints,method,year,position,venue}=intent
  const title=tidy(item.title?.[0]),venueName=tidy(item['container-title']?.[0])
  if(!title||!doi(item.DOI)||doi(item.DOI)!==doi(work.doi)||norm(title)!==norm(tidy(work.title))||
    !/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||work.is_retracted!==false)return
  if(year&&(item.published?.['date-parts']?.[0]?.[0]!==year||work.publication_year!==year))return
  if(venue&&!contains(venueName,venue,norm))return
  const words=[]
  for(const [word,indices]of Object.entries(work.abstract_inverted_index||{}))for(const n of indices)if(Number.isInteger(n)&&n>=0&&n<5000)words[n]=word
  const abstract=words.join(' '),scope=title+' '+abstract
  if(!hints.every(t=>contains(scope,t,norm)))return
  if(method&&!abstract.split(/[!?]|[.]\s/).some(s=>contains(s,method,norm)&&/\bour (?:new |novel )?(?:method|approach|algorithm|model|framework)|\bwe (?:introduce|propose|present|develop)|\bproposed (?:method|framework|algorithm)/i.test(s)))return
  const i=position===-1?item.author?.length-1:position-1
  const author=item.author?.[i],entry=work.authorships?.[i],profile=entry?.author
  if(!author?.family||!author.given||!profile||position===-1&&item.author.length!==work.authorships.length)return
  if(i===0&&(author.sequence&&author.sequence!=='first'||entry.author_position&&entry.author_position!=='first'))return
  if(i>0&&(author.sequence==='first'||entry.author_position==='first'))return
  if(position===-1&&i>0&&entry.author_position&&entry.author_position!=='last')return
  const name=tidy(author.given+' '+author.family)
  if(!ScoutSocial.full(name)||norm(name)!==norm(profile.display_name)||brief.ctx.name&&norm(brief.ctx.name)!==norm(name))return
  const ids=unique([profile.orcid,author.ORCID].map(s=>String(s||'').match(/^https?:\/\/orcid\.org\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])$/i)?.[1]).filter(Boolean))
  if(ids.length>1)return
  const url=ids.length?'https://orcid.org/'+ids[0]:/^https:\/\/openalex\.org\/A[1-9]\d+$/.test(profile.id)?profile.id:''
  if(!url)return
  const org=tidy(entry.institutions?.[0]?.display_name),when=work.publication_year
  const role=o.b?.cn?'论文第 '+(i+1)+' 位署名作者':'Research author #'+(i+1)
  const excerpt=[name,role,venueName||when,hints.join(' · ')].join(' · ')
  const proof={title,url:'https://doi.org/'+doi(item.DOI),excerpt}
  const records=[{title:'OpenAlex · '+title,url:work.id},{title:'Crossref · DOI',url:'https://api.crossref.org/works/'+doi(item.DOI)}]
  return candidate(name,org,url,'Research author #'+(i+1)+' ('+when+')',scope,proof,records)
 }
 function candidate(name,org,url,role,scope,proof,records){
  const occupation=role+(org?' - '+org:'')
  return {name,org,via:'paper',url,jobs:[occupation],occupation,headline:occupation,place:'',about:proof.title,text:name+' '+occupation+' '+scope,
   attribution:{proof,records,verified:true}}
 }
 async function papers(o,brief,request,read){
  const {hints,venue,year}=request
  const cr={'query.bibliographic':[venue,...hints].filter(Boolean).join(' '),rows:8,select:'DOI,title,container-title,author,published'}
  const oa={search:hints.join(' '),per_page:6,select:'id,doi,title,publication_year,is_retracted,abstract_inverted_index,authorships'}
  if(year){cr.filter='from-pub-date:'+year+',until-pub-date:'+year;oa.filter='publication_year:'+year}
  const [items,works]=await Promise.all([
   read('Crossref · byline','https://api.crossref.org/works',cr).then(r=>r.message?.items||[]),
   read('OpenAlex · abstract','https://api.openalex.org/works',oa).then(r=>r.results||[])
  ])
  const rows=items.filter(it=>doi(it.DOI)&&(!venue||contains(it['container-title']?.[0],venue,o.norm)))
  const byDOI=new Map(works.map(w=>[doi(w.doi),w]))
  if(rows.length&&!rows.some(r=>byDOI.has(doi(r.DOI)))){
   const id=doi(rows[0].DOI)
   byDOI.set(id,await read('OpenAlex · DOI','https://api.openalex.org/works/https://doi.org/'+id))
  }
  const matches=rows.map(r=>publication(r,byDOI.get(doi(r.DOI))||{},request,brief,o)).filter(Boolean)
  // A distinctive title match outranks papers merely citing the method in an abstract.
  const named=matches.filter(x=>hints.some(h=>contains(x.attribution.proof.title,h,o.norm)))
  const hits=named.length?named:matches
  return new Set(hits.map(h=>h.url)).size===1?hits.slice(0,1):[]
 }
 const wiki=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 async function concept(o,brief,request,read){
  const {phrase,year}=request,{norm}=o
  const query=params=>read('Wikipedia · attribution','https://en.wikipedia.org/w/api.php',
   {action:'query',redirects:'1',format:'json',formatversion:2,origin:'*',...params}).then(data=>data.query?.pages||[])
  const [pageList,leads]=await Promise.all([
   query({titles:phrase,prop:'revisions|pageprops',rvprop:'content',rvslots:'main',rvsection:0}),
   query({generator:'search',gsrsearch:'"'+phrase+'"'+(year?' '+year:''),gsrlimit:6,prop:'extracts|pageprops',exintro:1,explaintext:1,exlimit:6})
  ])
  const page=pageList[0],raw=page?.revisions?.[0]?.slots?.main?.content
  if(!raw||page.pageprops?.disambiguation!=null)return []
  const source=raw.replace(/<ref\b[^>]*\/>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi,' ').replace(/\s+/g,' ')
  const text=tidy(source.replace(/\[\[([^\]]+)\]\]/g,(_,s)=>s.split('|').pop()).replace(/'{2,}/g,''))
  const hit=[]
  for(const m of source.matchAll(/\[\[([^|\]#:<>]+)(?:\|([^\]]+))?\]\]/g)){
   const target=m[1],name=tidy(m[2]||target.replace(/\s*\(.+\)$/,''))
   if(!ScoutSocial.full(name)||brief.ctx.name&&norm(name)!==norm(brief.ctx.name))continue
   const person=leads.find(p=>norm(p.title)===norm(target)&&p.title!==page.title)
   const intro=person?.extract||''
   if(!/\b(?:scientist|researcher|professor|inventor|engineer|scholar|physicist|mathematician|[a-z]+ologist|[a-z]+nomer|designer)\b/i.test(intro.slice(0,330))||
     ![phrase,page.title].some(term=>contains(intro,term,norm)))continue
   const claim=text.split(/(?<=[.?!])\s+/).find(s=>{
    const at=s.indexOf(name)
    if(at===-1||year&&!contains(s,String(year),norm))return false
    const after=s.slice(at+name.length),before=s.slice(0,at)
    return /^\s+(?:first |originally )?(?:originated|created|invented|coined|devised|designed|developed|introduced|proposed)\b/i.test(after)||
      /(?:originated|created|invented|coined|devised|designed|developed|introduced|proposed)\s+by\s+(?:[a-z]+ ){0,3}$/i.test(before)
   })
   if(!claim)continue
   const proof={title:page.title,url:wiki(page.title),excerpt:claim.slice(0,280)}
   const records=[{title:person.title,url:wiki(person.title),excerpt:intro.slice(0,220)}]
   if(/^Q[1-9]\d*$/.test(person.pageprops?.wikibase_item))records.push({title:'Wikidata · '+name,url:'https://www.wikidata.org/wiki/'+person.pageprops.wikibase_item})
   hit.push(candidate(name,'',wiki(person.title),'Researcher · '+page.title+(year?' ('+year+')':''),intro,proof,records))
  }
  return new Set(hit.map(x=>x.url)).size===1?hit.slice(0,1):[]
 }
 async function search(o,brief){
  const request=intent(o.b?.topic||o.q||brief.ctx.topic)
  if(!request)return []
  const deadline=Date.now()+20000
  const read=(label,url,params)=>o.tool('work',label,async()=>{
   const ms=Math.min(14500,deadline-Date.now())
   if(ms<1)throw Error('timeout')
   const data=await (await o.get(url+(params?'?'+new URLSearchParams(params):''),{},ms)).json()
   if(data.error)throw Error('provider')
   return data
  },{})
  return request.kind==='paper'?papers(o,brief,request,read):concept(o,brief,request,read)
 }
 return {intent,search}
})()
