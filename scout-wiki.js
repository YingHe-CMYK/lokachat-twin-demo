// Match explicit company infobox roles to structured Wikidata statements.
// The two Wikimedia records can share references. Neither proves contactability.
const ScoutWiki=(()=>{
 const idOk=id=>/^Q[1-9]\d*$/.test(id)
 const label=s=>s.replace(/\s*\((?:company|business|organization|software company|corporation)\)$/i,'')
  .replace(/,?\s+(?:Inc\.?|Corp\.?|Corporation|LLC|Ltd\.?|Limited|GmbH|PLC|Incorporated)$/i,'')
 const article=title=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 // Some company items lack P112. Accept a cited article only when its own
 // title explicitly names the same founder and company as the infobox.
 function citedFounders(page,norm,target){
  const org=label(page.title),key=norm(org),people=[]
  for(const part of page.founders.split(/\n|,\s+| and /)){
   const name=part.trim()
   if(!/^\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(name)||target&&norm(name)!==norm(target))continue
   for(const [ref] of page.content.matchAll(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi)){
    const title=ref.match(/\|\s*title\s*=\s*([^|}]{1,220})/i)?.[1].trim()
    const link=ref.match(/\|\s*url\s*=\s*(https:\/\/[^\s|}<>]+)/i)?.[1]
    if(!title||!link)continue
    const words=' '+norm(title)+' '
    if(!['founder','co founder','cofounder'].some(t=>words.includes(' '+key+' '+t+' '+norm(name)+' ')||
      words.includes(' '+norm(name)+' '+t+' of '+key+' ')))continue
    let url
    try{url=new URL(link)}catch{continue}
    if(url.username||url.password||url.port||!/\.[a-z]{2,}$/i.test(url.hostname)||/\.(?:local|internal|wikipedia\.org|wikidata\.org)$/i.test(url.hostname))continue
    const headline='Founder · '+org
    people.push({name,via:'wiki',org,headline,jobs:['Founder - '+org],text:name+' · '+headline,place:'',url:article(page.title),
     wikiEvidence:{title,url:url.href,excerpt:title}})
    break
   }
  }
  return people
 }
 function field(text,key){
  const lines=text.split('\n'),at=lines.findIndex(s=>key.test(s))
  if(at<0)return ''
  const parts=[lines[at].replace(/^[^=]+=/,'')]
  for(let n=at+1;n<lines.length&&n<at+32;n++){
   if(/^\s*(?:\|\s*[\w ]+\s*=|}})/.test(lines[n]))break
   parts.push(lines[n])
  }
  return parts.join('\n').replace(/\[\[([^\[\]]+)\]\]/g,(_,s)=>s.split('|').pop())
   .replace(/<br\s*\/?>|\n|\*|\|/gi,'\n').replace(/'{2,}/g,'')
 }
 function current(c){
  if(c.rank==='deprecated'||c.qualifiers?.P582||c.qualifiers?.P585)return false
  const start=c.qualifiers?.P580?.[0]?.datavalue?.value?.time
  return !start||start.slice(1,11)<=new Date().toISOString().slice(0,10)
 }
 function employment(claims,id){
  return (claims?.P108||[]).some(c=>current(c)&&c.mainsnak?.datavalue?.value?.id===id)
 }
 async function search({get,norm,tool},brief){
  const {org,role,name:target}=brief.ctx
  if(!org||org.length>90||/[|#@<>{}\[\]\n]/.test(org))return []
  const staff=!!brief.ctx.staff
  const founder=staff||!role||/founder|创始/i.test(role)
  const chief=staff||!role||/^(?:CEO|executive|chief executive officer)$/i.test(role)
  if(!founder&&!chief)return []
  const deadline=Date.now()+15500
  async function read(domain,params){
   const ms=deadline-Date.now()
   if(ms<1)throw Error('timeout')
   const url='https://'+domain+'/w/api.php?'+new URLSearchParams({...params,format:'json',formatversion:2,origin:'*'})
   const data=await (await get(url,{},Math.min(ms,7000))).json()
   if(data.error)throw Error(data.error.code)
   return data
  }
  const pages=await tool('work','Wikipedia',async()=>{
   const lookup=async titles=>(await read('en.wikipedia.org',{action:'query',titles:titles.join('|'),redirects:1,prop:'pageprops|revisions',rvprop:'content',rvslots:'main',rvsection:0})).query?.pages||[]
   let entries=await lookup([org,org+' (company)'])
   // A product page can point to a distinct same-name legal entity. Follow
   // only the explicit developer link, and never assign the product's creator
   // or the founder of a previous employer to the company.
   const content=p=>p.revisions?.[0]?.slots?.main?.content||''
   const developer=entries.map(p=>content(p).match(/^\s*\|\s*developer\s*=\s*\[\[([^\]|#\n]+)(?:\|[^\]]+)?\]\]/im)?.[1])
    .find(t=>t&&t.length<=110&&norm(t)!==norm(org)&&norm(label(t))===norm(label(org)))
   if(developer&&!entries.some(p=>norm(p.title)===norm(developer)))entries=entries.concat(await lookup([developer]))
   return entries.flatMap(p=>{
    const id=p.pageprops?.wikibase_item,rev=p.revisions?.[0]
    if(!idOk(id)||!rev||norm(label(p.title))!==norm(label(org)))return []
    const w=rev.slots.main.content.replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,'')
    if(!/\{\{\s*infobox[ _]+(?:company|organization|business)\b/i.test(w))return []
    return [{id,title:p.title,content:content(p),founders:field(w,/^\s*\|\s*founders?\s*=/i),leaders:field(w,/^\s*\|\s*key[ _]people\s*=/i)}]
   })
  },[])
  if(pages.length!==1)return []
  const page=pages[0]
  const cited=founder&&!staff?citedFounders(page,norm,target):[]
  if(cited.length&&!chief&&cited.length===page.founders.trim().split(/\n|,\s+| and /).length)return cited
  return tool('work','Wikidata',async()=>{
   async function entities(ids,props){
    return (await read('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props,languages:'en'})).entities
   }
   const company=(await entities([page.id],'claims'))?.[page.id]
   const roles=[]
   for(const [property,title,enabled] of [['P112','Founder',founder],['P169','CEO',chief]]){
    if(!enabled)continue
    const claims=(company?.claims?.[property]||[]).filter(current)
    for(const statement of claims){
     if(claims.some(c=>c.rank==='preferred')&&statement.rank!=='preferred')continue
     const id=statement.mainsnak?.datavalue?.value?.id
     if(idOk(id))roles.push({id,property,title})
    }
   }
   const ids=[...new Set(roles.map(r=>r.id))].slice(0,15)
   if(!ids.length)return cited
   const people=await entities(ids,'labels|claims')
   const result=[...cited]
   for(const id of ids){
    const human=people?.[id],name=human?.labels?.en?.value
    if(!name||!human.claims?.P31?.some(c=>c.mainsnak?.datavalue?.value?.id==='Q5'))continue
    if(target&&norm(target)!==norm(name))continue
    const key=norm(name)
    if(!key||!/^[\p{L}\p{M} .'’()-]+$/u.test(name))continue
    const jobs=roles.filter(r=>r.id===id&&(r.property==='P112'
     ?(' '+norm(page.founders)+' ').includes(' '+key+' ')
     :page.leaders.split('\n').some(line=>{
       const row=norm(line)
       return !/\b(?:former|interim|acting|past|deputy|previous)\b/.test(row)&&
        row.startsWith(key+' ')&&/^(?:chairman and |president and )?(?:ceo|chief executive officer)\b/.test(row.slice(key.length+1))
      })))
    if(!jobs.length||result.some(x=>norm(x.name)===key))continue
    if(staff){
     // Founding credit alone is historical. Only count a corroborated
     // executive office or an open employer claim pointing to this entity.
     const activeJob=jobs.filter(j=>j.property==='P169')
     if(employment(human.claims,page.id))activeJob.push({property:'P108',title:'Employee'})
     if(!activeJob.length)continue
     jobs.splice(0,jobs.length,...activeJob)
    }
    const titles=[...new Set(jobs.map(j=>j.title))]
    const headline=titles.join(' & ')+' · '+label(page.title)
    const wikiEvidence={title:'Wikidata · '+page.title,url:'https://www.wikidata.org/wiki/'+(jobs[0].property==='P108'?id:page.id)+'#'+jobs[0].property,
     excerpt:label(page.title)+' · '+jobs.map(j=>j.title+' ('+j.property+')').join(', ')+' · '+name+' ('+id+')'}
    result.push({name,via:'wiki',personId:id,org:label(page.title),headline,jobs:titles.map(t=>t+' - '+label(page.title)),
     text:name+' · '+headline,place:'',url:article(page.title),wikiEvidence})
   }
   return result
  },cited)
 }
 return {search,employment}
})()
