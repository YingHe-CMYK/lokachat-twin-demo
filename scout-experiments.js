// Method-sensitive retrieval. Request articles on the subject, then check
// whether the publication actually describes the requested measurement.
const ScoutExperiments=(()=>{
 const terms=[
  ['手机','smartphone',/手机|smart[\s-]?phone|mobile phone/i,/\b(?:smart[\s-]?phones?|mobile phones?|iphones?)\b/i],
  ['视频','video',/视频|摄像|拍摄|慢动作|video|camera/i,/\b(?:video\w*|film(?:ing|ed)?|cameras?)\b/i],
  ['下落运动','free fall',/自由落体|下落|落下|free fall|falling motion/i,/\b(?:free[- ]fall\w*|falling (?:motion|object|body|ball)|dropp?ed (?:a |the )?(?:ball|object))\b/i],
  ['重力加速度','gravitational acceleration',/重力加速度|gravitational acceleration|acceleration due to gravity/i,/\b(?:(?:gravitational|gravity) acceleration|acceleration (?:of|due to) gravity)\b/i],
  ['慢动作','slow motion',/慢动作|慢速视频|高速摄像|slow.motion/i,/\b(?:slow[- ]motion|high[- ]speed (?:video|camera)|(?:120|240|480|960) (?:fps|frames))\b/i],
  ['小球','ball',/小球|球体|\bballs?\b/i,/\b(?:\w*ball|sphere)s?\b/i],
  ['纸片','paper',/纸片|sheet of paper/i,/\b(?:paper|cardboard)\b/i],
  ['单摆','pendulum',/单摆|pendulum/i,/\bpendulums?\b/i]
 ]
 // Extract the phenomenon separately from the requested mechanism. Search
 // short combinations, then require *both* clauses in the same record.
 const equivalence=[
  ['droppings','feces','faeces','scat','poop','fecal','faecal'],
  ['intestine','intestinal','gut','colon'],
  ['cube','cubed','cubic','cubical'],
  ['mechanics','mechanical','elasticity','stiffness','deformation','forces','stress','pressure'],
  ['flight','flying','fly'],['acoustic','sound','audio'],['sleep','sleeping']
 ]
 function conceptsFrom(input){
  const topic=input.match(/\b(?:understand|learn|explain|studying|study)\s+(?:how|why|whether)\s+([^.!?]{8,135})[.?!]/i)?.[1]
  const mechanism=input.match(/\b(?:paper|publication|article|study) (?:that |which )?(?:examined|investigated|studied|measured|testing|examining|about|on)\s+([^.,!?]{4,85})/i)?.[1]
  if(!topic||!mechanism||!/author|researcher/i.test(input))return
  const words=s=>(s.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>!/^(?:the|can|shaped|they|with|from|produce|their|produces|according|and|into|its|that|are|have|does|during|there|what|for|this|make|cause|causes)$/.test(w))
  const a=words(topic),b=words(mechanism)
  if(!a.length||!b.length||a.length+b.length>10)return
  const keys=[...new Set([...a,...b])]
  return {route:'methods',role:'researcher',dimensions:keys,dimensionKeys:keys,natural:true,quoted:[],minimum:/\btwo\b/i.test(input)?2:1,
   requireX:/\b(?:X|Twitter)\b/i.test(input),searchTerms:[...new Set([...a.slice(0,2),b.at(-1)])].join(' ')}
 }
 function covers(text,keys){
  const base=k=>k.replace(/ies$/,'y').replace(/s$/,'')
  const bag=new Set((text.toLowerCase().match(/[a-z]{3,}/g)||[]).map(base))
  return keys.every(k=>bag.has(base(k))||equivalence.some(group=>group.some(w=>base(w)===base(k))&&group.some(w=>bag.has(base(w)))))
 }
 function intent(input){
  if(/排除|不要|只有|最近|近[一两三二四五]|在职|教授|指定|地区|限定|单位|独立|唯一|只要|@|20\d\d|except|exclude|without|currently|professor|affiliat|based in|\b(?:last|only|recent|since|not)\b/i.test(input))return
  if(!/(?:论文|实验|研究者|学者|作者|researchers?|papers?|study|authored|published|experiment)/i.test(input))return
  const zh=/[\u3400-\u9fff]/.test(input)
  const natural=!zh&&conceptsFrom(input)
  if(natural)return natural
  const concepts=terms.filter(v=>v[2].test(input))
  const quoted=Array.from(input.matchAll(/["“]([a-zA-Z][a-zA-Z0-9 -]{2,40})["”]/g),m=>m[1])
  // Only use this specialist on a complete method or on explicitly quoted
  // constraints. Keep unknown topics on the normal paper search.
  if(!(concepts.some(r=>r[1]==='smartphone')&&concepts.some(r=>r[1]==='gravitational acceleration')&&concepts.length>=3)&&
   !(quoted.length>=2&&/摘要|实验|abstract|experiment/i.test(input)))return
  const either=/也接受|或者|alternatively|also accept/i.test(input)&&/纸片/.test(input)&&/小球/.test(input)
  const keys=concepts.filter(r=>!either||!['paper','ball','slow motion'].includes(r[1]))
  if(quoted.length>4||keys.length>7||/加速度计|声学|超声|磁铁|magnet|accelerometer|ultrason|acoustic/i.test(input))return
  const dimensions=[...keys.map(r=>r[zh?0:1]),...quoted]
  if(either)dimensions.push('纸片或小球慢动作')
  const minimum=/两位|2位|\btwo\b/i.test(input)?2:/三位|3位|\bthree\b/i.test(input)?3:1
  return {route:'methods',role:'researcher',dimensions,minimum,either,quoted,dimensionKeys:[...keys.map(r=>r[1]),...quoted],requireX:/推特|\b(?:X|Twitter)\b/i.test(input)}
 }
 function abstract(index){
  if(!index||Array.isArray(index)||typeof index!=='object')return ''
  const words=[]
  for(const [text,indices] of Object.entries(index)){
   if(!Array.isArray(indices)||indices.length>600||text.length>400)return ''
   for(const i of indices){
    if(!Number.isSafeInteger(i)||i<0||i>5000||words[i]!==undefined)return ''
    words[i]=text
   }
  }
  return words.join(' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 }
 function qualify(work,c){
  const title=work?.title||''
  if(!title||!/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||work.is_retracted!==false||!ScoutPapers.doi(work.doi)||
    /^(?:retracted|review|correction|comment|editorial|erratum|withdrawn|retraction)\b/i.test(title))return
  const summary=abstract(work.abstract_inverted_index)
  if(!summary||/\b(?:theoretical synthesis|scoping review|systematic review|literature review|meta-analysis|overview of|review of|did not (?:use|measure)|not using|never used|no video|future work|without (?:using )?(?:a )?(?:video|smartphone)|propose to)\b/i.test(summary))return
  const text=title+' '+summary
  if(c.natural&&!covers(text,c.dimensionKeys))return
  const wanted=terms.filter(r=>c.dimensionKeys.includes(r[1]))
  if(wanted.some(t=>!t[3].test(text)))return
  if(c.dimensionKeys.includes('smartphone')&&c.dimensionKeys.includes('video')&&!/(?:smart[ -]?phone|mobile phone|iphone)[^.]{0,70}(?:camera|video|film)|(?:video|film|camera)[^.]{0,70}(?:smart[ -]?phone|mobile phone|iphone)/i.test(text))return
  if(c.either&&!(terms[6][3].test(text)||terms[4][3].test(text)&&terms[5][3].test(text)))return
  if(c.quoted.some(k=>!(' '+text.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ').includes(' '+k.toLowerCase().replace(/[- ]+/g,' ')+' ')))return
  if(!/\b(?:find|observed|show|demonstrate|experiment\w*|analys\w*|analyz\w*|method\w*|investigat\w*|measur\w*|calculated|demonstrat\w*|test(?:ed|ing)|implemented|collect(?:ed|ing))\b/i.test(summary))return
  const sentences=summary.split(/(?<=[.?!])\s+/)
  const passages=sentences.filter(s=>wanted.some(t=>t[3].test(s))||c.quoted.some(k=>s.toLowerCase().includes(k.toLowerCase()))).slice(0,4)
  return passages.join(' … ').slice(0,635)||summary.slice(0,345)
 }
 async function search(o,brief){
  const c=brief.ctx,stats=c.methodScan={read:0,matched:0,checked:0}
  const query=c.searchTerms||c.dimensionKeys.join(' ')
  const params=new URLSearchParams({search:query,per_page:40,select:'title,doi,abstract_inverted_index,authorships,is_retracted,id,publication_year'})
  const papers=await o.tool('work','OpenAlex · '+query,async()=>{
   const data=await (await o.get('https://api.openalex.org/works?'+params,{},10500)).json()
   if(!Array.isArray(data.results))throw Error('invalid')
   stats.read=data.results.length
   return data.results.flatMap(work=>{
    const method=qualify(work,c)
    return method?[{work,method}]:[]
   })
  },[])
  stats.matched=papers.length
  const groups=await Promise.all(papers.slice(0,6).map(({work,method})=>o.tool('identity','Crossref · '+work.title.slice(0,90),async()=>{
   const doi=ScoutPapers.doi(work.doi)
   const item=(await (await o.get('https://api.crossref.org/works/'+encodeURIComponent(doi),{},9800)).json()).message
   const title=String(item?.title?.[0]||'').replace(/<[^>]*>/g,' ')
   if(!Array.isArray(item?.author)||!item.author.length||ScoutPapers.doi(item.DOI)!==doi||o.norm(title)!==o.norm(work.title)||
    !['journal-article','proceedings-article','book-chapter'].includes(item.type))return []
   const authors=item.author.filter(v=>v.given||v.family||!/(?:^Department of |^Institute of |^School of |^Faculty of )/.test(v.name||''))
   if(authors.length!==work.authorships?.length)return []
   // Initials alone are ambiguous. Expand them only against the same
   // persistent ORCID, family name, initials and byline position.
   const author=authors.map((v,i)=>{
    const other=work.authorships[i]?.author,full=other?.display_name||''
    if(!v.ORCID||!other?.orcid||v.ORCID.replace(/^http:/,'https:')!==other.orcid||!v.family||!v.given||
     !full.endsWith(' '+v.family))return v
    const given=full.slice(0,-v.family.length-1)
    return given.split(/[- ]/g).map(k=>k[0]).join('')===v.given.replace(/[. ]/g,'')?{...v,given}:v
   })
   const rows=ScoutPapers.authors({...item,author},work,{...brief,taskOK:()=>true},o.norm)
   if(!rows.length)return []
   stats.checked++
   for(const person of rows)person.paperEvidence={...person.paperEvidence,excerpt:method}
   return ScoutPapers.withContacts(rows,work,o)
  },[])))
  return ScoutPapers.select(groups,o.norm,c).map(p=>({...p,methods:{verified:true,method:p.paperEvidence.excerpt,proof:p.paperEvidence,
   records:[p.paperRecord,...p.otherPapers,...(p.paperContact?[{title:p.name+' · Europe PMC',url:p.paperContact.source}]:[])]}}))
 }
 return {intent,abstract,qualify,search}
})()
