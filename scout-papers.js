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
    text:[name,occupation,title].join(' '),paperEvidence:{...paperEvidence,excerpt},paperRecord}]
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
   const params=new URLSearchParams({'query.title':query,rows:'12',select:'DOI,title,author,type'})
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
   return [...found.values()].sort((a,b)=>b.hits-a.hits).slice(0,3)
  },[])
  const groups=await Promise.all(items.map(({item})=>tool('work','OpenAlex · DOI',async()=>{
   const id=doi(item.DOI)
   const work=await read('https://api.openalex.org/works/https://doi.org/'+id)
   if(!/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||work.is_retracted!==false||doi(work.doi)!==id||
     norm(clean(work.title))!==norm(clean(item.title[0])))return []
   const people=authors(item,work,brief,norm)
   if(!people.length||!globalThis.window?.paperCorrespondents||!work.authorships?.some(a=>a.is_corresponding&&a.raw_affiliation_strings?.some(s=>s.includes('@'))))return people
   const contacts=await tool('contact','Europe PMC · OpenAlex',()=>window.paperCorrespondents(work,get),[])
   for(const p of people){
    const match=contacts.filter(v=>norm(v.name)===norm(p.name))
    if(match.length!==1)continue
    p.paperContact={email:match[0].email,source:match[0].url,affiliation:match[0].affiliation}
   }
   return people.sort((a,b)=>Number(!!b.paperContact)-Number(!!a.paperContact))
  },[])))
  const result=[],all=groups.flat()
  for(let i=0;i<30&&result.length<5;i++)for(const group of groups){
   const p=group[i]
   if(!p||result.length>=5||result.some(x=>x.url===p.url))continue
   if(all.some(x=>norm(x.name)===norm(p.name)&&x.url!==p.url))continue
   result.push(p)
  }
  return result
 }
 return {search}
})()
