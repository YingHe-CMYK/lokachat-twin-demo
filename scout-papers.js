// Match the same publication in two public bibliographies. An affiliation belongs
// to that publication, never a claim about current employment or availability.
const ScoutPapers=(()=>{
 const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
 const doi=s=>{
  const d=String(s||'').toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'')
  return /^10\.\d{4,9}\/[-._;()/:a-z0-9]{1,165}$/.test(d)&&!d.includes('..')?d:''
 }
 const orcid=s=>String(s||'').match(/^(?:https?:\/\/orcid\.org\/)?(\d{4}-\d{4}-\d{4}-\d{3}[\dX])$/i)?.[1]?.toUpperCase()
 function keywords(ctx,norm){
  const labels=(ctx.dimensions||[]).join(' ')
  const omit=new Set(norm([ctx.name,ctx.org,ctx.role,ctx.region,'who has have find me for and the from on of in with related expert experts professor professors researcher researchers author authors paper papers scientific science scientist scientists research study work works doing studying working published topic person people looking university team contact recent'].join(' ')).split(' '))
  const words=s=>norm(s).split(' ').filter(w=>w.length>1&&!omit.has(w))
  // The search planner supplies English equivalents for its Chinese facets.
  const english=s=>String(s||'').replace(/[^\x00-\x7f]+/g,' ')
  const main=words(english(ctx.must||ctx.topic))
  const facets=words(english(labels))
  const plan=words(english(ctx.query))
  const terms=[...new Set([...facets,...main,...(!facets.length?plan:[])])]
  if(terms.length)return terms.slice(0,8).join(' ')
  return norm(ctx.topic||labels).replace(/(?:请|帮我|找一下|寻找|找到|找|做过|从事|研究员|研究人员|研究者|学者|教授|研究|相关|的|论文|作者|联系)/g,' ').replace(/\s+/g,' ').trim().slice(0,68)
 }
 function authors(item,work,brief,norm){
  const list=work.authorships||[],ctx=brief.ctx,year=work.publication_year||'',title=clean(item.title[0])
  if(!year||!Number.isInteger(year)||year>new Date().getFullYear()+1||!brief.taskOK(title))return []
  const paperEvidence={title,url:'https://doi.org/'+doi(item.DOI)}
  const paperRecord={title:'OpenAlex · '+title,url:work.id}
  return item.author.slice(0,30).flatMap((a,i)=>{
   const name=clean(a.given)+' '+clean(a.family)
   if(!a.given||!a.family||!ScoutSocial.full(name)||ctx.name&&norm(ctx.name)!==norm(name))return []
   const match=v=>norm(v.author?.display_name)===norm(name)
   if(!match(list[i]||{})||list.filter(match).length!==1)return []
   const entry=list[i],profile=entry.author
   const first=orcid(a.ORCID),second=orcid(profile.orcid)
   if(first&&second&&first!==second)return []
   const url=first||second?'https://orcid.org/'+(first||second):/^https:\/\/openalex\.org\/A[1-9]\d+$/.test(profile.id)?profile.id:''
   if(!url)return []
   const orgs=(entry.institutions||[]).map(v=>clean(v.display_name)).filter(Boolean)
   const org=(ctx.org?orgs.find(s=>norm(s)===norm(ctx.org)):orgs[0])||''
   if(ctx.org&&!org)return []
   const occupation='Research author ('+year+')'+(org?' - '+org:'')
   const excerpt=name+' · '+year+(org?' · '+org:'')+' · DOI '+doi(item.DOI)
   return [{name,via:'paper',url,org,place:'',headline:occupation,occupation,jobs:[occupation],about:title,
    text:[name,occupation,title].join(' '),position:i+1,year,authorId:profile.id,paperEvidence:{...paperEvidence,excerpt},paperRecord}]
  })
 }
 async function search({get,tool,norm},brief){
  const query=keywords(brief.ctx,norm)
  if(query.length<2)return []
  const end=Date.now()+22300
  async function read(url){
   const left=end-Date.now()
   if(left<=0)throw Error('timeout')
   return (await get(url,{},Math.min(url.startsWith('https://api.crossref.org/')?14500:7800,left))).json()
  }
  const items=await tool('work','Crossref',async()=>{
   const params=new URLSearchParams({'query.title':query,rows:'35',select:'DOI,title,author,type'})
   const data=await read('https://api.crossref.org/works?'+params)
   const found=new Map()
   for(const item of data.message?.items||[]){
    const id=doi(item.DOI),title=clean(item.title?.[0])
    if(!id||!title||!item.author?.length||!['journal-article','proceedings-article','posted-content'].includes(item.type))continue
    if(/^(?:retraction|retracted|withdrawn|correction|erratum|comment on|editorial|preface)\b/i.test(title)||!brief.taskOK(title))continue
    const queryTerms=query.split(' '),hits=queryTerms.filter(t=>norm(title).includes(t)).length
    if(!hits||!brief.ctx.dimensions?.length&&hits<Math.ceil(queryTerms.length*.65))continue
    found.set(id,{item,hits})
   }
   return [...found.values()].sort((a,b)=>b.hits-a.hits).slice(0,5)
  },[])
  const groups=await Promise.all(items.map(({item})=>tool('work','OpenAlex · DOI',async()=>{
   const id=doi(item.DOI)
   const work=await read('https://api.openalex.org/works/https://doi.org/'+id)
   if(!/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||work.is_retracted!==false||doi(work.doi)!==id||
     norm(clean(work.title))!==norm(clean(item.title[0])))return []
   const people=authors(item,work,brief,norm)
   return withContacts(people,work,{get,tool,norm})
  },[])))
  const stats=brief.ctx.paperScan={matched:items.length,checked:groups.filter(g=>g.length).length,bylines:groups.flat().length}
  const result=select(groups,norm,brief.ctx)
  stats.candidates=result.length
  return result
 }
 function select(groups,norm,ctx){
  const all=groups.flat(),out=[],seen=new Set()
  // Never combine namesakes. For repeat bylines require a matching stable
  // profile AND name. Collapse two releases with the same title.
  const id=x=>norm(x.name)
  const direct=/通讯作者|通信作者|公开邮箱|corresponding author|published email/i.test(ctx.topic||'')
  const first=/第一作者|一作|first[- ]author/i.test(ctx.topic||'')
  for(const row of all){
   const key=id(row)
   if(seen.has(key))continue
   seen.add(key)
   const group=all.filter(x=>id(x)===key)
   if(group.some(x=>x.url!==row.url)||all.some(x=>x.url===row.url&&id(x)!==key))continue
   const profileConflict=new Set(group.map(x=>x.authorId).filter(Boolean)).size>1
   if(profileConflict)continue
   const ranked=group.filter(x=>(!first||x.position===1)&&(!direct||x.paperContact))
    .sort((a,b)=>(b.titleFit||0)-(a.titleFit||0)||Number(!!b.paperContact)-Number(!!a.paperContact)||Number(b.position===1)-Number(a.position===1)||b.year-a.year)
   if(!ranked.length)continue
   const top=ranked[0],other=[]
   const titles=new Set([norm(top.paperEvidence.title)]),links=new Set([top.paperEvidence.url])
   for(const x of ranked.slice(1)){
    const title=norm(x.paperEvidence.title),url=x.paperEvidence.url
    if(titles.has(title)||links.has(url))continue
    titles.add(title);links.add(url)
    other.push(x.paperEvidence,x.paperRecord)
   }
   out.push({...top,otherPapers:other,paperCount:titles.size})
  }
  return out.sort((a,b)=>b.paperCount-a.paperCount||Number(!!b.paperContact)-Number(!!a.paperContact)||
    Number(b.position===1)-Number(a.position===1)||b.year-a.year).slice(0,Math.max(9,Math.min(20,(ctx.minimum||0)*2)))
 }
 async function withContacts(people,work,{get,tool,norm}){
   if(!people.length||!globalThis.window?.paperCorrespondents||!work.authorships?.some(a=>a.is_corresponding&&a.raw_affiliation_strings?.some(s=>s.includes('@'))))return people
   const contacts=await tool('contact','Europe PMC · OpenAlex',()=>window.paperCorrespondents(work,get),[])
   for(const p of people){
    const match=contacts.filter(v=>norm(v.name)===norm(p.name))
    if(match.length!==1)continue
    p.paperContact={email:match[0].email,source:match[0].url,affiliation:match[0].affiliation}
   }
   return people.sort((a,b)=>Number(!!b.paperContact)-Number(!!a.paperContact))
 }
 return {search,select,authors,withContacts,doi}
})()
