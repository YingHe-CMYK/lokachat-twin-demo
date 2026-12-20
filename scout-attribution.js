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
 function namedMethod(s,venue){
  const cleanName=raw=>{
   const name=tidy(raw).replace(/\s+(?:method|algorithm|technique|model|framework)$/i,'').trim()
   if(!name||name.length>72||name===venue||/^(?:the|an?|this|that|such|it|its|their|new|original|proposed|novel|our|first|another|same|method|algorithm|technique|model|framework|approach|paper|work|reading group)\b/i.test(name))return ''
   return name
  }
  // In "a reading group on … the paper that introduced the method",
  // the subject is in the earlier sentence and the later noun is generic.
  const introduction=/(?:提出|引入|首创|发明|介绍)(?:了|过)?\s*|\b(?:introduced|introducing|proposed|presented|devised)\s+(?:(?:the|a|an)\s+)?/ig
  const title=source=>cleanName(source.replace(/^[“"《「 ]+/,'').match(/^([A-Z][A-Za-z0-9-]{1,34}(?: [A-Z][A-Za-z0-9-]{1,34}){0,6})(?=$|[.，,?。？！!：:、”"》」\u3400-\u9fff]|\s+(?:method|model|technique|approach|algorithm|framework|at|in|from|and|for|paper|research|to)\b|\s+[\u3400-\u9fff])/u)?.[1])
  const direct=[]
  for(const m of s.matchAll(introduction)){
   const rest=s.slice(m.index+m[0].length)
   const name=title(rest)||cleanName(rest.match(/^([A-Za-z][A-Za-z0-9-]+)\s*(?:方法|算法|技术|框架|模型|\s+(?:method|algorithm|framework)\b)/i)?.[1])
   // Plain lowercase method names are common in casual requests. Only
   // accept a delimited technical phrase, and still require novelty evidence.
   const plain=rest.match(/^([a-z]+(?:-[a-z]+)+(?: [a-z]+){1,4})(?=[.?!,;]|$)/)?.[1]
   if(name||plain)direct.push(name||plain)
  }
  if(direct.length)return unique(direct).length===1?direct[0]:''
  const prior=[]
  for(const m of s.matchAll(/(?:reading group|journal club|seminar|study group|discussion|talk|workshop|presentation|session)\s+(?:on|about|covering|discussing)\s+|(?:discuss(?:ing)?|studying|reading about|learning about|presenting)\s+|(?:读书会|研读会|分享会|讨论班|论文组会|组会|阅读小组)(?:的主题|主题)?(?:是|要|准备|将|来|：|:|上|想|一起|计划|讨论|研究|讲解|分享|介绍|学习|讲|读|\s)*|(?:关于|围绕|讨论|研读|学习|分享)\s*/ig)){
   const name=title(s.slice(m.index+m[0].length))
   if(name)prior.push(name)
  }
  return unique(prior).length===1?prior[0]:''
 }
 function paperRequest(s,year,quote){
  if(/共同(?:第一作者|一作)|通讯作者|通信作者|corresponding author|co[- ]first author|joint first author/i.test(s))return null
  const ord=s.match(/第\s*([一二三四五六七八九十]|\d{1,2})\s*(?:位|名|个)?\s*(?:署名的?|列名的?)?\s*作者|(?:\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last)|(\d+)(?:st|nd|rd|th))[- ](?:listed[- ]|named[- ])?author\b|([一二三四五六七八九十])作(?!品|者)/i)
  const byline=s.match(/\b(?:listed|credited|named|appears?|comes?|ranks?)\s+(?:as\s+)?(?:the\s+)?(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|\d{1,2}(?:st|nd|rd|th))\s+(?:on|in|for|among|as)\b/i)
  if(!ord&&!byline&&!/一作|末位作者|最后一位作者|论文.{0,8}作者|(?:paper|publication).{0,12}author|(?:listed|credited) (?:first|last) (?:on|in)/i.test(s))return null
  const order=ord?.[1]||ord?.[2]?.toLowerCase()||ord?.[3]||ord?.[4]||byline?.[1].toLowerCase().replace(/(\d)(?:st|nd|rd|th)$/,'$1')
  const last=order==='last'||/末位作者|最后一位作者|last[- ](?:listed[- ])?author|(?:listed|credited) last/i.test(s)
  const position=last?-1:!order?1:Number(order)||'一二三四五六七八九十'.indexOf(order)+1||
    ['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'].indexOf(order)+1
  const named=s.match(/(?:\b(?:19|20)\d{2}\s*年?\s*|\b(?:at|in)\s+(?:the\s+)?|在\s*)([A-Z][A-Za-z0-9-]{1,20})(?=\s*(?:上|会议|大会|(?:19|20)\d{2}\b|\bconference\b))/)?.[1]||
    s.match(/\b([A-Z][A-Za-z0-9-]{1,20})\s+(?:(?:in|of)\s+)?(?:19|20)\d{2}\b/)?.[1]||
    s.match(/\b(?:at|presented at|published in)\s+(?:the\s+)?(?:\d{4}\s+)?([A-Z][A-Za-z0-9-]{1,20})\b/)?.[1]||
    s.match(/\b(?:19|20)\d{2}\s*年?\s*([A-Z][A-Z0-9-]{1,15})(?=\s+paper\b|\s*(?:的|论文|发表|提出|引入|首创))/)?.[1]||''
  const venue=/[A-Z].*[A-Z]/.test(named)?named:''
  const tokens=unique(s.match(/\b[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*\b/g)||[]).filter(v=>
   v!==venue&&v.length<=32&&!/^(?:DOI|PDF|URL|ORCID|IEEE|ACM|CV|AI|ML|PhD|[0-9]+(?:st|nd|rd|th))$/.test(v)&&
   (/[A-Z].*[A-Z]/.test(v)||/[a-z][A-Z]|[a-zA-Z]\d+[a-zA-Z]/.test(v)))
  const method=namedMethod(s,venue)
  const hints=unique([...tokens.filter(t=>!method.split(' ').includes(t)),method,quote].filter(Boolean)).slice(0,6)
  // A paraphrased topic is for retrieval, not an exact-title requirement.
  // Never drop the user's named method, quoted title, year or venue.
  const subject=tidy(s.match(/\b(?:paper|article|study|publication|work)\s+(?:about|on|concerning|describing|covering)\s+([^?.!;，。？]{8,150})/i)?.[1])
   .split(/,\s+|\s+(?:at|from|in)\s+(?:the\s+)?(?:[A-Z]{2,}|\d{4})\b/)[0].trim()
  const terms=unique(subject.toLowerCase().match(/[a-z][a-z0-9-]{2,}/g)||[]).filter(w=>!/^(?:the|and|for|via|that|with|using|their|from|its|how|original|our|new|method|model|which|based|this|paper|who|what|authors?)$/.test(w))
  const topic=terms.length>=3?terms.slice(0,12):[]
  if(!hints.length&&!topic.length||!position)return null
  return {kind:'paper',year,venue,hints,method,position,topic}
 }
 function intent(input){
  const s=tidy(input)
  const year=Number(s.match(/\b(?:19|20)\d{2}\b/)?.[0])||0
  const quote=s.match(/["“《「]([^"”》」]{2,100})["”》」]/)?.[1]
  const plainTitle=s.match(/\b(?:paper|article|publication)\s+((?:[A-Z][a-zA-Z-]+(?:\s+(?:on|of|in|and|for))?\s+){1,10}[A-Z][a-zA-Z-]+)(?=[?.!,]|$)/)?.[1]
  const paper=paperRequest(s,year,quote||plainTitle)
  if(paper&&plainTitle&&!quote){
   paper.hints=[plainTitle]
   paper.method=''
  }
  if(paper)return paper
  if(/\b(?:authors?|author order|listed (?:first|last)|credited (?:first|last))\b|作者|一作|二作/i.test(s))return null
  const created=s.match(/\b(?:created|coined|introduced|invented|devised|originated|first proposed|developed)\s+(?:the\s+)?(?:original\s+)?(.+?)(?:\s+(?:in|around|during|back in)\s+(?:19|20)\d{2}|[?.!]|$)/i)
  const chinese=s.match(/(?:提出|发明|创造|首创|设计)(?:了)?\s*(?:原创的?)?[“"《]?([A-Za-z][A-Za-z -]{2,72})/)
  const phrase=tidy(quote||created?.[1]||chinese?.[1])
  if(!year&&!/scientist|researcher|professor|科学家|研究者|学者|教授/i.test(s))return null
  if(!(created||chinese)||!phrase||/^(?:the|method|algorithm|approach|model|framework|technique)$/i.test(phrase)||phrase.length>80||/[|<>{}@:\/]/.test(phrase))return null
  return {kind:'concept',year,phrase}
 }
 function abstractText(work){
  const words=[]
  for(const [word,indices]of Object.entries(work.abstract_inverted_index||{}))for(const n of indices)if(Number.isInteger(n)&&n>=0&&n<5000)words[n]=word
  return words.join(' ')
 }
 function methodEvidence(method,title,abstract,norm){
  if(!method)return true
  // A named method can be the exact heading of the published work. Merely
  // mentioning it as prior work or comparing against it does not qualify.
  const heading=title.split(/[:：]|\s+[–—-]\s+/)[0]
  const name=norm(method),words=name.split(' ')
  if(/\b(?:surveys?|revisit(?:ed|ing)?|review|limitations|critique|replication|comparison|benchmark(?:ing|s)?|evaluation|extension|application of|applying|based on|using|study of|compared to|baseline)\b/i.test(title))return false
  if(words.length>=3){
   // An extension can mention a base method in both its title and novelty
   // sentence. Bind the introduction to the term itself or its defined acronym.
   if(norm(heading)!==name&&!norm(heading).startsWith(name+' for '))return false
   const body=' '+norm(abstract)+' '
   const introduces=term=>['we introduce','we propose','we present','we develop','we call'].some(v=>
    [v,v+' the',v+' a new',v+' our'].some(prefix=>body.includes(' '+prefix+' '+term+' ')))
   if(introduces(name))return true
   const acronym=words.map(w=>w[0]).join('')
   return [...abstract.matchAll(/\(([A-Z][A-Z0-9]{1,11})\)/g)].some(m=>
    norm(m[1])===acronym&&(' '+norm(abstract.slice(0,m.index))).endsWith(' '+name)&&introduces(acronym))
  }
  if(norm(heading)===name)return true
  return abstract.split(/[!?]|[.]\s/).some(s=>contains(s,method,norm)&&
   /\bour (?:new |novel )?(?:method|approach|algorithm|model|framework)|\bwe (?:introduce|propose|present|develop|call)|\bproposed (?:method|framework|algorithm)/i.test(s)&&
   !/\b(?:compared (?:to|with)|unlike|outperforms?|based on|instead of|build(?:s)? on|baseline)\b/i.test(s))
 }
 function relevantTitle(s,request,norm){
  if(!request.topic?.length)return true
  const variants=v=>norm(v).replace(/\b(pre|post|multi|bi|semi|self) /g,'$1').split(' ').map(w=>w.length>4?w.replace(/s$/,''):w)
  const wanted=unique(request.topic.flatMap(variants)),present=new Set(variants(s))
  return wanted.filter(w=>present.has(w)).length>=Math.max(3,Math.ceil(wanted.length*.75))
 }
 function ordered(names,work,i,norm){
  if(!names[i]||names.length!==work.authorships?.length||names.filter(n=>norm(n)===norm(names[i])).length!==1)return false
  return names.every((n,j)=>{
   const entry=work.authorships[j]
   const listed=tidy(entry.raw_author_name||entry.author?.display_name)
   const raw=norm(listed.replace(/^([^,]+),\s*([^,]+)$/,'$2 $1'))
   const exact=norm(n)
   if(!exact||!raw)return false
   if(exact===raw)return true
   // Allow omitted middle initials outside the requested author only.
   const compact=s=>s.replace(/ [a-z] /g,' ').replace(/ /g,'')
   return j!==i&&compact(exact)===compact(raw)
  })
 }
 function orderExcerpt(names,i){
  const left=Math.max(0,i-3)
  return names.slice(left,i+4).map((n,j)=>(left+j+1)+'. '+n).join(' · ')
 }
 function publication(item,work,intent,brief,o){
  const {norm}=o,{hints,method,year,position,venue}=intent
  const title=tidy(item.title?.[0]),venueName=tidy(item['container-title']?.[0])
  if(!title||!doi(item.DOI)||doi(item.DOI)!==doi(work.doi)||norm(title)!==norm(tidy(work.title))||
    !/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||work.is_retracted!==false)return
  if(year&&(item.published?.['date-parts']?.[0]?.[0]!==year||work.publication_year!==year))return
  if(!venueOK(venueName,venue,norm)||!relevantTitle(title,intent,norm))return
  const abstract=abstractText(work),scope=title+' '+abstract
  if(!hints.every(t=>contains(scope,t,norm))||!methodEvidence(method,title,abstract,norm))return
  const i=position===-1?item.author?.length-1:position-1
  const names=(item.author||[]).map(a=>a.given&&a.family?tidy(a.given+' '+a.family):'')
  if(!ordered(names,work,i,norm))return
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
  const byline=orderExcerpt(names,i)
  const excerpt=[role,byline,venueName||when].join(' · ')
  const original=String(item.DOI).replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'')
  const proof={title,url:'https://doi.org/'+original,excerpt}
  const records=[{title:'OpenAlex · '+title,url:work.id,excerpt:byline},{title:'Crossref · DOI',url:'https://api.crossref.org/works/'+original,excerpt:byline}]
  // Use the DOI depositor's own canonical target. Never manufacture a URL
  // from an event acronym or an identifier, or request arbitrary hosts.
  const raw=item.resource?.primary?.URL
  if(raw)try{
   const u=new URL(raw)
   if(/^https?:$/.test(u.protocol)&&!u.username&&!u.password&&!u.port&&/^[a-z\d.-]+\.[a-z]{2,}$/i.test(u.hostname)&&
    !/(?:^|\.)(?:doi\.org|local|internal)$/i.test(u.hostname)&&u.pathname.length>1){
    u.protocol='https:'
    records.unshift({title:venueName||title,url:u.href,excerpt:byline})
   }
  }catch{}
  return candidate(name,org,url,'Research author #'+(i+1)+' ('+when+')',scope,proof,records)
 }
 function candidate(name,org,url,role,scope,proof,records){
  const occupation=role+(org?' - '+org:'')
  return {name,org,via:'paper',url,jobs:[occupation],occupation,headline:occupation,place:'',about:proof.title,text:name+' '+occupation+' '+scope,
   attribution:{proof,records,verified:true}}
 }
 // A conference paper can have only a preprint DOI. Follow a reviewed
 // published-location record, and validate the ordered byline on the publisher
 // page itself. A DOI for a preprint is never presented as a proceedings DOI.
 const eventName=(label,norm)=>norm(label).replace(/^(?:proceedings (?:of )?(?:the )?)?(?:\d+(?:st|nd|rd|th)? )?(?:annual )?/,'').trim()
 function venueOK(label,venue,norm){
  if(!venue||contains(label,venue,norm))return true
  if(/^(?:NeurIPS|NIPS)$/i.test(venue)&&/^(?:advances in )?neural information processing systems(?: [0-9]+)?$/i.test(label))return true
  const initials=eventName(label,norm).split(' ').filter(t=>!/^(?:the|of|on|and|in|for|at|to|a|an)$/.test(t)).map(t=>t[0]).join('')
  if(initials.length>=3&&initials===norm(venue))return true
  const prefix=eventName(String(label||'').split(/[,:–—]/)[0],norm).replace(/^(?:\d+ |annual |conference of |meeting of |proceedings of |the )+/,'')
  const words=prefix.split(' ').filter(v=>!/^(?:the|of|on|and|in|for|at|to|a|an|\d+(?:st|nd|rd|th)?)$/.test(v))
  return venue.length>=4&&[words,words.filter(v=>v!=='chapter')].some(parts=>parts.map(v=>v[0]).join('')===norm(venue))
 }
 const neurips=/^https:\/\/proceedings\.neurips\.cc\/paper_files\/paper\/(\d{4})\/hash\/([a-f0-9]{32})-Abstract(-Conference|-Datasets_and_Benchmarks|-Journal_Track)?\.html$/
 const titleKey=(v,norm)=>norm(v).replace(/\bnets\b/g,'networks')
 const titleMatch=(s,h,norm)=>contains(s,h,norm)||titleKey(s,norm)===titleKey(h,norm)
 function proceedingsPage(location){
  if(location?.version!=='publishedVersion')return ''
  // Restrict browser requests to public proceedings pages, never arbitrary
  // URLs returned by an index. Some records point at a paper PDF instead.
  if(neurips.test(location.landing_page_url))return location.landing_page_url
  const m=String(location.landing_page_url||location.pdf_url||'').match(/^https?:\/\/proceedings\.mlr\.press\/(v\d+)\/([a-z\d_-]+)(?:\.html|\/\2\.pdf)$/i)
  return m?'https://proceedings.mlr.press/'+m[1]+'/'+m[2]+'.html':''
 }
 function citationValues(page){
  const fields=Object.create(null)
  for(const [tag] of page.matchAll(/<meta\s+[^<>]{1,800}>/ig)){
   const key=tag.match(/\bname\s*=\s*["']citation_([a-z_]+)["']/i)?.[1]?.toLowerCase()
   const value=tag.match(/\bcontent\s*=\s*(["'])(.*?)\1/i)?.[2]
   if(!key||!value||key==='__proto__'||key==='constructor')continue
   const txt=tidy(value.replace(/&#(\d{1,5});/g,(_,code)=>String.fromCharCode(Number(code))).replace(/&(?:apos|rsquo);/g,"'").replace(/&quot;/g,'"'))
   if(txt)(fields[key]??=[]).push(txt)
  }
  return fields
 }
 async function formal(o,brief,request,work,read,archives){
  const {norm}=o,{year,venue,hints,position,method}=request
  if(!methodEvidence(method,tidy(work.title),abstractText(work),norm)||work.is_retracted!==false||!/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||!work.authorships?.length)return
  if(!hints.every(h=>titleMatch(work.title,h,norm))||!relevantTitle(work.title,request,norm))return
  const urls=unique((work.locations||[]).filter(l=>!l.source?.display_name||venueOK(l.source.display_name,venue,norm)).map(proceedingsPage).filter(Boolean))
  if(urls.length!==1)return
  const url=urls[0],source=url.match(neurips)
  let page=source&&o.api?await o.tool('work','NeurIPS · proceedings byline',async()=>{
   const res=await o.get(o.api+'/proceedings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year:Number(source[1]),id:source[2],suffix:source[3]||''})},8200)
   const data=await res.json()
   return data.url===url?data.citation:''
  },''):await read('Proceedings · byline',url,null,true)
  let archive
  if(!page&&source&&Number(source[1])<=2024){
   archive=await o.tool('work','NeurIPS · annual index',async()=>{
    const modern=Number(source[1])>=2019
    const path=modern?'scout-service/proceedings-modern.json?v=1':'scout-service/proceedings.json?v=1'
    // Concurrent papers share a download, never a byline. Track suffixes
    // are part of the record key and must not fall back to the bare ID.
    if(!archives.has(path))archives.set(path,o.get(path,{},modern?10000:5500).then(r=>r.json()))
    const file=await archives.get(path)
    const row=file.byYear?.[source[1]]?.[source[2]+(source[3]||'')]
    if(!Array.isArray(row)||typeof row[0]!=='string'||!Array.isArray(row[1])||
     !row[1].length||!row[1].every(n=>typeof n==='string'&&n.trim()))return null
    return {title:[row[0]],author:row[1],journal_title:['Advances in Neural Information Processing Systems'],publication_date:[source[1]]}
   },null)
  }
  if(!archive&&(!page||typeof page!=='string'))return
  const fields=archive||citationValues(page),title=fields.title?.[0],when=Number(fields.publication_date?.[0]?.slice(0,4))
  const conference=fields.conference_title?.[0]||fields.inbook_title?.[0]||(source&&fields.journal_title?.[0])
  if(source&&(Number(source[1])!==when||!venueOK(conference||'','NIPS',norm)||!hints.every(h=>titleMatch(title||'',h,norm))))return
  if(!title||titleKey(title,norm)!==titleKey(work.title,norm)||!conference||!venueOK(conference,venue,norm)||!when||year&&when!==year)return
  const indexed=work.locations.find(l=>proceedingsPage(l)===url)?.source?.display_name
  if(indexed&&!source&&eventName(indexed,norm)!==eventName(conference,norm)&&!/^[A-Z0-9]{2,12}$/.test(indexed))return
  if(fields.abstract_html_url?.[0]&&fields.abstract_html_url[0].replace(/^http:/,'https:')!==url)return
  const names=(fields.author||[]).map(n=>n.replace(/^([^,]+),\s*([^,]+)$/,'$2 $1')),i=position===-1?names.length-1:position-1
  if(!ordered(names,work,i,norm))return
  const name=names[i],entry=work.authorships[i],profile=entry.author
  if(!ScoutSocial.full(name)||norm(name)!==norm(tidy(profile?.display_name).replace(/^([^,]+),\s*([^,]+)$/,'$2 $1'))||brief.ctx.name&&norm(brief.ctx.name)!==norm(name))return
  const profileURL=/^https:\/\/orcid\.org\/\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(profile.orcid)?profile.orcid:
   /^https:\/\/openalex\.org\/A[1-9]\d+$/.test(profile.id)?profile.id:''
  if(!profileURL)return
  const role=o.b?.cn?'正式论文集第 '+(i+1)+' 位署名作者':'Proceedings author #'+(i+1)
  const proof={title,url,excerpt:[role,orderExcerpt(names,i),conference,when].join(' · ')}
  const records=[{title:'OpenAlex · '+title,url:work.id,excerpt:orderExcerpt(names,i)}]
  if(archive)records.push({title:'NeurIPS · '+when+(o.b?.cn?' 年论文集目录快照':' annual index snapshot'),url:'https://proceedings.neurips.cc/paper/'+when})
  return candidate(name,tidy(entry.institutions?.[0]?.display_name),profileURL,'Research author #'+(i+1)+' ('+when+')',title+' '+conference,proof,records)
 }
 async function papers(o,brief,request,read){
  const {hints,venue,year}=request
  const query=unique([...hints,...(request.topic||[])]).join(' ')
  const cr={'query.bibliographic':[venue,query].filter(Boolean).join(' '),rows:request.topic.length?5:8}
  // The full deposited record includes the publisher URL for topic lookups.
  // Preserve the compact byline query for exact titles and method searches.
  if(!request.topic.length)cr.select='DOI,title,container-title,author,published'
  const oa={search:query,per_page:6,select:'id,doi,title,publication_year,is_retracted,abstract_inverted_index,authorships,locations'}
  if(year){cr.filter='from-pub-date:'+year+',until-pub-date:'+year;oa.filter='publication_year:'+(year-1)+'|'+year}
  // Full-text relevance often puts evaluations and newer variants first.
  // Retrieve the exact title phrase separately. Citations expand discovery
  // only and never decide authorship, novelty or the order of authors.
  const phrase=request.method&&o.norm(request.method).split(' ').length>=3
  const [items,broad,titles]=await Promise.all([
   read('Crossref · byline','https://api.crossref.org/works',cr).then(r=>r.message?.items||[]),
   read('OpenAlex · abstract','https://api.openalex.org/works',oa).then(r=>r.results||[]),
   phrase?read('OpenAlex · method in title','https://api.openalex.org/works',{
    filter:'title.search:"'+request.method+'"'+(oa.filter?','+oa.filter:''),sort:'cited_by_count:desc',per_page:12,select:oa.select
   }).then(r=>r.results||[]):[]
  ])
  const works=[...new Map([...broad,...titles].map(w=>[w.id,w])).values()]
  const published=works.filter(w=>w.is_retracted===false&&w.locations?.some(proceedingsPage)&&relevantTitle(w.title,request,o.norm)&&
   hints.every(h=>titleMatch(w.title,h,o.norm))&&methodEvidence(request.method,tidy(w.title),abstractText(w),o.norm))
  if(phrase&&published.length>3)return []
  if(published.length&&published.length<=3){
   const archives=new Map()
   const formalRows=(await Promise.all(published.map(w=>formal(o,brief,request,w,read,archives)))).filter(Boolean)
   if(formalRows.length)return new Set(formalRows.map(r=>r.url)).size===1?formalRows.slice(0,1):[]
   if(published.some(w=>hints.some(h=>o.norm(h)===o.norm(w.title))))return []
  }
  const rows=items.filter(it=>doi(it.DOI)&&venueOK(it['container-title']?.[0]||'',venue,o.norm)&&relevantTitle(it.title?.[0],request,o.norm))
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
  const read=(label,url,params,html=false)=>o.tool('work',label,async()=>{
   const ms=Math.min(14500,deadline-Date.now())
   if(ms<1)throw Error('timeout')
   const response=await o.get(url+(params?'?'+new URLSearchParams(params):''),html?{redirect:'error'}:{},ms)
   if(html)return (await response.text()).slice(0,260000)
   const data=await response.json()
   if(data.error)throw Error('provider')
   return data
  },{})
  return request.kind==='paper'?papers(o,brief,request,read):concept(o,brief,request,read)
 }
 return {intent,search}
})()
